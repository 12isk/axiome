import { fmt } from "./math.mjs";
import { workshops } from "./curriculum/index.mjs";
import { useGraphMotion } from "./useGraphMotion";
const ink = "#282731",
  accent = "#7945ce",
  grid = "#dfdce5";
const seq = (n) => Array.from({ length: n }, (_, i) => i);
function Matrix({ id, x }) {
  const motion = useGraphMotion(id);
  const array = {
    14: [[10, 20, 30, 40, 50, 60]],
    15: seq(x).map((n) => [3 * n + 1, 3 * n + 2, 3 * n + 3]),
    16: [
      [2 * x, 6],
      [x, 8],
    ],
    17: [
      [2, 4],
      [x, 8],
    ],
    18: [
      [3 * x + 8, x + 4],
      [15, 7],
    ],
    19: [
      [100, 200 * x],
      [200 * x, 400],
    ],
    59: [
      [1, x],
      [x, 1],
    ],
  }[id];
  const width = Math.min(110, 324 / array[0].length),
    height = Math.min(46, 235 / array.length);
  return (
    <svg
      ref={motion}
      viewBox={"0 0 360 " + (array.length * height + 44)}
      role="img"
      aria-label={
        "Tableau par ligne · " +
        array.map((a) => a.map((v) => fmt(v)).join(" ; ")).join(" / ")
      }
    >
      {array.flatMap((row, r) =>
        row.map((v, c) => {
          const active =
            id === 14
              ? c >= 1 && c < x
              : id === 18
                ? r === 0 && c === 0
                : [19, 59].includes(id)
                  ? r !== c
                  : id === 15
                    ? r === array.length - 1
                    : c === 0;
          return (
            <g
              key={r * 10 + c}
              transform={
                "translate(" +
                (180 + width * (c - row.length / 2)) +
                " " +
                (22 + r * height) +
                ")"
              }
            >
              <rect
                data-graph-mark=""
                x={2}
                y={2}
                width={width - 4}
                height={height - 4}
                rx={3}
                fill={active ? "#e7dcff" : "#f3f3f5"}
                stroke={active ? accent : "none"}
              />
              <text
                x={width / 2}
                y={height / 2 + 4}
                textAnchor="middle"
                fill={active ? "#57249d" : ink}
              >
                {fmt(v)}
              </text>
              {id === 14 && (
                <text x={width / 2} y={-6} textAnchor="middle" fill="#666">
                  {c}
                </text>
              )}
            </g>
          );
        }),
      )}
      <text x="180" y={array.length * height + 38} textAnchor="middle">
        {id === 15
          ? x + " × 3 → transposée 3 × " + x
          : id === 14
            ? "Indices retenus de 1 à " + (x - 1)
            : id === 18
              ? "AB · première case sélectionnée"
              : id === 19
                ? "Σ · covariances hors diagonale"
                : id === 59
                  ? "Matrice de corrélation"
                  : id === 17
                    ? "Colonne A sélectionnée"
                    : "Quantités × prix"}
      </text>
    </svg>
  );
}
function Curve({ id, x, b, change }) {
  const motion = useGraphMotion(id);
  const a = workshops[id],
    { control, compute } = a;
  const [label, lo, hi, step] = control;
  const discrete = [
    22, 23, 29, 30, 32, 35, 39, 40, 42, 44, 45, 46, 50, 60, 61, 64,
  ].includes(id);
  const n = discrete ? Math.round((hi - lo) / step) : 120;
  const value = (z) =>
    id === 51 ? z * z : id === 52 ? 2 * z : compute(z, b)[0];
  const data = seq(n + 1).map((i) => {
    const z = lo + ((hi - lo) * i) / n;
    return [z, value(discrete ? Math.round(z) : z)];
  });
  const amounts = data.map((d) => d[1]);
  const min = Math.min(0, ...amounts),
    max = Math.max(0.001, ...amounts),
    dx = 278;
  const X = (z) => 54 + (dx * (z - lo)) / (hi - lo),
    Y = (y) => 151 - (124 * (y - min)) / (max - min);
  const points = data.map(([z, v]) => X(z) + "," + Y(v)).join(" ");
  const selected = value(x);
  const move = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const p = Math.max(
      0,
      Math.min(1, (((e.clientX - rect.left) * 360) / rect.width - 54) / dx),
    );
    change(+(lo + Math.round((p * (hi - lo)) / step) * step).toFixed(7));
  };
  return (
    <svg
      ref={motion}
      viewBox="0 0 360 184"
      className="inputPlot"
      role="img"
      aria-label={label + " " + fmt(x) + " · " + fmt(selected)}
      onPointerDown={(e) => {
        if (e.pointerType === "mouse")
          e.currentTarget.setPointerCapture(e.pointerId);
        move(e);
      }}
      onPointerMove={(e) => {
        if (e.currentTarget.hasPointerCapture(e.pointerId)) move(e);
      }}
    >
      {[min, (min + max) / 2, max].map((v, k) => (
        <g key={k}>
          <path
            stroke={grid}
            strokeDasharray="3 3"
            d={"M54 " + Y(v) + "h278"}
          />
          <text x="48" y={Y(v) + 4} textAnchor="end">
            {fmt(v, 2)}
          </text>
        </g>
      ))}
      <path d={"M54 " + Y(0) + "h278"} stroke="#a49eae" />
      {[lo, (lo + hi) / 2, hi].map((v, k) => (
        <text key={k} x={X(v)} y="173" textAnchor="middle">
          {fmt(v, 2)}
        </text>
      ))}
      {id === 52 && (
        <polygon
          points={"54,151 " + X(x) + ",151 " + X(x) + "," + Y(selected)}
          fill="#dac6fa"
        />
      )}
      {discrete && n <= 50 ? (
        data.map(([z, v]) => (
          <rect
            data-graph-mark=""
            key={z}
            x={X(z) - Math.min(7, 108 / n)}
            y={Math.min(Y(v), Y(0))}
            width={Math.min(14, 216 / n)}
            height={Math.abs(Y(0) - Y(v))}
            fill={Math.abs(z - x) < 0.00001 ? accent : "#c9b5ed"}
          />
        ))
      ) : (
        <polyline
          data-graph-trace=""
          points={points}
          fill="none"
          stroke={accent}
          strokeWidth="2.4"
        />
      )}
      {id === 48 &&
        [
          [1, 2],
          [2, 5],
          [3, 6],
        ].map(([z, v]) => (
          <g key={z}>
            <path
              d={"M" + X(z) + " " + Y(v) + "V" + Y(value(z))}
              stroke={ink}
              strokeDasharray="2 2"
            />
            <circle cx={X(z)} cy={Y(v)} r={4} fill={ink} />
          </g>
        ))}
      {id === 51 && (
        <svg x="54" y="12" width="278" height="144" overflow="hidden">
          <line
            x1="0"
            x2={dx}
            y1={Y(2 * x * lo - x * x) - 12}
            y2={Y(2 * x * hi - x * x) - 12}
            stroke={ink}
            strokeWidth={1.6}
          />
        </svg>
      )}
      {id === 22 && (
        <path d={"M54 " + Y(50) + "h278"} stroke={ink} strokeDasharray="4 4" />
      )}
      <path
        d={"M" + X(x) + " " + Y(selected) + "V151"}
        stroke={ink}
        strokeDasharray="3 3"
      />
      <circle
        cx={X(x)}
        cy={Y(selected)}
        r="5"
        stroke="white"
        strokeWidth="1.5"
        fill={ink}
      />
    </svg>
  );
}
export default function ResponsePlot({ id, x, b, change }) {
  const a = workshops[id];
  const matrix = [14, 15, 16, 17, 18, 19, 59].includes(id);
  const vertical =
    id === 51
      ? "Hauteur x²"
      : id === 52
        ? "Débit instantané"
        : a.result + (a.unit ? " (" + a.unit + ")" : "");
  return (
    <figure className="conceptPlot">
      <figcaption>
        {matrix ? a.name : vertical + " · " + a.control[0].toLowerCase()}
      </figcaption>
      {matrix ? <Matrix {...{ id, x }} /> : <Curve {...{ id, x, b, change }} />}
      {id === 18 && (
        <p className="matrixNote">
          La case en haut à gauche donne la réponse. Elle combine la ligne [{x},
          2] avec la colonne [3, 4]. Les autres cases montrent les résultats
          pour une deuxième ligne [1, 3] et une deuxième colonne [1, 2].
        </p>
      )}
      <details>
        <summary>Comment lire ce graphique ?</summary>
        <p>
          {matrix ? (
            "Les cases encadrées montrent la partie du tableau liée au réglage. Lis chaque ligne de gauche à droite."
          ) : (
            <>
              L’axe horizontal indique <em>{a.control[0]}</em>. L’axe vertical
              indique <em>{vertical}</em>. Le point noir correspond au réglage
              choisi. Déplace le curseur ou touche le graphique pour le
              modifier.
            </>
          )}
        </p>
      </details>
    </figure>
  );
}
