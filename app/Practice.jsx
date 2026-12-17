import { useState, useRef, useEffect } from "react";
import { ArrowRight, RotateCcw } from "lucide-react";
import PortfolioCase from "./PortfolioCase";
import PythonExercise from "./PythonExercise";
import { PythonCode } from "./PythonCode";
import dynamic from "next/dynamic";
const Simulations = dynamic(() => import("./Simulations"), { ssr: false });
import { workshops, meaning } from "./curriculum/index.mjs";
import { Syllabus } from "./Explore";
import ResponsePlot from "./ResponsePlot";
import { fmt, parse } from "./math.mjs";
import { gsap } from "gsap";
import Lenis from "lenis";
import ConceptGraph from "./ConceptGraph";
import { correct } from "./curriculum/core.mjs";
import { Task, Explanation } from "./Context";
import { useGraphMotion } from "./useGraphMotion";

export function useMotion(page, mode, id, calm) {
  const scroll = useRef(null);
  useEffect(() => {
    if (calm) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const lenis = new Lenis({
        lerp: 0.16,
        allowNestedScroll: true,
        prevent: (el) => el.matches?.("nav,.drawer,.full,textarea,pre"),
      });
      scroll.current = lenis;
      const frame = (t) => lenis.raf(t * 1000);
      gsap.ticker.add(frame);
      return () => {
        gsap.ticker.remove(frame);
        lenis.destroy();
        scroll.current = null;
      };
    });
    return () => mm.revert();
  }, [calm]);
  useEffect(() => {
    scroll.current?.scrollTo(0, { immediate: true, force: true });
    if (calm) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(
        ".wrap > h1,.wrap > .desc,.wrap > .tabs,.wrap > .lab,.wrap > .course,.wrap > article",
        {
          y: 8,
          opacity: 0,
          duration: 0.32,
          stagger: 0.035,
          ease: "power2.out",
          clearProps: "transform,opacity",
        },
      );
    });
    return () => mm.revert();
  }, [page, mode, id, calm]);
}
function Input({ spec, value, onChange }) {
  const [name, min, max, step] = spec;
  return (
    <label className="work-input">
      {name}
      <output>{fmt(value)}</output>
      <input
        aria-label={name}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(+e.target.value)}
        style={{ "--fill": (100 * (value - min)) / (max - min) + "%" }}
      />
    </label>
  );
}
function Bell({ width, finance }) {
  const motion = useGraphMotion();
  return (
    <svg
      ref={motion}
      viewBox="0 0 360 112"
      style={{ width: "100%", display: "block" }}
      role="img"
      aria-label="Profil illustratif de la densité normale. La zone violette correspond à l’intervalle choisi."
    >
      {Array.from({ length: 81 }, (_, i) => {
        const z = (i - 40) / 12;
        return (
          <g data-graph-mark="" key={i} fill={Math.abs(z) <= width ? "#8851dc" : "#ceced4"}>
            {Array.from(
              { length: Math.round(20 * Math.exp((-z * z) / 2)) },
              (_, j) => (
                <circle
                  key={j}
                  cx={180 + 4 * i - 160}
                  cy={84 - 4 * j}
                  r="1.55"
                />
              ),
            )}
          </g>
        );
      })}
      {[-1, 1].map((n) => (
        <path
          key={n}
          d={"M" + (180 + 48 * n * width) + " 5v83"}
          stroke="#6938bc"
          strokeDasharray="3 3"
        />
      ))}
      {[-3, -2, -1, 0, 1, 2, 3].map((z) => (
        <text
          key={z}
          x={180 + 48 * z}
          y="104"
          textAnchor="middle"
          fill="#606069"
          fontSize="12"
        >
          {finance ? fmt(z * 2) + " %" : 30 + 5 * z + " min"}
        </text>
      ))}
    </svg>
  );
}
export function Practice({ index }) {
  const lesson = workshops[index],
    { control, second, test } = lesson;
  const [x, X] = useState(control[4]),
    [w, W] = useState(second?.[4]),
    [phase, S] = useState(0),
    [feedback, F] = useState("");
  const [title, copy] = phase === 0 ? lesson.daily : lesson.finance;
  const [value, lines, why] = lesson.calc(x, phase === 1, w);
  const root = useRef(null);
  useEffect(() => {
    if (root.current.closest(".quiet")) return;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(root.current.querySelectorAll(".worked > *, .challenge"), {
        opacity: 0,
        y: 6,
        duration: 0.28,
        stagger: 0.05,
        ease: "power2.out",
        clearProps: "opacity,transform",
      });
    });
    return () => mm.revert();
  }, [phase]);
  return (
    <section ref={root} className="practice" aria-label={lesson.name}>
      <div className="phases">
        {["Au quotidien", "En finance", "À toi de jouer"].map((label, i) => (
          <button
            key={i}
            aria-pressed={i === phase}
            onClick={() => {
              S(i);
              F("");
            }}
          >
            <span>0{i + 1}</span>
            {label}
          </button>
        ))}
      </div>
      {phase < 2 ? (
        <div className="worked">
          <div>
            <h2>{title}</h2>
            <Explanation text={copy} />
            <p className="instruction">
              Déplace le curseur <em>{control[0]}</em>. Observe comment change
              le résultat <em>{lines[0]}</em>.
            </p>
            <Input spec={control} value={x} onChange={X} />
            {second && <Input spec={second} value={w} onChange={W} />}
          </div>
          <div className="paper">
            <div className="row">
              <span>
                Résultat · <strong>{lines[0]}</strong>
              </span>
              <button
                title="Revenir aux valeurs initiales"
                onClick={() => {
                  X(control[4]);
                  W(second?.[4]);
                }}
              >
                <RotateCcw />
              </button>
            </div>
            <output aria-live="polite">{value}</output>
            {index >= 14 ? (
              <ResponsePlot id={index} x={x} b={phase === 1} change={X} />
            ) : (
              <ConceptGraph
                index={index}
                x={x}
                w={w}
                finance={phase === 1}
                value={value}
              >
                {index === 0 && <Bell width={x} finance={phase === 1} />}
              </ConceptGraph>
            )}
            <h3>Étapes du calcul</h3>
            {lines.slice(1).map((l, i) => (
              <div className="step" key={i}>
                {l}
              </div>
            ))}
            <h3>Ce que le résultat signifie</h3>
            <Explanation text={why} />
          </div>
        </div>
      ) : (
        <div className="challenge">
          <Task q={test} />
          <form
            onSubmit={(e) => {
              e.preventDefault();
              const n = parse(e.target.elements.response.value);
              F(
                !Number.isFinite(n)
                  ? "Écris un nombre, une fraction ou un pourcentage."
                  : correct(n, e.target.elements.response.value, test)
                    ? "Exact. " + test[3]
                    : "Essaie encore. " + test[2],
              );
            }}
          >
            <input
              aria-label="Réponse à l’atelier"
              name="response"
              placeholder="Ta réponse"
              required
              onChange={() => F("")}
            />
            <button className="black">Vérifier</button>
          </form>
          <p role="status">{feedback}</p>
          <details>
            <summary>Dérouler le calcul</summary>
            <p>{test[3]}</p>
          </details>
        </div>
      )}
      <button
        className="nextStep"
        onClick={() => {
          S((phase + 1) % 3);
          F("");
          root.current.scrollIntoView({ block: "start" });
        }}
      >
        {
          ["Appliquer en finance", "Essayer sans aide", "Reprendre l’exemple"][
            phase
          ]
        }
        <ArrowRight />
      </button>
    </section>
  );
}
export function CourseBook({ chapters, go, lessons }) {
  const [i, I] = useState(0);
  const chapter = chapters[i - 1];
  return (
    <div className="course">
      <div className="jumpLinks">
        {[
          ["pratique", "Atelier guidé"],
          ["python", "Exercice Python"],
          ["diapos", "Notions par diapositive"],
          ["simuler", "Simulations"],
          ["minimum", "Portefeuille à cinq actifs"],
        ].map(([key, title]) => (
          <button
            key={key}
            onClick={() => {
              const node = document.getElementById(key);
              node.focus({ preventScroll: true });
              node.scrollIntoView();
            }}
          >
            {title}
          </button>
        ))}
      </div>
      <div className="courseHead" id="pratique" tabIndex={-1}>
        <h2>Choisir un atelier</h2>
        <select
          aria-label="Choisir un atelier"
          value={i}
          onChange={(e) => I(+e.target.value)}
        >
          {workshops.slice(7, 14).map((v, n) => (
            <option key={v.name} value={n}>
              {n + 1}. {v.name}
            </option>
          ))}
        </select>
      </div>
      <p className="conceptMeaning">
        <strong>{meaning[i + 7][0]}</strong> {meaning[i + 7][1]}
      </p>
      <Practice key={i} index={i + 7} />
      <article>
        <small>Du calcul au code</small>
        <h2>{chapter?.[0] || "La volatilité de deux actifs"}</h2>
        <p>
          {chapter?.[1] ||
            "Multiplie chaque volatilité par le poids de son actif. Appelle ces deux résultats x et y. Le terme 2ρxy tient compte des mouvements communs. La lettre ρ désigne la corrélation, entre −1 et +1."}
        </p>
        <p className="basicNote">
          Le bloc suivant est un extrait Python à lire. Les valeurs y sont
          fixes, même si tu modifies le curseur de l’atelier. <code>np</code>{" "}
          représente NumPy.
        </p>
        <PythonCode>
          {chapter?.[2] ||
            "x, y = 0.5 * 0.20, 0.5 * 0.20\nrho = 0\nvariance = x**2 + y**2 + 2*rho*x*y\nvolatilite = np.sqrt(variance)  # 0.1414 environ"}
        </PythonCode>
        <div id="python" tabIndex={-1}>
          <PythonExercise key={i} lessonId={i + 7} />
        </div>
        <button className="chip" onClick={() => go(i + 7)}>
          Leçon complète · {lessons[i + 7][0]}
          <ArrowRight />
        </button>
      </article>
      <div id="diapos" tabIndex={-1}>
        <Syllabus go={go} />
      </div>
      <div id="simuler" tabIndex={-1}>
        <Simulations />
      </div>
      <div id="minimum" tabIndex={-1}>
        <PortfolioCase go={go} />
      </div>
      <div className="chapterList">
        <h2>Les sept ateliers</h2>
        {workshops.slice(7, 14).map((v, n) => (
          <button
            key={n}
            className="entry"
            aria-current={i === n ? "step" : undefined}
            onClick={() => {
              I(n);
              window.scrollTo(0, 0);
            }}
          >
            <span>
              0{n + 1}　{v.name}
            </span>
            <ArrowRight />
          </button>
        ))}
      </div>
    </div>
  );
}
