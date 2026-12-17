import { useState } from "react";
import { domains, lessons } from "./curriculum/index.mjs";

const guidance = [
  <>
    Retrouve ici ta dernière leçon. Écris ton objectif dans le champ{" "}
    <em>Mon objectif</em>. Le texte est enregistré pendant que tu écris.
  </>,
  <>
    Choisis un domaine pour voir ses leçons. Pour retrouver les exercices de{" "}
    <em>Lecture 2</em>, sélectionne <em>Voir uniquement le cours</em>.
  </>,
  <>
    Choisis une notion dans la liste. Sélectionne une base ou une application
    pour la placer au centre de la carte. Pour lire la leçon, sélectionne son
    titre sous <em>Notion sélectionnée</em>.
  </>,
  <>
    Sélectionne <em>Normale</em> pour étudier une mesure continue ou{" "}
    <em>Binomiale</em> pour compter des succès. Dans <em>Comparer</em>, les deux
    graphiques s’affichent l’un sous l’autre. Chaque graphique a ses propres
    réglages.
  </>,
  <>
    Pour déposer un support ou retrouver une leçon importée, va à la section{" "}
    <em>Cours privés</em> en haut de cette page. Plus bas, les ateliers
    reprennent le support <em>Lecture 2</em> avec NumPy, une bibliothèque de
    calcul en Python.
  </>,
  <>
    Sélectionne le nom d’une leçon pour lancer un test de trois questions. Tu
    peux aussi choisir <em>Diagnostic</em> pour repérer les bases à revoir. Le
    diagnostic reste facultatif et ne valide pas la maîtrise.
  </>,
  <>
    Choisis une notion pour lire sa définition en français, son nom en anglais
    et sa formule. Ouvre ensuite la leçon pour retrouver un exemple résolu.
  </>,
  <>
    Pour ajouter une leçon ici, utilise le bouton <em>Favori</em> près de son
    titre. Sélectionne à nouveau ce bouton pour la retirer de cette liste.
  </>,
  <>
    Dans une leçon, sélectionne <em>Ajouter une note</em> près du titre. Tu peux
    modifier tes notes directement ici. Elles sont enregistrées dans ce
    navigateur.
  </>,
  <>
    Cette page garde les questions auxquelles tu as répondu incorrectement
    pendant un test ou un diagnostic. Sélectionne la question pour lire sa
    correction. Le bouton <em>Recommencer le test</em> reprend les trois
    questions de la leçon.
  </>,
  <>
    Tu peux adapter la lecture et sauvegarder tes données. Les réglages de
    lecture s’appliquent à ce navigateur.
  </>,
  <>
    Écris le nom d’une notion, un symbole ou une fonction Python dans le champ{" "}
    <em>Rechercher</em>. Sélectionne un résultat pour ouvrir sa leçon.
  </>,
  null,
  <>
    Ce diagnostic comporte trois questions. Tu peux le quitter après une réponse
    et le reprendre depuis <em>Entraînement</em>. Une réponse incorrecte fait
    apparaître la leçon dans <em>À réviser</em>.
  </>,
];
export function PageIntro({ page }) {
  return <p className="pageIntro">{guidance[page]}</p>;
}
export function Explanation({ text }) {
  return (
    <>
      {text
        .split(/(?<=[.!?])\s+(?=[A-ZÀÉÈÎÇÙÔÀ])/u)
        .reduce((acc, s, i) => {
          if (i % 2 === 0) acc.push(s);
          else acc[acc.length - 1] += " " + s;
          return acc;
        }, [])
        .map((s, k) => (
          <p key={k}>{s}</p>
        ))}
    </>
  );
}
export function Task({ q }) {
  const [story, setting, request] = q[0].split("\n");
  return (
    <div className="taskText">
      {setting ? (
        <>
          <p>{story}</p>
          <p>
            <strong>Donnée à utiliser</strong>　{setting}
          </p>
          <h2>{request}</h2>
        </>
      ) : (
        <h2>{story}</h2>
      )}
      <p className="format">
        {q[4] === "%"
          ? "Réponds en pourcentage. Écris le signe % pour éviter toute ambiguïté."
          : q[4] === "€"
            ? "Écris le montant en euros sans le symbole €."
            : "Écris un nombre, une fraction ou un pourcentage. Tu peux utiliser une virgule ou un point pour les décimales."}{" "}
        {q.length > 4 ? "Si nécessaire, arrondis à trois décimales." : ""}
      </p>
    </div>
  );
}
export function Answer({ q }) {
  return (
    <div className="exampleText">
      <Explanation text={q[0].split("\n")[0]} />
      {q[0].includes("\n") && (
        <p>
          <strong>{q[0].split("\n")[1]}</strong>
        </p>
      )}
      <h4>Calcul</h4>
      <p>{q[3]}</p>
    </div>
  );
}
export function ByDomain({ render }) {
  const [d, select] = useState(0);
  return (
    <>
      <label className="domainPick">
        Domaine{" "}
        <select value={d} onChange={(e) => select(+e.target.value)}>
          <option value="0">Tous les domaines</option>
          {domains.slice(1).map((s, i) => (
            <option key={s} value={i + 1}>
              {s}
            </option>
          ))}
        </select>
      </label>
      {domains.slice(1).map(
        (s, i) =>
          (!d || d === i + 1) && (
            <section className="domainGroup" key={s}>
              <h2>{s}</h2>
              {lessons.map((l, i) => l[1] === s && render(l, i))}
            </section>
          ),
      )}
    </>
  );
}
export function ModeInfo({ mode }) {
  return (
    <p className="modeInfo">
      {
        [
          <>
            Commence par l’onglet <em>Au quotidien</em>. Sélectionne ensuite{" "}
            <em>En finance</em> pour utiliser les mêmes réglages dans un exemple
            financier. L’onglet <em>À toi de jouer</em> ouvre un exercice sans
            note.
          </>,
          <>
            Cette fiche résume la méthode. Pour manipuler le graphique,
            sélectionne l’onglet <em>Découvrir</em>.
          </>,
          <>
            Réponds aux trois questions sans indice et sans erreur pour obtenir
            le statut <em>Maîtrise vérifiée</em>. Tu peux recommencer le test à
            tout moment.
          </>,
        ][mode]
      }
    </p>
  );
}
