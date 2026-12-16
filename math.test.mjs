import test from "node:test";
import { workshops } from "./app/workshops.mjs";
test("Ateliers du quotidien et de finance", () => {
  assert.equal(workshops.length, 14);
  for (const a of workshops) {
    const [, min, max, step] = a.control;
    for (let n = 0; n <= Math.round((max - min) / step); n++)
      for (const finance of [true, false]) {
        const result = a.calc(min + n * step, finance, a.second?.[4]);
        assert.doesNotMatch(
          JSON.stringify(result),
          /NaN|undefined|Infinity|\bnull\b/,
        );
      }
  }
  assert.equal(workshops[0].calc(1, false)[0], "68,27 %");
  assert.equal(workshops[1].calc(50, true)[0], "37,5 %");
  assert.equal(workshops[7].calc(-1, true, 50)[0], "0 %");
  assert.equal(workshops[11].calc(5, true)[0], "101 €");
  assert.equal(workshops[12].calc(20, true)[0], "66,67 %");
  assert.equal(workshops[13].calc(80, true)[0], "8,944 %");
});
import assert from "node:assert/strict";
import { distribution as d, parse, portfolio } from "./app/math.mjs";
const near = (x, y) => assert(Math.abs(x - y) < 1e-6);
test("normale", () => {
  near(d(false, 0, 1, -10, 0).prob, 0.5);
  near(d(false, 0, 1, -10, 1).prob, 0.841345);
  near(d(false, 0, 1, -1, 1).prob, 0.682689);
});
test("binomiale", () => {
  const v = d(true, 10, 0.5, 5, 5);
  near(v.prob, 0.24609375);
  near(v.mean, 5);
  near(v.variance, 2.5);
  near(d(true, 10, 1, 10, 10).prob, 1);
});
test("saisie", () => {
  for (const t of ["0,5", "1/2", "50 %"]) near(parse(t), 0.5);
  assert(Number.isNaN(parse("1/0")));
});
test("diversification", () =>
  [0, 0.141421356, 0.2].forEach((v, i) =>
    near(portfolio(0.5, 0.2, 0.2, i - 1), v),
  ));
test("limites", () => {
  assert.throws(() => portfolio(0.5, 1, 1, 2));
  assert.throws(() => d(false, 0, 0, 0, 1));
  assert.throws(() => d(true, 5, 1.1, 2, 3));
});
