# AXIOME
Laboratoire de mathématiques en français. Avec Node 26 et npm, exécuter `npm ci`, puis `npm run dev`. Ouvrir http://localhost:3000. Pour la production locale, utiliser `npm run build` puis `npm start`.

La page initiale présente la loi normale. Ctrl K ouvre la recherche. Les nombres des paramètres se valident par Entrée ou en quittant le champ. Les bornes se déplacent aussi sur la figure. Préférences permet de transférer les données locales au format JSON. Utiliser uniquement ses propres exports.

Le catalogue dans app/content.mjs suit un schéma positionnel documenté en tête de fichier. Ajouter les leçons en fin de tableau pour préserver les identifiants locaux. Les calculs sont dans app/math.mjs et la figure dans app/Lab.jsx. La navigation interne utilise l’état React. Le rechargement revient à la dernière notion.

Tests via `npm test` puis, après compilation, `node check.mjs` avec Chrome installé et le port 3987 libre. Voir COVERAGE.md pour les limites.
Le bouton Guide en haut de page ouvre une visite interactive réutilisable. Les textes de compréhension et les conseils de lecture se trouvent dans app/meaning.mjs. Les figures des ateliers sont dans app/ConceptGraph.jsx et la cloche illustrative dans app/Practice.jsx.

## Catalogue et navigation

Le registre complet se trouve dans app/curriculum/index.mjs. Les identifiants 0 à 6 conservent les premières leçons et 7 à 13 reprennent les ateliers de cours. Pour une nouvelle leçon, ajouter un identifiant à la fin de la série, sa légende dans symbols.mjs et sa figure dans ResponsePlot.jsx si le graphique standard ne convient pas. Le registre alimente Explorer, les tests, les références et la carte des connaissances.

Le réglage Préférences → Lecture simplifiée réduit le mouvement et présente les ateliers en colonne. Après compilation, node audit.mjs lance les contrôles de toutes les pages sur le port 3989.

## Exercices Python

Dans *Mes cours*, choisis un atelier dans *Choisir un atelier*, puis ouvre *Exercice Python*. Les sept leçons correspondantes proposent le même exercice sous *Lire le calcul en Python*. Sous l’éditeur, *Exécuter le code* lance le premier exemple et *Vérifier le code* compare le résultat sur plusieurs entrées. Le code saisi reste dans l’éditeur pendant l’exercice et ne modifie pas la progression.

Le navigateur charge Pyodide et NumPy à la demande depuis jsDelivr. Après compilation, `node python.browser.mjs` vérifie le parcours avec Chrome et une connexion à jsDelivr.

## Import privé des cours

Dans *Mes cours*, l’espace *Cours privés* permet aux comptes autorisés de déposer un support. Les originaux sont dans un bucket Supabase privé. La fonction `prepare-course-import` extrait le texte et prépare une entrée pour la tâche ChatGPT. Le compte responsable traite la file depuis *Traitement des supports*. Le serveur contrôle les citations, la structure des leçons et les calculs des exercices numériques avant de rendre une leçon visible. Les leçons et leurs exercices sont accessibles depuis *Leçons publiées*.

L’export GitHub Pages de `12isk/axiome` inclut l’URL et la clé publique du projet Supabase AXIOME. Pour cibler un projet de développement, renseigne `NEXT_PUBLIC_SUPABASE_URL` et `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. Les clés d’administration sont réservées au serveur et au test hébergé. La [consigne de la tâche](supabase/CHATGPT-TASK.md) décrit le parcours du navigateur de ChatGPT. La réinitialisation du mot de passe utilise Supabase Auth. L’envoi à des adresses extérieures à l’équipe Supabase nécessite un SMTP personnalisé.

Les PDF scannés doivent contenir une couche OCR avant le dépôt. Les cellules de notebooks et les scripts déposés sont lus comme du texte. Le [test hébergé](tests/private-course-hosted.browser.mjs) vérifie un faux cours sur l’export sous `/axiome`, avec une base Supabase de test sans supports réels.
