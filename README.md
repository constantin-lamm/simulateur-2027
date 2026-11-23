# Pronostic 2027

Simulateur gratuit et non partisan de la présidentielle 2027, en ligne sur https://simulateur2027.fr.

Le parcours compte 6 étapes : primaire de la droite, candidatures, participation, premier tour (curseurs ou saisie au clavier, total à 100 %, blancs et nuls), reports de voix des éliminés, mobilisation au second tour (électeurs des finalistes, abstentionnistes, blancs et nuls). Il se termine par un résultat animé, une carte image à partager avec tout le résultat, un lien personnel et la moyenne des participants. Une simulation express (un seul écran) est aussi proposée.

## Fichiers

| Fichier | Rôle |
|---|---|
| `index.html` | Le site : accueil, parcours en 6 étapes, résultat |
| `styles.css` | Le design (clair et sombre, mobile d'abord) |
| `app.js` | La logique du simulateur : calculs, lien partagé `?s=`, carte image |
| `common.js` | Fonctions communes : portraits, fiches, graphique, thème |
| `data.js` | **Toutes les données** : candidats, scores de départ, sondages, reports, participation, dates, sources. C'est le fichier à modifier pour mettre à jour les chiffres. |
| `candidats.html` | Galerie et fiches des candidats |
| `methode.html` | Méthode et sources (tableaux générés à partir de `data.js`) |
| `durif.html` | Page dédiée à un candidat |
| `mentions-legales.html` | Mentions légales et données personnelles |
| `img/` | Portraits des candidats, hébergés sur le site |
| `api/pronostics.js` | Fonction serveur Vercel : moyenne anonyme des participants (Upstash Redis) |
| `robots.txt`, `sitemap.xml` | Référencement |
| `vercel.json`, `package.json` | Configuration Vercel |

## Mettre à jour le site

1. Modifier les fichiers en local et vérifier avec le serveur de test.
2. Monter le numéro de version `?v=` des scripts et feuilles de style modifiés dans les pages HTML, et `assetVersion` dans `data.js` si les portraits changent : sinon les navigateurs gardent l'ancienne version en cache.
3. Déposer les fichiers modifiés sur ce dépôt (« Add file → Upload files ») : un fichier du même nom remplace l'ancien. Vercel redéploie tout seul en une minute environ.
4. Ne jamais déposer ici de notes de travail : tout ce qui est dans le dépôt est servi publiquement par Vercel (sauf ce README, exclu par `.vercelignore`).

## Tester sur son Mac

```bash
cd presidentielle-2027 && python3 -m http.server 4827
```

Puis ouvrir http://localhost:4827. La moyenne des participants ne s'affiche qu'en ligne.

## Hébergement

- Vercel (offre gratuite), relié à ce dépôt GitHub privé.
- Base Upstash for Redis reliée au projet (variables `KV_REST_API_URL` et `KV_REST_API_TOKEN`).
- Domaine simulateur2027.fr chez OVH. Le CNAME `www` reste à configurer.

## Points encore ouverts

- Demander un avis écrit à la Commission des sondages : un simulateur dont les valeurs de départ viennent de sondages peut être assimilé à une « simulation de vote » (loi n° 77-808, art. 1er).
- Vérifier que `mentions-legales.html` est complet (éditeur, contact, directeur de la publication).
- Héberger les polices sur le site (aujourd'hui chargées depuis Google Fonts).
- Régler une limite de débit sur `/api/pronostics` dans le pare-feu Vercel, et vérifier que la base Upstash est en région UE.
- Si des publicités arrivent un jour : bandeau de consentement aux cookies publicitaires.
- Le jeu « 200 jours à l'Élysée » (`elysee.html`, `elysee.js`, `elysee-data.js`) est en préparation : il n'est pas encore sur ce dépôt.
