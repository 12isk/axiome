# Validation

- npm test vérifie les calculs de référence, les paramètres parcourus, les clés numériques, les formules KaTeX, les relations de prérequis, les simulations et le cas de portefeuille. La correction des nouvelles questions accepte un écart de 0,00051 dans l’unité demandée pour les résultats arrondis à trois décimales.
- node check.mjs teste le guide, la réduction des animations, un parcours de test, la persistance du favori, les ateliers de cours et la comparaison des lois.
- node audit.mjs parcourt la navigation, les 17 domaines et les 72 leçons dans Chrome à 1 440 et 390 px. Il inspecte les vues du quotidien, de finance, d’exercice, de révision et de test, les erreurs de rendu et les débordements horizontaux. Les 216 réponses de référence sont soumises sur ordinateur. Ce parcours vérifie l’interface et la correction, pas indépendamment chaque résultat mathématique.
- Le portefeuille à cinq actifs est calculé par factorisation de Cholesky et comparé à une inversion indépendante avec jStat. Les portefeuilles simulés utilisent des tirages reproductibles, distincts des suites exactes de NumPy.
