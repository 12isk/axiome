import { useMemo, useState } from "react";
import { basket, walks } from "./curriculum/simulation.mjs";
import { fmt } from "./math.mjs";
import { PythonCode } from "./PythonCode";
import { useGraphMotion } from "./useGraphMotion";
const pct = (n) => fmt(n * 100, 2) + " %";
function Walks({ seed }) {
  const motion = useGraphMotion(seed);
  const { paths, sd, mean } = useMemo(() => walks(seed), [seed]);
  const bound = Math.max(...paths.flat().map(Math.abs), 1);
  return (
    <>
      <p>
        Chaque chemin repart de zéro. À chaque pas, il monte ou descend de 1
        avec la même probabilité. Sur 5 000 chemins de 1 000 pas, voici les cinq
        premiers.
      </p>
      <svg
        ref={motion}
        role="img"
        aria-label="Cinq trajectoires de mille pas"
        viewBox="0 0 480 210"
      >
        {[bound, 0, -bound].map((v) => (
          <g key={v}>
            <text x="38" y={99 - (v / bound) * 78} textAnchor="end">
              {fmt(v)}
            </text>
            <path
              d={"M44 " + (95 - (v / bound) * 78) + "h410"}
              stroke="#dfdfe5"
            />
          </g>
        ))}
        {paths.map((path, j) => (
          <polyline
            data-graph-trace=""
            key={j}
            stroke={["#7945ce", "#368593", "#bd6d46", "#4e546b", "#aa95cb"][j]}
            fill="none"
            strokeWidth="1.2"
            points={path
              .map((y, i) => 44 + 0.41 * i + "," + (95 - (y / bound) * 78))
              .join(" ")}
          />
        ))}
        <text x="44" y="199">
          0
        </text>
        <text x="249" y="199" textAnchor="middle">
          Nombre de pas
        </text>
        <text x="454" y="199" textAnchor="end">
          1 000
        </text>
      </svg>
      <p>
        Position finale moyenne des 5 000 chemins <strong>{fmt(mean)}</strong>.
        Écart-type observé <strong>{fmt(sd)}</strong>, contre √1 000 ≈ 31,623 en
        théorie. Change la graine et observe lequel de ces nombres reste fixe.
      </p>
      <details>
        <summary>Pourquoi additionner selon l’axe 0 ?</summary>
        <p>
          Une colonne contient les 1 000 pas d’une trajectoire. Le cumul
          vertical additionne les pas dans le temps. Un cumul horizontal
          mélangerait des simulations différentes. Pour tracer le départ, ajoute
          une ligne de zéros avant le cumul.
        </p>
        <PythonCode>
          {
            "rng = np.random.default_rng(42)\npas = rng.choice([-1, 1], size=(1000, 5000))\nS = pas.cumsum(axis=0)\npremiers = S[:, :5]"
          }
        </PythonCode>
      </details>
    </>
  );
}
function Basket({ seed }) {
  const motion = useGraphMotion(seed);
  const [weighted, W] = useState(true),
    a = useMemo(() => basket(seed, weighted), [seed, weighted]);
  return (
    <>
      <p>
        Vingt actifs reçoivent chacun un rendement annuel espéré entre −20 et 20
        % et une volatilité entre 2 et 40 %. On simule 2 500 jours par actif.
        Change les poids en conservant les mêmes tirages.
      </p>
      <div className="mixChoices">
        {["Parts égales", "Inverse-volatilité"].map((l, i) => (
          <button
            key={i}
            aria-pressed={weighted === !!i}
            onClick={() => W(!!i)}
          >
            {l}
          </button>
        ))}
      </div>
      <svg
        ref={motion}
        role="img"
        aria-label="Poids des vingt actifs en pourcentage"
        viewBox="0 0 480 172"
      >
        {[0, 1, 2].map((n) => (
          <g key={n}>
            <text x="48" y={144 - 60 * n} textAnchor="end">
              {fmt(Math.max(...a.w) * 50 * n, 1)} %
            </text>
            <path d={"M52 " + (140 - 60 * n) + "h420"} stroke="#dfdfe5" />
          </g>
        ))}
        {a.w.map((w, i) => {
          const h = (120 * w) / Math.max(...a.w);
          return (
            <g key={i}>
              <rect
                data-graph-mark=""
                x={56 + i * 21}
                width={14}
                y={140 - h}
                height={h}
                fill="#8452ce"
              />
              <text x={63 + i * 21} y="160" textAnchor="middle">
                {i + 1}
              </text>
            </g>
          );
        })}
      </svg>
      <p>
        Rendement espéré <strong>{pct(a.profit)}</strong> · Volatilité{" "}
        <strong>{pct(a.risk)}</strong> · Variance {fmt(a.variance, 6)}
      </p>
      <details>
        <summary>Décomposer les vingt positions</summary>
        <p>
          Pour l’actif 1, divise la moyenne annuelle par 250 et la volatilité
          par √250. Cela donne {pct(a.ret[0] / 250)} et{" "}
          {pct(a.vol[0] / Math.sqrt(250))} par jour. La corrélation empirique
          entre 1 et 2 vaut {fmt(a.corr[0][1])}. Elle fluctue autour de zéro car
          les séries sont simulées indépendamment.
        </p>
        <div className="scrollTable">
          <table>
            <thead>
              <tr>
                <th>Actif</th>
                <th>Espérance</th>
                <th>Volatilité</th>
                <th>Poids</th>
              </tr>
            </thead>
            <tbody>
              {a.w.map((v, i) => (
                <tr key={i}>
                  <th>{i + 1}</th>
                  <td>{pct(a.ret[i])}</td>
                  <td>{pct(a.vol[i])}</td>
                  <td>{pct(v)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <PythonCode>
          {
            "R = rng.normal(ret/250, vol/np.sqrt(250), (2500,20))\nC = np.corrcoef(R, rowvar=False)\nD = np.diag(vol)\nSigma = D @ C @ D\nrisque = np.sqrt(w @ Sigma @ w)"
          }
        </PythonCode>
        <p>
          La dernière racine est indispensable. Le script fourni s’arrête au
          calcul de la variance.
        </p>
      </details>
    </>
  );
}
export default function Simulations() {
  const [type, T] = useState(0),
    [seed, S] = useState(42);
  return (
    <section className="case">
      <small>Lecture 2 · Diapositives 18 et 19</small>
      <h2>Rejouer les simulations</h2>
      <p>
        Choisis <em>5 000 marches</em> pour suivre des déplacements aléatoires
        ou <em>20 actifs</em> pour comparer des répartitions de capital. Le
        bouton <em>Nouveau tirage</em> génère de nouvelles données avec les
        mêmes règles.
      </p>
      <div className="mixChoices">
        {["5 000 marches", "20 actifs"].map((v, i) => (
          <button key={i} aria-pressed={i === type} onClick={() => T(i)}>
            {v}
          </button>
        ))}
      </div>
      <div className="simOutput">
        {type === 0 ? <Walks seed={seed} /> : <Basket seed={seed} />}
      </div>
      <div className="mixChoices">
        <small>Graine {seed}</small>
        <button onClick={() => S(seed + 1)}>Nouveau tirage</button>
        <button onClick={() => S(42)}>Revenir à 42</button>
      </div>
      <p className="basicNote">
        Une <em>graine</em> est le nombre de départ du générateur. Sélectionne{" "}
        <em>Revenir à 42</em> pour retrouver le premier tirage. NumPy utilise un
        autre générateur et produit une suite différente.
      </p>
    </section>
  );
}
