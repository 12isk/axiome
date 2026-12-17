import { fmt, distribution, portfolio } from "./math.mjs";
import { meaning } from "./meaning.mjs";
import { useGraphMotion } from "./useGraphMotion";
const purple = "#7844d3",
  grey = "#d8d8df",
  ink = "#45444e";
const range = (n) => Array.from({ length: n }, (_, i) => i);
function Line({ a, b, y, z = y, stroke = grey, dash = false }) {
  return (
    <line
      x1={a}
      y1={y}
      x2={b}
      y2={z}
      stroke={stroke}
      strokeDasharray={dash ? "4 3" : undefined}
    />
  );
}
function T({ x, y, children, anchor = "middle", color = ink }) {
  return (
    <text x={x} y={y} textAnchor={anchor} fill={color}>
      {children}
    </text>
  );
}
function Bars({ values, labels, unit = "", max, selected }) {
  return values.map((n, i) => {
    const cx = 16 + ((i + 0.5) * 328) / values.length,
      h = (100 * n) / max;
    return (
      <g key={i}>
        <rect
          data-graph-mark=""
          x={cx - 24}
          width="48"
          height={h}
          y={133 - h}
          fill={selected === i ? purple : grey}
        />
        <T x={cx} y={124 - h} color={selected === i ? purple : ink}>
          {fmt(n, 2)}
          {unit}
        </T>
        <T x={cx} y={153}>
          {labels[i]}
        </T>
      </g>
    );
  });
}
function Risk({ i, x, w, finance }) {
  const s = i === 7 ? 20 : finance ? 10 : 1,
    top = i === 7 ? s : s * 2,
    weight = i === 7 ? w : x;
  const val = (p) =>
    portfolio(p / 100, s, i === 7 ? s : s * 2, i === 7 ? x : 0);
  const X = (p) => 42 + 2.9 * p,
    Y = (v) => 128 - (106 * v) / top;
  return (
    <>
      {[0, 0.5, 1].map((k) => (
        <g key={k}>
          <Line a={42} b={332} y={Y(k * top)} dash />
          <T x={34} y={Y(k * top) + 4} anchor="end">
            {fmt(k * top)}
          </T>
        </g>
      ))}
      {range(5).map((k) => (
        <T x={X(k * 25)} y={149} key={k}>
          {k * 25} %
        </T>
      ))}
      <polyline
        data-graph-trace=""
        points={range(101)
          .map((p) => X(p) + "," + Y(val(p)))
          .join(" ")}
        stroke={purple}
        strokeWidth="2.5"
        fill="none"
      />
      <Line
        a={X(weight)}
        b={X(weight)}
        y={Y(val(weight))}
        z={128}
        dash
        stroke={ink}
      />
      <circle
        cx={X(weight)}
        cy={Y(val(weight))}
        r={5}
        fill={ink}
        stroke="white"
        strokeWidth="1.5"
      />
    </>
  );
}
function Drawing({ i, x, w, b }) {
  switch (i) {
    case 1:
      return (
        <Bars
          values={range(4).map(
            (n) => 100 * distribution(true, 3, x / 100, n, n).prob,
          )}
          max={100}
          unit=" %"
          labels={["0", "1", "2", "3"]}
          selected={2}
        />
      );
    case 2: {
      const center = b ? 2 : 12;
      return (
        <>
          <Line a={180} b={180} y={23} z={142} dash stroke={ink} />
          <T x={180} y={15}>
            Moyenne · {center}
            {b ? " %" : " €"}
          </T>
          {[-1, 0, 1].map((n, j) => {
            const end = 180 + n * 12 * x,
              y = 44 + 40 * j;
            return (
              <g key={j}>
                <Line a={60} b={300} y={y} />
                <path
                  data-graph-trace=""
                  d={"M180 " + y + "H" + end}
                  stroke={purple}
                  strokeWidth="4"
                />
                <circle cx={end} cy={y} r={6} fill={purple} />
                <T x={end + 12} y={y - 10} anchor="start">
                  {fmt(center + n * x)}
                  {b ? " %" : " €"}
                </T>
              </g>
            );
          })}
        </>
      );
    }
    case 3:
      return (
        <>
          {[30, x].map((v, n) => (
            <g key={n}>
              <T x={12} y={49 + 59 * n} anchor="start">
                {n ? "J5" : "J2"}
              </T>
              <rect
                x={44}
                y={31 + 59 * n}
                width={280}
                height="28"
                fill="#eeeef1"
              />
              <rect
                data-graph-mark=""
                x={44}
                y={31 + 59 * n}
                width={84}
                height="28"
                fill="#bbbcc6"
              />
              <rect
                data-graph-mark=""
                x={128}
                y={31 + 59 * n}
                width={2.8 * (v - 30)}
                height="28"
                fill={purple}
              />
              <T x={44 + 2.8 * v} y={24 + 59 * n}>
                {v} %
              </T>
            </g>
          ))}
          <Line a={128} b={128} y={31} z={125} stroke={ink} dash />
          <T x={184} y={148}>
            Ajout entre J2 et J5 · {x - 30} points
          </T>
        </>
      );
    case 4:
      return (
        <Bars
          values={[100 - x, x]}
          max={100}
          labels={["0 · Non", "1 · Oui"]}
          selected={1}
          unit=" %"
        />
      );
    case 5: {
      const d = Math.min(34, 124 / (x - 1)),
        start = 180 - ((x - 1) * d) / 2;
      return range(x).map((row) => (
        <g key={row}>
          <T x={start - 20} y={30 + d * row}>
            {row + 1}
          </T>
          <T x={start + row * d} y={13}>
            {row + 1}
          </T>
          {range(x).map((col) =>
            row < col ? (
              <circle
                data-graph-mark=""
                key={col}
                cx={start + col * d}
                cy={26 + row * d}
                r={Math.min(6, d * 0.34)}
                fill={purple}
              />
            ) : row === col ? (
              <path
                key={col}
                d={
                  "M" +
                  (start + col * d - 3) +
                  " " +
                  (23 + row * d) +
                  "l6 6m-6 0l6 -6"
                }
                stroke="#acacb3"
              />
            ) : null,
          )}
        </g>
      ));
    }
    case 6:
      return (
        <>
          {range(20).map((n) => (
            <circle
              data-graph-mark=""
              key={n}
              cx={36 + 32 * (n % 10)}
              cy={49 + 38 * Math.floor(n / 10)}
              r={10}
              stroke={n < x ? purple : "#aaaab3"}
              fill={n < x ? purple : "white"}
            />
          ))}
          <T x={180} y={134}>
            {x} retenus sur 20
          </T>
        </>
      );
    case 7:
    case 13:
      return <Risk {...{ i, x, w, finance: b }} />;
    case 8:
      return (
        <Bars
          values={[4 * x, 6, 4 * x + 6]}
          max={46}
          labels={["A", "B", "Total"]}
          unit=" €"
          selected={2}
        />
      );
    case 9:
      return (
        <>
          {[0, 4, 8, 12].map((v) => (
            <g key={v}>
              <Line a={30} b={332} y={130 - v * 9} dash />
              <T x={18} y={134 - v * 9}>
                {v}
              </T>
            </g>
          ))}
          {[2, x, 4, 8].map((v, k) => {
            const a = 54 + 150 * (k % 2) + 46 * Math.floor(k / 2);
            return (
              <g key={k}>
                <rect
                  data-graph-mark=""
                  x={a}
                  width={38}
                  y={130 - v * 9}
                  height={v * 9}
                  fill={k < 2 ? purple : grey}
                />
                <T x={a + 19} y={124 - v * 9}>
                  {k < 2 ? "A" : "B"} · {v}
                </T>
              </g>
            );
          })}
          <T x={96} y={151}>
            {b ? "Période 1" : "Lundi"}
          </T>
          <T x={246} y={151}>
            {b ? "Période 2" : "Mardi"}
          </T>
        </>
      );
    case 10:
      return (
        <>
          <Line a={33} b={327} y={86} />
          <Line
            a={117 + 42 * x}
            b={117 + 42 * x}
            y={44}
            z={108}
            stroke={ink}
            dash
          />
          <T x={117 + 42 * x} y={32}>
            Seuil
          </T>
          {range(8).map((n) => (
            <T key={n} x={33 + 42 * n} y={126}>
              {fmt(n - 2)}
            </T>
          ))}
          {[-2, 0, 1, 3, 5].map((v) => (
            <circle
              data-graph-mark=""
              key={v}
              cx={117 + 42 * v}
              cy={86}
              r={9}
              fill={v > x ? purple : "white"}
              stroke={v > x ? purple : ink}
            />
          ))}
        </>
      );
    case 11: {
      const points = [0, 1, 0, 1, 2, 1, 0, -1, 0].slice(0, x + 1);
      return (
        <>
          {[-1, 0, 1, 2].map((n) => (
            <g key={n}>
              <T x={24} y={96 - n * 36}>
                {fmt(n + (b ? 100 : 0))}
              </T>
              <Line a={48} b={336} y={92 - n * 36} dash={n !== 0} />
            </g>
          ))}
          {range(9).map((n) => (
            <T key={n} x={48 + n * 36} y={151}>
              {n}
            </T>
          ))}
          <polyline
            data-graph-trace=""
            points={points
              .map((v, k) => 48 + k * 36 + "," + (92 - 36 * v))
              .join(" ")}
            stroke={purple}
            strokeWidth={2}
            fill="none"
          />
          {points.map((v, k) => (
            <circle
              data-graph-mark=""
              key={k}
              cx={48 + k * 36}
              cy={92 - 36 * v}
              r={k === x ? 6 : 3}
              fill={k === x ? ink : purple}
            />
          ))}
        </>
      );
    }
    case 12:
      return (
        <Bars
          values={[(100 * x) / (x + 10), 1000 / (x + 10)]}
          unit=" %"
          selected={0}
          labels={["A", "B"]}
          max={100}
        />
      );
  }
}
export default function ConceptGraph({
  index: i,
  x,
  w,
  finance: b,
  value,
  children,
}) {
  const motion = useGraphMotion(i);
  const caption = [
    b ? "Rendement quotidien (%)" : "Durée du trajet (min)",
    "Probabilité (%) selon le nombre de succès",
    b ? "Rendements mensuels (%)" : "Prix des trois déjeuners (€)",
    "Part cumulée à chaque date (%)",
    "Probabilité de chaque issue (%)",
    b ? "Paires de titres distincts" : "Paires de parfums distincts",
    "Un cercle = 5 % du total",
    b
      ? "Volatilité (%) selon le poids de A"
      : "Écart-type (clients/h) selon le poids de A",
    b ? "Valeur des positions (€)" : "Dépenses par article (€)",
    b ? "Rendements par période (%)" : "Ventes par jour (livres)",
    b ? "Rendement de chaque séance (%)" : "Température de chaque matin (°C)",
    b ? "Cours (€) à chaque pas" : "Étage après chaque déplacement",
    b ? "Répartition du capital (%)" : "Répartition des livraisons (%)",
    b
      ? "Volatilité (%) selon le poids de A"
      : "Écart-type (°C) selon le poids de A",
  ][i];
  return (
    <figure className="conceptPlot">
      <figcaption>{caption}</figcaption>
      {i === 0 ? (
        children
      ) : (
        <svg
          ref={motion}
          viewBox="0 0 360 164"
          role="img"
          aria-label={caption + " · " + value}
        >
          <Drawing {...{ i, x, w, b }} />
        </svg>
      )}
      <details>
        <summary>Comment lire ce graphique ?</summary>
        <p>{meaning[i][2]}</p>
      </details>
    </figure>
  );
}
