"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { pythonExercises } from "./curriculum/python-exercises.mjs";
import { MAX_PYTHON_LENGTH, pythonFrame } from "./python-runtime.mjs";
import { PythonCode, PythonEditor } from "./PythonCode";
import { useExerciseMotion } from "./useExerciseMotion";
import styles from "./PythonExercise.module.css";

function shapeText(shape) {
  if (!shape.length) return "un nombre";
  if (shape.length === 1) return `un vecteur de longueur ${shape[0]}`;
  return `un tableau de forme ${shape.join(" × ")}`;
}

function CaseResult({ result }) {
  const { status, actual, expected, actual_shape, expected_shape, error } = result;
  switch (status) {
    case "preview":
      return <><span>Résultat</span> <code>{actual}</code></>;
    case "passed":
      return <><span>Réussi.</span> <code>{actual}</code></>;
    case "missing":
      return "Ajoute une instruction return pour renvoyer le résultat du calcul.";
    case "shape":
      return `La fonction renvoie ${shapeText(actual_shape)}. Il faut renvoyer ${shapeText(expected_shape)}.`;
    case "wrong":
      return <>Obtenu <code>{actual}</code>. Attendu <code>{expected}</code>.</>;
    case "invalid":
      return "La fonction doit renvoyer des nombres réels finis.";
    case "error":
      return <pre className={styles.diagnostic}>{error}</pre>;
    default:
      return null;
  }
}

export default function PythonExercise({ lessonId }) {
  const exercise = pythonExercises[lessonId];
  const id = useId();
  const frame = useRef(null);
  const panel = useRef(null);
  const job = useRef(null);
  const counter = useRef(0);
  const [frameLoaded, setFrameLoaded] = useState(false);
  const [code, setCode] = useState(exercise.starter);
  const [phase, setPhase] = useState("");
  const [message, setMessage] = useState("");
  const [report, setReport] = useState(null);
  useExerciseMotion(panel, report, "[data-python-result]", Boolean(report));

  const finish = useCallback((status) => {
    const active = job.current;
    if (!active) return;
    clearTimeout(active.timer);
    frame.current?.contentWindow?.postMessage({ type: "stop", id: active.id }, "*");
    job.current = null;
    setPhase("");
    setMessage(status);
  }, []);

  useEffect(() => {
    function receive(event) {
      const active = job.current;
      const data = event.data;
      if (
        !active || event.source !== frame.current?.contentWindow ||
        event.origin !== "null" || data?.id !== active.id
      ) return;

      if (data.type === "ready") {
        clearTimeout(active.timer);
        setPhase("Calcul en cours…");
        active.timer = setTimeout(() => {
          finish("Calcul arrêté après 5 secondes. Vérifie que tes boucles se terminent.");
        }, 5000);
      }
      if (data.type === "unavailable") {
        if (typeof data.detail === "string") console.error("Moteur Python", data.detail);
        finish("Python n’a pas pu démarrer. Vérifie ta connexion, puis réessaie.");
      }
      if (data.type === "result") {
        const results = data.report?.results;
        if (!data.report?.error && !Array.isArray(results)) {
          finish("Le moteur Python a renvoyé un résultat illisible. Réessaie.");
          return;
        }
        setReport({ ...data, check: active.check });
        if (data.report?.error) finish("Une erreur s’est produite dans le code.");
        else if (active.check) {
          const passed = results.filter(({ status }) => status === "passed").length;
          finish(`${passed} cas réussis sur ${results.length}.`);
        } else if (results[0]?.status === "error") finish("Une erreur s’est produite dans le code.");
        else finish("Exécution terminée.");
      }
    }

    window.addEventListener("message", receive);
    return () => {
      window.removeEventListener("message", receive);
      clearTimeout(job.current?.timer);
      job.current = null;
    };
  }, [finish]);

  function run(check) {
    if (!frameLoaded || job.current) return;
    const requestId = ++counter.current;
    job.current = {
      id: requestId,
      check,
      timer: setTimeout(() => {
        finish("Le chargement de Python a dépassé une minute. Vérifie ta connexion, puis réessaie.");
      }, 60_000),
    };
    setReport(null);
    setMessage("");
    setPhase("Chargement de Python et de NumPy…");
    frame.current.contentWindow.postMessage(
      { type: "run", id: requestId, code, check, cases: check ? exercise.cases : exercise.cases.slice(0, 1) },
      "*",
    );
  }

  function reset() {
    setCode(exercise.starter);
    setReport(null);
    setMessage("Code de départ rétabli.");
  }

  const running = Boolean(phase);
  const failed = report?.check && report.report.results?.some(({ status }) => status !== "passed");

  return (
    <section ref={panel} className={styles.exercise} aria-labelledby={`${id}-heading`}>
      <h3 id={`${id}-heading`}>Exercice Python</h3>
      <p>{exercise.instruction}</p>
      <p id={`${id}-instructions`}>
        Complète la fonction <code>calculer</code>. Le mot-clé <code>return</code> renvoie le résultat.
        Sous l’éditeur, <em>Exécuter le code</em> essaie le premier exemple et <em>Vérifier le code</em> lance les {exercise.cases.length} cas de correction.
      </p>
      <details>
        <summary>Voir les données du premier exemple</summary>
        <PythonCode>{`calculer(${exercise.cases[0].args.map((arg) => JSON.stringify(arg)).join(", ")})`}</PythonCode>
      </details>
      <PythonEditor
        id={`${id}-code`}
        aria-describedby={`${id}-instructions`}
        value={code}
        onChange={(event) => {
          setCode(event.target.value);
          setMessage("");
          setReport(null);
        }}
        maxLength={MAX_PYTHON_LENGTH}
        readOnly={running}
      />
      <div className={styles.actions}>
        <button type="button" className="black" onClick={() => run(false)} disabled={!frameLoaded || running || !code.trim()}>
          Exécuter le code
        </button>
        <button type="button" className="chip" onClick={() => run(true)} disabled={!frameLoaded || running || !code.trim()}>
          Vérifier le code
        </button>
        <button type="button" className="chip" onClick={() => finish("Exécution arrêtée.")} disabled={!running}>
          Arrêter
        </button>
        <button type="button" className="chip" onClick={reset} disabled={running}>
          Réinitialiser le code
        </button>
      </div>
      <p className={styles.status} role="status">{phase || message}</p>
      {report?.report.error && <pre className={styles.diagnostic} data-python-result>{report.report.error}</pre>}
      {report?.report.results && (
        <ul className={styles.results}>
          {report.report.results.map((result) => (
            <li key={result.label} data-python-result data-result={result.status}>
              <strong>{result.label}</strong>
              <div><CaseResult result={result} /></div>
            </li>
          ))}
        </ul>
      )}
      {failed && <p><strong>Piste pour reprendre.</strong> {exercise.hint}</p>}
      {report?.output && (
        <div>
          <strong>Affichage du programme</strong>
          <pre className={styles.diagnostic}>{report.output}{report.truncated && "\n… sortie abrégée"}</pre>
        </div>
      )}
      <iframe
        ref={frame}
        title="Moteur Python"
        hidden
        sandbox="allow-scripts"
        onLoad={() => setFrameLoaded(true)}
        srcDoc={pythonFrame}
      />
    </section>
  );
}
