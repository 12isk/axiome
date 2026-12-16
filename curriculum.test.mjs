import test from "node:test";
import assert from "node:assert/strict";
import katex from "katex";
import j from "jstat";
import {
  lessons,
  workshops,
  groups,
  ids,
  meaning,
  code,
} from "./app/curriculum/index.mjs";
import { correct } from "./app/curriculum/core.mjs";
import { parse } from "./app/math.mjs";
import { walks, basket } from "./app/curriculum/simulation.mjs";
import {
  cov,
  optimum,
  evaluateWeights,
  solveRisk,
  mix,
} from "./app/curriculum/portfolio.mjs";
const near = (x, y, e = 1e-8) => assert(Math.abs(x - y) < e, x + " ≠ " + y);
test("17 domaines, références, formules et prérequis sans cycles", () => {
  assert.equal(groups.length, 18);
  assert(groups.slice(1).every((a) => a.length));
  assert.equal(groups.flat().length, 72);
  assert.equal(new Set(ids.map(code)).size, 72);
  function visit(i, seen) {
    assert(!seen.includes(i), "cycle " + seen + " > " + i);
    lessons[i][8].forEach((k) => visit(k, [...seen, i]));
  }
  for (const i of ids) {
    visit(i, []);
    const l = lessons[i];
    assert.equal(l[9].length, 3);
    assert(meaning[i][1].length > 50);
    assert(!katex.renderToString(l[4]).includes("katex-error"));
    for (const q of [...l[9], workshops[i].test]) {
      assert(Number.isFinite(q[1]));
      const answer = String(q[1]).replace(".", ",");
      assert(correct(parse(answer), answer, q), i + " " + answer);
      assert(!correct(NaN, "", q));
    }
  }
});
test("Les réglages restent finis dans les deux contextes", () => {
  for (const a of workshops) {
    const [, min, max, step] = a.control;
    for (let k = 0; k <= Math.round((max - min) / step); k++) {
      const x = +(min + k * step).toFixed(7);
      for (const finance of [true, false]) {
        const result = a.calc(x, finance, a.second?.[4]);
        assert.doesNotMatch(
          JSON.stringify(result),
          /NaN|undefined|Infinity|\bnull\b|∞/,
          a.name,
        );
        if (a.compute) assert(Number.isFinite(a.compute(x, finance)[0]));
      }
    }
  }
});
test("Cas de référence des domaines", () => {
  const calc = (i, x) => workshops[i].compute(x, true)[0];
  near(calc(14, 4), 90);
  near(calc(18, 2), 14);
  near(calc(19, 0.4), 80);
  near(calc(21, 0), 50);
  near(calc(23, 250), Math.sqrt(250));
  near(calc(24, 60), 9);
  near(calc(27, 130), 2);
  near(calc(29, 2), 110.25);
  near(calc(37, 2), 4);
  near(calc(38, 75), 10);
  near(calc(42, 0) / 100, 0.0497870684);
  near(calc(43, 1) / 100, 0.86466471676);
  near(calc(46, 100), 1.96);
  near(calc(47, 54), 4.55002639, 1e-6);
  near(calc(48, 2), 13 / 3);
  near(calc(49, -0.8), 90);
  near(calc(50, 3), 17);
  near(calc(51, -2), -4);
  near(calc(52, 3), 9);
  near(calc(54, 40), 25.0822656);
  near(calc(61, 2), (100 * 15 * 364) / 15504);
  near(calc(63, 2), 7.655282, 1e-5);
  near(calc(64, 60), 4);
  near(calc(68, 0), 50);
  near(calc(71, 4.8), Math.sqrt(80));
});
test("Solution du complément par inversion indépendante", () => {
  const rowSums = j.inv(cov).map((row) => row.reduce((a, b) => a + b, 0));
  const total = rowSums.reduce((a, b) => a + b, 0);
  rowSums.forEach((v, i) => near(v / total, optimum[i]));
  const stats = evaluateWeights(optimum);
  near(stats.variance, 1 / total);
  near(stats.ret, 0.0610504, 1e-6);
  near(stats.risk, 0.09079354, 1e-6);
  near(stats.sharpe, 0.6724091, 1e-6);
  for (let i = 0; i <= 140; i++)
    assert(evaluateWeights(mix(i)).risk >= stats.risk - 1e-10);
  assert.throws(() =>
    solveRisk([
      [1, 1],
      [1, 1],
    ]),
  );
  assert.throws(() =>
    solveRisk([
      [1, 2],
      [2, 1],
    ]),
  );
  assert.throws(() => evaluateWeights([1, 1, 1, 1, 1]));
});
test("Simulations reproductibles et dimensions", () => {
  const a = walks(42);
  assert.equal(a.paths.length, 5);
  assert.equal(a.paths[0].length, 1001);
  assert.equal(a.paths[1][0], 0);
  assert.notDeepEqual(a.paths[0], a.paths[1]);
  assert.deepEqual(a.paths, walks(42, 5).paths);
  const b = basket(42),
    c = basket(42, false);
  assert.deepEqual(b.vol, c.vol);
  assert.deepEqual(b.ret, c.ret);
  assert.equal(b.w.length, 20);
  near(
    b.w.reduce((s, v) => s + v, 0),
    1,
  );
  b.w.forEach((w, i) => {
    near(b.corr[i][i], 1);
    near(w * b.vol[i], b.w[0] * b.vol[0]);
  });
  near(b.risk ** 2, b.variance);
});
