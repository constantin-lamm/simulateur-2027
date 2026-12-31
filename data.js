/* ==========================================================================
   Simulateur 2027 — données. Seul fichier à modifier pour mettre à jour les chiffres.
   ========================================================================== */
globalThis.P27 = {
  updated: "2026-12-31",
  assetVersion: "20261231a",
  // Dates annoncées par l'Élysée le 23 décembre 2026 (décret attendu au plus tard le 31 janvier 2027)
  countdown: [
    { label: "Premier tour · 11 avril", date: "2027-04-11" },
    { label: "Second tour · 25 avril", date: "2027-04-25" }
  ],
  electionDay: "2027-04-11",
  primaryWindow: "2027-01-24",
  // Loi n° 77-808, art. 11 : aucune publication de sondage ni de simulation la veille et le jour du scrutin
  silence: [
    { from: "2027-04-10T00:00:00+02:00", to: "2027-04-11T20:00:00+02:00" },
    { from: "2027-04-24T00:00:00+02:00", to: "2027-04-25T20:00:00+02:00" }
  ],
  inscrits: 48747876,
  exprimesRatio: 0.978,
  turnoutDefault: 0.737,
  /* Blancs et nuls, en % des votants : 1er tour 2022 (0,79 / 35,92 millions), 2nd tour 2022 (3,02 / 35,10 millions). */
  blank1Default: 2.2,
  blank2Default: 8.6,
  /* Électeurs des finalistes au second tour : vote = part qui vote pour l'un des deux, own = part pour son candidat parmi eux.
     Le Pen et Mélenchon : Toluna-Harris Interactive, 18-19 novembre 2026 (97 / 2 / 1 et 93 / 2 / 5).
     Autres : moyenne de ces deux mesures et d'Ipsos-Sopra Steria 2022 (Macron 98 / 1 / 1, Le Pen 91 / 3 / 6), soit 95 / 2 / 3. */
  r2Loyal: { lepen: { vote: 99, own: 98 }, melenchon: { vote: 95, own: 98 }, _: { vote: 97, own: 98 } },
  /* Abstentionnistes et blancs du 1er tour : part qui vote calée sur 2022 (exprimés officiels du second tour moins ce qu'apportent
     les électeurs du 1er tour selon les reports Ipsos : environ 3,8 millions sur 13,6). Répartition : comme les autres électeurs du second tour. */
  r2AbstVote: 28,
  turnout2022: 73.7,
  turnoutHelp: "73,7 % au premier tour de 2022. Le record date de 1965 : 84,8 %.",

  // Ordre d'affichage : de la droite nationale à la gauche, comme dans les tableaux de sondages
  spectrum: ["zemmour", "dupontaignan", "lepen", "lisnard", "retailleau", "philippe", "attal", "riner", "villepin", "glucksmann", "melenchon", "roussel", "arthaud"],
  primaryPool: ["zemmour", "dupontaignan", "lisnard", "retailleau", "philippe", "attal"],
  alpha: ["arthaud", "attal", "dupontaignan", "glucksmann", "lepen", "lisnard", "melenchon", "philippe", "retailleau", "riner", "roussel", "villepin", "zemmour"],
  primaryContext: "Le 14 décembre 2026, Gabriel Attal a acté l’échec de la primaire de la droite et du centre ; Édouard Philippe refusait d’y participer. Vous pouvez tout de même en imaginer une.",

  families: { ED: "RN, Reconquête, souverainistes", D: "LR, Nouvelle Énergie, droite", C: "Renaissance, Horizons, centre", IND: "Indépendants", GM: "PS, Place publique, écologistes", GR: "LFI, PCF, extrême gauche" },

  /* Reports de voix au second tour : part vers A = a(A) / (a(A) + a(B) + 1).
     Calé sur Toluna-Harris (3-5 et 18-19 novembre 2026) et, pour Zemmour, sur les sondages du jour du vote de 2022. */
  affinity: {
    ED:  { ED: 6,    D: 2.5, C: 0.5,  IND: 0.6, GM: 0.1,  GR: 0.05 },
    D:   { ED: 1.8,  D: 12,  C: 2.4,  IND: 1.0, GM: 1.1,  GR: 0.2 },
    C:   { ED: 0.56, D: 2.5, C: 12,   IND: 1.2, GM: 2.0,  GR: 0.37 },
    IND: { ED: 0.7,  D: 1.0, C: 1.2,  IND: 6,   GM: 1.0,  GR: 0.43 },
    GM:  { ED: 0.17, D: 0.6, C: 1.66, IND: 0.8, GM: 12,   GR: 0.44 },
    GR:  { ED: 0.17, D: 0.25, C: 0.55, IND: 0.5, GM: 0.69, GR: 12 }
  },

  /* Reports de premier tour mesurés par Ifop-Fiducial (13-16 novembre 2026, p. 13) quand un candidat est absent.
     Sous-échantillons réduits : marges larges. */
  firstRoundTransfers: {
    philippe:   { attal: 42, retailleau: 17, glucksmann: 14, lisnard: 12, lepen: 7 },
    attal:      { philippe: 52, lisnard: 23, glucksmann: 9 },
    lisnard:    { retailleau: 30, philippe: 20, lepen: 19, zemmour: 10 },
    retailleau: { lisnard: 39, lepen: 33, philippe: 28 }
  },

  /* Dernier sondage publié : Ifop-Fiducial pour LCI, Le Figaro et Sud Radio (16 décembre). hyps[0] (14 candidatures, la plus large, Polony comprise, sans Tondelier) = scores de départ.
     Chiffres : notice 10434 de la Commission des sondages (résultats publiés, p. 2-5), concordants avec Wikipédia. Marine Tondelier n’est plus testée depuis son soutien à Jean-Luc Mélenchon : son score de départ n’est pas modifié.
     evo : évolution par rapport à la vague Ifop-Fiducial du 7-9 décembre, hypothèse la plus large (notice 10423, p. 2). */
  lastPoll: {
    org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "15-17 décembre 2026", published: "20 décembre 2026", n: "2 059 inscrits",
    margin: "1,4 à 2,9 points",
    evoRef: "vague du 2-3 décembre 2026",
    url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2470",
    hyps: [
      { label: "Hypothèse large (13 candidatures)", scores: {"arthaud": 1, "melenchon": 19, "roussel": 1, "glucksmann": 10, "attal": 5, "philippe": 6, "villepin": 2, "lisnard": 17, "retailleau": 3, "dupontaignan": 1, "lepen": 31, "zemmour": 3, "riner": 1}, evo: {"arthaud": 0, "melenchon": 2, "roussel": 0, "glucksmann": 0, "attal": 0, "philippe": 0, "villepin": 0, "lisnard": 1, "retailleau": -1, "dupontaignan": 0, "lepen": 0, "zemmour": -2, "riner": 0} },
      { label: "Philippe sans Attal (12 candidatures)", scores: {"arthaud": 1, "melenchon": 19, "roussel": 2, "glucksmann": 10, "philippe": 8, "villepin": 2, "lisnard": 18, "retailleau": 3, "dupontaignan": 1, "lepen": 31, "zemmour": 4, "riner": 1} },
      { label: "Attal sans Philippe (12 candidatures)", scores: {"arthaud": 1, "melenchon": 18, "roussel": 2, "glucksmann": 11, "attal": 6, "villepin": 2, "lisnard": 18, "retailleau": 4, "dupontaignan": 1, "lepen": 32, "zemmour": 4, "riner": 1} }
    ]
  },
  // Mentions de la loi n° 77-808 (art. 2) pour les sondages utilisés
  /* Sondages de second tour publiés (pa : score du candidat a, en % des exprimés) */
  r2Polls: [
    { a: "lepen", b: "melenchon", pa: 66, pb: 34, org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "15-17 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2470" },
    { a: "lepen", b: "lisnard", pa: 50, pb: 50, org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "15-17 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2470" },
    { a: "lepen", b: "melenchon", pa: 66, pb: 34, org: "Ifop-Fiducial", for: "LCI, Le Figaro et Sud Radio", field: "14-16 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2467" },
    { a: "lepen", b: "philippe", pa: 57, pb: 43, org: "Ifop-Fiducial", for: "LCI, Le Figaro et Sud Radio", field: "14-16 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2467" },
    { a: "lepen", b: "glucksmann", pa: 55, pb: 45, org: "Ifop-Fiducial", for: "LCI, Le Figaro et Sud Radio", field: "14-16 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2467" },
    { a: "lepen", b: "lisnard", pa: 51, pb: 49, org: "Ifop-Fiducial", for: "LCI, Le Figaro et Sud Radio", field: "14-16 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2467" },
    { a: "lepen", b: "melenchon", pa: 68, pb: 32, org: "OpinionWay", for: "CNews", field: "14-15 décembre 2026", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10433-pres-iv-opinionway-cnews-15-decembre.pdf" },
    { a: "lepen", b: "glucksmann", pa: 55, pb: 45, org: "OpinionWay", for: "CNews", field: "14-15 décembre 2026", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10433-pres-iv-opinionway-cnews-15-decembre.pdf" },
    { a: "lepen", b: "lisnard", pa: 49, pb: 51, org: "OpinionWay", for: "CNews", field: "14-15 décembre 2026", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10433-pres-iv-opinionway-cnews-15-decembre.pdf" },
    { a: "lepen", b: "melenchon", pa: 67, pb: 33, org: "YouGov", for: "Le HuffPost", field: "9-15 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2464" },
    { a: "lepen", b: "philippe", pa: 58, pb: 42, org: "YouGov", for: "Le HuffPost", field: "9-15 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2464" },
    { a: "lepen", b: "glucksmann", pa: 56, pb: 44, org: "YouGov", for: "Le HuffPost", field: "9-15 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2464" },
    { a: "lepen", b: "lisnard", pa: 53, pb: 47, org: "YouGov", for: "Le HuffPost", field: "9-15 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2464" },
    { a: "lepen", b: "attal", pa: 60, pb: 40, org: "YouGov", for: "Le HuffPost", field: "9-15 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2464" },
    { a: "melenchon", b: "philippe", pa: 38, pb: 62, org: "YouGov", for: "Le HuffPost", field: "9-15 décembre 2026", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2464" },
    { a: "lepen", b: "melenchon", pa: 67.5, pb: 32.5, org: "Elabe", for: "BFMTV et La Tribune Dimanche", field: "10-11 décembre 2026", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10430-pres-les-francais-et-l-election-presidentielle-elabe-12-decembre.pdf" },
    { a: "lepen", b: "philippe", pa: 56, pb: 44, org: "Elabe", for: "BFMTV et La Tribune Dimanche", field: "10-11 décembre 2026", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10430-pres-les-francais-et-l-election-presidentielle-elabe-12-decembre.pdf" },
    { a: "lepen", b: "glucksmann", pa: 56, pb: 44, org: "Elabe", for: "BFMTV et La Tribune Dimanche", field: "10-11 décembre 2026", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10430-pres-les-francais-et-l-election-presidentielle-elabe-12-decembre.pdf" },
    { a: "lepen", b: "lisnard", pa: 49.5, pb: 50.5, org: "Elabe", for: "BFMTV et La Tribune Dimanche", field: "10-11 décembre 2026", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10430-pres-les-francais-et-l-election-presidentielle-elabe-12-decembre.pdf" },
    { a: "lepen", b: "melenchon", pa: 67, pb: 33, org: "Ifop-Fiducial", for: "LCI et Sud Radio", field: "7-9 décembre 2026", url: "https://www.ifopgroup.com/wp-content/uploads/2026/12/123014-resultats-ensemble.pdf" },
    { a: "lepen", b: "philippe", pa: 57, pb: 43, org: "Ifop-Fiducial", for: "LCI et Sud Radio", field: "7-9 décembre 2026", url: "https://www.ifopgroup.com/wp-content/uploads/2026/12/123014-resultats-ensemble.pdf" },
    { a: "lepen", b: "glucksmann", pa: 56, pb: 44, org: "Ifop-Fiducial", for: "LCI et Sud Radio", field: "7-9 décembre 2026", url: "https://www.ifopgroup.com/wp-content/uploads/2026/12/123014-resultats-ensemble.pdf" },
    { a: "lepen", b: "lisnard", pa: 50, pb: 50, org: "Ifop-Fiducial", for: "LCI et Sud Radio", field: "7-9 décembre 2026", url: "https://www.ifopgroup.com/wp-content/uploads/2026/12/123014-resultats-ensemble.pdf" },
    { a: "lepen", b: "melenchon", pa: 69, pb: 31, org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "2-3 décembre 2026", url: "https://tolunacorporate.com/wp-content/uploads/2026/12/Rapport-Toluna-Harris-Interactive-Barometre-Presidentielle-2027-Vague-11-M6-RTL-LExpress-7-decembre-2026-1.pdf" },
    { a: "lepen", b: "lisnard", pa: 50, pb: 50, org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "2-3 décembre 2026", url: "https://tolunacorporate.com/wp-content/uploads/2026/12/Rapport-Toluna-Harris-Interactive-Barometre-Presidentielle-2027-Vague-11-M6-RTL-LExpress-7-decembre-2026-1.pdf" },
    { a: "lepen", b: "melenchon", pa: 64, pb: 36, org: "Odoxa", for: "la Presse régionale, Public Sénat et Le Nouvel Obs", field: "2-3 décembre 2026", url: "https://www.odoxa.fr/wp-content/uploads/2026/12/Odoxa-pour-la-Presse-Regionale-Public-Senat-et-le-Nouvel-Obs-Intentions-de-vote-a-lelection-presidentielle-de-2027.pdf" },
    { a: "lepen", b: "philippe", pa: 53.5, pb: 46.5, org: "Odoxa", for: "la Presse régionale, Public Sénat et Le Nouvel Obs", field: "2-3 décembre 2026", url: "https://www.odoxa.fr/wp-content/uploads/2026/12/Odoxa-pour-la-Presse-Regionale-Public-Senat-et-le-Nouvel-Obs-Intentions-de-vote-a-lelection-presidentielle-de-2027.pdf" },
    { a: "lepen", b: "glucksmann", pa: 54, pb: 46, org: "Odoxa", for: "la Presse régionale, Public Sénat et Le Nouvel Obs", field: "2-3 décembre 2026", url: "https://www.odoxa.fr/wp-content/uploads/2026/12/Odoxa-pour-la-Presse-Regionale-Public-Senat-et-le-Nouvel-Obs-Intentions-de-vote-a-lelection-presidentielle-de-2027.pdf" },
    { a: "lepen", b: "lisnard", pa: 47, pb: 53, org: "Odoxa", for: "la Presse régionale, Public Sénat et Le Nouvel Obs", field: "2-3 décembre 2026", url: "https://www.odoxa.fr/wp-content/uploads/2026/12/Odoxa-pour-la-Presse-Regionale-Public-Senat-et-le-Nouvel-Obs-Intentions-de-vote-a-lelection-presidentielle-de-2027.pdf" },
    { a: "lepen", b: "melenchon", pa: 68, pb: 32, org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "27-30 novembre 2026", url: "https://www.sudradio.fr/sud-radio/exclusif-presidentielle-2027-lisnard-au-second-tour-en-cas-de-candidature-unique-droite-centre" },
    { a: "lepen", b: "philippe", pa: 57, pb: 43, org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "27-30 novembre 2026", url: "https://www.sudradio.fr/sud-radio/exclusif-presidentielle-2027-lisnard-au-second-tour-en-cas-de-candidature-unique-droite-centre" },
    { a: "lepen", b: "glucksmann", pa: 59, pb: 41, org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "27-30 novembre 2026", url: "https://www.sudradio.fr/sud-radio/exclusif-presidentielle-2027-lisnard-au-second-tour-en-cas-de-candidature-unique-droite-centre" },
    { a: "lepen", b: "lisnard", pa: 53, pb: 47, org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "27-30 novembre 2026", url: "https://www.sudradio.fr/sud-radio/exclusif-presidentielle-2027-lisnard-au-second-tour-en-cas-de-candidature-unique-droite-centre" },
    { a: "lepen", b: "attal", pa: 60, pb: 40, org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "27-30 novembre 2026", url: "https://www.sudradio.fr/sud-radio/exclusif-presidentielle-2027-lisnard-au-second-tour-en-cas-de-candidature-unique-droite-centre" },
    { a: "lepen", b: "retailleau", pa: 61, pb: 39, org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "27-30 novembre 2026", url: "https://www.sudradio.fr/sud-radio/exclusif-presidentielle-2027-lisnard-au-second-tour-en-cas-de-candidature-unique-droite-centre" },
    { a: "lepen", b: "melenchon", pa: 69, pb: 31, org: "OpinionWay", for: "CNews", field: "25-26 novembre 2026", url: "https://www.commission-des-sondages.fr/notices/files/notices/2026/novembre/10400-pres-iv-vague-5-opinionway-26-novembre.pdf" },
    { a: "lepen", b: "philippe", pa: 59, pb: 41, org: "OpinionWay", for: "CNews", field: "25-26 novembre 2026", url: "https://www.commission-des-sondages.fr/notices/files/notices/2026/novembre/10400-pres-iv-vague-5-opinionway-26-novembre.pdf" },
    { a: "lepen", b: "glucksmann", pa: 58, pb: 42, org: "OpinionWay", for: "CNews", field: "25-26 novembre 2026", url: "https://www.commission-des-sondages.fr/notices/files/notices/2026/novembre/10400-pres-iv-vague-5-opinionway-26-novembre.pdf" },
    { a: "lepen", b: "lisnard", pa: 55, pb: 45, org: "OpinionWay", for: "CNews", field: "25-26 novembre 2026", url: "https://www.commission-des-sondages.fr/notices/files/notices/2026/novembre/10400-pres-iv-vague-5-opinionway-26-novembre.pdf" },
    { a: "lepen", b: "melenchon", pa: 65, pb: 35, org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "18-19 novembre 2026", url: "https://tolunacorporate.com/wp-content/uploads/2026/11/Rapport-Toluna-Barometre-Presidentielle-2027-Vague-10-M6-RTL-LExpress-23-novembre-2026.pdf" }
  ],
  polls: [
    { org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "15-17 décembre 2026", n: "2 059 inscrits", use: "scores de départ (dernier sondage), courbes d’évolution, second tour", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2470" },
    { org: "Ifop-Fiducial", for: "LCI, Le Figaro et Sud Radio", field: "14-16 décembre 2026", n: "1 605 inscrits", use: "courbes d’évolution, second tour", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2467" },
    { org: "OpinionWay", for: "CNews", field: "14-15 décembre 2026", n: "1 001 inscrits", use: "courbes d’évolution, second tour", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10433-pres-iv-opinionway-cnews-15-decembre.pdf" },
    { org: "YouGov", for: "Le HuffPost", field: "9-15 décembre 2026", n: "1 045 inscrits", use: "courbes d’évolution, second tour", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2464" },
    { org: "Elabe", for: "BFMTV et La Tribune Dimanche", field: "10-11 décembre 2026", n: "1 420 inscrits", use: "courbes d’évolution, second tour", url: "https://www.commission-des-sondages.fr/files/notices/2026/decembre/10430-pres-les-francais-et-l-election-presidentielle-elabe-12-decembre.pdf" },
    { org: "Ifop-Fiducial", for: "LCI et Sud Radio", field: "7-9 décembre 2026", n: "1 884 inscrits", use: "courbes d’évolution, second tour", url: "https://www.ifopgroup.com/wp-content/uploads/2026/12/123014-resultats-ensemble.pdf" },
    { org: "OpinionWay", for: "Les Echos et Radio Classique", field: "8-9 décembre 2026", n: "944 inscrits", use: "courbes d’évolution", url: "https://www.commission-des-sondages.fr/medias/fichiers/add/2455" },
    { org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "2-3 décembre 2026", n: "2 103 inscrits", use: "courbes d’évolution, second tour", url: "https://tolunacorporate.com/wp-content/uploads/2026/12/Rapport-Toluna-Harris-Interactive-Barometre-Presidentielle-2027-Vague-11-M6-RTL-LExpress-7-decembre-2026-1.pdf" },
    { org: "Odoxa", for: "la Presse régionale, Public Sénat et Le Nouvel Obs", field: "2-3 décembre 2026", n: "1 202 inscrits", use: "courbes d’évolution, second tour", url: "https://www.odoxa.fr/wp-content/uploads/2026/12/Odoxa-pour-la-Presse-Regionale-Public-Senat-et-le-Nouvel-Obs-Intentions-de-vote-a-lelection-presidentielle-de-2027.pdf" },
    { org: "Ipsos bva-Cesi", for: "Cevipof, Fondation Jean-Jaurès, Institut Montaigne et Le Monde", field: "26 novembre-3 décembre 2026", n: "12 490 inscrits", use: "courbes d’évolution", url: "https://www.ipsos.com/sites/default/files/ct/news/documents/2026-12/enquete-electorale-francaise-2026-vague-4-rapport-complet-web.pdf" },
    { org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "27-30 novembre 2026", n: "1 694 inscrits", use: "courbes d’évolution, second tour", url: "https://www.sudradio.fr/sud-radio/exclusif-presidentielle-2027-lisnard-au-second-tour-en-cas-de-candidature-unique-droite-centre" },
    { org: "Cluster17", for: "Politico", field: "24-26 novembre 2026", n: "1 534 inscrits", use: "courbes d’évolution", url: "https://cluster17.com/wp-content/uploads/2026/11/Sondage_Cluster17_ITV_P2027-_Politico_Novembre.pdf" },
    { org: "OpinionWay", for: "CNews", field: "25-26 novembre 2026", n: "912 inscrits", use: "courbes d’évolution, second tour", url: "https://www.commission-des-sondages.fr/notices/files/notices/2026/novembre/10400-pres-iv-vague-5-opinionway-26-novembre.pdf" },
    { org: "Toluna-Harris Interactive", for: "M6, RTL et L’Express", field: "18-19 novembre 2026", n: "2 088 inscrits", use: "courbes d’évolution, reports des finalistes", url: "https://tolunacorporate.com/wp-content/uploads/2026/11/Rapport-Toluna-Barometre-Presidentielle-2027-Vague-10-M6-RTL-LExpress-23-novembre-2026.pdf" },
    { org: "YouGov", for: "Le HuffPost", field: "12-17 novembre 2026", n: "952 inscrits", use: "courbes d’évolution", url: "https://www.commission-des-sondages.fr/notices/files/notices/2026/novembre/10382-pres-iv-yougov-le-huffpost-19-novembre.pdf" },
    { org: "Ifop-Fiducial", for: "TF1-LCI, Le Figaro et Sud Radio", field: "13-16 novembre 2026", n: "1 690 inscrits", use: "courbes d’évolution, reports de premier tour", url: "https://www.ifopgroup.com/wp-content/uploads/2026/11/122919-petit-dejeuner-electoral-intentions-de-vote-et-determinants-du-vote.pdf" },
    { org: "Elabe", for: "BFMTV et La Tribune Dimanche", field: "12-13 novembre 2026", n: "1 391 inscrits", use: "courbes d’évolution", url: "https://www.commission-des-sondages.fr/notices/" },
    { org: "OpinionWay", for: "CNews", field: "10-12 novembre 2026", n: "964 inscrits", use: "courbes d’évolution", url: "https://www.commission-des-sondages.fr/notices/" },
    { org: "Toluna-Harris Interactive", for: "M6 et RTL", field: "3-5 novembre 2026", n: "2 101 inscrits", use: "reports de second tour", url: "https://www.commission-des-sondages.fr/notices/" }
  ],
  pollsNote: "Tout sondage est affecté d’une marge d’erreur, d’environ 1 à 3 points pour ces effectifs. Les intentions de vote ne prédisent pas le résultat. Les notices sont consultables sur le site de la Commission des sondages.",

  sources: [
    { label: "Ipsos-Sopra Steria — reports de voix et blancs au second tour de 2022", url: "https://www.ipsos.com/fr-fr/presidentielle-2022/node/890046" },
    { label: "Résultats officiels de la présidentielle 2022 (inscrits, votants, blancs et nuls)", url: "https://fr.wikipedia.org/wiki/%C3%89lection_pr%C3%A9sidentielle_fran%C3%A7aise_de_2022" },
    { label: "Wikipédia — sondages sur l’élection présidentielle française de 2027", url: "https://fr.wikipedia.org/wiki/Liste_de_sondages_sur_l%27%C3%A9lection_pr%C3%A9sidentielle_fran%C3%A7aise_de_2027" },
    { label: "Commission des sondages — notices", url: "https://www.commission-des-sondages.fr/notices/" },
    { label: "Mesures phares : articles de presse cités sur chaque fiche (Public Sénat, LCP, Europe 1, MoneyVox…)", url: "https://www.publicsenat.fr/" },
    { label: "Ministère de l’Intérieur — résultats de la présidentielle 2022", url: "https://www.archives-resultats-elections.interieur.gouv.fr/resultats/presidentielle-2022/FE.php" },
    { label: "Portraits : Wikimedia Commons, recadrés et passés en noir et blanc (auteurs et licences sur chaque fiche)", url: "https://commons.wikimedia.org/" }
  ]
};

globalThis.P27.candidates = [
{
"id": "zemmour",
"name": "Éric Zemmour",
"short": "Zemmour",
"de": "d’Éric Zemmour",
"party": "Reconquête",
"family": "ED",
"color": "#4A4E57",
"colorDark": "#A7ADB8",
"baseline": 3,
"status": "Déclaré le 10 novembre 2026. Souhaitait participer à la primaire de la droite, qui n’a pas abouti ; Retailleau et Attal refusaient sa participation.",
"bio": "Essayiste et ancien journaliste politique, il a fondé Reconquête en 2021. Candidat en 2022, il a obtenu 7 % des voix au premier tour.",
"site": "https://www.parti-reconquete.fr/",
"socials": [],
"program": null,
"main": true,
"photo": {
"src": "img/zemmour.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"« Immigration zéro » et renforcement des frontières nationales",
"Suppression du droit du sol",
"Expulsion des étrangers au chômage de longue durée",
"Non-remplacement de 800 000 postes de fonctionnaires",
"Fin du numerus clausus en médecine, suppression des aménagements de peine"
],
"measuresSource": [
"Al Jazeera, 10/11/2026",
"https://aljazeera.com/news/2026/11/10/french-far-right-author-zemmour-launches-second-presidential-bid"
]
},
{
"id": "dupontaignan",
"name": "Nicolas Dupont-Aignan",
"short": "Dupont-Aignan",
"de": "de Nicolas Dupont-Aignan",
"party": "Debout La France",
"family": "ED",
"color": "#6B4FA0",
"colorDark": "#A48BDA",
"baseline": 1,
"main": true,
"status": "Déclaré le 19 septembre 2026, quatrième candidature. David Lisnard l’avait cité parmi les participants possibles d’une primaire élargie, qui n’a pas abouti.",
"bio": "Maire d’Yerres et président de Debout la France, parti souverainiste qu’il a fondé. Il a été candidat en 2012, 2017 et 2022.",
"site": "https://www.debout-la-france.fr/",
"socials": [],
"program": null,
"measures": [
"Souveraineté nationale et sortie d’une Union européenne qu’il juge « délétère »",
"Relocalisation industrielle",
"Réforme de l’école et éducation civique",
"Une ligne de paix sur l’Ukraine"
],
"measuresSource": [
"Europe 1 et info.fr, 2026",
"https://www.europe1.fr/international/frexit-la-france-est-suffisamment-forte-pour-faire-sortir-dautres-pays-de-lunion-europeenne-assure-nicolas-dupont-aignan-873516"
],
"photo": {
"src": "img/dupontaignan.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
}
},
{
"id": "lepen",
"name": "Marine Le Pen",
"short": "Le Pen",
"de": "de Marine Le Pen",
"party": "Rassemblement National",
"family": "ED",
"color": "#22337A",
"colorDark": "#7B90DA",
"baseline": 31,
"feminine": true,
"status": "Déclarée le 7 juillet 2026. Éligibilité contestée : la Cour de cassation a rejeté ses QPC le 16 décembre 2026 et doit examiner son pourvoi le 4 mars 2027.",
"meetings": [{"lieu": "Orléans", "date": "25 octobre 2026", "n": "8 500", "note": "", "url": "https://fr.euronews.com/2026/10/25/orleans-marine-le-pen-lance-sa-campagne-au-lendemain-de-lacte-ii-de-la-mobilisation-social", "src": "Euronews"}],
"bio": "Députée du Pas-de-Calais et présidente du groupe RN à l’Assemblée nationale, elle a présidé le FN, devenu RN, de 2011 à 2021. Elle a atteint le second tour en 2017 et en 2022.",
"site": "https://www.marinelepen.com/",
"socials": [
[
"X",
"https://x.com/MLP_officiel"
],
[
"Instagram",
"https://www.instagram.com/marine_lepen/"
],
[
"TikTok",
"https://www.tiktok.com/@mlp.officiel"
]
],
"program": null,
"main": true,
"photo": {
"src": "img/lepen.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"140 milliards d’euros d’économies nettes d’ici 2032, déficit à 3 % en 2030",
"30 milliards d’euros de baisses d’impôts",
"Priorité nationale pour le logement et les prestations sociales",
"Suppression du droit du sol, naturalisation au mérite",
"Blocage temporaire des prix de l’énergie"
],
"measuresSource": [
"MoneyVox, programme économique du 6/10/2026",
"https://www.moneyvox.fr/impot/actualites/110673/140-milliards-economies-ce-quil-faut-retenir-de-intervention-de-marine-le-pen-a-assemblee-nationale"
]
},
{
"id": "lisnard",
"name": "David Lisnard",
"short": "Lisnard",
"de": "de David Lisnard",
"party": "Nouvelle Énergie",
"family": "D",
"color": "#B0AD85",
"colorDark": "#CFCB9E",
"baseline": 17,
"status": "Déclaré le 31 mars 2026, jour de son départ des Républicains. Était favorable à une primaire ouverte à Édouard Philippe et à Éric Zemmour, qui n’a pas abouti. Soutenu par Le Nouveau Centre d’Hervé Morin depuis le 15 décembre 2026.",
"meetings": [{"lieu": "Lyon, Eurexpo", "date": "13 décembre 2026", "n": "15 000", "note": "selon les organisateurs", "url": "https://www.publicsenat.fr/actualites/politique/presidentielle-2027-devant-15-000-personnes-reunies-a-lyon-david-lisnard-denonce-la-violence-et-le-neoracisme-de-lextreme-gauche-et-se-pose-en-candidat-du-bon-sens", "src": "Public Sénat"}],
"bio": "Maire de Cannes depuis 2014 et président de l’Association des maires de France depuis 2021, il préside Nouvelle Énergie, un parti à la ligne économique libérale.",
"site": "https://unenouvelleenergie.fr/",
"socials": [],
"program": null,
"main": true,
"photo": {
"src": "img/lisnard.jpg",
"credit": "Grégor Sauvagère",
"license": "CC BY-SA 4.0",
"page": "https://commons.wikimedia.org/wiki/File:David_Lisnard_en_2026.jpg"
},
"measures": [
"Baisser fortement la dépense publique pour augmenter les salaires nets",
"Retour à l’équilibre budgétaire et désendettement",
"Un « gouvernement commando » pour lancer les réformes dès l’élection",
"Interdire les Frères musulmans, contrôler les écoles hors contrat, expulser les prêcheurs radicaux",
"Hausse des effectifs de police, justice plus rapide"
],
"measuresSource": [
"Europe 1 et BFMTV, novembre 2026",
"https://www.europe1.fr/politique/aujourdhui-en-france-on-depouille-les-actifs-au-profit-des-inactifs-denonce-david-lisnard-938960"
]
},
{
"id": "retailleau",
"name": "Bruno Retailleau",
"short": "Retailleau",
"de": "de Bruno Retailleau",
"party": "Les Républicains",
"family": "D",
"color": "#0B6FB8",
"colorDark": "#5BA6E0",
"baseline": 3,
"status": "Déclaré le 12 février 2026, investi par LR le 19 avril 2026. À l’origine de la proposition de primaire, qui n’a pas abouti.",
"meetings": [{"lieu": "Paris, Parc floral", "date": "juin 2026", "n": "6 000", "note": "selon les organisateurs (environ 3 000 selon L’Essentiel de l’Éco)", "url": "https://lcp.fr/actualites/une-premiere-etape-en-quete-d-une-dynamique-a-droite-bruno-retailleau-en-meeting-a-paris", "src": "LCP"}],
"bio": "Sénateur de la Vendée et président des Républicains depuis mai 2025, il a été ministre de l’Intérieur de septembre 2024 à octobre 2025.",
"site": "https://republicains.fr/",
"socials": [],
"program": null,
"main": true,
"photo": {
"src": "img/retailleau.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"197 milliards d’euros d’économies d’ici 2032, déficit sous 3 %",
"Suppression de la quasi-totalité des agences de l’État",
"Une réforme constitutionnelle comme première grande réforme",
"Allocations plafonnées à 70 % du SMIC, 15 heures d’activité contre le RSA",
"Un plan logement pour « renverser la table »"
],
"measuresSource": [
"Public Sénat, 12/10/2026",
"https://www.publicsenat.fr/actualites/politique/presidentielle-2027-bruno-retailleau-sengage-sur-un-plan-deconomies-de-pres-de-200-milliards-deuros-sil-est-elu"
]
},
{
"id": "philippe",
"name": "Édouard Philippe",
"short": "Philippe",
"de": "d’Édouard Philippe",
"party": "Horizons",
"family": "C",
"color": "#4FB3DE",
"colorDark": "#7CCBEE",
"baseline": 6,
"status": "Déclaré le 3 septembre 2024. A refusé de participer à une primaire.",
"meetings": [{"lieu": "Paris, Adidas Arena", "date": "5 juillet 2026", "n": "environ 5 000", "note": "", "url": "https://www.europe1.fr/politique/presidentielle-2026-pour-son-premier-grand-meeting-a-paris-edouard-philippe-veut-briser-la-glace-966417", "src": "Europe 1"}],
"bio": "Premier ministre de 2017 à 2020, il a fondé Horizons en 2021. Il est maire du Havre.",
"site": "https://www.edouardphilippe.fr/",
"socials": [
[
"X",
"https://x.com/EPhilippe_LH"
],
[
"Instagram",
"https://www.instagram.com/edouardphilippelh/"
],
[
"TikTok",
"https://www.tiktok.com/@avec_edouard"
]
],
"program": [
"Programme, volume 1 « Croire en nous » (18 novembre 2026)",
"https://www.edouardphilippe.fr/programme"
],
"main": true,
"photo": {
"src": "img/philippe.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"« Restaurer l’ordre », première priorité d’un programme de 142 mesures",
"Fin des 35 heures, retraite par capitalisation",
"Suppression de 250 000 postes de fonctionnaires",
"Salaire des enseignants +20 %, moins d’élèves par classe en maternelle et primaire, sélection à l’université",
"De 200 000 à 250 000 réservistes militaires"
],
"measuresSource": [
"Public Sénat et LCP, 18/11/2026",
"https://www.publicsenat.fr/actualites/politique/capitalisation-suppression-de-250-000-postes-de-fonctionnaires-autonomie-des-ecoles-fin-des-35-heures-aides-pour-les-familles-edouard-philippe-presente-son-projet-massif-et"
]
},
{
"id": "attal",
"name": "Gabriel Attal",
"short": "Attal",
"de": "de Gabriel Attal",
"party": "Renaissance",
"family": "C",
"color": "#3A4FD6",
"colorDark": "#8C9BF2",
"baseline": 5,
"status": "Déclaré le 22 mai 2026. Le 14 décembre 2026, dans Le Figaro, il a acté l’échec de la primaire de la droite et du centre et maintient sa candidature jusqu’au premier tour.",
"meetings": [{"lieu": "Paris, Parc des expositions de la porte de Versailles", "date": "30 mai 2026", "n": "environ 5 000", "note": "selon son équipe", "url": "https://www.publicsenat.fr/actualites/politique/un-an-pour-convaincre-pour-son-premier-grand-meeting-gabriel-attal-mise-sur-lespoir-et-joue-sa-difference-avec-edouard-philippe", "src": "Public Sénat"}],
"bio": "Premier ministre de janvier à septembre 2024, après avoir été ministre de l’Éducation nationale. Député des Hauts-de-Seine, il est secrétaire général de Renaissance.",
"site": "https://parti-renaissance.fr/",
"socials": [],
"program": null,
"main": true,
"photo": {
"src": "img/attal.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"Quatre chantiers : école, salaires, frontières, intelligence artificielle",
"100 000 départs volontaires de fonctionnaires",
"Référendum en début de quinquennat sur une règle budgétaire",
"Retour de la TVA sociale",
"Logement : statut du bailleur privé, garantie locative universelle"
],
"measuresSource": [
"Sud Radio et Acteurs publics, 2026",
"https://acteurspublics.fr/articles/gabriel-attal-propose-100-000-fonctionnaires-en-moins-et-limpunite-zero-pour-les-ministres-depensiers/"
]
},
{
"id": "villepin",
"name": "Dominique de Villepin",
"short": "Villepin",
"de": "de Dominique de Villepin",
"party": "La France Humaniste",
"family": "C",
"color": "#8A7360",
"colorDark": "#B8A08C",
"baseline": 2,
"status": "Déclaré le 20 novembre 2026.",
"bio": "Premier ministre de 2005 à 2007 sous Jacques Chirac, après avoir été ministre des Affaires étrangères puis de l’Intérieur. Il a fondé La France humaniste en 2025.",
"site": "https://parti-humaniste.fr/",
"socials": [],
"program": [
"Le projet de La France humaniste",
"https://parti-humaniste.fr/"
],
"main": true,
"photo": {
"src": "img/villepin.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"Une « nouvelle abolition des privilèges » : fin des niches fiscales et sociales",
"« Big bang » fiscal : neuf impôts, dont un impôt unique sur la fortune",
"Déficit ramené à 3 % du PIB en fin de mandat",
"Rénovation des écoles, refonte de Parcoursup"
],
"measuresSource": [
"LCP et MoneyVox, août 2026",
"https://lcp.fr/actualites/presidentielle-2027-dominique-villepin-veut-une-nouvelle-abolition-des-privileges-et-un"
]
},
{
"id": "riner",
"name": "Teddy Riner",
"short": "Riner",
"de": "de Teddy Riner",
"party": "Sans Étiquette",
"family": "IND",
"color": "#E0712C",
"colorDark": "#F0945A",
"baseline": 1,
"status": "Déclaré le 9 novembre 2026. Se dit « ni de droite, ni de gauche ».",
"bio": "Judoka, quintuple champion olympique et onze fois champion du monde. Il n’a jamais exercé de mandat électif.",
"site": null,
"socials": [
[
"X",
"https://x.com/teddyriner"
]
],
"program": null,
"main": true,
"photo": {
"src": "img/riner.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [],
"measuresSource": [
"LCP, 9/11/2026",
"https://lcp.fr/actualites/le-judoka-teddy-riner-annonce-sa-candidature-a-l-election-presidentielle-de-2027-444920"
],
"themes": "Pas encore de mesures détaillées. Ses thèmes : la dette publique, « l’autorité de l’État », être « le président qui réconcilie et rassemble ». Mouvement : « La France qu’on veut »."
},
{
"id": "glucksmann",
"name": "Raphaël Glucksmann",
"short": "Glucksmann",
"de": "de Raphaël Glucksmann",
"party": "Place Publique · PS",
"family": "GM",
"color": "#F0168A",
"colorDark": "#FF5CAD",
"baseline": 10,
"status": "Vainqueur de la primaire du PS, de Place publique et de la GRS le 11 octobre 2026 (66 %). Soutenu par Karim Bouamrane depuis le 3 décembre 2026 et par Bernard Cazeneuve depuis le 18 décembre 2026.",
"meetings": [{"lieu": "Paris, La Villette", "date": "6 décembre 2026", "n": "plus de 12 000", "note": "selon les organisateurs", "url": "https://fr.headtopics.com/news/presidentielle-2027-lors-de-son-premier-meeting-a-paris-90505889", "src": "Orange et HeadTopics"}],
"bio": "Député européen depuis 2019, il a cofondé Place publique en 2018 et conduit la liste PS-Place publique aux européennes de 2024.",
"site": "https://glucks2027.fr/",
"socials": [],
"program": null,
"main": true,
"photo": {
"src": "img/glucksmann.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"Hausse du SMIC et conférences salariales",
"Une taxe sur Amazon et les grandes plateformes",
"« Les 100 jours de la révolution écologique » : écorégions, conscription écologique",
"200 milliards d’euros pour une « République écologique »"
],
"measuresSource": [
"Public Sénat et LCP, 2026",
"https://www.publicsenat.fr/actualites/politique/presidentielle-2027-raphael-glucksmann-met-200-milliards-sur-la-table-et-invite-le-senat-a-voter-en-faveur-dune-future-republique-ecologique"
]
},
{
"id": "melenchon",
"name": "Jean-Luc Mélenchon",
"short": "Mélenchon",
"de": "de Jean-Luc Mélenchon",
"party": "La France Insoumise",
"family": "GR",
"color": "#C8372D",
"colorDark": "#E8685F",
"baseline": 19,
"status": "Déclaré le 3 mai 2026. Soutenu par Les Écologistes depuis le 13 décembre 2026 et par L’Après depuis le 17 décembre 2026.",
"meetings": [{"lieu": "Saint-Denis", "date": "7 juin 2026", "n": "26 000", "note": "selon LFI", "url": "https://info.fr/meeting-melenchon-saint-denis-affluence-campagne-presidentielle-2027-2026-06/", "src": "info.fr"}],
"bio": "Fondateur de La France insoumise, il se présente pour la quatrième fois après 2012, 2017 et 2022, où il était arrivé troisième.",
"site": "https://melenchon2027.fr/",
"socials": [
[
"X",
"https://x.com/jlmelenchon"
],
[
"Instagram",
"https://www.instagram.com/jlmelenchon/"
],
[
"TikTok",
"https://www.tiktok.com/@jlmelenchon"
]
],
"program": [
"« L’Avenir en commun », édition 2027",
"https://melenchon2027.fr/"
],
"main": true,
"photo": {
"src": "img/melenchon.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"SMIC à 1 700 € net",
"Blocage des prix et indexation des salaires sur l’inflation",
"L’écologie en tête : une « République écologique »",
"Cotisation sociale élargie aux revenus du capital",
"1 069 mesures dans « L’Avenir en commun » 2027"
],
"measuresSource": [
"LCP, 6/11/2026",
"https://lcp.fr/actualites/presidentielle-2027-ce-qui-change-dans-le-nouveau-programme-de-jean-luc-melenchon-444841"
]
},
{
"id": "tondelier",
"name": "Marine Tondelier",
"short": "Tondelier",
"de": "de Marine Tondelier",
"party": "Les Écologistes",
"family": "GM",
"color": "#2E9654",
"colorDark": "#5CC283",
"baseline": 1.5,
"feminine": true,
"status": "Candidature retirée : le 13 décembre 2026, les adhérents écologistes ont approuvé à 67 % l’accord de soutien à Jean-Luc Mélenchon.",
"bio": "Secrétaire nationale des Écologistes depuis décembre 2022, elle a été conseillère municipale d’opposition à Hénin-Beaumont.",
"site": "https://lesecologistes.fr/",
"socials": [],
"program": null,
"main": false,
"withdrawn": true,
"photo": {
"src": "img/tondelier.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
},
"measures": [
"Une « République écologique et citoyenne »",
"La santé environnementale comme droit fondamental",
"Régies publiques de l’eau généralisées, « école dehors »"
],
"measuresSource": [
"Terre-net, 2026",
"https://www.terre-net.fr/politique/article/899196/tondelier-devoile-ses-mesures-pour-la-sante-environnementale"
]
},
{
"id": "roussel",
"name": "Fabien Roussel",
"short": "Roussel",
"de": "de Fabien Roussel",
"party": "Parti Communiste",
"family": "GR",
"color": "#9B1C1C",
"colorDark": "#E0605A",
"baseline": 1,
"status": "Investi par les adhérents du PCF en septembre 2026 (72 %).",
"bio": "Secrétaire national du PCF depuis 2018 et maire de Saint-Amand-les-Eaux, il avait obtenu 2,3 % à la présidentielle de 2022.",
"site": "https://www.pcf.fr/",
"socials": [],
"program": null,
"main": true,
"photo": {
"src": "img/roussel.jpg",
"credit": "AkramAmri",
"license": "CC0",
"page": "https://commons.wikimedia.org/wiki/File:Fabien_Roussel.png"
},
"measures": [
"Hausse du SMIC et des salaires",
"« État d’urgence industrielle » et réindustrialisation",
"Fiscalité plus progressive",
"Logement : construire massivement, refus de la « priorité nationale » en HLM"
],
"measuresSource": [
"SeLoger et ÉlyséeScope, 2026",
"https://edito.seloger.com/actualites/france/presidentielle-2027-propositions-de-fabien-roussel-logement-article-23785_2.html"
]
},
{
"id": "arthaud",
"name": "Nathalie Arthaud",
"short": "Arthaud",
"de": "de Nathalie Arthaud",
"party": "Lutte Ouvrière",
"family": "GR",
"color": "#B5174D",
"colorDark": "#E0577F",
"baseline": 1,
"main": true,
"feminine": true,
"status": "Déclarée le 8 décembre 2025, quatrième candidature.",
"bio": "Porte-parole de Lutte ouvrière depuis 2008, professeure d’économie. Elle s’est présentée en 2012, 2017 et 2022.",
"site": "https://www.lutte-ouvriere.org/",
"socials": [],
"program": null,
"measures": [],
"themes": "Pas encore de programme détaillé pour 2027. Ses thèmes : la défense des travailleurs, une forte hausse des salaires, d’abord pour les plus précaires, et la critique du capitalisme.",
"measuresSource": [
"ÉlyséeScope, novembre 2026",
"https://www.elyseescope.com/le-radar/nathalie-arthaud-budget-2027-propositions"
],
"photo": {
"src": "img/arthaud.jpg",
"credit": "photo provisoire (droits à vérifier avant la mise en ligne)",
"license": "",
"page": ""
}
},
{
"id": "durif",
"name": "Sylvain Durif",
"short": "Durif",
"de": "de Sylvain Durif",
"party": "Elvita",
"family": "IND",
"color": "#7B4DFF",
"colorDark": "#A88BFF",
"baseline": 0,
"main": false,
"joke": true,
"status": "Candidat depuis fin août 2026. Déjà candidat en 2017, sans obtenir les 500 parrainages.",
"bio": "Vidéaste connu sur Internet, il s’est proclamé « Christ cosmique » et « Grand Monarque ».",
"photo": {
"src": "img/durif.jpg",
"credit": "",
"license": "",
"page": ""
},
"measures": [
"Fiscalité supprimée et dettes effacées",
"Désarmement total",
"Wifi interdit et pétrole remplacé par le « Vril », une énergie inventée par un roman de 1871"
],
"site": "https://elvita2027.com/",
"socials": [
[
"X",
"https://x.com/GreatMonarch369"
],
[
"Instagram",
"https://www.instagram.com/sylvainpierredurif369/"
],
[
"TikTok",
"https://www.tiktok.com/@sylvainpierredurif369"
],
[
"YouTube",
"https://www.youtube.com/@TheGreatMonarch"
],
[
"Facebook",
"https://www.facebook.com/SylvainPierreDurifLeGrandMonarqueLeChristCosmique"
]
],
"program": [
"Programme « Zéro Défaut » (PDF, 14 pages, 72 mesures)",
"https://2027presidentielle.fr/uploads/candidates/documents/Programme_Sylvain_Pierre_Durif_2027Presidentielle.pdf"
]
}
];
globalThis.P27.series = [["Ifop","2026-07-08",{"arthaud":0.5,"melenchon":15.0,"roussel":2.5,"tondelier":3.8,"glucksmann":10.5,"attal":15.0,"retailleau":9.0,"dupontaignan":2.0,"lepen":36.0,"zemmour":3.8,"philippe":19.0}],["Harris","2026-07-08",{"arthaud":1.0,"melenchon":16.0,"roussel":2.6,"tondelier":3.4,"attal":13.3,"retailleau":8.0,"dupontaignan":1.2,"lepen":35.2,"zemmour":4.2,"philippe":18.0,"glucksmann":10.7}],["OpinionWay","2026-07-09",{"arthaud":0.8,"melenchon":14.3,"roussel":2.0,"tondelier":4.7,"glucksmann":9.3,"attal":11.5,"philippe":20.0,"retailleau":9.7,"lepen":35.0,"zemmour":3.3}],["Verian","2026-07-10",{"melenchon":15.0,"roussel":2.0,"glucksmann":11.0,"attal":8.0,"philippe":17.0,"retailleau":7.0,"lepen":37.0,"zemmour":3.0}],["Elabe","2026-07-11",{"arthaud":1.4,"melenchon":14.9,"roussel":2.5,"tondelier":3.8,"glucksmann":10.0,"philippe":16.9,"retailleau":9.2,"dupontaignan":1.5,"lepen":34.8,"zemmour":3.1,"villepin":3.0,"attal":12.2}],["Harris","2026-08-24",{"arthaud":1.0,"melenchon":16.8,"roussel":2.6,"tondelier":3.4,"attal":12.3,"retailleau":7.6,"dupontaignan":2.2,"lepen":36.0,"zemmour":3.6,"philippe":16.7,"glucksmann":10.3}],["Ifop","2026-08-26",{"arthaud":1.0,"melenchon":17.5,"roussel":3.0,"tondelier":3.0,"glucksmann":14.7,"attal":12.3,"philippe":18.1,"retailleau":8.6,"dupontaignan":1.9,"lepen":33.7,"zemmour":3.1}],["Elabe","2026-08-29",{"arthaud":1.6,"melenchon":14.2,"roussel":3.5,"tondelier":3.6,"glucksmann":12.7,"philippe":17.9,"retailleau":7.5,"dupontaignan":2.5,"lepen":34.4,"zemmour":4.1,"villepin":2.3,"attal":10.3,"lisnard":3.2}],["Cluster17","2026-08-31",{"arthaud":1.0,"melenchon":18.0,"roussel":2.0,"tondelier":3.0,"glucksmann":10.0,"philippe":18.0,"retailleau":9.0,"dupontaignan":3.5,"lepen":30.0,"zemmour":4.0,"villepin":3.5,"attal":14.0}],["Ipsos","2026-09-05",{"arthaud":0.8,"melenchon":15.8,"roussel":2.9,"tondelier":4.5,"glucksmann":12.5,"attal":11.4,"philippe":18.1,"retailleau":7.8,"dupontaignan":2.2,"lepen":34.8,"zemmour":3.1}],["Cluster17","2026-09-05",{"arthaud":1.0,"melenchon":17.7,"roussel":2.0,"tondelier":2.2,"glucksmann":11.3,"philippe":17.5,"retailleau":7.7,"dupontaignan":2.7,"lepen":30.2,"zemmour":3.5,"villepin":3.7,"attal":13.5,"lisnard":4.0}],["OpinionWay","2026-09-07",{"arthaud":1.0,"melenchon":16.7,"roussel":2.7,"tondelier":3.7,"glucksmann":12.0,"attal":10.0,"retailleau":8.7,"lepen":34.0,"zemmour":3.0,"philippe":17.5}],["OpinionWay","2026-09-10",{"arthaud":0.8,"melenchon":15.0,"roussel":1.7,"tondelier":3.3,"glucksmann":10.3,"attal":11.0,"philippe":17.0,"retailleau":10.0,"dupontaignan":2.3,"lepen":34.0,"zemmour":4.0}],["OpinionWay","2026-09-11",{"arthaud":0.8,"melenchon":16.7,"roussel":3.0,"tondelier":3.0,"attal":7.7,"philippe":15.7,"retailleau":7.0,"dupontaignan":2.3,"lepen":33.0,"zemmour":2.0,"lisnard":2.0,"glucksmann":9.0}],["Ipsos","2026-09-13",{"arthaud":0.5,"melenchon":16.1,"roussel":2.9,"tondelier":4.8,"glucksmann":12.5,"attal":10.5,"philippe":17.1,"retailleau":8.3,"dupontaignan":2.1,"lepen":34.0,"zemmour":4.2}],["Harris","2026-09-14",{"arthaud":1.0,"melenchon":16.8,"roussel":2.6,"tondelier":3.4,"attal":12.3,"retailleau":8.4,"dupontaignan":2.2,"lepen":34.2,"zemmour":5.0,"philippe":16.7,"glucksmann":10.3}],["OpinionWay","2026-09-15",{"arthaud":1.0,"melenchon":16.0,"roussel":2.0,"tondelier":3.0,"glucksmann":12.0,"attal":7.0,"philippe":15.0,"retailleau":7.0,"lepen":34.0,"zemmour":3.0}],["YouGov","2026-09-23",{"arthaud":1.0,"melenchon":16.7,"roussel":2.2,"tondelier":3.7,"glucksmann":7.8,"attal":10.0,"philippe":12.8,"retailleau":8.2,"dupontaignan":2.0,"lepen":34.8,"zemmour":5.5,"lisnard":2.0,"villepin":2.0}],["Cluster17","2026-09-24",{"arthaud":0.7,"melenchon":19.5,"roussel":2.5,"tondelier":2.7,"glucksmann":13.0,"philippe":19.2,"retailleau":8.2,"dupontaignan":3.3,"lepen":30.7,"zemmour":3.5,"attal":13.5,"lisnard":5.0}],["Harris","2026-09-28",{"arthaud":1.0,"melenchon":17.4,"roussel":2.4,"tondelier":3.6,"attal":10.0,"retailleau":8.8,"dupontaignan":2.0,"lepen":35.4,"zemmour":5.2,"philippe":15.0,"glucksmann":10.3}],["Ifop","2026-09-30",{"arthaud":0.8,"melenchon":15.8,"roussel":2.9,"tondelier":4.6,"glucksmann":11.0,"attal":11.8,"philippe":20.9,"retailleau":8.1,"dupontaignan":1.3,"lepen":34.0,"zemmour":3.8,"lisnard":3.5,"villepin":2.0}],["Ifop","2026-10-06",{"arthaud":0.5,"melenchon":17.0,"roussel":2.0,"tondelier":3.0,"glucksmann":9.0,"attal":7.0,"philippe":14.0,"retailleau":6.5,"dupontaignan":2.0,"lepen":35.0,"zemmour":4.0}],["Harris","2026-10-12",{"arthaud":1.0,"melenchon":18.2,"roussel":2.2,"tondelier":3.4,"attal":9.7,"retailleau":8.4,"dupontaignan":2.0,"lepen":36.0,"zemmour":4.6,"philippe":15.7,"glucksmann":10.3}],["Ifop","2026-10-14",{"arthaud":0.2,"melenchon":16.2,"roussel":2.5,"tondelier":2.1,"glucksmann":13.8,"attal":8.0,"philippe":15.0,"retailleau":6.5,"lisnard":6.0,"dupontaignan":1.8,"lepen":34.2,"zemmour":3.0,"villepin":1.5}],["Odoxa","2026-10-14",{"arthaud":0.8,"melenchon":18.2,"roussel":2.0,"tondelier":3.2,"glucksmann":10.0,"philippe":17.0,"retailleau":7.8,"dupontaignan":2.0,"lepen":37.5,"zemmour":4.5,"attal":11.0}],["OpinionWay","2026-10-15",{"arthaud":0.9,"melenchon":14.8,"roussel":2.0,"tondelier":2.8,"glucksmann":14.2,"attal":7.7,"philippe":13.0,"retailleau":7.5,"lisnard":4.0,"dupontaignan":1.8,"lepen":35.5,"zemmour":4.2}],["Elabe","2026-10-17",{"arthaud":0.8,"melenchon":15.5,"roussel":1.5,"tondelier":2.6,"glucksmann":15.8,"philippe":15.5,"retailleau":7.8,"dupontaignan":2.6,"lepen":32.4,"zemmour":3.3,"villepin":2.5,"attal":8.2,"lisnard":6.0,"polony":1.5}],["Cluster17","2026-10-18",{"arthaud":0.8,"melenchon":19.7,"roussel":1.9,"tondelier":2.0,"glucksmann":13.7,"philippe":18.5,"retailleau":12.2,"lisnard":12.0,"dupontaignan":2.7,"lepen":34.4,"zemmour":4.3,"attal":17.0}],["YouGov","2026-10-18",{"arthaud":0.2,"melenchon":14.8,"roussel":2.8,"tondelier":5.8,"glucksmann":12.8,"attal":7.3,"philippe":11.5,"retailleau":6.8,"dupontaignan":2.8,"lepen":36.2,"zemmour":3.6,"lisnard":4.0,"villepin":1.0}],["Ifop","2026-10-20",{"arthaud":0.4,"melenchon":16.6,"roussel":2.2,"tondelier":2.9,"glucksmann":13.8,"attal":6.6,"philippe":13.4,"retailleau":6.2,"dupontaignan":1.9,"lepen":36.2,"zemmour":3.2,"lisnard":6.2,"villepin":1.5,"polony":1.0}],["OpinionWay","2026-10-22",{"arthaud":0.5,"melenchon":16.0,"roussel":1.0,"tondelier":1.0,"glucksmann":13.0,"attal":4.0,"philippe":12.0,"retailleau":6.0,"lisnard":6.0,"dupontaignan":1.0,"lepen":36.0,"zemmour":4.0}],["Harris","2026-10-23",{"arthaud":1.0,"melenchon":17.4,"roussel":1.8,"tondelier":2.0,"glucksmann":12.8,"philippe":14.7,"retailleau":6.2,"lisnard":7.5,"dupontaignan":1.6,"lepen":34.2,"zemmour":5.4,"villepin":1.5,"attal":8.7}],["Ipsos","2026-10-24",{"arthaud":0.5,"melenchon":17.0,"roussel":2.2,"tondelier":3.5,"glucksmann":13.9,"attal":6.8,"philippe":14.0,"retailleau":8.1,"dupontaignan":1.8,"lepen":33.1,"zemmour":4.4,"lisnard":6.5}],["Cluster17","2026-10-26",{"arthaud":0.5,"melenchon":19.2,"roussel":2.0,"tondelier":2.2,"glucksmann":13.5,"philippe":16.5,"retailleau":8.3,"dupontaignan":3.2,"lepen":32.0,"zemmour":3.8,"attal":12.0,"lisnard":8.0}],["Ifop","2026-11-03",{"arthaud":0.6,"melenchon":17.6,"roussel":1.9,"tondelier":3.1,"glucksmann":11.4,"attal":7.0,"philippe":13.2,"retailleau":5.3,"lisnard":7.8,"dupontaignan":1.9,"lepen":36.0,"zemmour":4.2}],["Harris","2026-11-09",{"arthaud":1.0,"melenchon":18.8,"roussel":1.6,"tondelier":2.2,"glucksmann":11.8,"philippe":12.3,"retailleau":7.2,"lisnard":9.0,"dupontaignan":1.6,"lepen":35.4,"zemmour":3.6,"villepin":2.0,"attal":8.3}],["Cluster17","2026-11-11",{"arthaud":0.5,"melenchon":20.0,"roussel":2.0,"tondelier":1.4,"glucksmann":10.1,"philippe":10.8,"retailleau":5.4,"lisnard":9.5,"dupontaignan":2.5,"lepen":29.8,"zemmour":2.8,"attal":6.5,"polony":2.5,"riner":2.0,"villepin":1.0}],["OpinionWay","2026-11-12",{"arthaud":1.0,"melenchon":16.0,"roussel":1.5,"tondelier":3.0,"glucksmann":10.5,"attal":3.5,"philippe":12.0,"retailleau":4.5,"lisnard":9.5,"dupontaignan":2.0,"lepen":31.5,"zemmour":2.5,"riner":4.0}],["OpinionWay","2026-11-13",{"arthaud":1.0,"melenchon":16.3,"roussel":1.3,"tondelier":3.0,"glucksmann":12.0,"attal":7.0,"philippe":11.5,"retailleau":4.7,"lisnard":11.0,"dupontaignan":1.3,"lepen":34.0,"zemmour":3.0}],["Elabe","2026-11-14",{"arthaud":0.6,"melenchon":17.5,"roussel":2.0,"tondelier":3.1,"glucksmann":13.1,"philippe":12.4,"retailleau":5.8,"dupontaignan":2.7,"lepen":32.4,"zemmour":3.9,"villepin":2.8,"attal":7.0,"lisnard":9.2,"polony":1.5,"riner":4.5}],["Ifop","2026-11-18",{"arthaud":0.3,"melenchon":18.8,"roussel":2.0,"tondelier":2.5,"glucksmann":10.2,"attal":5.8,"philippe":12.4,"retailleau":4.8,"lisnard":10.0,"dupontaignan":1.8,"lepen":34.3,"zemmour":3.1,"polony":1.0,"riner":4.0,"villepin":1.5}],["YouGov","2026-11-19",{"arthaud":1.0,"melenchon":19.2,"roussel":2.4,"tondelier":4.8,"glucksmann":10.0,"attal":5.3,"philippe":10.0,"retailleau":6.8,"lisnard":9.5,"dupontaignan":1.8,"lepen":34.2,"zemmour":3.2,"riner":3.0,"villepin":2.0}],["Harris","2026-11-19",{"arthaud":1.0,"melenchon":18.7,"roussel":1.0,"tondelier":1.3,"glucksmann":11.0,"attal":5.5,"philippe":9.5,"villepin":1.7,"lisnard":11.3,"retailleau":4.3,"dupontaignan":1.0,"lepen":30.7,"zemmour":3.7,"riner":4.3}],["OpinionWay","2026-11-26",{"arthaud":1.0,"melenchon":16.0,"roussel":2.0,"tondelier":1.0,"glucksmann":10.0,"attal":4.0,"philippe":8.0,"villepin":2.0,"lisnard":12.0,"retailleau":4.0,"dupontaignan":2.0,"lepen":33.0,"zemmour":3.0,"riner":2.0}],["Cluster17","2026-11-26",{"arthaud":0.6,"melenchon":21.2,"roussel":2.2,"tondelier":2.3,"glucksmann":11.6,"attal":2.5,"philippe":11.0,"villepin":3.0,"lisnard":13.3,"retailleau":5.3,"dupontaignan":2.8,"lepen":31.3,"zemmour":3.2,"polony":2.0,"riner":2.0}],["Ifop","2026-11-30",{"arthaud":0.9,"melenchon":19.0,"roussel":2.6,"tondelier":2.2,"glucksmann":12.2,"attal":6.5,"philippe":11.2,"villepin":2.0,"retailleau":6.3,"lisnard":17.1,"dupontaignan":2.4,"lepen":35.9,"zemmour":3.1,"riner":1.5}],["Ipsos","2026-12-03",{"arthaud":0.5,"melenchon":17.5,"roussel":2.0,"tondelier":2.9,"glucksmann":12.6,"attal":5.5,"philippe":9.7,"villepin":3.3,"retailleau":6.3,"lisnard":15.3,"dupontaignan":2.0,"lepen":31.5,"zemmour":3.2,"polony":1.0,"riner":2.2}],["Harris","2026-12-03",{"arthaud":1.0,"melenchon":17.5,"roussel":1.5,"tondelier":1.0,"glucksmann":10.2,"attal":5.5,"philippe":7.0,"villepin":2.0,"retailleau":4.0,"lisnard":16.7,"dupontaignan":1.0,"lepen":32.0,"zemmour":4.3,"riner":1.0}],["Odoxa","2026-12-03",{"arthaud":0.8,"melenchon":20.5,"roussel":1.0,"tondelier":1.7,"glucksmann":12.8,"philippe":12.3,"lisnard":18.8,"dupontaignan":2.0,"lepen":33.0,"zemmour":4.3,"riner":3.2}],["Ifop","2026-12-09",{"arthaud":0.5,"melenchon":19.2,"roussel":2.5,"tondelier":1.5,"glucksmann":12.7,"attal":3.0,"philippe":10.0,"villepin":2.2,"retailleau":2.0,"lisnard":19.3,"dupontaignan":1.7,"lepen":32.4,"zemmour":3.5,"polony":1.0,"riner":1.5}],["OpinionWay","2026-12-09",{"arthaud":1.0,"melenchon":17.7,"roussel":1.3,"tondelier":1.0,"glucksmann":12.0,"attal":2.0,"philippe":8.0,"villepin":1.7,"retailleau":3.0,"lisnard":16.7,"dupontaignan":1.0,"lepen":34.3,"zemmour":3.0}],["Elabe","2026-12-12",{"arthaud":1.1,"roussel":2.4,"melenchon":18.7,"tondelier":1.5,"glucksmann":14.2,"polony":1.5,"riner":1.5,"villepin":2.0,"attal":3.0,"philippe":10.5,"retailleau":2.5,"lisnard":18.2,"dupontaignan":3.2,"lepen":32.9,"zemmour":3.3}],["YouGov","2026-12-15",{"retailleau":4.0,"philippe":7.5,"zemmour":4.0,"roussel":2.8,"attal":4.0,"melenchon":14.8,"lepen":34.0,"tondelier":2.2,"arthaud":1.5,"dupontaignan":2.7,"glucksmann":12.8,"lisnard":16.8,"villepin":3.5,"riner":1.0,"polony":1.0}],["OpinionWay","2026-12-15",{"melenchon":19.0,"roussel":1.0,"glucksmann":12.0,"attal":2.0,"philippe":7.0,"villepin":2.0,"retailleau":3.0,"lisnard":18.0,"dupontaignan":1.0,"lepen":32.0,"zemmour":2.0,"riner":1.0}],["Ifop","2026-12-16",{"arthaud":0.5,"melenchon":20.5,"roussel":2.6,"glucksmann":13.5,"attal":3.0,"philippe":10.2,"villepin":1.8,"retailleau":2.5,"lisnard":19.5,"dupontaignan":1.6,"lepen":33.3,"zemmour":3.3,"polony":1.0,"riner":1.0}],["Harris","2026-12-17",{"arthaud":1.0,"melenchon":18.7,"roussel":1.7,"glucksmann":10.3,"attal":5.5,"philippe":7.0,"villepin":2.0,"lisnard":17.7,"retailleau":3.3,"dupontaignan":1.0,"lepen":31.3,"zemmour":3.7,"riner":1.0}]];
