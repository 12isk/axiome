function test(label, args, expected) {
  return { label, args, expected };
}

export const pythonExercises = {
  7: {
    instruction:
      "Calcule la volatilité du portefeuille avec les poids des actifs et leur matrice de covariance. Calcule d’abord la variance, puis prends sa racine carrée. La fonction doit renvoyer une fraction décimale, par exemple 0,14 pour 14 %.",
    starter: `import numpy as np

def calculer(poids, covariance):
    # poids contient la part investie dans chaque actif.
    # covariance contient les variances sur sa diagonale.
    # L’opérateur @ réalise un produit matriciel.
    return None`,
    hint: "Multiplie les poids par la matrice et par les poids une seconde fois. Prends la racine du nombre obtenu.",
    cases: [
      test("Deux actifs indépendants", [[0.5, 0.5], [[0.04, 0], [0, 0.04]]], Math.sqrt(0.02)),
      test("Deux actifs parfaitement corrélés", [[0.5, 0.5], [[0.04, 0.04], [0.04, 0.04]]], 0.2),
      test("Un seul actif", [[1], [[0.09]]], 0.3),
    ],
  },
  8: {
    instruction:
      "Calcule la valeur d’un panier en multipliant chaque quantité par le prix correspondant, puis en additionnant les produits. Renvoie un nombre en euros.",
    starter: `import numpy as np

def calculer(quantites, prix):
    # quantites et prix sont des vecteurs de même longueur.
    return None`,
    hint: "Avec NumPy, * multiplie les éléments deux à deux. Il reste à additionner les produits.",
    cases: [
      test("Trois parts à 4 € et deux parts à 3 €", [[3, 2], [4, 3]], 18),
      test("Un produit absent du panier", [[1, 0, 4], [2, 8, 3]], 14),
      test("Un prix avec des centimes", [[3], [1.15]], 3.45),
    ],
  },
  9: {
    instruction:
      "Calcule la covariance descriptive entre deux séries mesurées aux mêmes dates. Centre chaque série en lui retirant sa moyenne, multiplie les écarts deux à deux et renvoie la moyenne de ces produits.",
    starter: `import numpy as np

def calculer(a, b):
    # a et b contiennent des observations appariées.
    return None`,
    hint: "Pour la covariance descriptive, divise la somme des produits par le nombre de paires. Avec np.cov, le réglage correspondant est ddof=0.",
    cases: [
      test("Deux séries qui progressent ensemble", [[2, 6], [4, 8]], 4),
      test("Deux séries en sens opposés", [[1, 3], [4, 2]], -1),
      test("Une série constante", [[2, 2, 2], [0, 8, 1]], 0),
    ],
  },
  10: {
    instruction:
      "Sélectionne les valeurs strictement positives. Renvoie un vecteur qui contient ces valeurs dans leur ordre d’origine.",
    starter: `import numpy as np

def calculer(valeurs):
    # Un masque booléen associe vrai ou faux à chaque valeur.
    return None`,
    hint: "Compare les valeurs à zéro, puis utilise le masque comme indice. Le zéro doit être exclu.",
    cases: [
      test("Un seul nombre strictement positif", [[-2, 0, 3]], [3]),
      test("Plusieurs nombres à conserver dans l’ordre", [[4, -1, 2, 0, 4]], [4, 2, 4]),
      test("Aucun nombre strictement positif", [[0, -5]], []),
    ],
  },
  11: {
    instruction:
      "Calcule les positions après chaque déplacement à partir de zéro. Dans le tableau de pas, chaque colonne contient une trajectoire et chaque ligne correspond à un instant. Renvoie un tableau de même forme, sans ajouter la position initiale.",
    starter: `import numpy as np

def calculer(pas):
    # Chaque case contient un déplacement de +1 ou −1.
    return None`,
    hint: "Utilise la somme cumulée le long des lignes pour que chaque colonne garde sa propre trajectoire.",
    cases: [
      test("Deux trajectoires et trois déplacements", [[[1, -1], [-1, -1], [1, 1]]], [[1, -1], [0, -2], [1, -1]]),
      test("Une seule trajectoire reste une colonne", [[[-1], [1], [1]]], [[-1], [0], [1]]),
      test("Un déplacement par trajectoire", [[[1, -1, 1]]], [[1, -1, 1]]),
    ],
  },
  12: {
    instruction:
      "Calcule le poids de chaque actif avec la règle inverse-volatilité. Prends l’inverse de chaque volatilité, puis divise chaque inverse par la somme des inverses. Renvoie le vecteur des poids dans le même ordre que les actifs.",
    starter: `import numpy as np

def calculer(volatilites):
    # Les volatilités sont des fractions strictement positives.
    return None`,
    hint: "Après la division par la somme des inverses, les poids doivent totaliser 1.",
    cases: [
      test("Volatilités de 10 % et 20 %", [[0.1, 0.2]], [2 / 3, 1 / 3]),
      test("Trois volatilités identiques", [[0.15, 0.15, 0.15]], [1 / 3, 1 / 3, 1 / 3]),
      test("Un seul actif", [[0.25]], [1]),
    ],
  },
  13: {
    instruction:
      "Calcule les poids du portefeuille de variance minimale. Résous le système qui multiplie la matrice de covariance par un vecteur inconnu et donne un vecteur rempli de uns. Divise ensuite chaque composante de la solution par leur somme. Les poids négatifs sont permis.",
    starter: `import numpy as np

def calculer(covariance):
    # covariance est une matrice carrée définie positive.
    # np.linalg.solve(A, b) résout le système A @ x = b.
    return None`,
    hint: "Crée un 1 par ligne de la matrice et utilise np.linalg.solve. La somme des poids doit être égale à 1.",
    cases: [
      test("Deux actifs indépendants", [[[0.01, 0], [0, 0.04]]], [0.8, 0.2]),
      test("Minimum avec un poids négatif", [[[0.01, 0.015], [0.015, 0.04]]], [1.25, -0.25]),
      test("Trois actifs indépendants de même variance", [[[0.04, 0, 0], [0, 0.04, 0], [0, 0, 0.04]]], [1 / 3, 1 / 3, 1 / 3]),
    ],
  },
};
