import { createClient } from "@supabase/supabase-js";
import { extractSupport, ImportError } from "./extract.mjs";

const url = Deno.env.get("SUPABASE_URL") ?? "";
const publicKey = Deno.env.get("SUPABASE_ANON_KEY") ?? "";
const secret = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";
const bucket = "axiome-course-sources";
const idPattern = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const headers = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, apikey, x-client-info, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Cache-Control": "no-store",
};

function json(status: number, body: Record<string, unknown>) {
  return Response.json(body, { status, headers });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") return new Response(null, { status: 204, headers });
  if (request.method !== "POST") return json(405, { message: "Méthode non autorisée." });

  const token = request.headers.get("Authorization");
  if (!token?.startsWith("Bearer ")) return json(401, { message: "Connecte-toi pour préparer ce cours." });
  const scoped = createClient(url, publicKey, {
    global: { headers: { Authorization: token } },
    auth: { autoRefreshToken: false, persistSession: false },
  });
  const { data: user, error: authError } = await scoped.auth.getUser(token.slice(7));
  if (authError || !user.user) return json(401, { message: "Ta session a expiré. Reconnecte-toi." });
  const { data: allowed, error: accessError } = await scoped.rpc("is_private_course_member");
  if (accessError || !allowed) return json(403, { message: "Cet espace est réservé aux comptes autorisés." });
  const input = await request.json().catch(() => null);
  if (typeof input?.id !== "string" || !idPattern.test(input.id)) {
    return json(400, { message: "Le numéro de l’import est invalide." });
  }

  const { data: entry, error: lookupError } = await scoped.from("private_course_imports")
    .select("id,object_path,filename,extension,state,byte_size,sha256").eq("id", input.id).maybeSingle();
  if (lookupError || !entry) return json(404, { message: "Import introuvable." });
  if (entry.state !== "uploading") return json(200, { state: entry.state });

  const server = createClient(url, secret, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: file, error: downloadError } = await server.storage.from(bucket).download(entry.object_path);
  if (downloadError || !file) return json(409, { message: "Le fichier est absent. Dépose de nouveau le support." });
  if (file.size !== entry.byte_size || file.size > 6_000_000) {
    return json(422, { message: "Le fichier ne correspond pas au dépôt enregistré." });
  }
  try {
    const bytes = new Uint8Array(await file.arrayBuffer());
    const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", bytes));
    const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
    if (hash !== entry.sha256) return json(422, { message: "Le contenu diffère du fichier enregistré." });
    const parts = await extractSupport(bytes, entry.filename, entry.extension);
    const { error } = await server.rpc("stage_private_course_import", { import_id: entry.id, source_parts: parts });
    if (error) return json(500, { message: "Impossible de placer le support en attente." });
    return json(200, { state: "queued" });
  } catch (error) {
    if (error instanceof ImportError) return json(422, { message: error.message });
    return json(500, { message: "La préparation du support est indisponible." });
  }
});
