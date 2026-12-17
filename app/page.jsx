"use client";
import { useState, useEffect, useRef } from "react";
import {
  PanelLeft,
  Sun,
  Compass,
  Waypoints,
  FlaskConical,
  BookOpen,
  Dumbbell,
  Library,
  Bookmark,
  NotebookPen,
  Settings2,
  ChevronRight,
  ChevronDown,
  Search,
  ArrowRight,
  GraduationCap,
  RefreshCw,
  ListChecks,
  X,
  Check,
  ChartNoAxesColumn,
  NotebookTabs,
} from "lucide-react";
import katex from "katex";
import {
  lessons as L,
  states,
  status,
  reference,
  code,
  meaning,
  workshops,
  domains,
} from "./curriculum/index.mjs";
import { Explore } from "./Explore";
import { Practice, CourseBook, useMotion } from "./Practice";
import PythonExercise from "./PythonExercise";
import { PythonCode } from "./PythonCode";
import PrivateCourses from "./PrivateCourses";
import { pythonExercises } from "./curriculum/python-exercises.mjs";
import { parse } from "./math.mjs";
import Lab from "./Lab";
import { symbols } from "./curriculum/symbols.mjs";
import Guide from "./Guide";
import {
  PageIntro,
  ByDomain,
  Task,
  ModeInfo,
  Explanation,
  Answer,
} from "./Context";
import { correct } from "./curriculum/core.mjs";
const pages = [
  "Aujourd’hui",
  "Explorer",
  "Carte des connaissances",
  "Laboratoires",
  "Mes cours",
  "Entraînement",
  "Références",
  "Favoris",
  "Mes notes",
  "Carnet d’erreurs",
  "Préférences",
  "Recherche",
  "Leçon",
  "Diagnostic",
];
const icons = [
  Sun,
  Compass,
  Waypoints,
  FlaskConical,
  BookOpen,
  Dumbbell,
  Library,
  Bookmark,
  NotebookPen,
  NotebookTabs,
  Settings2,
];
const modes = ["Découvrir", "Réviser", "Tester mes acquis"];
const clean = (s) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase();
const formula = (i) => (
  <div className="formulaBlock">
    <div
      className="formula"
      dangerouslySetInnerHTML={{
        __html: katex.renderToString(L[i][4], { throwOnError: false }),
      }}
    />
    <details className="notation">
      <summary>Que signifient les symboles ?</summary>
      <Explanation text={symbols[i]} />
    </details>
  </div>
);
function Quiz({ i, record, diagnostic = false, go, offset = 0 }) {
  const [start] = useState(offset),
    [step, S] = useState(offset),
    [feedback, F] = useState(""),
    [hint, H] = useState(false),
    [score, C] = useState(0),
    [miss, M] = useState(false);
  const qs = L[i][9],
    q = qs[step],
    next = () => {
      S(step + 1);
      F("");
      H(false);
    };
  if (!q)
    return (
      <article>
        <h2>
          {score} / {qs.length - start} réponses correctes sans aide dès le
          premier essai{start > 0 ? " dans cette session" : ""}
        </h2>
        <p>
          {score === 3 && !diagnostic
            ? "Maîtrise vérifiée."
            : score === qs.length - start
              ? "Diagnostic terminé. Tu peux maintenant essayer le test de la leçon."
              : "Relis la méthode et les exemples, puis recommence le test."}
        </p>
        <button className="black" onClick={() => go(i, 1)}>
          Réviser la notion
        </button>
      </article>
    );
  const pre = L[i][8][0];
  return (
    <article>
      <small>
        {diagnostic ? "Diagnostic" : "Exercice"} · {step + 1} / 3
      </small>
      <Task q={q} />
      <form
        key={step}
        onSubmit={(e) => {
          e.preventDefault();
          const v = parse(e.target.elements.answer.value);
          if (!Number.isFinite(v))
            return F("Saisis un nombre, une fraction ou un pourcentage.");
          const ok = correct(v, e.target.elements.answer.value, q);
          if (ok && !miss) C(score + 1);
          F(ok ? "Réponse correcte. " + q[3] : "Réponse incorrecte. " + q[2]);
          record(
            ok,
            step,
            ok && step === 2 && score === 2 && !miss && !diagnostic,
          );
          if (!ok) M(true);
        }}
      >
        {!feedback.startsWith("Réponse correcte") && (
          <>
            <input
              name="answer"
              placeholder="Ta réponse"
              aria-label="Ta réponse"
              required
            />
            <button className="black">Vérifier</button>
          </>
        )}
      </form>
      <p role="status">{feedback}</p>
      {!diagnostic && !feedback && (
        <button
          onClick={() => {
            H(!hint);
            M(true);
          }}
        >
          Indice
        </button>
      )}
      {hint && <p>{q[2]}</p>}
      {(miss || feedback.startsWith("Réponse correcte")) && feedback && (
        <>
          <button
            className="black"
            onClick={() => {
              M(false);
              next();
            }}
          >
            {feedback.startsWith("Réponse correcte")
              ? "Continuer"
              : "Passer cette question"}{" "}
            <ArrowRight />
          </button>
          {miss && !feedback.startsWith("Réponse correcte") && pre != null && (
            <button onClick={() => go(pre, diagnostic ? 3 : 1)}>
              Revoir {L[pre][0]}
            </button>
          )}
          {miss && !feedback.startsWith("Réponse correcte") && (
            <details>
              <summary>Voir la correction</summary>
              {q[3]}
            </details>
          )}
        </>
      )}
    </article>
  );
}
const chapters = [
  [
    "04–11 · Tableaux et produit matriciel",
    "Une tranche A[5:8] partage la mémoire du tableau. Utilise .copy() pour isoler les modifications. Avec deux matrices 2 × 2 de uns, chaque case du produit ligne par colonne vaut 1 × 1 + 1 × 1 = 2. Le produit terme à terme donne 1.",
    "A @ A   # produit matriciel\nA * A   # terme à terme",
    6,
  ],
  [
    "13–16 · Axes et covariance",
    "Sur une matrice jours × actifs, axis=0 réduit les jours et conserve les actifs. Avec D diagonale des volatilités et C matrice des corrélations, chaque covariance vaut σᵢ Cᵢⱼ σⱼ. Les poids w donnent la volatilité suivante.",
    "cov = D @ C @ D\nvol = np.sqrt(w @ cov @ w)",
    2,
  ],
  [
    "17 · Masques booléens",
    "Pour [−1, 0, 3], une seule valeur est strictement positive. Chaque vrai compte pour 1. Sur une matrice, len(A) seul compte les lignes.",
    "(A > 0).sum()",
    4,
  ],
  [
    "18 · Marches aléatoires",
    "La boucle originale réutilise la même liste et la position précédente. Réinitialise les deux à chaque trajectoire. Ici, chaque colonne contient ses propres pas. La première ligne est déjà le premier déplacement.",
    "rng = np.random.default_rng(42)\npas = rng.choice([-1, 1], (1000, 5000))\nmarche = pas.cumsum(axis=0)",
    4,
  ],
  [
    "19 · Vingt actifs",
    "Pour 250 jours indépendants de même loi, divise la moyenne annuelle par 250 et la volatilité par √250. Normalise les inverses des volatilités positives. Le script s’arrête à la variance. Voici la correction.",
    "w = (1/vol) / (1/vol).sum()\nC = np.corrcoef(time_series, rowvar=False)\nrisque = np.sqrt(w @ D @ C @ D @ w)",
    0,
  ],
  [
    "Complément · Variance minimale",
    "Résous le système avec un vecteur de uns, puis normalise. Cette solution suppose une covariance définie positive et autorise les poids négatifs. Le ratio de Sharpe rapporte le rendement excédentaire au risque. Ici le taux sans risque est nul.",
    "u = np.linalg.solve(cov, np.ones(5))\nw = u / u.sum()\nsharpe = (w @ ret) / np.sqrt(w @ cov @ w)",
    2,
  ],
];
export default function App() {
  const [page, P] = useState(12),
    [id, I] = useState(0),
    [mode, U] = useState(0),
    [side, B] = useState(false),
    [data, D] = useState({}),
    [query, Q] = useState(""),
    [filter, T] = useState(""),
    [panel, A] = useState(null),
    [ready, Y] = useState(false),
    [lab, V] = useState(0),
    [focus, G] = useState(0);
  const [calm, setCalm] = useState(false);
  useMotion(page, mode, id, calm);
  const file = useRef(null);
  useEffect(() => {
    try {
      const d = JSON.parse(localStorage.axiome || "{}");
      setCalm(localStorage.getItem("axiome-reading") === "on");
      D(d);
      I(d.last || 0);
    } catch {}
    const privateEntry = new URLSearchParams(window.location.search);
    if (privateEntry.has("cours") || privateEntry.has("recuperation") || privateEntry.has("traitement") || window.location.hash === "#cours-prives") {
      P(4);
    }
    Y(true);
    function key(e) {
      if (document.querySelector(".guide[open]")) return;
      if ((e.ctrlKey || e.metaKey) && e.key === "k") {
        e.preventDefault();
        P(11);
        Q("");
        T("");
        B(false);
        A(null);
      }
      if (e.key === "Escape") {
        A(null);
        B(false);
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  useEffect(() => {
    if (ready) localStorage.axiome = JSON.stringify(data);
  }, [ready, data]);
  const save = (obj) => D((d) => ({ ...d, ...obj })),
    item = (i) => data[i] || {},
    update = (i, obj) => save({ [i]: { ...item(i), ...obj } });
  function nav(p) {
    P(p);
    Q("");
    T("");
    A(null);
    if (innerWidth < 960) B(false);
    window.scrollTo(0, 0);
  }
  function go(i, u = 0) {
    I(i);
    U(u);
    nav(u === 3 ? 13 : 12);
    save({ last: i, [i]: { ...item(i), state: item(i).state || 1 } });
  }
  const [title, domain, en, desc, , body, example, error, pre, , python] =
      L[id],
    cur = item(id),
    lesson = page === 12;
  const note = (i) => (
    <textarea
      aria-label="Notes personnelles"
      placeholder="Écris ta note…"
      value={item(i).note || ""}
      onChange={(e) => update(i, { note: e.target.value })}
    />
  );
  const link = (i, u = 0) => (
    <button key={i} className="entry" onClick={() => go(i, u)}>
      <span>
        {L[i][0]}
        <small>
          {code(i)} · {reference(i)} · {states[item(i).state || 0]}
        </small>
      </span>
      <ArrowRight />
    </button>
  );
  const record = (ok, k, verified) =>
    update(id, {
      state: verified ? 4 : ok ? cur.state : 2,
      attempts: (cur.attempts || 0) + 1,
      errors: ok ? cur.errors : [...new Set([...(cur.errors || []), k])],
      diag: page === 13 ? (k + 1) % 3 : cur.diag,
    });
  const list = L.map((v, i) => i).filter(
    (i) =>
      (!query ||
        clean(
          L[i].flat(3).join(" ") +
            " " +
            meaning[i].join(" ") +
            " " +
            workshops[i].finance.join(" ") +
            " " +
            reference(i) +
            " " +
            (item(i).note || "") +
            ([0, 2].includes(i) ? " sigma" : ""),
        ).includes(clean(query))) &&
      (!filter ||
        [L[i][1], states[item(i).state || 0], status(i)].includes(filter)),
  );
  return (
    <div className={"shell" + (side ? " flip" : "") + (calm ? " quiet" : "")}>
      <nav>
        <div className="brand">
          <svg width="32" height="30" viewBox="0 0 32 30" fill="currentColor">
            <path d="M0 28 14 2h5L5 28zm8 0L20.5 5l2.5 5-10 18zm8 0 8.5-15.5L32 28h-5.5L24.4 24l-2.2 4z" />
          </svg>
          AXIOME
          <button className="mobile" onClick={() => B(false)}>
            <X />
          </button>
        </div>
        {icons.map((Icon, i) => (
          <div key={i}>
            {[0, 4, 7].includes(i) && (
              <h5>
                {{ 0: "Navigation", 4: "Apprentissage", 7: "Personnel" }[i]}
              </h5>
            )}
            <button
              onClick={() => nav(i)}
              className={(lesson ? 1 : page) === i ? "active" : ""}
            >
              <Icon />
              {pages[i]}
            </button>
          </div>
        ))}
        <div className="local">
          <div className="avatar">A</div>
          <div>
            Mon espace<small>Sur cet appareil</small>
          </div>
        </div>
      </nav>
      {side && (
        <button
          className="shade"
          aria-label="Fermer"
          onClick={() => B(false)}
        />
      )}
      <main>
        <header>
          <button title="Menu" onClick={() => B(!side)}>
            <PanelLeft />
          </button>
          <span className="divider" />
          {lesson ? (
            <>
              <button className="breadcrumbLink" onClick={() => nav(1)}>Explorer</button>
              <ChevronRight className="breadcrumbArrow" />
              <button
                className="breadcrumbLink"
                onClick={() => {
                  nav(1);
                  T(domain);
                }}
              >
                {domain}
              </button>
              <ChevronRight className="breadcrumbArrow" />
              <span className="headerTitle">{title}</span>
            </>
          ) : (
            <span className="headerTitle">{pages[page]}</span>
          )}
          <button
            className="search"
            aria-label="Rechercher"
            onClick={() => nav(11)}
          >
            <Search />
            <span>Rechercher</span>
            <kbd>Ctrl K</kbd>
          </button>
          <Guide nav={nav} go={go} />
        </header>
        <div className="wrap">
          {lesson ? (
            <>
              <div className="row meta">
                <span className="eyebrow">
                  <span className="dot" />
                  {domain}
                </span>
                <span className="ref">
                  /　{code(id)} · {reference(id)}
                </span>
                <div className="actions">
                  <button title="Ajouter une note" onClick={() => A("note")}>
                    <NotebookPen />
                    <span>Ajouter une note</span>
                  </button>
                  <button
                    title="Favori"
                    aria-pressed={!!cur.fav}
                    onClick={() => update(id, { fav: !cur.fav })}
                  >
                    <Bookmark fill={cur.fav ? "currentColor" : "none"} />
                    <span>Favori</span>
                  </button>
                </div>
              </div>
              <h1>{title}</h1>
              {mode !== 2 && (
                <div className="desc">
                  <h2>{meaning[id][0]}</h2>
                  <Explanation text={meaning[id][1]} />
                </div>
              )}
              <div className="tabs">
                {modes.map((t, i) => {
                  const Icon = [BookOpen, RefreshCw, ListChecks][i];
                  return (
                    <button
                      key={i}
                      className={mode === i ? "selected" : ""}
                      aria-pressed={mode === i}
                      onClick={() => go(id, i)}
                    >
                      <Icon />
                      {t}
                    </button>
                  );
                })}
                <select
                  aria-label="État de progression"
                  value={cur.state || 0}
                  onChange={(e) => update(id, { state: +e.target.value })}
                >
                  {states.map((s, i) => (
                    <option key={i} disabled={i === 4} value={i}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              <ModeInfo mode={mode} />
              {mode === 2 ? (
                <Quiz key={id} {...{ record, go }} i={id} />
              ) : (
                <>
                  {!mode && pre.length > 0 && (
                    <details className="basicNote" key={"base" + id}>
                      <summary>
                        Les bases à connaître · {pre.length}{" "}
                        {pre.length === 1 ? "notion" : "notions"}
                      </summary>
                      {pre.map((i) => (
                        <div key={i}>
                          <p>
                            <strong className="term">{L[i][0]}</strong>{" "}
                            {meaning[i][1]}
                          </p>
                          <button className="chip" onClick={() => A(i)}>
                            Voir un exemple <ChevronRight />
                          </button>
                        </div>
                      ))}
                    </details>
                  )}
                  {!mode && <Practice key={id} index={id} />}
                  {!mode && id < 2 && (
                    <>
                      <h2>Explorer la distribution</h2>
                      <Lab key={id} bin={id === 1} />
                    </>
                  )}
                  <article>
                    <small>
                      {reference(id)} · {en}
                    </small>
                    <h2>{mode ? "À retenir" : "La méthode de calcul"}</h2>
                    {body
                      .split("|")
                      .slice(mode && id < 2 ? 1 : 0)
                      .map((p) => (
                        <Explanation key={p} text={p} />
                      ))}
                    {formula(id)}
                    <h3>Exemple résolu</h3>
                    {workshops[id].sample ? (
                      <Answer q={workshops[id].sample} />
                    ) : (
                      <Explanation text={example} />
                    )}
                    <h3>Erreur fréquente</h3>
                    <p>{error}</p>
                    <h3>Lire le calcul en Python</h3>
                    <p className="basicNote">
                      Ce code illustre la méthode. <code>np</code> désigne la
                      bibliothèque NumPy. Le
                      texte après <code>#</code> est un commentaire.
                    </p>
                    <PythonCode>{python}</PythonCode>
                    {pythonExercises[id] && <PythonExercise key={id} lessonId={id} />}
                    {pre.length > 0 && <h3>Prérequis</h3>}
                    {pre.map((i) => (
                      <button className="chip" key={i} onClick={() => A(i)}>
                        {L[i][0]} <ChevronRight />
                      </button>
                    ))}
                    <p>
                      <button className="black" onClick={() => go(id, 2)}>
                        Tester mes acquis <ArrowRight />
                      </button>
                    </p>
                  </article>
                </>
              )}
            </>
          ) : (
            <>
              <h1>{page === 13 ? "Diagnostic · " + title : pages[page]}</h1>
              <PageIntro page={page} />
              {page === 0 && (
                <article>
                  <h2>Dernière leçon</h2>
                  {link(id)}
                  <h2>Mon objectif</h2>
                  <textarea
                    aria-label="Mon objectif"
                    value={data.goal || ""}
                    placeholder="Que souhaites-tu comprendre ?"
                    onChange={(e) => save({ goal: e.target.value })}
                  />
                  <h2>À réviser</h2>
                  {!L.some((_, i) => item(i).state === 2) && (
                    <p>
                      Aucune leçon ne porte actuellement le statut{" "}
                      <em>À réviser</em>.
                    </p>
                  )}
                  {L.map((_, i) => item(i).state === 2 && link(i, 1))}
                  <button className="black" onClick={() => nav(5)}>
                    Choisir un exercice
                  </button>
                </article>
              )}
              {[1, 11].includes(page) && (
                <>
                  <div className="tools">
                    <input
                      autoFocus
                      aria-label="Rechercher"
                      placeholder="Notion, symbole, fonction Python…"
                      value={query}
                      onChange={(e) => Q(e.target.value)}
                    />
                    <select
                      aria-label="Filtrer les notions"
                      value={filter}
                      onChange={(e) => T(e.target.value)}
                    >
                      <option value="">Tous les filtres</option>
                      {[
                        ...new Set([
                          ...domains.slice(1),
                          ...states,
                          ...L.map((_, i) => status(i)),
                        ]),
                      ].map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </div>
                  <Explore {...{ list, filter, query, link, go }} select={T} />
                  {!list.length && <p>Aucune notion trouvée.</p>}
                </>
              )}
              {page === 2 && (
                <article>
                  <select
                    aria-label="Choisir une notion"
                    value={focus}
                    onChange={(e) => G(+e.target.value)}
                  >
                    {L.map((v, i) => (
                      <option key={i} value={i}>
                        {v[0]}
                      </option>
                    ))}
                  </select>
                  {[
                    L[focus][8],
                    [focus],
                    L.map((v, i) => i).filter((i) => L[i][8].includes(focus)),
                  ].map((group, k) => (
                    <div key={k}>
                      <h2>
                        {
                          [
                            "Bases utiles",
                            "Notion sélectionnée",
                            "Leçons qui utilisent cette notion",
                          ][k]
                        }
                      </h2>
                      {group.map((i) =>
                        k === 1 ? (
                          link(i)
                        ) : (
                          <button
                            className="entry"
                            key={i}
                            onClick={() => G(i)}
                          >
                            {L[i][0]} · {states[item(i).state || 0]}{" "}
                            <Waypoints />
                          </button>
                        ),
                      )}
                      {!group.length &&
                        (k === 0
                          ? "Tu peux commencer directement ici."
                          : "Aucune leçon supplémentaire reliée à cette notion.")}
                    </div>
                  ))}
                </article>
              )}
              {page === 3 && (
                <>
                  <div className="tabs">
                    {["Normale", "Binomiale", "Comparer"].map((s, i) => (
                      <button
                        className={lab === i ? "selected" : ""}
                        key={s}
                        onClick={() => V(i)}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                  {lab !== 1 && <Lab />}
                  {lab !== 0 && <Lab bin />}
                </>
              )}
              {page === 4 && (
                <>
                  <PrivateCourses />
                  <CourseBook chapters={chapters} lessons={L} go={go} />
                </>
              )}
              {page === 5 && (
                <>
                  <ByDomain
                    render={(l, i) => (
                      <div className="row train" key={i}>
                        {link(i, 2)}
                        <button className="chip" onClick={() => go(i, 3)}>
                          {item(i).diag
                            ? "Reprendre le diagnostic"
                            : "Diagnostic"}
                        </button>
                      </div>
                    )}
                  />
                </>
              )}
              {page === 13 && (
                <Quiz
                  key={id}
                  i={id}
                  {...{ go, record }}
                  diagnostic
                  offset={cur.diag || 0}
                />
              )}
              {page === 6 && (
                <ByDomain
                  render={(l, i) => (
                    <details key={i}>
                      <summary>
                        {l[0]} · {l[2]}
                      </summary>
                      <p>{meaning[i][1]}</p>
                      {formula(i)}
                      <p>{l[5].split("|")[0]}</p>
                      {link(i, 1)}
                    </details>
                  )}
                />
              )}
              {[7, 8, 9].includes(page) && (
                <>
                  {!list.some(
                    (i) => item(i)[["fav", "note", "errors"][page - 7]],
                  ) && (
                    <>
                      <p>
                        {
                          [
                            "Aucune leçon ajoutée aux favoris.",
                            "Tu n’as pas encore écrit de note.",
                            "Aucune réponse incorrecte enregistrée.",
                          ][page - 7]
                        }
                      </p>
                      <button
                        className="black"
                        onClick={() => nav(page === 9 ? 5 : 1)}
                      >
                        {page === 9
                          ? "Ouvrir Entraînement"
                          : "Explorer les leçons"}
                      </button>
                    </>
                  )}
                  {list.map(
                    (i) =>
                      item(i)[["fav", "note", "errors"][page - 7]] && (
                        <div key={i}>
                          {link(i)}
                          {page === 8
                            ? note(i)
                            : page === 9 &&
                              item(i).errors.map((k) => (
                                <details key={k}>
                                  <summary>{L[i][9][k][0]}</summary>
                                  <p>{L[i][9][k][3]}</p>
                                  <button onClick={() => go(i, 2)}>
                                    Recommencer le test
                                  </button>
                                </details>
                              ))}
                        </div>
                      ),
                  )}
                </>
              )}
              {page === 10 && (
                <article>
                  <h2>Confort de lecture</h2>
                  <label className="readingOption">
                    <input
                      type="checkbox"
                      checked={calm}
                      onChange={(e) => {
                        setCalm(e.target.checked);
                        localStorage.setItem(
                          "axiome-reading",
                          e.target.checked ? "on" : "off",
                        );
                      }}
                    />{" "}
                    Lecture simplifiée
                  </label>
                  <p>
                    Cette option désactive les animations et le défilement
                    lissé. Dans les ateliers, la situation, les réglages et le
                    graphique se suivent dans une seule colonne.
                  </p>
                  <h2>Sauvegarde de la progression</h2>
                  <p>
                    Sélectionne <em>Exporter ma progression</em> pour
                    télécharger un fichier JSON avec tes notes, favoris,
                    objectifs et résultats. <em>Importer une sauvegarde</em>{" "}
                    remplace les données actuelles après confirmation.
                  </p>
                  <a
                    download="axiome.json"
                    href={
                      "data:application/json;charset=utf-8," +
                      encodeURIComponent(JSON.stringify(data))
                    }
                  >
                    Exporter ma progression
                  </a>
                  <p>
                    <button
                      className="black"
                      onClick={() => file.current.click()}
                    >
                      Importer une sauvegarde
                    </button>
                  </p>
                  <input
                    hidden
                    type="file"
                    accept=".json"
                    ref={file}
                    onChange={async (e) => {
                      try {
                        const d = JSON.parse(await e.target.files[0].text());
                        if (
                          !d ||
                          Array.isArray(d) ||
                          typeof d !== "object" ||
                          !L[d.last ?? 0] ||
                          Object.keys(d).some(
                            (k) =>
                              ![
                                "last",
                                "goal",
                                ...L.map((_, i) => String(i)),
                              ].includes(k),
                          ) ||
                          L.some(
                            (l, i) =>
                              d[i] &&
                              (!Number.isInteger(d[i].state) ||
                                !states[d[i].state] ||
                                d[i].errors?.some((k) => !l[9][k])),
                          )
                        )
                          throw Error();
                        if (confirm("Remplacer les données locales ?")) {
                          D(d);
                          I(d.last || 0);
                          nav(0);
                        }
                      } catch {
                        alert("Fichier invalide");
                      }
                    }}
                  />
                </article>
              )}
            </>
          )}
        </div>
      </main>
      {panel !== null && (
        <>
          <button
            aria-label="Fermer"
            className="back"
            onClick={() => A(null)}
          />
          <div className="drawer">
            <button title="Fermer" onClick={() => A(null)}>
              <X />
            </button>
            {panel === "note" ? (
              <>
                <h2>{title}</h2>
                <p>
                  Ta note est enregistrée pendant que tu écris. Pour la relire,
                  ouvre <em>Mes notes</em> dans le menu.
                </p>
                {note(id)}
              </>
            ) : (
              <>
                <h2>{L[panel][0]}</h2>
                <p>{meaning[panel][1]}</p>
                <h3>Méthode</h3>
                <Explanation text={L[panel][5].split("|").join(" ")} />
                {formula(panel)}
                <h3>Exemple résolu</h3>
                {workshops[panel].sample ? (
                  <Answer q={workshops[panel].sample} />
                ) : (
                  <p>{L[panel][6]}</p>
                )}
                {link(panel)}
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}
