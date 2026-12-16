import j from "jstat";
export const fmt = (n, d = 3) =>
  n.toLocaleString("fr-FR", { maximumFractionDigits: d }).replace("-", "−");
export function distribution(bin, m, s, a, b) {
  if (
    ![m, s, a, b].every(Number.isFinite) ||
    a > b ||
    (bin
      ? !Number.isInteger(m) ||
        m < 1 ||
        s < 0 ||
        s > 1 ||
        ![a, b].every(Number.isInteger)
      : s <= 0)
  )
    throw RangeError();
  const pdf = (x) => (bin ? j.binomial.pdf(x, m, s) : j.normal.pdf(x, m, s));
  let prob = 0;
  if (bin) {
    for (let i = Math.max(0, a); i <= Math.min(m, b); i++) prob += pdf(i);
  } else {
    const c = (x) => j.normal.cdf(x, 0, 1);
    prob =
      a > m ? c((m - a) / s) - c((m - b) / s) : c((b - m) / s) - c((a - m) / s);
  }
  return {
    pdf,
    prob: Math.min(1, prob),
    mean: bin ? m * s : m,
    variance: bin ? m * s * (1 - s) : s * s,
  };
}
export function parse(t) {
  const v = t
    .trim()
    .replaceAll("−", "-")
    .replaceAll(",", ".")
    .replaceAll(/\s/g, "");
  if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:\/(?:\d+\.?\d*|\.\d+))?%?$/.test(v))
    return NaN;
  const [x, y = 1] = v.replace("%", "").split("/");
  return +y ? +x / y / (v.endsWith("%") ? 100 : 1) : NaN;
}
export function portfolio(w, a, b, r) {
  if (!(w >= 0 && w <= 1 && a >= 0 && b >= 0 && Math.abs(r) <= 1))
    throw RangeError();
  const x = w * a,
    y = (1 - w) * b;
  return Math.sqrt((x - y) ** 2 + 2 * x * y * (1 + r));
}
