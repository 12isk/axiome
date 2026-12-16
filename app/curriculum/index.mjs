import {
  lessons as original,
  states,
  status as oldStatus,
} from "../content.mjs";
import { workshops as existing } from "../workshops.mjs";
import { meaning as previous } from "../meaning.mjs";
import { bridges } from "./bridges.mjs";
import { foundations } from "./foundations.mjs";
import { lecture } from "./lecture.mjs";
import { advanced } from "./advanced.mjs";
import { domains, source } from "./core.mjs";
import { extensions } from "./extensions.mjs";
export { states, domains };
export const lessons = original.slice(),
  workshops = existing.slice(),
  meaning = previous.slice();
const refs = ["19", "A", "13 et 19", "P", "P", "P", "P"];
for (const [
  n,
  [d, src, pre, name, en, formula, method, errorExample, error, python, tests],
] of bridges.entries()) {
  const i = 7 + n;
  refs[i] = src;
  lessons[i] = [
    name,
    domains[d],
    en,
    meaning[i][1],
    formula,
    method,
    errorExample,
    error,
    pre,
    [workshops[i].test, ...tests],
    python,
  ];
}
for (const a of [...lecture, ...foundations, ...advanced, ...extensions]) {
  const i = a.id;
  if (lessons[i]) throw Error("Identifiant déjà attribué " + i);
  refs[i] = a.src;
  lessons[i] = [
    a.name,
    domains[a.domain],
    a.english,
    a.idea,
    a.formula,
    a.method,
    a.example,
    a.error,
    a.pre,
    a.questions,
    a.code,
  ];
  workshops[i] = a;
  meaning[i] = [a.question, a.idea, a.interpret];
}
export const status = (i) => (i < 7 ? oldStatus(i) : source(refs[i]));
export const reference = (i) =>
  status(i) === "Cours"
    ? "Lecture 2 · " +
      (refs[i] === "Complément"
        ? "Exercice complémentaire"
        : "Diapo " + refs[i])
    : status(i);
export const number = (n) => String(n).padStart(2, "0");
export const ids = lessons.map((_, i) => i);
export const groups = domains.map((d) =>
  ids.filter((i) => lessons[i][1] === d),
);
export function code(i) {
  const d = domains.indexOf(lessons[i][1]);
  return number(d) + "." + number(groups[d].indexOf(i) + 1);
}
export const courseGroups = [
  ["04–11", "Tableaux, formes et calculs", [15, 14, 16, 8, 18]],
  ["13–16", "Axes et risque de portefeuille", [17, 2, 37, 9, 26, 19, 7, 20]],
  ["17", "Sélections conditionnelles", [10]],
  ["18", "Simulations vectorisées", [11, 22]],
  ["19", "Rendements de vingt actifs", [21, 0, 23, 24, 12, 26, 19, 7]],
  ["Complément", "Minimum de variance et performance", [13, 25]],
];
