# Simulateur 2027

**[simulateur2027.fr](https://simulateur2027.fr)** : un site gratuit et non partisan pour se faire une idée de l'élection présidentielle française de 2027.

*English summary: a free, non-partisan website about the 2027 French presidential election. Visitors build their own two-round forecast from the latest polls, then play a 24-question game that matches their views with political thinkers, economists and the candidates. Static HTML, CSS and vanilla JavaScript, deployed on Vercel with two serverless functions.*

## Ce que fait le site

**Le simulateur (3 min).** Le visiteur construit son scénario, de la primaire de la droite au dépouillement du second tour :
- choix des candidats en lice et de la participation ;
- scores du premier tour, en partant du dernier sondage publié ;
- reports de voix des éliminés et mobilisation au second tour ;
- résultat animé, carte image à partager, lien personnel et moyenne anonyme des pronostics des autres visiteurs.

**Le jeu des penseurs (11 min).** 24 dilemmes en trois parties : philosophie, économie, histoire. Après chaque réponse, l'objection la plus forte. À la fin :
- le penseur et l'économiste les plus proches parmi 51 (de Socrate à Piketty) ;
- une place sur sept axes politiques ;
- le candidat dont les positions sont les plus proches, calculé de la même façon pour tous.

**Les pages d'information.** Fiches des candidats, duels de second tour, historique des sondages, fiches des 51 penseurs, méthode et sources.

## Principes

- **Neutralité** : les mêmes règles pour tous les candidats, présentés de la droite à la gauche comme dans les tableaux de sondages, puis classés selon les scores ; aucun candidat nommé dans les questions du jeu.
- **Sources** : chiffres de départ tirés des sondages publiés (institut, date, échantillon) ; positions des candidats sourcées.
- **Vie privée** : aucun compte, aucun cookie, aucun identifiant ; mesure d'audience anonyme.

## Technique

| | |
|---|---|
| Interface | HTML, CSS et JavaScript sans framework, mobile d'abord, thème clair et sombre |
| Données | `data.js` (candidats, sondages, reports), `philo-data.js` et `eco-data.js` (questions du jeu) |
| Pages générées | fiches candidats, duels, sondages et penseurs produites par script à partir des données, pour le référencement |
| Serveur | deux fonctions Vercel (`api/`) avec Upstash Redis : moyenne anonyme des pronostics, classement d'un mini-jeu |
| Appli | installable sur téléphone (manifeste et service worker) |
| Hébergement | Vercel, déploiement automatique à chaque mise à jour de ce dépôt |

## Fichiers principaux

| Fichier | Rôle |
|---|---|
| `index.html`, `app.js` | Accueil et simulateur |
| `philosophie.html` | Le jeu des penseurs |
| `common.js`, `pages.js` | Fonctions communes, pages candidats, duels et sondages |
| `styles.css` | Le design |
| `candidats/`, `second-tour/`, `penseurs/` | Pages générées |
| `api/` | Fonctions serveur |
| `sw.js`, `site.webmanifest` | Appli installable |
| `vercel.json` | Adresses, en-têtes et cache |
