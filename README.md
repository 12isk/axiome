# AXIOME
Laboratoire de mathématiques en français. Avec Node 26 et npm, exécuter `npm ci`, puis `npm run dev`. Ouvrir http://localhost:3000. Pour la production locale, utiliser `npm run build` puis `npm start`.

La page initiale présente la loi normale. Ctrl K ouvre la recherche. Les nombres des paramètres se valident par Entrée ou en quittant le champ. Les bornes se déplacent aussi sur la figure. Préférences permet de transférer les données locales au format JSON. Utiliser uniquement ses propres exports.

Le catalogue dans app/content.mjs suit un schéma positionnel documenté en tête de fichier. Ajouter les leçons en fin de tableau pour préserver les identifiants locaux. Les calculs sont dans app/math.mjs et la figure dans app/Lab.jsx. La navigation interne utilise l’état React. Le rechargement revient à la dernière notion.

Tests via `npm test` puis, après compilation, `node check.mjs` avec Chrome installé et le port 3987 libre. Voir COVERAGE.md pour les limites.
Le bouton Guide en haut de page ouvre une visite interactive réutilisable. Les textes de compréhension et les conseils de lecture se trouvent dans app/meaning.mjs. Les figures des ateliers sont dans app/ConceptGraph.jsx et la cloche illustrative dans app/Practice.jsx.

## Catalogue et navigation

Le registre complet se trouve dans app/curriculum/index.mjs. Les identifiants 0 à 6 conservent les premières leçons et 7 à 13 reprennent les ateliers de cours. Pour une nouvelle leçon, ajouter un identifiant à la fin de la série, sa légende dans symbols.mjs et sa figure dans ResponsePlot.jsx si le graphique standard ne convient pas. Le registre alimente Explorer, les tests, les références et la carte des connaissances.

Le réglage Préférences → Lecture simplifiée réduit le mouvement et présente les ateliers en colonne. Après compilation, node audit.mjs lance les contrôles de toutes les pages sur le port 3989.
