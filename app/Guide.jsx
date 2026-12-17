import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Bookmark,
  NotebookPen,
  Compass,
  BookOpen,
  Waypoints,
  FlaskConical,
  CircleHelp,
  X,
} from "lucide-react";
import Graph from "./ConceptGraph";
import { workshops } from "./workshops.mjs";
import { parse } from "./math.mjs";

const steps = [
  [
    "Choisis ton point de départ",
    <>
      Tu peux quitter la visite à tout moment. Sur téléphone, sélectionne{" "}
      <em>Menu</em> en haut à gauche de l’écran pour afficher la navigation.
    </>,
  ],
  [
    "Essaie un graphique",
    <>
      Dans une leçon, ouvre l’onglet <em>Découvrir</em>, puis{" "}
      <em>Au quotidien</em>. Voici un exemple. Le parking contient 20 vélos.
      Chaque cercle plein représente un vélo rouge. Déplace le curseur{" "}
      <em>Vélos rouges</em> jusqu’à obtenir 50 %.
    </>,
  ],
  [
    "Passe du quotidien à la finance",
    <>
      Dans une leçon, sélectionne l’onglet <em>En finance</em>, juste après{" "}
      <em>Au quotidien</em>. Le curseur garde le nombre que tu as choisi. Seule
      la situation change.
    </>,
  ],
  [
    "Vérifie ton raisonnement",
    <>
      Dans une leçon, l’onglet <em>À toi de jouer</em> ouvre un exercice sans
      note. Pour cet essai, écris ta réponse puis sélectionne <em>Vérifier</em>.
    </>,
  ],
  [
    "Retrouve ce que tu as appris",
    <>
      En haut d’une leçon, sélectionne <em>Réviser</em> pour retrouver la
      formule et un exemple. Choisis <em>Tester mes acquis</em> pour répondre à
      trois questions. Le menu <em>Entraînement</em> propose aussi un diagnostic
      facultatif.
    </>,
  ],
  [
    "Dépose un support de cours",
    <>
      Dans le menu, ouvre <em>Mes cours</em>. En haut de la page, dans{" "}
      <em>Cours privés</em>, saisis les identifiants de ton compte autorisé,
      puis sélectionne <em>Se connecter</em>.
    </>,
  ],
  [
    "À toi de choisir",
    <>
      Dans le menu, ouvre <em>Aujourd’hui</em> pour retrouver ta dernière leçon
      et ton objectif. Choisis l’une des destinations ci-dessous ou sélectionne{" "}
      <em>Terminer</em> pour revenir à ta page. Le bouton <em>Guide</em> permet
      de refaire cette visite.
    </>,
  ],
];
const lastStep = steps.length - 1;

