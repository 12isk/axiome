"use client";

import { useEffect, useRef, useState } from "react";
import { createClient } from "@supabase/supabase-js";
import CourseProcessor from "./CourseProcessor";
import { useExerciseMotion } from "./useExerciseMotion";
import styles from "./PrivateCourses.module.css";

const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const bucket = "axiome-course-sources";
const extensions = new Set(["pdf", "docx", "md", "ipynb", "py", "zip"]);
const uuid = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
const statuses = {
  uploading: "En attente de préparation",
  queued: "En attente de ChatGPT",
  processing: "Création en cours",
  published: "Publié",
  failed: "À vérifier",
};
let client;

function getClient() {
  if (!projectUrl || !publishableKey) return null;
  client ??= createClient(projectUrl, publishableKey, {
    auth: { flowType: "pkce", storageKey: "axiome-private-auth" },
  });
  return client;
}

function pageUrl(params = {}) {
  const url = new URL(window.location.pathname, window.location.origin);
  for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
  return url.href;
}

async function prepareCourse(api, id) {
  const { error } = await api.functions.invoke("prepare-course-import", { body: { id } });
  if (!error) return;
  const body = await error.context?.json?.().catch(() => null);
  throw new Error(body?.message || "La préparation du support a échoué. Réessaie.");
}

function Source({ item }) {
  return (
    <details className={styles.source}>
      <summary>Voir le passage du support</summary>
      <p>{item.source}</p>
      <blockquote>{item.quote}</blockquote>
    </details>
  );
}

function Question({ item, index }) {
  const [answer, setAnswer] = useState("");
  const [result, setResult] = useState(null);
  const numeric = item.type === "numeric";

  function verify(event) {
    event.preventDefault();
    const text = answer.trim().replace(/\s/g, "").replace(",", ".").replace("−", "-");
    const value = Number(text);
    if (numeric && (!text || !Number.isFinite(value))) {
      setResult("Saisis un nombre, par exemple 2,5.");
      return;
    }
    const correct = numeric
      ? Math.abs(value - item.answer) <= Math.max(1e-8, Math.abs(item.answer) * 1e-6)
      : Number(answer) === Number(item.correct);
    if (correct) setResult("Bonne réponse.");
    else if (numeric) {
      setResult(`Reprends le calcul ${item.a} ${item.operation} ${item.b}. La réponse attendue est ${item.answer.toLocaleString("fr-FR", { maximumSignificantDigits: 12 })}.`);
    } else {
      setResult(`Relis le passage du support. La réponse attendue est « ${item.choices[item.correct]} ».`);
    }
  }

  return (
    <form className={styles.question} onSubmit={verify}>
      <fieldset>
        <legend>{item.prompt}</legend>
        {numeric ? (
          <label>
            Ta réponse
            <input required inputMode="decimal" value={answer} onChange={(event) => {
              setAnswer(event.target.value);
              setResult(null);
            }} />
          </label>
        ) : item.choices.map((choice, option) => (
          <label key={choice} className={styles.option}>
            <input type="radio" name={`course-question-${index}`} value={option} required onChange={(event) => {
              setAnswer(event.target.value);
              setResult(null);
            }} />
            {choice}
          </label>
        ))}
        <button type="submit" className="chip">Vérifier ma réponse</button>
      </fieldset>
      <p role="status">{result}</p>
      <Source item={item} />
    </form>
  );
}

function PublishedLesson({ lesson }) {
  return (
    <article>
      <h3>{lesson.title}</h3>
      <p>{lesson.content.intro}</p>
      {lesson.content.sections.map((item, index) => (
        <section key={index} className={styles.block}>
          <h4>{item.heading}</h4>
          <p className={styles.body}>{item.body}</p>
          <Source item={item} />
        </section>
      ))}
      <h4>Exercices</h4>
      {lesson.content.questions.map((item, index) => <Question key={index} item={item} index={index} />)}
    </article>
  );
}

