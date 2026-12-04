# Thierry Beugre — Portfolio-Blog Bilingue (FR / EN) & Démos Interactives

Portfolio bilingue de **Thierry Beugre, ingénieur électricien et apprenant en développement Web chez HackYourFuture au Danemark**. Il présente mon parcours d'apprentissage et mon objectif de trouver un stage pour progresser en équipe et contribuer au secteur tech, en reliant progressivement mon expérience en énergie et télécoms au Web, aux infrastructures intelligentes et à l'IoT.

---

## ✨ Nouveautés de cette refonte

- **Bilinguisme intégral FR / EN** (switch permanent dans la barre de navigation + sauvegarde `localStorage`), incluant toutes les sections et les 13 démos interactives.
- **Journal d'Évolution (Portfolio-Blog)** : récit chronologique de l'ingénierie terrain à la formation HYF, aux projets Web et à l'objectif de contribuer aux secteurs énergie, infrastructures intelligentes et IoT au Danemark.
- **Cursus HackYourFuture Foundation interactif (11 modules)** : barre de progression globale (86% / 10 sur 11), mise en surbrillance de **Intro to Agile** (terminé la semaine dernière) et de **Career Training** (en cours, fin ce dimanche) avec inspecteur détaillé.
- **Projets, tests et vues source** :
  - Les filtres bilingues incluent les catégories réellement utilisées par les projets; le compteur « Tous / All » est calculé à partir du catalogue.
  - **Lancer le test** conserve les exercices interactifs dans `#demo-modal`.
  - **Grandeur nature** ouvre directement les pages HTML locales disponibles lorsque `index.html` est ouvert en `file://`. En hébergement, les chemins locaux sont remplacés par une vue source structurée avec liens GitHub vérifiés, objectif et extrait de code.
  - Les sources sont organisées dans des dépôts séparés : `practice-js-suite`, `gemini-backend`, `web-showcase-pack`, `recipe-app` et `portfolio`. Les projets déjà hébergés dans `hyf-foundation`, `Study_groupApp`, `My-perso-exercises` et `HYF_week-1` restent dans leurs dépôts respectifs.
- **Contact pratique** : le formulaire prépare un courriel prérempli vers `beugreakath18@gmail.com`; l’icône Email de « Retrouvez-moi » copie l’adresse et affiche une confirmation, sans afficher l’adresse ni ajouter un bouton de copie séparé.
- **Prévention des erreurs JavaScript** : les dépendances essentielles sont vérifiées au démarrage, les erreurs non interceptées affichent un message bilingue avec option de rechargement, et les préférences continuent de fonctionner si le stockage du navigateur est indisponible.
- **Réseaux sociaux** : les liens GitHub, LinkedIn, CodePen et freeCodeCamp sont dans « Retrouvez-moi »; freeCodeCamp reprend l’icône Font Awesome utilisée dans l’exercice HYF.
- **Confidentialité des aperçus** : Study Group et Family Hub utilisent des visuels neutres; les noms de membres, les détails familiaux/budgétaires et l'ancienne capture du portfolio ne sont pas publiés.
- **Validation de fin de cours protégée par code** :
  - Dans la section **Cursus HackYourFuture**, entrez le code secret **`HYF2026`** pour déverrouiller l'édition des modules et marquer *Career Training* (ou tout autre cours) comme terminé (`localStorage`). Pour changer ce code, calculez le nouveau hash FNV-1a dans `script.js` (`EXPECTED_CODE_HASH`).
  - **Inclus** : `devin/recipeApp` (`recipe-app` & `render`), `hyf-foundation` (toutes branches : HTML/CSS, Git, AI, JS Weeks 1–4, Web Architecture, Database SQLite, Intro-to-Backend, Intro-to-Frontend), `Practice Thierry` (`Study-JS`, `Gemini-Javascript`, `Gemini-backend`, `Faiz Dev`, `Navbar`, `HYF-week 1`, `Test`, `git-practice`), GitHub (`WaveRivers-surf-school`, `Order-Form`), et Vibe Coding (`study-Group`, `app famille`).
  - **Strictement exclus** : `hyf-classroom`, `StilleOgRolligTV`, et `Study-Group-HYF-CONSERVE` (aucun doublon).

---

## 📁 Architecture des fichiers

```text
portfolio/
├── index.html         # Structure sémantique (Hero, About, Evolution Log, HYF Roadmap, Projects, Contact)
├── style.css          # Thème Dark/Light, Smooth Scroll, Responsive Grid, Timeline & Modal styles
├── projects-data.js   # Dictionnaire FR/EN, cursus HYF, Evolution Log & catalogue des 13 projets
├── demos.js           # Moteur universel des 13 simulateurs interactifs & aperçus de code
├── fullviews.js       # Vues des sources locales et dossiers de code
├── script.js          # Contrôleur principal (i18n, thème, scroll-spy, IntersectionObserver, filtres)
└── README.md          # Documentation
```

---

## 🚀 Aperçu local

1. Ouvrez `index.html` avec **Live Server** dans VS Code (recommandé) ou lancez un serveur local :
   ```bash
   python3 -m http.server 8080
   ```
2. Accédez à `http://localhost:8080` pour tester le switch FR/EN, les filtres et les 13 démos interactives.

Le dépôt contient les fichiers de l'application listés ci-dessus. Les sources locales situées hors du dossier servi ne sont pas publiées avec le portfolio; en mode Live Server ou sur une version hébergée, utilisez le lien GitHub de la vue source.
