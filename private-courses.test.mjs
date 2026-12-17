import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { PGlite } from "@electric-sql/pglite";
import { zipSync } from "fflate";
import { extractSupport } from "./supabase/functions/prepare-course-import/extract.mjs";
import { filename, lesson, source, title } from "./tests/private-course-fixture.mjs";

const user1 = "10000000-0000-4000-8000-000000000001";
const user2 = "10000000-0000-4000-8000-000000000002";
const outsider = "10000000-0000-4000-8000-000000000003";
const encoder = new TextEncoder();

test("les supports sont extraits sans exécuter les scripts ou les sorties des notebooks", async () => {
  const zip = zipSync({
    [filename]: encoder.encode(source),
    "atelier.py": encoder.encode("import numpy as np\nraise RuntimeError('ce code est seulement lu')"),
    "notes.ipynb": encoder.encode(JSON.stringify({
      cells: [{ cell_type: "markdown", source: ["Une observation\n", "indique un montant."], outputs: [{ text: "SORTIE À IGNORER" }] }],
    })),
  });
  const parts = await extractSupport(zip, "cours.zip", "zip");
  assert.equal(parts.length, 3);
  assert.match(parts[0].text, /200 × 0,05 = 10/);
  assert.match(parts[1].text, /raise RuntimeError/);
  assert.doesNotMatch(parts[2].text, /SORTIE/);
  const docx = zipSync({
    "word/document.xml": encoder.encode('<w:document xmlns:w="urn:test"><w:body><w:p><w:r><w:t>Le gain est le revenu de &lt;10 €.</w:t></w:r></w:p></w:body></w:document>'),
  });
  assert.equal((await extractSupport(docx, "cours.docx", "docx"))[0].text, "Le gain est le revenu de <10 €.");
  await assert.rejects(() => extractSupport(zipSync({ "../indesirable.md": encoder.encode(source) }), "cours.zip", "zip"), /chemin/);
  await assert.rejects(() => extractSupport(encoder.encode(""), "vide.md", "md"), /assez de texte/);
});

test("un import fictif passe le contrôle et se publie pour les deux membres", async (t) => {
  const db = await PGlite.create();
  t.after(() => db.close());
  await db.exec(`
    create role anon;
    create role authenticated;
    create role service_role bypassrls;
    create schema auth;
    create schema storage;
    create table auth.users (id uuid primary key);
    create function auth.uid() returns uuid language sql stable as $$
      select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid
    $$;
    create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint);
    create table storage.objects (bucket_id text, name text, primary key (bucket_id, name));
    alter table storage.objects enable row level security;
    grant usage on schema auth, storage to authenticated, service_role;
    grant select, insert on storage.objects to authenticated;
  `);
  const migration = new URL("./supabase/migrations/202612170001_private_courses.sql", import.meta.url);
  await db.exec(await readFile(migration, "utf8"));
  await db.query("insert into auth.users values ($1), ($2), ($3)", [user1, user2, outsider]);
  await db.query("insert into public.private_course_members values ($1), ($2)", [user1, user2]);
  await db.query("update public.private_course_members set can_process = true where user_id = $1", [user1]);

  function as(role, userId, sql, args = []) {
    return db.transaction(async (tx) => {
      await tx.exec(`set local role ${role}`);
      await tx.query("select set_config('request.jwt.claim.sub', $1, true)", [userId || ""]);
      return (await tx.query(sql, args)).rows;
    });
  }

  const reserve = "select reserve_private_course_import($1, 'md', $2, $3) as entry";
  const args = [filename, encoder.encode(source).length, "a".repeat(64)];
  await assert.rejects(() => as("authenticated", outsider, reserve, args), /Accès réservé/);
  const [{ entry }] = await as("authenticated", user1, reserve, args);
  const insertObject = "insert into storage.objects values ('axiome-course-sources', $1)";
  await assert.rejects(() => as("authenticated", outsider, insertObject, [entry.path]), /row-level security/);
  await as("authenticated", user1, insertObject, [entry.path]);
  const [{ entry: duplicate }] = await as("authenticated", user2, reserve, args);
  assert.equal(duplicate.id, entry.id);

  const parts = await extractSupport(encoder.encode(source), filename, "md");
  const stage = "select stage_private_course_import($1, $2::jsonb) as staged";
  await assert.rejects(() => as("authenticated", user2, stage, [entry.id, JSON.stringify(parts)]), /permission denied/);
  await as("service_role", "", stage, [entry.id, JSON.stringify(parts)]);
  const claim = "select * from claim_private_course_import()";
  await assert.rejects(() => as("authenticated", user1, claim), /permission denied/);
  const [job] = await as("service_role", "", claim);
  assert.deepEqual(job.parts, parts);
  assert.deepEqual(await as("service_role", "", claim), []);
  const finish = "select complete_private_course_import($1, $2, $3, $4::jsonb, null) as state";

  const invalid = structuredClone(lesson);
  invalid.questions[0].answer = 12;
  assert.equal((await as("service_role", "", finish, [job.id, job.lease_id, title, JSON.stringify(invalid)]))[0].state, "failed");
  const readLesson = "select title,content from private_course_lessons where id = $1";
  assert.deepEqual(await as("authenticated", user2, readLesson, [job.id]), []);

  await as("authenticated", user1, "select queue_private_course_import($1)", [entry.id]);
  const claimFromAxiome = "select process_private_course_job('claim') as job";
  await assert.rejects(() => as("authenticated", user2, claimFromAxiome), /compte responsable/);
  const [{ job: retry }] = await as("authenticated", user1, claimFromAxiome);
  assert.equal((await as("service_role", "", finish, [job.id, job.lease_id, title, JSON.stringify(lesson)]))[0].state, "expired");
  const publishFromAxiome = "select process_private_course_job('complete', $1, $2, $3, $4::jsonb) as state";
  assert.equal((await as("authenticated", user1, publishFromAxiome, [retry.id, retry.lease_id, title, JSON.stringify(lesson)]))[0].state, "published");
  for (const member of [user1, user2]) {
    assert.deepEqual(await as("authenticated", member, readLesson, [job.id]), [{ title, content: lesson }]);
  }
  assert.deepEqual(await as("authenticated", outsider, readLesson, [job.id]), []);
  assert.deepEqual(await as("authenticated", outsider, "select name from storage.objects where name = $1", [entry.path]), []);
  await assert.rejects(() => as("anon", "", readLesson, [job.id]), /permission denied/);
  await assert.rejects(() => as("authenticated", user1, "select parts from private_course_sources"), /permission denied/);
});