function AccountForm({ api, recovery, onPasswordChanged }) {
  const [reset, setReset] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function submit(event) {
    event.preventDefault();
    const input = new FormData(event.currentTarget);
    setBusy(true);
    setMessage("");
    try {
      if (recovery) {
        if (input.get("password") !== input.get("confirmation")) {
          setMessage("Les deux mots de passe doivent correspondre.");
          return;
        }
        const { error } = await api.auth.updateUser({ password: input.get("password") });
        if (error) setMessage("Le mot de passe n’a pas pu être changé. Réessaie avec un nouveau lien si nécessaire.");
        else onPasswordChanged();
      } else if (reset) {
        const { error } = await api.auth.resetPasswordForEmail(input.get("email"), { redirectTo: pageUrl({ recuperation: "1" }) });
        setMessage(error
          ? "L’envoi est indisponible pour le moment. Réessaie plus tard."
          : "Si le compte est autorisé, tu recevras un lien. Ouvre-le dans ce même navigateur.");
      } else {
        const { error } = await api.auth.signInWithPassword({ email: input.get("email"), password: input.get("password") });
        if (error) setMessage("Vérifie ton adresse e-mail et ton mot de passe.");
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className={`${styles.form} ${styles.account}`}>
      {!recovery && <label>Adresse e-mail<input name="email" type="email" autoComplete="email" required /></label>}
      {!reset && (
        <label>
          {recovery ? "Nouveau mot de passe" : "Mot de passe"}
          <input name="password" type="password" autoComplete={recovery ? "new-password" : "current-password"} minLength={recovery ? 8 : undefined} required />
        </label>
      )}
      {recovery && <label>Confirme le mot de passe<input name="confirmation" type="password" autoComplete="new-password" minLength={8} required /></label>}
      <div className={styles.actions}>
        <button type="submit" className="black" disabled={busy}>
          {recovery ? "Enregistrer le mot de passe" : reset ? "Envoyer un lien de réinitialisation" : "Se connecter"}
        </button>
        {!recovery && <button type="button" className="chip" disabled={busy} onClick={() => {
          setReset(!reset);
          setMessage("");
        }}>{reset ? "Revenir à la connexion" : "Mot de passe oublié"}</button>}
      </div>
      <p role="status">{message}</p>
    </form>
  );
}

export default function PrivateCourses() {
  const panel = useRef(null);
  const [api, setApi] = useState(null);
  const [auth, setAuth] = useState({ loaded: false, session: null });
  const [member, setMember] = useState(null);
  const [changePassword, setChangePassword] = useState(false);
  const [processor, setProcessor] = useState(false);
  const [selected, setSelected] = useState("");
  const [detail, setDetail] = useState(null);
  const [imports, setImports] = useState([]);
  const [lessons, setLessons] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [listError, setListError] = useState("");

  useEffect(() => {
    const requested = new URLSearchParams(window.location.search);
    setProcessor(requested.has("traitement"));
    const lesson = requested.get("cours");
    if (uuid.test(lesson || "")) setSelected(lesson);
    const connection = getClient();
    if (!connection) return;
    setApi(connection);
    const { data: { subscription } } = connection.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || (event === "INITIAL_SESSION" && session && requested.has("recuperation"))) {
        setChangePassword(true);
      }
      if (event === "SIGNED_OUT") {
        setMember(null);
        setImports([]);
        setLessons([]);
        setDetail(null);
        setChangePassword(false);
      }
      setAuth({ loaded: true, session });
    });
    return () => subscription.unsubscribe();
  }, []);

  const userId = auth.session?.user.id;
  const access = member && member.id === userId ? member.access : "loading";
  useExerciseMotion(panel, detail?.id || access, ":scope > h2, :scope > form, :scope > article");
  useEffect(() => {
    if (!api || !userId) return;
    let active = true;
    const check = processor ? "can_process_private_courses" : "is_private_course_member";
    api.rpc(check).then(({ data, error }) => {
      if (active) setMember({ id: userId, access: error ? "unavailable" : data ? "allowed" : "denied" });
    });
    return () => { active = false; };
  }, [api, userId, processor]);

  async function load(connection, id, active = () => true) {
    const [fileList, lessonList, open] = await Promise.all([
      connection.from("private_course_imports").select("id,filename,state,error_message").order("updated_at", { ascending: false }),
      connection.from("private_course_lessons").select("id,title").order("published_at", { ascending: false }),
      id ? connection.from("private_course_lessons").select("id,title,content").eq("id", id).maybeSingle() : null,
    ]);
    if (!active()) return;
    setListError(fileList.error || lessonList.error || open?.error ? "Impossible de charger toutes les données de l’espace privé." : "");
    setImports(fileList.data || []);
    setLessons(lessonList.data || []);
    setDetail(open?.data || null);
  }

  useEffect(() => {
    if (!api || !userId || access !== "allowed" || processor) return;
    let active = true;
    const fetch = () => void load(api, selected, () => active);
    fetch();
    const interval = setInterval(fetch, 20_000);
    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [api, userId, access, processor, selected]);

  async function upload(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const file = new FormData(form).get("support");
    const extension = file?.name?.split(".").at(-1)?.toLowerCase();
    if (!extensions.has(extension) || file.name.length > 200 || file.size < 1 || file.size > 6_000_000) {
      setMessage("Choisis un support accepté et non vide de 6 Mo maximum, avec un nom de 200 caractères au plus.");
      return;
    }
    setBusy(true);
    setMessage("Dépôt du support…");
    try {
      const digest = new Uint8Array(await crypto.subtle.digest("SHA-256", await file.arrayBuffer()));
      const hash = Array.from(digest, (byte) => byte.toString(16).padStart(2, "0")).join("");
      const { data, error } = await api.rpc("reserve_private_course_import", {
        file_name: file.name, file_extension: extension, file_size: file.size, file_sha256: hash,
      });
      if (error) throw new Error("Impossible de réserver le dépôt. Réessaie.");
      if (data.state === "uploading") {
        const { error: storageError } = await api.storage.from(bucket).upload(data.path, file, {
          cacheControl: "0", contentType: "application/octet-stream",
        });
        if (storageError && ![409, "409", "Duplicate"].includes(storageError.statusCode ?? storageError.error)) {
          throw new Error("Le support n’a pas pu être déposé. Réessaie.");
        }
        await prepareCourse(api, data.id);
        setMessage("Support préparé. La leçon sera créée au prochain passage de la tâche ChatGPT.");
      } else {
        setMessage("Ce support figure déjà dans les imports.");
      }
      form.reset();
    } catch (error) {
      setMessage(error.message || "Le support n’a pas pu être traité.");
    } finally {
      setBusy(false);
      await load(api, selected);
    }
  }

  async function retry(item) {
    setBusy(true);
    setMessage("");
    try {
      if (item.state === "uploading") await prepareCourse(api, item.id);
      else {
        const { error } = await api.rpc("queue_private_course_import", { import_id: item.id });
        if (error) throw new Error("Le traitement n’a pas pu être relancé.");
      }
      setMessage("Le support est en attente du prochain passage de ChatGPT.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
      await load(api, selected);
    }
  }

  return (
    <section ref={panel} className={styles.space} id="cours-prives" aria-labelledby="titre-cours-prives">
      <h2 id="titre-cours-prives">Cours privés</h2>
      {!projectUrl || !publishableKey ? (
        <p>La connexion Supabase de cet espace reste à configurer.</p>
      ) : !auth.loaded || (userId && access === "loading") ? (
        <p role="status">Vérification de la connexion…</p>
      ) : !userId ? (
        <AccountForm api={api} />
      ) : access !== "allowed" ? (
        <>
          <p>{access === "denied" ? "Ce compte ne fait pas partie de l’espace privé." : "La vérification de l’accès est indisponible."}</p>
          <button type="button" className="chip" onClick={() => void api.auth.signOut({ scope: "local" })}>Se déconnecter</button>
        </>
      ) : (
        <>
          <div className={styles.actions}>
            <button type="button" className="chip" onClick={() => void api.auth.signOut({ scope: "local" })}>Se déconnecter</button>
            <button type="button" className="chip" onClick={() => setChangePassword(!changePassword)}>{changePassword ? "Fermer le formulaire" : "Changer mon mot de passe"}</button>
          </div>
          {changePassword && <AccountForm api={api} recovery onPasswordChanged={() => {
            setChangePassword(false);
            if (new URLSearchParams(window.location.search).has("recuperation")) {
              window.history.replaceState(null, "", pageUrl());
            }
            setMessage("Mot de passe mis à jour.");
          }} />}
          {processor ? <CourseProcessor api={api} key={userId} /> : selected ? (
            <>
              <a href={pageUrl() + "#cours-prives"}>Revenir aux cours privés</a>
              {detail ? <PublishedLesson key={detail.id} lesson={detail} /> : <p>Cette leçon n’est pas encore disponible.</p>}
            </>
          ) : (
            <>
              <form className={styles.form} onSubmit={upload}>
                <label>Support à importer<input name="support" type="file" accept=".pdf,.docx,.md,.ipynb,.py,.zip" required /></label>
                <p>Formats acceptés PDF avec texte sélectionnable, DOCX, Markdown, notebook Jupyter, Python ou ZIP. Taille maximale de 6 Mo.</p>
                <button type="submit" className="black" disabled={busy}>Déposer le support</button>
              </form>
              <h3>Suivi des imports</h3>
              {imports.length === 0 && <p>Aucun support déposé.</p>}
              <ul className={styles.list}>
                {imports.map((item) => (
                  <li key={item.id}>
                    <strong>{item.filename}</strong> · {statuses[item.state]}
                    {item.error_message && <p>{item.error_message}</p>}
                    {["failed", "uploading"].includes(item.state) && (
                      <button type="button" className="chip" disabled={busy} onClick={() => void retry(item)}>
                        {item.state === "uploading" ? "Préparer le support" : "Relancer la création"}
                      </button>
                    )}
                  </li>
                ))}
              </ul>
              <h3>Leçons publiées</h3>
              {lessons.length === 0 && <p>Aucune leçon publiée.</p>}
              <ul className={styles.list}>
                {lessons.map((lesson) => <li key={lesson.id}><a href={pageUrl({ cours: lesson.id })}>{lesson.title}</a></li>)}
              </ul>
            </>
          )}
          <p role="status">{message || listError}</p>
        </>
      )}
    </section>
  );
}
