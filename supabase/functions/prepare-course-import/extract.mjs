import { XMLParser } from "fast-xml-parser";
import { unzipSync } from "fflate";
import { extractText, getDocumentProxy } from "unpdf";

const formats = new Set(["pdf", "docx", "md", "ipynb", "py"]);
const maxExtractedBytes = 16_000_000;
const maxText = 110_000;
const decoder = new TextDecoder("utf-8", { fatal: true });

export class ImportError extends Error {}

function unzip(bytes, accept) {
  const names = new Set();
  let total = 0;
  let entries = 0;
  try {
    return unzipSync(bytes, {
      filter: ({ name, originalSize }) => {
        entries += 1;
        if (entries > 150) throw new ImportError("L’archive contient trop de fichiers.");
        if (name.startsWith("/") || name.includes("\\") || name.includes(":") || name.split("/").includes("..")) {
          throw new ImportError("L’archive contient un chemin de fichier invalide.");
        }
        if (!accept(name) || name.startsWith("__MACOSX/")) return false;
        total += originalSize;
        if (total > maxExtractedBytes || names.size >= 24) {
          throw new ImportError("L’archive dépasse la limite de taille ou contient trop de supports.");
        }
        if (names.has(name)) throw new ImportError("L’archive contient deux fichiers de même nom.");
        names.add(name);
        return true;
      },
    });
  } catch (error) {
    if (error instanceof ImportError) throw error;
    throw new ImportError("L’archive ZIP ou DOCX est illisible.");
  }
}

function wordText(bytes) {
  const xml = unzip(bytes, (name) => name === "word/document.xml")["word/document.xml"];
  if (!xml) throw new ImportError("Le fichier Word ne contient pas de document.");
  const body = decoder.decode(xml);
  if (/<!DOCTYPE|<!ENTITY/i.test(body)) throw new ImportError("Le document Word contient une déclaration XML non prise en charge.");
  const nodes = new XMLParser({
    removeNSPrefix: true, preserveOrder: true, trimValues: false, parseTagValue: false, processEntities: false,
  }).parse(body);
  const paragraphs = [];
  function collect(items, insideParagraph = false, depth = 0) {
    if (depth > 35) throw new ImportError("Le document Word est trop complexe à lire.");
    let text = "";
    for (const node of items) {
      for (const [key, children] of Object.entries(node)) {
        if (key === "p") paragraphs.push(collect(children, true, depth + 1));
        else if (insideParagraph && key === "t") text += children.map((item) => item["#text"] || "").join("");
        else if (insideParagraph && key === "tab") text += "\t";
        else if (insideParagraph && key === "br") text += "\n";
        else if (Array.isArray(children)) text += collect(children, insideParagraph, depth + 1);
      }
    }
    return text;
  }
  collect(nodes);
  return paragraphs.join("\n\n").replace(/&(amp|lt|gt|quot|apos);/g, (entity) => ({
    "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&apos;": "'",
  })[entity]);
}

async function documentParts(bytes, name, extension) {
  switch (extension) {
    case "pdf": {
      if (!decoder.decode(bytes.slice(0, 5)).startsWith("%PDF-")) throw new ImportError("Le fichier PDF est illisible.");
      const pdf = await getDocumentProxy(bytes, { isEvalSupported: false, useSystemFonts: false });
      try {
        if (pdf.numPages > 60) throw new ImportError("Le PDF dépasse 60 pages. Divise-le en plusieurs supports.");
        const { text } = await extractText(pdf, { mergePages: false });
        const pages = text.map((value, i) => ({ id: `${name} · page ${i + 1}`, text: value }));
        if (!pages.some((page) => page.text.trim().length >= 20)) {
          throw new ImportError("Ce PDF ne contient pas de texte sélectionnable. Applique une reconnaissance de texte avant le dépôt.");
        }
        return pages;
      } finally {
        await pdf.destroy();
      }
    }
    case "docx":
      return [{ id: name, text: wordText(bytes) }];
    case "ipynb": {
      const notebook = JSON.parse(decoder.decode(bytes));
      if (!Array.isArray(notebook.cells) || notebook.cells.length > 120) {
        throw new ImportError("Le notebook est invalide ou contient plus de 120 cellules.");
      }
      return notebook.cells.flatMap((cell, i) => {
        if (!["markdown", "code", "raw"].includes(cell?.cell_type)) return [];
        const value = typeof cell.source === "string" ? cell.source : cell.source?.join?.("");
        return typeof value === "string" ? [{ id: `${name} · cellule ${i + 1}`, text: value }] : [];
      });
    }
    case "md":
    case "py":
      return [{ id: name, text: decoder.decode(bytes) }];
    default:
      throw new ImportError("Le format du support est inconnu.");
  }
}

export async function extractSupport(bytes, name, extension) {
  try {
    let parts;
    if (extension === "zip") {
      const files = unzip(bytes, (path) => formats.has(path.split(".").at(-1)?.toLowerCase()));
      parts = [];
      for (const [path, content] of Object.entries(files)) {
        parts.push(...await documentParts(content, path, path.split(".").at(-1).toLowerCase()));
      }
    } else {
      parts = await documentParts(bytes, name, extension);
    }
    const textParts = parts
      .map((part) => ({ ...part, text: part.text.replace(/\r\n?/g, "\n").replaceAll("\0", "").trim() }))
      .filter(({ text }) => text.length > 0);
    if (textParts.length === 0 || textParts.every(({ text }) => text.length < 20)) {
      throw new ImportError("Le support ne contient pas assez de texte pour créer une leçon.");
    }
    if (textParts.length > 120 || textParts.reduce((count, part) => count + part.text.length, 0) > maxText) {
      throw new ImportError("Le texte dépasse la limite de traitement. Divise le support en plusieurs imports.");
    }
    return textParts;
  } catch (error) {
    if (error instanceof ImportError) throw error;
    throw new ImportError("Le texte du support n’a pas pu être lu. Vérifie le format et l’encodage du fichier.");
  }
}
