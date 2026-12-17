import { useState } from "react";
import {
  mix,
  inverse,
  vol,
  returns,
  corr,
  cov,
  evaluateWeights,
} from "./curriculum/portfolio.mjs";
import { fmt } from "./math.mjs";
import { PythonCode } from "./PythonCode";
import { useGraphMotion } from "./useGraphMotion";
const pct = (n) => fmt(n * 100, 2) + " %";
export default function PortfolioCase({ go }) {
  const motion = useGraphMotion();
  const [x, X] = useState(0),
    [choice, C] = useState(false),
    [matrix, M] = useState(0);
  const w = choice ? inverse : mix(x);
  const { ret, variance, risk, sharpe } = evaluateWeights(w);
  return (
    <section className="case">
      <small>Lecture 2 · Exercice complémentaire</small>
      <h2>Quel mélange réduit le plus le risque ?</h2>
      <p>
        Les cinq actifs et leurs corrélations viennent de l’exercice
        complémentaire du cours. Le but est de répartir le capital entre ces
        cinq actifs pour réduire les fluctuations du portefeuille.
      </p>
      <ol className="steps">
        <li>
          Sélectionne <em>Parts égales</em>. Chaque actif reçoit 20 % du
          capital. Note la valeur de <em>Volatilité annuelle</em>.
        </li>
        <li>
          Sélectionne <em>Variance minimale</em>. Compare la nouvelle volatilité
          à la première.
        </li>
        <li>
          Déplace le curseur au-delà de 100 %. Tu dépasses le minimum et le
          risque remonte. Le curseur mesure la progression entre les deux
          répartitions, pas le poids d’un actif.
        </li>
      </ol>
      <div className="mixChoices">
        {["Parts égales", "Inverse-volatilité", "Variance minimale"].map(
          (l, i) => (
            <button
              key={i}
              aria-pressed={
                i === 1 ? choice : !choice && x === (i === 0 ? 0 : 100)
              }
              onClick={() => {
                C(i === 1);
                X(i === 2 ? 100 : 0);
              }}
            >
              {l}
            </button>
          ),
        )}
      </div>
      {!choice && (
        <label className="work-input">
          Trajet vers le minimum <output>{x} %</output>
          <input
            type="range"
            min="0"
            max="140"
            step="1"
            value={x}
            aria-label="Trajet vers le minimum"
            style={{ "--fill": x / 1.4 + "%" }}
            onChange={(e) => X(+e.target.value)}
          />
        </label>
      )}
      <div className="caseGrid">
        <div>
          <svg
            ref={motion}
            role="img"
            aria-label={"Pondérations de A à E · " + w.map(pct).join(", ")}
            viewBox="0 0 360 201"
          >
            <path d="M108 12V189" stroke="#82818a" strokeDasharray="3 3" />
            {w.map((v, i) => (
              <g key={i} transform={"translate(0 " + (18 + 36 * i) + ")"}>
                <text x={6} y={13}>
                  {"ABCDE"[i]}
                </text>
                <rect
                  data-graph-mark=""
                  x={108 + Math.min(0, v * 175)}
                  y={0}
                  width={Math.abs(v * 175)}
                  height={17}
                  fill={v < 0 ? "#ab532c" : "#8553ce"}
                />
                <text x="355" y={14} textAnchor="end">
                  {pct(v)}
                </text>
              </g>
            ))}
          </svg>
          <small>Poids des actifs · le trait indique zéro</small>
        </div>
        <div className="riskSummary">
          <small>Volatilité annuelle</small>
          <output aria-live="polite">{pct(risk)}</output>
          <p>
            Variance　{fmt(variance, 6)}
            <br />
            Rendement espéré　{pct(ret)}
            <br />
            Sharpe (taux nul)　{fmt(sharpe)}
          </p>
        </div>
      </div>
      <p>
        {w.some((a) => a < 0)
          ? "Le poids négatif de B représente une vente à découvert. La somme algébrique des poids reste égale à 100 %. Une contrainte de poids positifs exigerait un autre calcul."
          : choice
            ? "La règle inverse-volatilité accorde moins de poids aux actifs les plus volatils. Elle ignore les liens entre les cinq rendements."
            : "Produire un seul portefeuille demande cinq poids. Le curseur fait varier ces cinq poids ensemble entre deux solutions. À 100 %, tu atteins le minimum sans contrainte de signe."}
      </p>
      <details>
        <summary>Refaire le calcul avec les données du cours</summary>
        <p>
          1. Place les cinq volatilités dans D. Pour passer de la corrélation C
          à la covariance Σ, multiplie la case de ligne i et colonne j par les
          volatilités des deux actifs.
        </p>
        <div className="mixChoices">
          {["Données", "Corrélations", "Covariances"].map((s, i) => (
            <button key={i} aria-pressed={matrix === i} onClick={() => M(i)}>
              {s}
            </button>
          ))}
        </div>
        <div className="scrollTable">
          <table>
            <thead>
              <tr>
                <th>Actif</th>
                {(matrix
                  ? [..."ABCDE"]
                  : ["Rendement", "Volatilité", "Poids"]
                ).map((n) => (
                  <th key={n}>{n}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {w.map((a, i) => (
                <tr key={i}>
                  <th>{"ABCDE"[i]}</th>
                  {(matrix
                    ? (matrix === 1 ? corr : cov)[i].map((v) => fmt(v, 5))
                    : [returns[i], vol[i], a].map(pct)
                  ).map((v, j) => (
                    <td key={j}>{v}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p>
          2. Par exemple, la covariance de D et E vaut 0,25 × (−0,5) × 0,30 =
          −0,0375. Pour le minimum, résous Σu = 1 où 1 est la colonne de cinq
          uns, puis divise u par la somme de ses composantes.
        </p>
        <p>
          3. Pour les poids affichés, additionne les rendements pondérés. La
          contribution de A seule vaut {pct(w[0])} × 6 % ≈{" "}
          {pct(w[0] * returns[0])}. Pour le risque, calcule les 25 produits
          wᵢΣᵢⱼwⱼ, additionne-les puis prends la racine. Le ratio de Sharpe
          divise le rendement excédentaire par cette volatilité.
        </p>
        <PythonCode>
          {
            "Sigma = np.diag(vol) @ corr @ np.diag(vol)\nu = np.linalg.solve(Sigma, np.ones(5))\nw = u / u.sum()\nR = w @ ret\nsigma = np.sqrt(w @ Sigma @ w)\nsharpe = R / sigma"
          }
        </PythonCode>
        <button className="chip" onClick={() => go(13)}>
          Revoir la variance minimale
        </button>
      </details>
    </section>
  );
}
