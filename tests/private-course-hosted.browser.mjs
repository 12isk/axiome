import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { readFile } from "node:fs/promises";
import http from "node:http";
import path from "node:path";
import { chromium } from "playwright";
import { createClient } from "@supabase/supabase-js";
import { filename, lesson, source, title } from "./private-course-fixture.mjs";

const publicUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publicKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const serviceKey = process.env.AXIOME_SUPABASE_SERVICE_KEY;
const responsibleEmail = process.env.AXIOME_OWNER_EMAIL;
const studentEmail = process.env.AXIOME_STUDENT_EMAIL;
assert(publicUrl && publicKey && serviceKey && responsibleEmail && studentEmail);
const release = path.resolve("out");
const prefix = "/axiome/";
const mime = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".woff2": "font/woff2", ".txt": "text/plain" };
const server = http.createServer(async (req, res) => {
  const requested = new URL(req.url, "http://127.0.0.1").pathname;
  if (!requested.startsWith(prefix)) return res.writeHead(404).end();
  const file = path.resolve(release, requested.slice(prefix.length) || "index.html");
  if (!file.startsWith(release + path.sep)) return res.writeHead(404).end();
  try {
    res.writeHead(200, { "Content-Type": mime[path.extname(file)] || "application/octet-stream" }).end(await readFile(file));
  } catch {
    if (!res.headersSent) res.writeHead(404).end();
    else res.end();
  }
});
const options = { auth: { autoRefreshToken: false, persistSession: false } };
const admin = createClient(publicUrl, serviceKey, options);
const anonymous = createClient(publicUrl, publicKey, options);
const token = randomBytes(5).toString("hex");
const disposable = [];
let browser;

async function member(userId, canProcess) {
  const { error } = await admin.from("private_course_members").upsert({ user_id: userId, can_process: canProcess });
  assert.ifError(error);
}

async function createTemporary(access) {
  const email = `axiome-${access}-${token}@example.com`;
  const password = randomBytes(24).toString("base64url");
  const { data, error } = await admin.auth.admin.createUser({ email, password, email_confirm: true });
  assert.ifError(error);
  disposable.push(data.user.id);
  if (access !== "outside") await member(data.user.id, access === "processor");
  return { email, password };
}

async function signInInBrowser(page, account) {
  await page.getByLabel("Adresse e-mail", { exact: true }).fill(account.email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(account.password);
  await page.getByRole("button", { name: "Se connecter", exact: true }).click();
}

try {
  const existing = await admin.auth.admin.listUsers();
  assert.ifError(existing.error);
  for (const [email, canProcess] of [[responsibleEmail, true], [studentEmail, false]]) {
    let user = existing.data.users.find((candidate) => candidate.email === email);
    if (!user) {
      const { data, error } = await admin.auth.admin.createUser({ email, email_confirm: true });
      assert.ifError(error);
      user = data.user;
    }
    await member(user.id, canProcess);
  }
  const processor = await createTemporary("processor");
  const reader = await createTemporary("reader");
  const outside = await createTemporary("outside");

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const url = `http://127.0.0.1:${server.address().port}${prefix}`;
  browser = await chromium.launch({ channel: "chrome" });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  const pageErrors = [];
  page.on("pageerror", (error) => pageErrors.push(error.message));
  await page.goto(url + "#cours-prives");
  await signInInBrowser(page, processor);
  await page.getByLabel("Support à importer").setInputFiles({
    name: filename, mimeType: "text/markdown", buffer: Buffer.from(source + `\nRepère de test fictif ${token}.\n`),
  });
  await page.getByRole("button", { name: "Déposer le support", exact: true }).click();
  await page.getByText("Support préparé. La leçon sera créée au prochain passage de la tâche ChatGPT.").waitFor();

  await page.goto(url + "?traitement=1");
  await page.getByRole("button", { name: "Prendre le prochain support", exact: true }).click();
  await page.getByText(new RegExp(`Repère de test fictif ${token}`)).waitFor();
  const testTitle = `${title} (${token})`;
  await page.getByLabel("Leçon structurée (JSON)", { exact: true }).fill(JSON.stringify({ title: testTitle, content: lesson }));
  await page.getByRole("button", { name: "Vérifier et publier", exact: true }).click();
  await page.getByText("Leçon publiée dans les cours privés.", { exact: true }).waitFor();

  await page.goto(url + "#cours-prives");
  const link = page.getByRole("link", { name: testTitle, exact: true });
  await link.waitFor();
  const publishedUrl = await link.getAttribute("href");
  assert(publishedUrl.startsWith(url + "?cours="));
  const id = new URL(publishedUrl).searchParams.get("cours");
  const publicLesson = await anonymous.from("private_course_lessons").select("content").eq("id", id);
  assert(publicLesson.error || !publicLesson.data?.length);
  const publicFile = await anonymous.storage.from("axiome-course-sources").download(`${id}/source.md`);
  assert(publicFile.error);

  const readerPage = await browser.newPage({ viewport: { width: 390, height: 844 }, reducedMotion: "reduce" });
  await readerPage.goto(publishedUrl);
  await readerPage.getByRole("button", { name: "Se connecter", exact: true }).waitFor();
  assert.equal(await readerPage.getByText(testTitle, { exact: true }).count(), 0);
  await signInInBrowser(readerPage, reader);
  await readerPage.getByRole("heading", { name: testTitle, exact: true }).waitFor();
  await readerPage.getByLabel("Ta réponse").fill("10");
  await readerPage.getByRole("button", { name: "Vérifier ma réponse", exact: true }).click();
  await readerPage.getByText("Bonne réponse.", { exact: true }).waitFor();
  assert.equal(await readerPage.evaluate(() => document.body.scrollWidth), 390);
  await readerPage.goto(url + "?traitement=1");
  await readerPage.getByText("Ce compte ne fait pas partie de l’espace privé.", { exact: true }).waitFor();

  const outsiderPage = await browser.newPage();
  await outsiderPage.goto(publishedUrl);
  await signInInBrowser(outsiderPage, outside);
  await outsiderPage.getByText("Ce compte ne fait pas partie de l’espace privé.", { exact: true }).waitFor();
  assert.equal(await outsiderPage.getByText(testTitle, { exact: true }).count(), 0);
  assert.deepEqual(pageErrors, []);
  console.log("Import, contrôle et publication privée vérifiés sur Supabase hébergé.");
  console.log(`Identifiant du cours fictif : ${id}`);
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await browser?.close();
  server.close();
  for (const id of disposable) {
    const { error } = await admin.auth.admin.deleteUser(id);
    if (error) {
      process.exitCode = 1;
      console.error("Un compte temporaire reste à retirer.");
    }
  }
}
