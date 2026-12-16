import { distribution, fmt, portfolio } from "./math.mjs";
const f = (x) => fmt(x, 2);
const pct = (x) => f(100 * x) + " %";
// A shared input drives both situations so the learner can compare them directly.
export const workshops = [
  {
    name: "Lire la courbe en cloche",
    control: ["Nombre d’écarts-types", 0.5, 3, 0.5, 1],
    daily: [
      "Combien de temps prévoir pour le bus ?",
      "Ton trajet dure en moyenne 30 minutes. Une variation typique vaut 5 minutes. Imagine que les durées suivent une loi normale. Si tu élargis la fenêtre autour de 30, vas-tu inclure plus ou moins de trajets ?",
    ],
    finance: [
      "Les variations d’un fonds",
      "Supposons un rendement quotidien normal, centré sur 0 %, avec un écart-type de 2 points de pourcentage. Garde la même largeur en écarts-types. La proportion change-t-elle ?",
    ],
    calc: (x, b) => {
      const m = b ? 0 : 30,
        s = b ? 2 : 5,
        u = b ? " %" : " min",
        p = distribution(false, 0, 1, -x, x).prob;
      return [
        pct(p),
        [
          b ? "Part des rendements" : "Part des trajets",
          f(x) + " × " + s + " = " + f(x * s) + u + " de chaque côté",
          "De " + f(m - x * s) + u + " à " + f(m + x * s) + u,
        ],
        b
          ? "On a changé d’unité. Pourtant, à nombre d’écarts-types égal, tu retrouves la même proportion que pour le bus. Le risque réel dépend de la validité du modèle."
          : "Sur 100 trajets, environ " +
            Math.round(p * 100) +
            " dureraient entre " +
            f(m - x * s) +
            " et " +
            f(m + x * s) +
            " minutes selon ce modèle. Les points dessinent la cloche. C’est l’aire sélectionnée qui donne cette proportion.",
      ];
    },
    test: [
      "Avec une moyenne de 30 min et un écart-type de 5 min, quelle est la borne haute à deux écarts-types ?",
      40,
      "Pars du centre et ajoute deux fois la dispersion.",
      "30 + 2 × 5 = 40 min.",
    ],
  },
  {
    name: "Compter les succès",
    control: ["Chance de succès par essai (%)", 0, 100, 5, 50],
    daily: [
      "Deux paniers sur trois",
      "Tu tentes trois lancers francs. Chaque lancer a la même chance de réussir, indépendamment des autres. Cherche la probabilité de réussir exactement deux tirs. Essaie aussi 100 %.",
    ],
    finance: [
      "Deux remboursements sur trois",
      "Trois clients doivent rembourser un prêt. Pour cet exemple, leurs remboursements sont indépendants et de même probabilité. On veut exactement deux remboursements, quel que soit le client en défaut.",
    ],
    calc: (x, b) => {
      let p = x / 100;
      return [
        pct(3 * p * p * (1 - p)),
        [
          b ? "Deux remboursements" : "Deux paniers",
          "Une suite précise → " + f(p) + " × " + f(p) + " × " + f(1 - p),
          "Trois places possibles pour l’échec",
        ],
        "À 100 %, les trois essais réussissent. La probabilité d’en réussir exactement deux retombe à zéro. Un choc commun aux emprunteurs remettrait en cause l’indépendance.",
      ];
    },
    test: [
      "Si chaque suite de trois résultats a une chance sur huit, quelle est la probabilité de deux succès exactement ?",
      0.375,
      "Écris les trois positions possibles de l’échec.",
      "3 × 1/8 = 3/8 = 37,5 %.",
    ],
  },
  {
    name: "Mesurer la dispersion",
    control: ["Écart au centre", 0, 10, 1, 3],
    daily: [
      "Trois déjeuners, un même budget moyen",
      "Le déjeuner du mardi coûte 12 €. Le lundi tu dépenses un peu moins, le mercredi autant de plus. Augmente cet écart. La moyenne suffit-elle pour savoir combien emporter chaque jour ?",
    ],
    finance: [
      "Trois rendements mensuels",
      "Un fonds gagne en moyenne 2 % par mois sur trois mois. Éloigne le premier et le dernier rendement du centre, en points de pourcentage. Compare leur dispersion à moyenne constante.",
    ],
    calc: (x, b) => {
      let m = b ? 2 : 12,
        u = b ? " points" : " €";
      return [
        f(Math.sqrt((2 * x * x) / 3)) + u,
        [
          "Écart-type des trois valeurs",
          [m - x, m, m + x].map((n) => f(n) + (b ? " %" : " €")).join("  ·  "),
          "Variance → (" +
            x +
            "² + 0 + " +
            x +
            "²) / 3 ≈ " +
            f((2 * x * x) / 3),
        ],
        "Les écarts opposés s’annulent dans la moyenne. Les carrés les rendent tous deux positifs. Prends la racine de la variance pour retrouver l’unité de départ.",
      ];
    },
    test: [
      "Pour 9, 12 et 15 €, quelle est la variance de ces trois prix en euros carrés ?",
      6,
      "Les écarts au centre sont −3, 0 et 3.",
      "(9 + 0 + 9) / 3 = 6.",
    ],
  },
  {
    name: "Soustraire deux cumuls",
    control: ["Part cumulée au jour 5 (%)", 30, 100, 5, 80],
    daily: [
      "Quand les colis arrivent-ils ?",
      "Sur 100 colis, 30 sont arrivés au plus tard au deuxième jour. Choisis combien sont arrivés au plus tard au cinquième. Combien sont arrivés pendant les jours 3, 4 et 5 ?",
    ],
    finance: [
      "Encaissements de factures",
      "Sur 100 factures, 30 sont réglées avant la fin du deuxième jour. Tu veux compter celles réglées pendant les trois jours suivants. Une facture déjà payée au jour 2 figure aussi dans le total au jour 5.",
    ],
    calc: (x, b) => [
      x - 30 + " %",
      [
        b ? "Factures encaissées entre J3 et J5" : "Livraisons entre J3 et J5",
        "À J5 → " + x + " sur 100",
        "Retire les 30 déjà comptés à J2",
      ],
      "Le cumul contient toute l’histoire jusqu’à la date choisie. En retirant le passé commun, tu isoles la période qui t’intéresse.",
    ],
    test: [
      "Si 40 % des factures sont réglées à J2 et 95 % à J5, quelle part est réglée de J3 à J5 ?",
      0.55,
      "Retire les règlements déjà inclus à J2.",
      "95 % − 40 % = 55 %.",
    ],
  },
  {
    name: "Coder une réponse oui ou non",
    control: ["Probabilité de l’événement (%)", 0, 100, 5, 15],
    daily: [
      "Le train sera-t-il en retard ?",
      "Note 1 si le train est en retard, 0 sinon. Sur cent trajets comparables, combien de retards attends-tu ? Le nombre observé peut s’écarter de cette prévision.",
    ],
    finance: [
      "Un emprunteur fera-t-il défaut ?",
      "Note 1 pour un défaut, 0 pour un remboursement. Le mot « succès » désigne ici l’événement suivi, même quand il est défavorable.",
    ],
    calc: (x, b) => [
      x + " sur 100",
      [
        b ? "Défauts attendus" : "Retards attendus",
        "Probabilité de 0 → " + (100 - x) + " %",
        "Moyenne → 1 × " + f(x / 100) + " + 0 × " + f(1 - x / 100),
      ],
      "Un indicateur ne prend que deux valeurs. Sa moyenne théorique est la probabilité de l’événement codé 1.",
    ],
    test: [
      "Si le risque de défaut vaut 4 %, quelle est la probabilité de remboursement dans ce modèle ?",
      0.96,
      "Les deux issues épuisent les possibilités.",
      "100 % − 4 % = 96 %.",
    ],
  },
  {
    name: "Choisir une paire",
    control: ["Nombre de choix disponibles", 2, 10, 1, 4],
    daily: [
      "Deux parfums de glace",
      "Choisis deux parfums différents. Vanille puis citron donne le même duo que citron puis vanille. Combien de duos restent-ils si tu retires les doublons ?",
    ],
    finance: [
      "Deux titres dans un portefeuille",
      "Tu choisis deux titres distincts à parts égales. Acheter A puis B ou B puis A donne la même composition.",
    ],
    calc: (x, b) => [
      (x * (x - 1)) / 2,
      [
        b ? "Portefeuilles possibles" : "Duos possibles",
        x + " × " + (x - 1) + " = " + x * (x - 1) + " choix ordonnés",
        "Chaque paire apparaît deux fois",
      ],
      "Divise par deux pour oublier l’ordre. Si le premier titre reçoit 80 % et le second 20 %, les deux ordres donnent des portefeuilles différents.",
    ],
    test: [
      "Avec 6 titres, combien de paires distinctes peux-tu former ?",
      15,
      "Compte les listes puis supprime les doublons.",
      "6 × 5 / 2 = 15.",
    ],
  },
  {
    name: "Passer du nombre à la part",
    control: ["Nombre de cas sur 20", 0, 20, 1, 5],
    daily: [
      "La part des vélos rouges",
      "Vingt vélos occupent un parking. Change le nombre de vélos rouges. Quelle est la probabilité de choisir un vélo rouge si chaque vélo a la même chance d’être pris ?",
    ],
    finance: [
      "La part des jours de hausse",
      "Observe vingt séances de Bourse. Combien se sont terminées en hausse ? La fréquence décrit ces séances. Elle ne garantit rien sur la prochaine.",
    ],
    calc: (x, b) => [
      pct(x / 20),
      [
        b ? "Fréquence des hausses" : "Part des vélos rouges",
        x + " / 20 = " + f(x / 20),
        f(x / 20) + " × 100 = " + x * 5,
      ],
      "Pour comparer deux groupes de tailles différentes, ramène chacun à une base de 100. Ici, un seul cas change la part de 5 points.",
    ],
    test: [
      "Sur 20 séances, 8 sont en hausse. Quelle est leur fréquence ?",
      0.4,
      "Divise le nombre de hausses par le total.",
      "8 / 20 = 0,4 = 40 %.",
    ],
  },
  {
    name: "Diversifier les risques",
    control: ["Corrélation", -1, 1, 0.1, 0],
    second: ["Part de A (%)", 0, 100, 5, 50],
    daily: [
      "Deux caisses au supermarché",
      "En moyenne, chaque caissière sert 100 clients par heure. Imagine que A en serve 120. Si B en sert 80, leur moyenne reste à 100. Si B en sert aussi 120, elle monte à 120. Essaie une corrélation de −1 puis de +1 à parts égales. Chaque caisse a un écart-type de 20 clients par heure.",
    ],
    finance: [
      "Deux actifs de même volatilité",
      "Chaque actif a une volatilité annuelle de 20 %. La corrélation mesure à quel point leurs variations évoluent ensemble. Essaie de réduire le risque en modifiant le poids de A et observe ce qui arrive à +1.",
    ],
    calc: (r, b, w) => {
      let a = w / 5,
        c = 20 - a;
      return [
        f(portfolio(w / 100, 20, 20, r)) + (b ? " %" : " clients/h"),
        [
          b ? "Volatilité du portefeuille" : "Écart-type du débit moyen",
          "Contributions → " + a + " et " + c,
          "Variance → " +
            a +
            "² + " +
            c +
            "² + 2 × (" +
            f(r) +
            ") × " +
            a +
            " × " +
            c,
        ],
        "Prends la racine de la variance. À poids égaux, deux écarts parfaitement opposés se compensent. Avec une corrélation de +1, les écarts se renforcent et le gain de diversification disparaît.",
      ];
    },
    test: [
      "À parts égales et avec une corrélation de −1, quelle est la volatilité si les deux actifs ont la même volatilité ?",
      0,
      "Les deux écarts pondérés sont exactement opposés.",
      "La variance vaut 10² + 10² − 200 = 0. Sa racine vaut 0.",
    ],
  },
  {
    name: "Multiplier et additionner",
    control: ["Quantité de A", 0, 10, 1, 3],
    daily: [
      "Le ticket de caisse",
      "Tu achètes des cahiers à 4 € et deux stylos à 3 €. Fais varier le nombre de cahiers. Pourquoi multiplier avant de faire la somme ?",
    ],
    finance: [
      "La valeur de deux positions",
      "Tu détiens des parts de A à 4 € et deux parts de B à 3 €. Les quantités forment une ligne et les prix une colonne. Leur produit donne la valeur totale.",
    ],
    calc: (x, b) => [
      4 * x + 6 + " €",
      [
        b ? "Valeur du portefeuille" : "Total du ticket",
        x + " × 4 € = " + 4 * x + " €",
        "2 × 3 € = 6 €",
      ],
      "Le produit terme à terme conserve les deux sous-totaux. Le produit ligne par colonne les additionne. Une ligne 1 × 2 multipliée par une colonne 2 × 1 donne une seule case.",
    ],
    test: [
      "Avec cinq parts à 4 € et deux à 3 €, que vaut le portefeuille en euros ?",
      26,
      "Multiplie chaque quantité par son propre prix.",
      "5 × 4 + 2 × 3 = 26 €.",
    ],
  },
  {
    name: "Lire les lignes et les colonnes",
    control: ["Deuxième valeur de A", 0, 12, 1, 6],
    daily: [
      "Deux boutiques sur deux jours",
      "Le lundi, A et B vendent 2 et 4 livres. Le mardi, B en vend 8. Modifie les ventes de A le mardi et calcule une moyenne par boutique.",
    ],
    finance: [
      "Deux actifs sur deux périodes",
      "Chaque ligne contient les rendements de A et B pour une période. Les lignes valent [2, 4] puis [A, 8], en %. Comment savoir si les deux séries s’écartent de leur moyenne dans le même sens ?",
    ],
    calc: (x, b) =>
      b
        ? [
            f(x - 2) + " points²",
            [
              "Covariance descriptive",
              "Moyennes → " + f((x + 2) / 2) + " % et 6 %",
              "Produits des écarts → (" +
                f((2 - x) / 2) +
                ") × (−2) et " +
                f((x - 2) / 2) +
                " × 2",
            ],
            "Fais la moyenne des deux produits. Une valeur négative traduit des mouvements opposés. Deux périodes suffisent pour ce calcul, mais beaucoup plus sont nécessaires pour estimer le risque.",
          ]
        : [
            f((2 + x) / 2) + " livres",
            [
              "Moyenne de A par jour",
              "A → (2 + " + x + ") / 2",
              "B → (4 + 8) / 2 = 6",
            ],
            "Avec axis=0, NumPy parcourt les lignes et garde un résultat par colonne. Avec axis=1, il résume chaque journée.",
          ],
    test: [
      "Sur les deux jours, B vend 4 puis 8 livres. Quelle est sa moyenne par jour ?",
      6,
      "Garde uniquement la colonne B.",
      "(4 + 8) / 2 = 6.",
    ],
  },
  {
    name: "Filtrer par condition",
    control: ["Seuil", -2, 5, 1, 0],
    daily: [
      "Les jours au-dessus de zéro",
      "Les températures de cinq matins sont −2, 0, 1, 3 et 5 °C. Combien dépassent strictement ton seuil ?",
    ],
    finance: [
      "Les séances au-dessus de la cible",
      "Les rendements observés sont −2, 0, 1, 3 et 5 %. Sélectionne les séances qui dépassent ta cible. Regarde ce qui arrive quand tu fixes la cible à 3 %.",
    ],
    calc: (x, b) => {
      let a = [-2, 0, 1, 3, 5].map((n) => +(n > x));
      return [
        a.reduce((s, n) => s + n, 0) + " / 5",
        [
          b ? "Séances retenues" : "Matins retenus",
          "Test → valeur > " + x,
          "Masque → " + a.join("  "),
        ],
        "Chaque 1 correspond à un vrai. Leur somme donne le nombre de valeurs retenues. Une valeur égale au seuil ne passe pas le test strict.",
      ];
    },
    test: [
      "Parmi −2 %, 0 %, 1 %, 3 % et 5 %, combien de rendements dépassent strictement 1 % ?",
      2,
      "Écarte aussi la valeur 1.",
      "Seuls 3 et 5 dépassent 1.",
    ],
  },
  {
    name: "Cumuler des déplacements",
    control: ["Nombre de pas", 1, 8, 1, 4],
    daily: [
      "Les étages de l’ascenseur",
      "Tu pars du rez-de-chaussée. À chaque arrêt tu montes ou descends d’un étage. Avance pas à pas pour distinguer le dernier déplacement de la position atteinte.",
    ],
    finance: [
      "Un cours qui avance par pas de 1 €",
      "Un titre démarre à 100 €. On utilise les mêmes pas pour représenter une trajectoire possible. Ici les variations sont en euros, donc on les additionne.",
    ],
    calc: (x, b) => {
      let a = [1, -1, 1, 1, -1, -1, -1, 1].slice(0, x),
        v = b ? 100 : 0,
        pos = a.map((n) => (v += n));
      return [
        v + (b ? " €" : ""),
        [
          b ? "Dernier cours" : "Étage atteint",
          "Pas → " + a.map((n) => (n > 0 ? "+1" : "−1")).join("  "),
          "Positions → " + pos.join("  "),
        ],
        "À chaque étape, ajoute le nouveau pas à la position précédente. Pour simuler plusieurs trajectoires, chaque colonne doit repartir du même point avec ses propres tirages.",
      ];
    },
    test: [
      "Le titre part de 100 €. Après +1, −1, +1 et +1 €, quel est son cours en euros ?",
      102,
      "Ajoute les pas dans l’ordre.",
      "100 + 1 − 1 + 1 + 1 = 102 €.",
    ],
  },
  {
    name: "Pondérer par le risque",
    control: ["Dispersion de B", 5, 40, 5, 20],
    daily: [
      "Deux itinéraires de livraison",
      "Le temps de trajet varie avec un écart-type de 10 minutes sur A. Modifie celui de B. Pour privilégier le trajet le plus régulier, une règle possible consiste à attribuer les livraisons en proportion inverse de ces écarts-types.",
    ],
    finance: [
      "Répartir le capital",
      "A présente une volatilité de 10 % et B celle que tu choisis en %. On veut réduire le poids relatif du plus volatil. Les deux parts doivent toujours totaliser 100 %.",
    ],
    calc: (x, b) => [
      pct(x / (10 + x)),
      [
        b ? "Part du capital sur A" : "Part des livraisons sur A",
        "Scores → 1/10 et 1/" + x,
        "Part de B → " + pct(10 / (10 + x)),
      ],
      "Divise chaque score par la somme des deux scores. Si B varie deux fois plus que A, A reçoit deux fois plus de poids. Cette règle ignore la corrélation.",
    ],
    test: [
      "La volatilité de A vaut 10 %, celle de B vaut 30 %. Quel poids reçoit A avec la règle inverse-volatilité ?",
      0.75,
      "Partage le total en trois parts pour A et une pour B.",
      "3 / (3 + 1) = 75 %.",
    ],
  },
  {
    name: "Chercher la variance minimale",
    control: ["Part de A (%)", 0, 100, 1, 50],
    daily: [
      "Combiner deux mesures",
      "Deux capteurs mesurent la même température sans biais. Leurs erreurs sont indépendantes, avec des écarts-types de 1 et 2 °C. Cherche la moyenne pondérée la plus stable. Compare 50 %, 80 % et 100 %.",
    ],
    finance: [
      "Trouver le portefeuille le moins volatil",
      "Deux actifs non corrélés ont des volatilités de 10 % et 20 %. Garde les mêmes poids que pour les capteurs. Où se situe le minimum ?",
    ],
    calc: (x, b) => {
      let a = b ? 10 : 1,
        v = portfolio(x / 100, a, 2 * a, 0);
      return [
        fmt(v, 3) + (b ? " %" : " °C"),
        [
          b ? "Volatilité" : "Écart-type de l’erreur",
          "A → " + f((x / 100) * a) + " au carré",
          "B → " + f(((100 - x) / 100) * a * 2) + " au carré",
        ],
        "Avec une corrélation nulle, additionne les carrés puis prends la racine. Le minimum est à 80 % sur A. Sa variance est quatre fois plus faible, il reçoit donc quatre fois le poids de B.",
      ];
    },
    test: [
      "Si A reçoit 80 % du capital, quelle part reste pour B ?",
      0.2,
      "Les deux poids doivent totaliser 100 %.",
      "100 % − 80 % = 20 %.",
    ],
  },
];
