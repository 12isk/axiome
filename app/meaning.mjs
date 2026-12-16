// The question, the intuition, and the reading cue for each workshop.
export const meaning = [
  [
    "Où se concentrent les valeurs ?",
    "La loi normale décrit des variations symétriques autour d’une moyenne. Les petits écarts sont fréquents, les grands plus rares. L’écart-type donne l’échelle de ces écarts.",
    "Les points dessinent le profil de la densité. La probabilité correspond à l’aire entre les traits. Élargis l’intervalle et observe ce que tu gagnes dans les extrémités.",
  ],
  [
    "Combien de fois l’événement va-t-il se produire ?",
    "La loi binomiale donne une probabilité à chaque nombre de succès possible. Elle suppose un nombre fixé d’essais indépendants, avec la même chance de succès à chaque essai.",
    "Chaque barre correspond à un nombre de succès sur trois. Les quatre probabilités totalisent 100 %. Repère la barre de deux succès et compare-la à celle de trois.",
  ],
  [
    "Une moyenne suffit-elle pour décrire une série ?",
    "La moyenne est le point d’équilibre des valeurs. L’écart-type mesure à quel point elles s’en éloignent. Une moyenne stable peut cacher de fortes variations.",
    "Les trois repères représentent trois observations. Les segments mesurent leur distance à la moyenne, indiquée par le trait vertical. À zéro, les trois valeurs coïncident.",
  ],
  [
    "Quelle part tombe entre deux limites ?",
    "La fonction de répartition cumule les probabilités jusqu’à une limite incluse. Pour une variable continue à densité, ce cumul est l’aire sous la courbe à gauche de cette limite.",
    "Les deux lignes montrent des cumuls sur 100 observations. La portion entre les deux repères mesure ce qui s’ajoute après J2 et jusqu’à J5 inclus.",
  ],
  [
    "L’événement a-t-il eu lieu ?",
    "Une épreuve de Bernoulli transforme une question en deux nombres. On note 1 si l’événement a lieu et 0 sinon. La probabilité de 1 est aussi la moyenne théorique de ce nombre.",
    "Les hauteurs représentent les probabilités de 0 et de 1. Chaque point de pourcentage gagné d’un côté est perdu de l’autre.",
  ],
  [
    "Combien de groupes différents peut-on former ?",
    "Une combinaison compte un groupe une seule fois, quel que soit l’ordre de sélection. Pour deux éléments distincts, chaque paire aurait été comptée deux fois si on gardait l’ordre.",
    "Chaque point représente une paire entre la ligne et la colonne. La diagonale associerait un élément à lui-même. L’autre moitié répéterait les mêmes paires en sens inverse.",
  ],
  [
    "Quelle part du total cela représente-t-il ?",
    "Une fraction compare une quantité à un tout. Une fréquence mesure la part observée. Une probabilité décrit la chance d’un événement dans un modèle. Elles peuvent avoir la même valeur et répondre à des questions différentes.",
    "Chaque cercle vaut un vingtième du total, soit 5 %. Les cercles pleins représentent les cas retenus.",
  ],
  [
    "Pourquoi mélanger deux actifs peut-il réduire le risque ?",
    "La volatilité mesure la dispersion des rendements. La corrélation indique si les écarts des deux actifs ont tendance à aller ensemble ou à se compenser. Leur combinaison détermine le risque du portefeuille.",
    "Chaque point de la courbe représente une répartition possible entre A et B. Le repère indique ton choix. À +1, la courbe est plate car les deux volatilités sont identiques.",
  ],
  [
    "Comment donner une valeur à un ensemble de quantités ?",
    "Le produit scalaire associe chaque quantité à son propre prix, puis additionne les contributions. Il transforme deux listes de même longueur en un seul total. Un produit matriciel répète cette opération pour chaque paire ligne et colonne.",
    "Les deux premières barres montrent les contributions séparées. La troisième les réunit. Une unité de A en plus augmente le total de 4 €.",
  ],
  [
    "Les deux séries évoluent-elles ensemble ?",
    "Une ligne décrit une observation et une colonne suit une variable. La covariance compare les écarts de chaque variable à sa propre moyenne. Elle est positive si les écarts de même sens dominent et négative si les écarts opposés dominent.",
    "Lis chaque paire à la même date. Si A monte et B baisse, les écarts ont des signes opposés. Si une série reste constante, sa covariance avec l’autre vaut zéro.",
  ],
  [
    "Quelles observations respectent la règle ?",
    "Un masque booléen associe une réponse vraie ou fausse à chaque valeur. Il conserve les positions, ce qui permet de retrouver les observations sélectionnées ou de les compter.",
    "Les points pleins sont strictement à droite du seuil. Un point placé exactement sur le trait reste exclu.",
  ],
  [
    "Où arrive-t-on après plusieurs changements ?",
    "Une marche aléatoire construit une trajectoire en accumulant des pas tirés au hasard. Le pas est un changement, la position est le résultat de tous les changements depuis le départ.",
    "Le point 0 est le départ. Chaque segment ajoute ou retire une unité. Le curseur dévoile une trajectoire fixée pour pouvoir la relire dans les deux sens.",
  ],
  [
    "Comment donner moins de poids à ce qui varie le plus ?",
    "La pondération inverse donne à chaque élément un score égal à un divisé par sa dispersion. On divise ensuite chaque score par le total des scores pour répartir exactement 100 %.",
    "Chaque barre représente une part du même total. Quand B devient deux fois plus variable que A, sa part devient deux fois plus petite que celle de A.",
  ],
  [
    "Quel mélange varie le moins ?",
    "Minimiser la variance consiste à comparer les répartitions possibles et à choisir celle dont les fluctuations sont les plus faibles. La variance est le carré de l’écart-type. Les deux atteignent leur minimum au même endroit.",
    "Lis la courbe de gauche à droite. Chaque position correspond à un poids de A et le reste va à B. Le point le plus bas minimise la dispersion, sans garantir le meilleur rendement.",
  ],
];
