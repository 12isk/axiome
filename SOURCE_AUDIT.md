# Lecture 2
L’archive fournie reste intacte dans Téléchargements. Deux paires d’exports ont été rapprochées par comparaison des lignes sources. Les titres Markdown deviennent des commentaires. Les cellules de sortie enregistrées ne sont pas des références indépendantes.

## NumPy · 48 cellules et export Python
- 4–5. Construction, types, formes, zéros, uns, intervalles semi-ouverts. Les opérations vectorisées s’appliquent case par case. Le broadcasting aligne les dimensions depuis la droite, avec égalité ou dimension 1.
- 7. Le tirage entier dans [0,2[ donne 0 ou 1. Le seuil 0,5 produit des pas symétriques. Le trajet contient ici la position initiale.
- 8–9. Indices à partir de zéro, tranches à borne supérieure exclue. Une vue transmet les modifications, une copie les isole.
- 10–11. Reshape conserve le nombre d’éléments. Transposer échange les axes. Pour deux matrices de uns 2 × 2, dot donne des 2, multiply des 1. sqrt agit terme à terme.
- 13. Diagonale D et corrélation C donnent DCD. Avec w équipondéré, la variance vaut (0,15² + 0,20² + 0,25² + 2 × (0,003 + 0,015 + 0,035))/9 = 0,0256667. Volatilité ≈ 16,02 %. Un tableau (3,) ne change pas de forme avec .T.
- 14–16. Réductions selon l’axe, différence symétrique, matrice de Gram XᵀX. Inversibilité seulement si les colonnes sont indépendantes.
- 17. Sélection conditionnelle, comptage des valeurs strictement positives. Le masque et la somme donnent le même décompte que le filtrage suivi de len sur le résultat aplati.

## Final Exercises New · 31 cellules et export Python
- 18. Matrice 1 000 × 5 000, une colonne par trajectoire. cumsum sur l’axe 0 exclut le zéro initial. Le double for conserve position et walk entre répétitions et stocke des références à la même liste. Réinitialiser dans la boucle extérieure. Pour comparer les durées, aligner tailles, stockage et génération, sans tracé.
- 19. Rendements et volatilités uniformes annuels. Sous indépendance temporelle, normaliser par 250 et √250. Les tirages normaux sont indépendants entre actifs dans ce modèle, les corrélations empiriques fluctuent. corrcoef avec rowvar=False est la bonne orthographe. La variance wᵀDCDw nécessite une racine pour la volatilité. Les poids (1/σᵢ)/Σ(1/σⱼ) somment à un.
- Complément. Cinq actifs, budget unitaire sans contrainte de signe. Résoudre Σu = 1 et normaliser u. Contrôler la positivité de la covariance. Le Sharpe R/σ suppose un taux sans risque nul. Vérification par factorisation de Cholesky et inversion jStat. Poids A à E de 74,804 %, −15,039 %, 21,629 %, 10,244 % et 8,362 %. Rendement espéré de 6,105 %, volatilité de 9,079 % et Sharpe de 0,6724 pour un taux nul.

Les extraits français de Mes cours sont des adaptations pédagogiques. Aucun code de l’archive n’est exécuté.

