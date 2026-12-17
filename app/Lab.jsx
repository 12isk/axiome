import { useState, useRef } from "react";
import {
  RotateCcw,
  Maximize2,
  Minimize2,
  ChartSpline,
  Grip,
  SlidersHorizontal,
  Info,
} from "lucide-react";
import { distribution, fmt } from "./math.mjs";
import { useGraphMotion } from "./useGraphMotion";
function Slider({ label, sym, min, max, step, value, change }) {
  const limit = (x) =>
    change(Math.max(min, Math.min(max, Math.round(x / step) * step)));
  return (
    <div className="slider">
      <label>
        <i>{sym}</i>
        {label}
        <input
          className="number"
          inputMode="decimal"
          key={value}
          min={min}
          max={max}
          step={step}
          defaultValue={fmt(value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") e.target.blur();
          }}
          onBlur={(e) => {
            const v = Number(
              e.target.value.replace("−", "-").replace(",", "."),
            );
            if (e.target.value.trim() && Number.isFinite(v)) limit(v);
            e.target.value = fmt(value);
          }}
        />
      </label>
      <input
        aria-label={label}
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        style={{ "--fill": (100 * (value - min)) / (max - min) + "%" }}
        onChange={(e) => limit(+e.target.value)}
      />
    </div>
  );
}
export default function Lab({ bin = false }) {
  const motion = useGraphMotion(bin);
  const init = bin ? [10, 0.5, 4, 6] : [0, 1, -1, 1];
  const [[m, s, a, b], set] = useState(init),
    [dots, D] = useState(true),
    [full, F] = useState(false),
    [help, H] = useState(false),
    drag = useRef(null);
  const { pdf, prob, mean, variance } = distribution(bin, m, s, a, b);
  const span = Math.max(
      4,
      Math.ceil(Math.abs(m) + 3.6 * s),
      Math.abs(a),
      Math.abs(b),
    ),
    lo = bin ? -0.5 : -span,
    hi = bin ? m + 0.5 : span;
  const X = (x) => 50 + ((x - lo) * 660) / (hi - lo),
    bottom = 304,
    peak = pdf(bin ? Math.min(m, Math.floor((m + 1) * s)) : m),
    top = Math.ceil(peak * 100) / 100;
  const Y = (x) => bottom - (252 * pdf(x)) / top;
  const line = Array.from(
    { length: 661 },
    (_, i) => "L" + (50 + i) + " " + Y(lo + (i * (hi - lo)) / 660),
  )
    .join("")
    .slice(1);
  const shape = bin
    ? Array.from({ length: m + 1 }, (_, i) => {
        let w = 560 / (m + 1);
        return "M" + (X(i) - w / 2) + " 304V" + Y(i) + "h" + w + "V304Z";
      }).join("")
    : "M" + line + "V304H50Z";
  const l = X(a - (bin ? 0.5 : 0)),
    r = X(b + (bin ? 0.5 : 0));
  const params = [
    ["Moyenne", "μ", -3, 3, 0.1, m, (x) => set([x, s, a, b])],
    ["Écart-type", "σ", 0.2, 3, 0.1, s, (x) => set([m, x, a, b])],
  ];
  if (bin)
    params.splice(
      0,
      2,
      [
        "Essais",
        "n",
        1,
        30,
        1,
        m,
        (x) => set([x, s, Math.min(x, a), Math.min(x, b)]),
      ],
      ["Probabilité", "p", 0, 1, 0.01, s, (x) => set([m, x, a, b])],
    );
  params.push(
    [
      "Borne inférieure",
      "a",
      bin ? 0 : -6,
      bin ? m : 6,
      bin ? 1 : 0.1,
      a,
      (x) => set([m, s, Math.min(b, x), b]),
    ],
    [
      "Borne supérieure",
      "b",
      bin ? 0 : -6,
      bin ? m : 6,
      bin ? 1 : 0.1,
      b,
      (x) => set([m, s, a, Math.max(a, x)]),
    ],
  );
  function move(e) {
    if (!drag.current) return;
    const x =
      lo +
      ((((e.clientX - e.currentTarget.getBoundingClientRect().left) * 780) /
        e.currentTarget.clientWidth -
        76) *
        (hi - lo)) /
        660;
    params[drag.current][5](
      Math.max(
        bin ? 0 : -6,
        Math.min(bin ? m : 6, bin ? Math.round(x) : Math.round(x * 10) / 10),
      ),
    );
  }
  return (
    <section
      className={"lab " + (full ? "full" : "")}
      onKeyDown={(e) => {
        if (e.key === "Escape") F(false);
      }}
    >
      <div className="plot">
        <div className="row">
          <strong>
            {bin ? "Probabilité par valeur" : "Densité de probabilité"}
          </strong>
          <button title="Lire le graphique" onClick={() => H(!help)}>
            <Info size={16} />
          </button>
          <div className="toggle">
            <button
              title="Trame de points"
              className={dots ? "on" : ""}
              onClick={() => D(true)}
            >
              <Grip />
            </button>
            <button
              title="Aplat"
              className={!dots ? "on" : ""}
              onClick={() => D(false)}
            >
              <ChartSpline />
            </button>
          </div>
          <button
            title={full ? "Réduire" : "Agrandir"}
            onClick={() => F(!full)}
          >
            {full ? <Minimize2 /> : <Maximize2 />}
          </button>
        </div>
        {help && (
          <p>
            La trame illustre{" "}
            {bin
              ? "les masses. Additionne les hauteurs des barres sélectionnées."
              : "la surface. Seule l’aire sous la courbe donne la probabilité."}{" "}
            Déplace les poignées sur le graphique ou renseigne{" "}
            <em>Borne inférieure</em> et <em>Borne supérieure</em> dans la
            section <em>Intervalle</em>.
          </p>
        )}
        <svg
          ref={motion}
          className="graph"
          viewBox="-26 0 780 356"
          role="img"
          aria-label={
            "Probabilité entre " +
            fmt(a) +
            " et " +
            fmt(b) +
            " égale à " +
            fmt(prob * 100) +
            " %"
          }
          onPointerMove={move}
          onLostPointerCapture={() => (drag.current = null)}
        >
          <defs>
            {["#ceced3", "#9160eb"].map((c, i) => (
              <pattern
                id={"p" + bin + i}
                key={c}
                width="6.6"
                height="6.6"
                patternUnits="userSpaceOnUse"
              >
                <circle cx="3.3" cy="3.3" r="2.15" fill={c} />
              </pattern>
            ))}
            <clipPath id={"area" + bin}>
              <rect x={l} width={r - l} height="305" />
            </clipPath>
          </defs>
          {[0, 1, 2, 3, 4].map((i) => (
            <g key={i}>
              <path
                d={"M50 " + (304 - i * 63) + "h660"}
                stroke="#dfdfe2"
                strokeDasharray={i ? "3 4" : ""}
              />
              <text x="40" y={309 - i * 63} textAnchor="end">
                {fmt((i * top) / 4, 3)}
              </text>
            </g>
          ))}
          {Array.from({ length: bin ? m + 1 : span * 2 + 1 }, (_, i) =>
            bin ? i : i - span,
          ).map(
            (x) =>
              x % (bin ? Math.ceil(m / 12) : Math.ceil(span / 5)) === 0 && (
                <text key={x} x={X(x)} y="330" textAnchor="middle">
                  {fmt(x)}
                </text>
              ),
          )}
          <text x="724" y="330">
            x
          </text>
          <path data-graph-mark="" d={shape} fill={dots ? "url(#p" + bin + "0)" : "#ececf0"} />
          <path
            data-graph-mark=""
            d={shape}
            clipPath={"url(#area" + bin + ")"}
            fill={dots ? "url(#p" + bin + "1)" : "#c6a9ff"}
          />
          {!bin && (
            <path
              data-graph-trace=""
              d={"M" + line}
              fill="none"
              stroke="#8851e2"
              strokeWidth="2.4"
            />
          )}
          <path
            d={"M" + X(mean) + " 37V304"}
            stroke="#222"
            strokeDasharray="5 5"
          />
          <text x={X(mean)} textAnchor="middle" y="24">
            μ = {fmt(mean)}
          </text>
          {[l, r].map((x, i) => (
            <g
              key={i}
              style={{ cursor: "ew-resize" }}
              onPointerDown={(e) => {
                drag.current = i + 2;
                e.currentTarget.ownerSVGElement.setPointerCapture(e.pointerId);
              }}
            >
              <path
                d={"M" + x + " " + Y(i ? b : a) + "V304"}
                stroke="#7543df"
                strokeWidth="2"
              />
              <circle cx={x} cy={Y(i ? b : a)} r="5" fill="#7543df" />
              <circle
                cx={x}
                cy="304"
                r="9"
                stroke="white"
                strokeWidth="2"
                fill="#7543df"
              />
              <rect
                x={x - 12}
                y="35"
                width="24"
                height="284"
                fill="transparent"
              />
            </g>
          ))}
        </svg>
        <div className="result">
          <div>
            <small>Probabilité de l’intervalle</small>
            <div className="equation">
              P({fmt(a)} ≤ X ≤ {fmt(b)})
            </div>
          </div>
          <b>{fmt(prob * 100, 2)} %</b>
        </div>
      </div>
      <aside>
        <div className="row">
          <SlidersHorizontal />
          <strong>Paramètres</strong>
          <button title="Réinitialiser" onClick={() => set(init)}>
            <RotateCcw />
          </button>
        </div>
        {params.map(([label, sym, min, max, step, value, change], i) => (
          <div key={sym}>
            {i === 2 && <h4>Intervalle</h4>}
            <Slider {...{ label, sym, min, max, step, value, change }} />
          </div>
        ))}
      </aside>
      <div className="reading">
        Entre {fmt(a)} et {fmt(b)}, on retrouve environ {fmt(prob * 100, 2)} %
        des valeurs selon ce modèle. La moyenne théorique vaut {fmt(mean)}. La
        variance vaut {fmt(variance)}
      </div>
    </section>
  );
}
