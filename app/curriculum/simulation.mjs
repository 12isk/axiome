function generator(seed) {
  let state = seed >>> 0;
  return () => {
    state = (Math.imul(1664525, state) + 1013904223) >>> 0;
    return (state + 0.5) / 4294967296;
  };
}
export function walks(seed, count = 5000, steps = 1000) {
  const rng = generator(seed),
    paths = [],
    ends = [];
  for (let i = 0; i < count; i++) {
    let position = 0;
    const path = [0];
    for (let j = 0; j < steps; j++) {
      position += rng() < 0.5 ? -1 : 1;
      if (i < 5) path.push(position);
    }
    if (i < 5) paths.push(path);
    ends.push(position);
  }
  const mean = ends.reduce((s, n) => s + n, 0) / count;
  return {
    paths,
    mean,
    sd: Math.sqrt(ends.reduce((s, n) => s + (n - mean) ** 2, 0) / count),
  };
}
export function basket(seed, weighted = true) {
  const rng = generator(seed),
    ids = Array.from({ length: 20 }, (_, i) => i);
  const ret = ids.map(() => 0.4 * rng() - 0.2),
    vol = ids.map(() => 0.02 + 0.38 * rng());
  const total = vol.reduce((s, v) => s + 1 / v, 0);
  const w = vol.map((v) => (weighted ? 1 / v / total : 0.05));
  const series = ids.map((i) =>
    Float64Array.from(
      { length: 2500 },
      () =>
        ret[i] / 250 +
        (vol[i] / Math.sqrt(250)) *
          Math.sqrt(-2 * Math.log(rng())) *
          Math.cos(2 * Math.PI * rng()),
    ),
  );
  const centered = series.map((a) => {
    const m = a.reduce((s, v) => s + v, 0) / a.length;
    return a.map((v) => v - m);
  });
  const dot = (a, b) => {
    let sum = 0;
    for (let i = 0; i < a.length; i++) sum += a[i] * b[i];
    return sum;
  };
  const norm = centered.map((a) => Math.sqrt(dot(a, a)));
  const corr = ids.map((i) =>
    ids.map((k) => dot(centered[i], centered[k]) / (norm[i] * norm[k])),
  );
  const variance = ids.reduce(
    (s, i) =>
      s +
      w[i] * vol[i] * ids.reduce((t, k) => t + corr[i][k] * w[k] * vol[k], 0),
    0,
  );
  return {
    ret,
    vol,
    w,
    corr,
    variance,
    risk: Math.sqrt(variance),
    profit: dot(w, ret),
  };
}