export default function Guide({ nav, go }) {
  const ref = useRef(null);
  const [index, set] = useState(0),
    [x, Xval] = useState(5),
    [reply, R] = useState(""),
    [seen, Seen] = useState(true);
  useEffect(() => {
    Seen(localStorage.getItem("axiome-guide") === "1");
  }, []);
  const done = () => {
    ref.current.close();
    Seen(true);
    localStorage.setItem("axiome-guide", "1");
  };
  function change(i) {
    set(i);
    ref.current.scrollTop = 0;
  }
  const [title, copy] = steps[index],
    finance = index === 2;
  const value = workshops[6].calc(x, finance)[0];
  useEffect(() => {
    if (ref.current.open)
      ref.current.querySelector("h2").focus({ preventScroll: true });
  }, [index]);
  return (
    <>
      <button
        className={"guideButton " + (seen ? "" : "first")}
        title="Guide de l’application"
        onClick={() => {
          set(0);
          Xval(5);
          R("");
          ref.current.showModal();
          ref.current.scrollTop = 0;
        }}
      >
        <CircleHelp />
        Guide
      </button>
      <dialog
        aria-labelledby="guideTitle"
        ref={ref}
        className="guide"
        data-lenis-prevent=""
        onCancel={(e) => {
          e.preventDefault();
          done();
        }}
      >
        <div className="row">
          <small>
            Visite guidée　{index + 1} / {steps.length}
          </small>
          <button aria-label="Fermer le guide" onClick={done}>
            <X />
          </button>
        </div>
        <div className="progressSteps" aria-hidden>
          {steps.map((s, i) => (
            <span key={i} className={index >= i ? "past" : ""} />
          ))}
        </div>
        <div key={index}>
          <h2 tabIndex="-1" id="guideTitle">
            {title}
          </h2>
          <p>{copy}</p>
          {index === 0 && (
            <div className="guideMap">
              {[
                [
                  Compass,
                  "Explorer",
                  "Cherche une notion ou un symbole avec Ctrl K.",
                ],
                [
                  Waypoints,
                  "Carte des connaissances",
                  "Identifie les bases utiles avant une leçon.",
                ],
                [
                  BookOpen,
                  "Mes cours",
                  "Passe des situations concrètes aux exercices NumPy.",
                ],
                [
                  FlaskConical,
                  "Laboratoires",
                  "Compare les lois normale et binomiale.",
                ],
              ].map(([Icon, name, detail]) => (
                <div key={name}>
                  <Icon />
                  <div>
                    <strong>
                      <em>{name}</em>
                    </strong>
                    <p>{detail}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
          {(index === 1 || finance) && (
            <div className="tryGuide">
              {finance && (
                <p>
                  <strong>Dans cet exemple</strong>, chaque cercle représente
                  une journée de Bourse. Un cercle plein indique que le cours a
                  augmenté ce jour-là. Le graphique indique {x} jours de hausse
                  sur 20, soit {value}.
                </p>
              )}
              <label className="work-input">
                {finance ? "Jours de hausse" : "Vélos rouges"} · {x} / 20
                <output aria-live="polite">{value}</output>
                <input
                  aria-label={finance ? "Jours de hausse" : "Vélos rouges"}
                  type="range"
                  min="0"
                  max="20"
                  value={x}
                  style={{ "--fill": x * 5 + "%" }}
                  onChange={(e) => Xval(+e.target.value)}
                />
              </label>
              <Graph index={6} x={x} finance={finance} value={value} />
              <p>
                {finance
                  ? "Une hausse de plus ajoute cinq points de pourcentage. Cette fréquence décrit le passé."
                  : x === 10
                    ? "Exact. Dix sur vingt, c’est la moitié."
                    : "Essaie de remplir une rangée entière sur deux."}
              </p>
            </div>
          )}
          {index === 3 && (
            <>
              <p>
                <strong>Question</strong>　Sur vingt séances de Bourse, huit se
                terminent en hausse. Quel pourcentage des séances se termine en
                hausse ?
              </p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const n = parse(e.target.elements.trial.value);
                  R(
                    Math.abs(n - 0.4) < 0.00001
                      ? "Exact. 8 / 20 = 0,4 = 40 %."
                      : "Divise le nombre de hausses par le nombre de séances. Essaie une fraction ou un pourcentage.",
                  );
                }}
              >
                <input
                  required
                  name="trial"
                  aria-label="Réponse du guide"
                  placeholder="Ta réponse"
                />
                <button className="black">Vérifier</button>
              </form>
              <p role="status">{reply}</p>
              <details>
                <summary>Voir le calcul</summary>
                <p>
                  Une séance représente 1 / 20, soit 5 %. Huit séances
                  représentent donc 8 × 5 %, soit 40 %.
                </p>
              </details>
            </>
          )}
          {index === 4 && (
            <div className="guideMap">
              <div>
                <Bookmark />
                <div>
                  <strong>
                    <em>Favoris</em>
                  </strong>
                  <p>
                    Sélectionne le bouton <em>Favori</em> près du titre. Le
                    marque-page se remplit et la leçon apparaît dans{" "}
                    <em>Favoris</em>.
                  </p>
                </div>
              </div>
              <div>
                <NotebookPen />
                <div>
                  <strong>
                    <em>Mes notes</em>
                  </strong>
                  <p>
                    Sélectionne <em>Ajouter une note</em> près du titre et écris
                    dans le panneau. Le menu <em>Carnet d’erreurs</em> rassemble
                    les questions à revoir.
                  </p>
                </div>
              </div>
              <p>
                Ta progression reste dans ce navigateur. Ouvre{" "}
                <em>Préférences</em> pour exporter ou importer ta sauvegarde.
              </p>
            </div>
          )}
          {index === lastStep - 1 && (
            <ol className="uploadGuide">
              <li>
                Dans le champ <em>Support à importer</em>, choisis un fichier
                de 6 Mo maximum, puis sélectionne <em>Déposer le support</em>.
                Les formats acceptés sont indiqués sous le champ.
              </li>
              <li>
                Consulte <em>Suivi des imports</em>, sous le formulaire, pour
                voir si ton support est en attente, en cours de création ou à
                vérifier.
              </li>
              <li>
                Une fois la leçon vérifiée, ouvre son titre dans{" "}
                <em>Leçons publiées</em>, sous le suivi. L’accès reste privé.
              </li>
            </ol>
          )}
          {index === lastStep &&
            [
              ["Découvrir les fractions", () => go(6)],
              ["Ouvrir mes cours", () => nav(4)],
              ["Choisir un diagnostic", () => nav(5)],
            ].map(([s, action]) => (
              <button
                key={s}
                className="entry"
                onClick={() => {
                  done();
                  action();
                }}
              >
                {s}
                <ArrowRight />
              </button>
            ))}
        </div>
        <div className="guideFoot">
          <button onClick={() => (index ? change(index - 1) : done())}>
            {index ? "Précédent" : "Passer la visite"}
          </button>
          <button
            className="black"
            onClick={() => (index === lastStep ? done() : change(index + 1))}
          >
            {index === lastStep ? "Terminer" : "Suivant"}
            <ArrowRight />
          </button>
        </div>
      </dialog>
    </>
  );
}
