"use client";

import { useRef, useState } from "react";
import { useExerciseMotion } from "./useExerciseMotion";
import styles from "./PrivateCourses.module.css";

export default function CourseProcessor({ api }) {
  const panel = useRef(null);
  const [job, setJob] = useState(null);
  const [draft, setDraft] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  useExerciseMotion(panel, job?.id || message, "[data-source-part], [role=status]:not(:empty)", Boolean(job || message));

  async function claim() {
    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await api.rpc("process_private_course_job", { action: "claim" });
      if (error) setMessage("Impossible de prendre un support. Vérifie ton accès.");
      else if (!data) setMessage("Aucun support en attente.");
      else setJob(data);
    } finally {
      setBusy(false);
    }
  }

  async function complete(event) {
    event.preventDefault();
    let payload;
    try {
      payload = JSON.parse(draft);
      const hasDraft = typeof payload?.title === "string" && payload.content;
      const hasIssue = typeof payload?.failure === "string" && payload.failure.trim();
      if (!hasDraft && !hasIssue) throw new Error();
    } catch {
      setMessage("Saisis un JSON avec le titre et le contenu de la leçon, ou le motif du blocage.");
      return;
    }

    setBusy(true);
    setMessage("");
    try {
      const { data, error } = await api.rpc("process_private_course_job", {
        action: "complete", import_id: job.id, job_lease: job.lease_id,
        lesson_title: payload.title, lesson_content: payload.content, failure: payload.failure,
      });
      if (error) {
        setMessage("La vérification est indisponible. Réessaie.");
        return;
      }
      if (data === "published") setMessage("Leçon publiée dans les cours privés.");
      else if (data === "failed") setMessage("La leçon doit être revue. Le motif figure dans le suivi des imports.");
      else setMessage("Le délai de traitement a expiré. Le support pourra être repris.");
      setJob(null);
      setDraft("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div ref={panel} className={styles.form}>
      <h3>Traitement des supports</h3>
      <p>Ouvre un support, puis soumets la leçon pour vérification avant sa publication privée.</p>
      {job ? (
        <form className={styles.form} onSubmit={complete}>
          <strong>{job.filename}</strong>
          {job.parts.map((part) => (
            <section key={part.id} className={styles.block} data-source-part>
              <h4>{part.id}</h4>
              <pre className={styles.agentSource}>{part.text}</pre>
            </section>
          ))}
          <label>
            Leçon structurée (JSON)
            <textarea required value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={90000} rows={12} />
          </label>
          <button type="submit" className="black" disabled={busy}>Vérifier et publier</button>
        </form>
      ) : <button type="button" className="black" onClick={() => void claim()} disabled={busy}>Prendre le prochain support</button>}
      <p role="status">{message}</p>
    </div>
  );
}
