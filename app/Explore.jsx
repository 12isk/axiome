import {
  code,
  domains,
  groups,
  lessons,
  number,
  reference,
  courseGroups,
  status,
} from "./curriculum/index.mjs";
import { ArrowRight, ChevronRight } from "lucide-react";
export function Syllabus({ go }) {
  return (
    <section className="syllabus">
      <h2>Les exercices de Lecture 2</h2>
      <p>
        Retrouve les notions par numéro de diapositive. Les applications
        reprennent les calculs du cours avec des valeurs que tu peux modifier.
      </p>
      {courseGroups.map(([slide, title, items]) => (
        <details key={slide}>
          <summary>
            <span>{slide}</span> {title}
          </summary>
          {items.map((i) => (
            <button key={i} onClick={() => go(i)}>
              {lessons[i][0]}
              <ChevronRight />
            </button>
          ))}
        </details>
      ))}
    </section>
  );
}
export function Explore({ list, filter, query, select, link, go }) {
  if (query || filter)
    return (
      <>
        <div className="shelf">
          <h2>
            {filter || "Résultats"} · {list.length}
          </h2>
          {filter && (
            <button onClick={() => select("")}>Retirer le filtre</button>
          )}
        </div>
        {list.map((i) => link(i))}
      </>
    );
  return (
    <>
      <div className="shelf">
        <h2>Les 17 domaines</h2>
        <button onClick={() => select("Cours")}>
          Voir uniquement le cours <ArrowRight />
        </button>
      </div>
      <p className="basicNote">
        <em>Lecture 2</em> repère les domaines présents dans tes fichiers. Les{" "}
        <em>prérequis</em> expliquent les bases nécessaires. Les{" "}
        <em>approfondissements</em> sont facultatifs.
      </p>
      <div className="domainIndex">
        {domains.slice(1).map((d, j) => (
          <button key={d} onClick={() => select(d)}>
            <span>{number(j + 1)}</span>
            <div>
              {d}
              <small>
                {groups[j + 1].length} notions{" "}
                {groups[j + 1].some((i) => status(i) === "Cours")
                  ? "· Lecture 2"
                  : ""}
              </small>
            </div>
            <ChevronRight />
          </button>
        ))}
      </div>
      <h2>Lecture 2 · Ordre de travail conseillé</h2>
      <p>
        Commence par les tableaux, puis passe aux simulations et au
        portefeuille. Tu peux ouvrir directement chaque leçon.
      </p>
      <div className="pathList">
        {courseGroups.map(([n, s, items]) => (
          <section key={n}>
            <h3>
              {n} · {s}
            </h3>
            {items.map((i) => (
              <button key={i} onClick={() => go(i)}>
                <small>{code(i)}</small>
                {lessons[i][0]}
                <ChevronRight />
              </button>
            ))}
          </section>
        ))}
      </div>
      <details className="allLessons">
        <summary>Toutes les notions ({list.length})</summary>
        {list.map((i) => link(i))}
      </details>
    </>
  );
}
