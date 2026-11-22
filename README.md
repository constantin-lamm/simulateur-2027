# Pronostic 2027 — V1

Simulateur gratuit et non partisan de la présidentielle 2027 : primaire de la droite, candidatures, participation, premier tour (curseurs à 100 %), reports de voix, résultat animé, carte à partager et lien personnel.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Le site (accueil, parcours en 5 étapes, résultat) |
| `styles.css` | Le design (clair et sombre, mobile d'abord) |
| `app.js` | La logique du simulateur, le partage, la carte image |
| `common.js` | Fonctions communes : portraits, fiches, graphique, thème |
| `candidats.html` | Galerie et fiches des candidats |
| `mentions-legales.html` | Mentions légales et données personnelles (à compléter) |
| `data.js` | **Toutes les données** : candidats, scores de départ, reports, dates, sources. C'est le seul fichier à modifier pour mettre à jour les chiffres. |
| `methode.html` | Page Méthode et sources (générée à partir de `data.js`) |
| `api/pronostics.js` | Fonction serveur : moyenne anonyme des joueurs |

## Tester sur son Mac

```bash
cd presidentielle-2027 && python3 -m http.server 4827
```

Puis ouvrir http://localhost:4827. La moyenne des joueurs ne s'affiche qu'une fois le site en ligne.

## Mettre en ligne (gratuit, environ 20 minutes)

1. Créer un compte sur github.com et y déposer ce dossier (bouton « Add file → Upload files »).
2. Créer un compte sur vercel.com avec GitHub, puis « Add New → Project » et choisir le dépôt. Aucun réglage : cliquer « Deploy ».
3. Dans le projet Vercel : onglet « Storage » → « Upstash for Redis » → créer la base gratuite et la relier au projet. Les variables `KV_REST_API_URL` et `KV_REST_API_TOKEN` sont ajoutées toutes seules. Redéployer.
4. Acheter le nom de domaine (environ 10 €/an) et l'ajouter dans « Settings → Domains ».

## Avant la mise en ligne publique

- Choisir le nom définitif (le nom « Pronostic 2027 » est provisoire).
- Compléter `mentions-legales.html` (éditeur, contact, directeur de la publication). Sans publicité, un éditeur non professionnel peut ne donner son identité qu'à l'hébergeur (LCEN) ; avec la publicité, il faudra l'identité complète.
- Demander un avis écrit à la Commission des sondages : un simulateur dont les valeurs de départ viennent de sondages peut être assimilé à une « simulation de vote » (loi n° 77-808, art. 1er), avec dépôt de notice avant publication.
- Héberger les polices et les portraits sur le site (aujourd'hui chargés depuis Google Fonts et Wikimedia).
- Régler une limite de débit sur `/api/pronostics` dans le pare-feu Vercel, et créer la base Upstash en région UE.
- Les publicités viendront plus tard : il faudra alors un bandeau de consentement (cookies publicitaires).
