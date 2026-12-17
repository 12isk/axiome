export const filename = "axe-exemple-interets-simples.md";
export const source = `# Intérêts simples

L’intérêt simple se calcule sur le capital de départ.
Pour une durée d’un an, 200 € placés à un taux de 5 % produisent 10 € d’intérêts.
Dans cet exemple, le calcul est 200 × 0,05 = 10.
`;
export const title = "Intérêts simples · cours fictif";
const quote = "Dans cet exemple, le calcul est 200 × 0,05 = 10.";
export const lesson = {
  intro: "Comprends comment le capital et le taux donnent le montant des intérêts sur un an.",
  sections: [{
    heading: "Calculer les intérêts sur un an",
    body: "Le capital est le montant placé au départ. Le taux de 5 % s’écrit 0,05. Multiplie 200 euros par 0,05 pour obtenir 10 euros.",
    source: filename,
    quote,
  }],
  questions: [{
    type: "numeric",
    prompt: "Combien d’euros rapportent 200 euros placés à 5 % pendant un an ?",
    operation: "*",
    a: 200,
    b: 0.05,
    answer: 10,
    source: filename,
    quote,
  }],
};
