import { fmt } from "../math.mjs";
export const domains = [
  "",
  "Fondamentaux mathématiques",
  "Mathématiques financières",
  "Statistiques descriptives",
  "Fondements des probabilités",
  "Variables aléatoires",
  "Lois de probabilité",
  "Échantillonnage et théorèmes",
  "Estimation statistique",
  "Tests d’hypothèses",
  "Relations entre variables",
  "Algèbre linéaire",
  "Régression et économétrie",
  "Analyse multivariée",
  "Séries temporelles",
  "Simulations et programmation",
  "Statistiques appliquées à la finance",
  "Analyse et optimisation",
];
export const f = (n) => fmt(n, 3);
export const tex = String.raw;
export const source = (s) =>
  s === "P" ? "Prérequis" : s === "A" ? "Approfondissement" : "Cours";
export function topic(
  id,
  domain,
  src,
  pre,
  name,
  english,
  question,
  idea,
  method,
  formula,
  error,
  code,
  control,
  daily,
  finance,
  result,
  unit,
  compute,
  interpret,
  challenge,
) {
  const [label, lo, hi, step, start] = control;
  const context = (b) => (b ? finance : daily);
  const calc = (x, b) => {
    const [n, ...steps] = compute(x, b);
    return [f(n) + (unit ? " " + unit : ""), [result, ...steps], interpret];
  };
  const task = (x, b) => {
    const [n, ...steps] = compute(x, b);
    const answer = Number(n.toFixed(3));
    return [
      context(b)[1] +
        (id === 22 ? " Résultat du tirage → " + steps[0] + "." : "") +
        "\n" +
        label +
        " = " +
        f(x) +
        "\nCalcule la valeur demandée — " +
        result.toLowerCase() +
        (unit ? " en " + unit : "") +
        ".",
      answer,
      method,
      steps.join(" → ") + " ≈ " + f(answer) + (unit ? " " + unit : ""),
      unit,
    ];
  };
  const sample = task(start, true);
  const total = Math.round((hi - lo) / step);
  const at = (t) => Number((lo + Math.round(total * t) * step).toFixed(8));
  const questions = [task(at(0.25), false), challenge, task(at(0.7), true)];
  return {
    id,
    domain,
    src,
    pre,
    name,
    english,
    question,
    idea,
    method,
    formula,
    error,
    code,
    control,
    daily,
    finance,
    result,
    unit,
    compute,
    interpret,
    calc,
    test: task(at(0.55), false),
    questions,
    sample,
    example: sample[0].replaceAll("\n", " · ") + " " + sample[3],
  };
}
export function correct(value, raw, q) {
  if (!Number.isFinite(value)) return false;
  const normalized =
    q[4] === "%" && (raw.trim().endsWith("%") || raw.includes("/"))
      ? value * 100
      : value;
  return Math.abs(normalized - q[1]) < (q.length > 4 ? 0.00051 : 0.00001);
}
