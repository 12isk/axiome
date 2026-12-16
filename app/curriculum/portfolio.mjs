// Lecture 2, Extra exercise. All inputs are annual decimal rates.
export const corr = [
  [1, 0.6, 0.4, 0.3, 0.2],
  [0.6, 1, 0.5, 0.3, 0.1],
  [0.4, 0.5, 1, 0.2, 0.1],
  [0.3, 0.3, 0.2, 1, -0.5],
  [0.2, 0.1, 0.1, -0.5, 1],
];
export const vol = [0.1, 0.2, 0.15, 0.25, 0.3],
  returns = [0.06, 0.1, 0.06, 0.08, 0.12];
const dot = (a, b) => a.reduce((s, n, i) => s + n * b[i], 0);
const normalize = (a) => a.map((v) => v / a.reduce((s, t) => s + t, 0));
export const cov = corr.map((r, i) => r.map((v, k) => v * vol[i] * vol[k]));
// Cholesky + triangular solves: avoid forming an explicit matrix inverse.
export function solveRisk(C) {
  const n = C.length;
  if (
    !n ||
    C.some(
      (r, i) =>
        r.length !== n ||
        r.some((v, k) => !Number.isFinite(v) || Math.abs(v - C[k][i]) > 1e-10),
    )
  )
    throw RangeError("Matrice incompatible");
  const L = C.map((r) => r.map(() => 0));
  for (let i = 0; i < n; i++)
    for (let k = 0; k <= i; k++) {
      let s = C[i][k];
      for (let j = 0; j < k; j++) s -= L[i][j] * L[k][j];
      if (i === k && s <= 0) throw RangeError("Matrice non définie positive");
      L[i][k] = i === k ? Math.sqrt(s) : s / L[k][k];
    }
  const y = new Array(n).fill(0),
    u = y.slice();
  for (let i = 0; i < n; i++) y[i] = (1 - dot(L[i], y)) / L[i][i];
  for (let i = n - 1; i >= 0; i--)
    u[i] =
      (y[i] -
        dot(
          L.map((r) => r[i]),
          u,
        )) /
      L[i][i];
  return normalize(u);
}
export const optimum = solveRisk(cov);
export function evaluateWeights(w) {
  if (
    w.length !== 5 ||
    !w.every(Number.isFinite) ||
    Math.abs(w.reduce((s, x) => s + x, 0) - 1) > 1e-8
  )
    throw RangeError();
  const variance = dot(
      w,
      cov.map((r) => dot(r, w)),
    ),
    risk = Math.sqrt(variance),
    ret = dot(w, returns);
  return { variance, risk, ret, sharpe: ret / risk };
}
export const inverse = normalize(vol.map((v) => 1 / v));
export function mix(x) {
  return optimum.map((v) => 0.2 + (x / 100) * (v - 0.2));
}
