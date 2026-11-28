/* ==========================================================================
   Simulateur 2027 — jeu, partie 2 : « Quel économiste êtes-vous ? »
   Utilise surtout les axes IMP, BUD et ECH définis dans philo-data.js.
   Chiffres sourcés : Insee (dette), OCDE via FRED (taux à 10 ans), Fipeco (charge d’intérêts),
   service-public.fr (SMIC 2026), direction générale du Trésor (cotisants par retraité, octobre 2026).
   ========================================================================== */
(function (P) {
  /* Axes BUD et ECH et placement des candidats : voir philo-data.js (sept axes communs aux deux parties) */

  var E = {
    smith:      { name: "Adam Smith", dates: "1723-1790", color: "#a0522d", img: 1, eco: 1, tag: "La main invisible du marché" },
    ricardo:    { name: "David Ricardo", dates: "1772-1823", color: "#2e5e8c", img: 1, eco: 1, tag: "Le libre-échange et la rigueur" },
    keynes:     { name: "John Maynard Keynes", dates: "1883-1946", color: "#c2410c", img: 1, eco: 1, tag: "L’État relance quand tout s’arrête" },
    hayek:      { name: "Friedrich Hayek", dates: "1899-1992", color: "#1e3a5f", img: 1, eco: 1, tag: "Les prix savent mieux que l’État" },
    friedman:   { name: "Milton Friedman", dates: "1912-2006", color: "#0e7490", img: 1, eco: 1, tag: "Le marché libre, l’État minimal" },
    schumpeter: { name: "Joseph Schumpeter", dates: "1883-1950", color: "#7c3aed", img: 1, eco: 1, tag: "La destruction créatrice" },
    piketty:    { name: "Thomas Piketty", dates: "né en 1971", color: "#be123c", img: 1, eco: 1, tag: "Taxer le capital et l’héritage" },
    bastiat:    { name: "Frédéric Bastiat", dates: "1801-1850", color: "#4d7c0f", img: 1, eco: 1, tag: "Ce qu’on voit et ce qu’on ne voit pas" },
    pigou:      { name: "Arthur Cecil Pigou", dates: "1877-1959", color: "#15803d", img: 1, eco: 1, tag: "Le pollueur doit payer" },
    beveridge:  { name: "William Beveridge", dates: "1879-1963", color: "#b45309", img: 1, eco: 1, tag: "La protection sociale du berceau à la tombe" },
    colbert:    { name: "Jean-Baptiste Colbert", dates: "1619-1683", color: "#6b2737", img: 1, eco: 1, tag: "L’État stratège et protecteur" },
    list:       { name: "Friedrich List", dates: "1789-1846", color: "#57534e", img: 1, eco: 1, tag: "Protéger l’industrie le temps qu’elle grandisse" },
    card:       { name: "David Card", dates: "né en 1956", color: "#0369a1", img: 1, eco: 1, tag: "Les faits avant la théorie" },
    malinvaud:  { name: "Edmond Malinvaud", dates: "1923-2015", color: "#1f4e8c", img: 1, eco: 1, tag: "Baisser les charges sur les bas salaires (rapport de 1998)" },
    kelton:     { name: "Stephanie Kelton", dates: "née en 1969", color: "#9d174d", img: 1, eco: 1, tag: "La théorie monétaire moderne : un État ne fait pas faillite dans sa propre monnaie" },
    monnet:     { name: "Jean Monnet", dates: "1888-1979", color: "#1d4ed8", img: 1, eco: 1, tag: "Un des pères de l’Europe : peser ensemble" },
    nordhaus:   { name: "William Nordhaus", dates: "né en 1941", color: "#047857", img: 1, eco: 1, tag: "La taxe carbone rendue aux ménages" },
    gilets:     { name: "les Gilets jaunes", dates: "2018-2019", color: "#ca8a04", img: 1, eco: 1, tag: "La fin du mois avant la fin du monde" },
    laffer:     { name: "Arthur Laffer", dates: "né en 1940", color: "#2a6f97", img: 1, eco: 1, tag: "La courbe de Laffer : trop d’impôt tue l’impôt" },
    bismarck:   { name: "Otto von Bismarck", dates: "1815-1898", color: "#44403c", img: 1, eco: 1, tag: "La première retraite publique, à 70 ans (1889)" },
    illich:     { name: "Ivan Illich", dates: "1926-2002", color: "#65a30d", img: 1, tag: "La sobriété, contre la croissance" },
    schumpeter_: null
  };
  delete E.schumpeter_;
  Object.keys(E).forEach(function (k) { P.philos[k] = E[k]; });

  P.charts = {
    dette: { type: "line", unit: " %", title: "Dette publique, en % du PIB", min: 0, max: 130,
      pts: [["2000", 59.7], ["2005", 68.2], ["2007", 65.5], ["2010", 86.3], ["2015", 97.0], ["2019", 98.2], ["2020", 114.9], ["2022", 111.4], ["2023", 109.5], ["2024", 112.6], ["2025", 115.7], ["mi-2026", 119.0]],
      note: "En 1980, la dette ne représentait qu’environ 21 % du PIB.", src: "Insee (fin d’année, base 2020) ; Fipeco pour 1980" },
    taux: { type: "line", unit: " %", title: "Taux auquel la France emprunte à 10 ans", min: -1, max: 10,
      pts: [["1990", 9.9], ["1995", 7.5], ["2000", 5.4], ["2005", 3.4], ["2008", 4.2], ["2012", 2.5], ["2016", 0.5], ["2020", -0.1], ["2022", 1.7], ["2023", 3.0], ["2024", 3.0], ["2025", 3.4], ["oct. 2026", 4.9]],
      note: "Moyennes annuelles. En 2020, des investisseurs payaient pour prêter à la France.", src: "OCDE, via la Réserve fédérale de Saint-Louis (FRED)" },
    retraites: { type: "bars", unit: "", title: "Personnes de 20 à 64 ans pour une personne de 65 ans ou plus", dec: 1,
      pts: [["1990", 4.0, "plus de 4"], ["2025", 2.5, "environ 2,5"], ["2070", 1.6, "1,6 (projection)"]],
      src: "Direction générale du Trésor, octobre 2026" },
    coiffeur: { type: "calc", title: "Exemple simplifié : le salon de coiffure",
      rows: [["3 coiffeurs au SMIC", "≈ 1 480 € net chacun"], ["Coût pour le salon, aujourd’hui", "≈ 6 000 € par mois"], ["SMIC porté à 1 700 € net (+15 %)", "≈ 6 900 € par mois"], ["Ce qu’il faut trouver en plus", "≈ 900 € par mois"]],
      src: "SMIC 2026 : service-public.fr. Coût employeur arrondi, pour l’exemple." }
  };

  var Q = [
    { part: "eco", who: "keynes", kind: "Débat", title: "Relancer la croissance",
      ctx: "La croissance française est faible : moins de 1 % par an. Tous les candidats veulent la relancer, mais pas de la même façon.",
      ask: "Que faire en priorité ?",
      answers: [
        { t: "Augmenter les salaires et l’investissement public pour relancer la consommation.", p: "keynes", ax: { IMP: 0.7, BUD: 0.9 }, o: "Relancer la consommation dans un pays qui importe beaucoup, c’est surtout faire tourner les usines étrangères." },
        { t: "Baisser les impôts et les charges des entreprises pour qu’elles produisent et embauchent.", p: "laffer", ax: { IMP: -0.9, BUD: -0.3 }, o: "Les baisses d’impôts des entreprises coûtent cher, et leurs effets sur l’emploi restent débattus." },
        { t: "Protéger et relocaliser l’industrie, avec du « fabriqué en France » dans les achats publics.", p: "list", ax: { ECH: 0.9, NAT: 0.5 }, o: "Protéger, c’est payer plus cher et s’exposer aux représailles commerciales." },
        { t: "Investir massivement dans la transition écologique : rénovation, transports, énergie.", p: "nordhaus", ax: { BUD: 0.7, RUP: 0.6, NAT: -0.3 }, o: "Avec une dette à 119 % du PIB, il faudra emprunter ou taxer davantage pour financer ces investissements." }
      ],
      reveal: { text: "C’est le grand clivage économique depuis Keynes (1936) : relancer la demande, c’est-à-dire ce que les gens achètent, ou soutenir l’offre, c’est-à-dire ce que les entreprises produisent." } },

    { part: "eco", who: "ricardo", kind: "Débat", title: "La dette", chart: "dette",
      ctx: "La dette atteint 119 % du PIB. Ses intérêts coûtent déjà plus que le budget de la Défense. Le budget 2027 cherche des dizaines de milliards d’économies.",
      ask: "Où trouver l’argent ?",
      answers: [
        { t: "Baisser la dépense publique : moins d’agences, de fonctionnaires et d’aides.", p: "ricardo", ax: { BUD: -1, IMP: -0.5 }, o: "Couper les dépenses en pleine faiblesse peut casser la croissance, comme en Grèce après 2010." },
        { t: "Faire contribuer les plus aisés et réduire les aides aux grandes entreprises.", p: "piketty", ax: { IMP: 0.9, BUD: 0 }, o: "Les très riches sont peu nombreux et mobiles : les taxer rapporte souvent moins que prévu." },
        { t: "Économiser d’abord sur la fraude, l’aide médicale aux étrangers et la contribution à l’Union européenne.", p: "colbert", ax: { BUD: -0.4, NAT: 0.8, SOC: 0.5 }, o: "Ces économies sont souvent surestimées : elles ne couvrent qu’une petite partie du déficit." },
        { t: "Ne pas sabrer maintenant : couper en pleine faiblesse casserait la croissance.", p: "keynes", ax: { BUD: 0.9, IMP: 0.3 }, o: "« On verra plus tard », c’est ce qu’on dit depuis vingt ans, et la dette a presque doublé." }
      ],
      reveal: { text: "Pour Ricardo (1817), emprunter revient à lever un impôt reporté sur demain. Pour Keynes, couper les dépenses quand l’économie ralentit aggrave la crise.", chart: "taux" } },

    { part: "eco", who: "piketty", kind: "Débat", title: "La taxe Zucman",
      ctx: "L’économiste Gabriel Zucman propose un impôt minimum de 2 % par an sur les patrimoines de plus de 100 millions d’euros, environ 1 800 foyers. Adopté par l’Assemblée en février 2025, il a ensuite été rejeté au Parlement.",
      ask: "Pour ou contre ?",
      answers: [
        { t: "Pour : les milliardaires paient en proportion moins d’impôts que beaucoup de salariés.", p: "piketty", ax: { IMP: 0.6 }, o: "Les grandes fortunes peuvent partir à l’étranger, et les recettes espérées fondre." },
        { t: "Contre : ces fortunes sont surtout des entreprises, qu’il faudrait vendre pour payer.", p: "friedman", ax: { IMP: -0.9 }, o: "Ne rien faire, c’est accepter que les plus riches aient un taux d’imposition réel plus bas que la moyenne." },
        { t: "Contre, mais pour un impôt sur la fortune « improductive » : immobilier et placements dormants.", p: "mill", ax: { IMP: 0.1 }, o: "Un logement loué n’a rien d’improductif pour celui qui y habite." },
        { t: "Contre, et il faut même baisser les impôts sur le capital : trop d’impôt fait fuir les entrepreneurs et finit par rapporter moins.", p: "laffer", ax: { IMP: -1, RUP: 0.4 }, o: "Les baisses d’impôts sur le capital depuis 2018 n’ont pas fait décoller l’investissement." }
      ],
      reveal: { text: "Pour Piketty (Le Capital au XXIe siècle, 2013), quand le capital rapporte plus que la croissance, les fortunes héritées distancent les salaires. Gabriel Zucman a été son élève." } },

    { part: "eco", who: "bismarck", kind: "Débat", title: "Les retraites", chart: "retraites",
      ctx: "La réforme de 2023, qui portait l’âge légal à 64 ans, est suspendue jusqu’après la présidentielle. Il y a de moins en moins de cotisants pour chaque retraité.",
      ask: "Quel âge de départ ?",
      answers: [
        { t: "Revenir à 60 ans, en faisant davantage contribuer le capital.", p: "jaures", ax: { IMP: 0.8, BUD: 0.7 }, o: "Avec de moins en moins de cotisants par retraité, il faudrait des hausses de cotisations très lourdes." },
        { t: "62 ans, avec un départ plus tôt pour ceux qui ont commencé à travailler jeunes.", p: "beveridge", ax: { IMP: 0.4, BUD: 0.3 }, o: "Le déficit ne se comble pas sans travailler plus, cotiser plus ou toucher moins." },
        { t: "64 ans, voire plus : on vit plus longtemps, il faut travailler plus longtemps.", p: "bismarck", ax: { BUD: -0.8, IMP: -0.4 }, o: "À 65 ans, il reste en moyenne 10 à 12 ans de vie sans incapacité, moins pour les ouvriers que pour les cadres." },
        { t: "Plus d’âge légal : chacun part quand il veut, avec une part d’épargne individuelle.", p: "friedman", ax: { IMP: -0.9, BUD: -0.5 }, o: "L’épargne individuelle dépend de la Bourse : en 2008, elle a fondu en quelques mois." }
      ],
      reveal: { text: "Bismarck crée en 1889 la première retraite obligatoire, à 70 ans. En France, les retraites ouvrières de 1910 étaient fixées à 65 ans ; la retraite à 60 ans date de 1982." } },

    { part: "eco", who: "ricardo", kind: "Débat", title: "Les voitures chinoises",
      ctx: "Une voiture électrique chinoise coûte nettement moins cher qu’une européenne. En 2024, l’Union européenne a ajouté des droits de douane allant jusqu’à 35 %.",
      ask: "Faut-il aller plus loin ?",
      answers: [
        { t: "Non : laisser entrer, le consommateur y gagne et nos constructeurs doivent s’adapter.", p: "ricardo", ax: { ECH: -1 }, o: "Sans industrie, on dépend des autres pour tout, comme pour les masques en 2020." },
        { t: "Oui, au niveau européen, avec une règle « acheter européen » pour les achats publics.", p: "monnet", ax: { ECH: 0.5, NAT: -0.7 }, o: "L’Allemagne vend beaucoup de voitures en Chine et craint des représailles : l’Europe parle rarement d’une seule voix." },
        { t: "Oui, et par la France seule s’il le faut : nos usines d’abord.", p: "colbert", ax: { ECH: 1, NAT: 0.8 }, o: "Seule, la France pèse peu, et la Chine a déjà visé le cognac en représailles." },
        { t: "Oui, mais seulement le temps que nos constructeurs rattrapent leur retard sur les batteries.", p: "list", ax: { ECH: 0.4 }, o: "Une protection « provisoire » devient vite définitive." }
      ],
      reveal: { text: "Ricardo (1817) démontre l’« avantage comparatif » : chaque pays gagne à se spécialiser là où il est relativement le plus efficace, même s’il n’est le meilleur en rien. Friedrich List (1841) lui répond qu’une industrie naissante doit d’abord être protégée." } },

    { part: "eco", who: "paine", kind: "Débat", title: "Le travail et les aides",
      ctx: "Depuis 2025, les allocataires du RSA doivent effectuer au moins 15 heures d’activité par semaine : formation, insertion, stages.",
      ask: "Faut-il aller plus loin ?",
      answers: [
        { t: "Oui : plus d’obligations, et des allocations chômage plus courtes quand l’emploi va bien.", p: "bastiat", ax: { IMP: -0.8, BUD: -0.4 }, o: "La plupart des allocataires du RSA sont loin de l’emploi pour des raisons de santé, de logement ou de garde d’enfants." },
        { t: "Non : pour que le travail paie, il faut d’abord augmenter les salaires, à commencer par le SMIC.", p: "keynes", ax: { IMP: 0.7, BUD: 0.3 }, o: "Un SMIC plus élevé peut freiner l’embauche des moins qualifiés." },
        { t: "Non : il faut un revenu garanti pour tous, sans condition.", p: "paine", ax: { IMP: 0.9, RUP: 0.8 }, o: "Un revenu sans contrepartie peut décourager le retour à l’emploi, un débat jamais tranché." },
        { t: "Oui, mais surtout baisser les charges sur les bas salaires, pour que travailler rapporte plus sans coûter plus.", p: "malinvaud", ax: { IMP: -0.4, BUD: -0.2 }, o: "Ces baisses coûtent déjà près de 80 milliards par an et enferment les salaires au niveau du SMIC." }
      ],
      reveal: { text: "Dès 1797, Thomas Paine propose une dotation versée à chaque citoyen à sa majorité, financée par un impôt sur les héritages. Bastiat, lui, rappelle que chaque aide est payée par quelqu’un d’autre, « ce qu’on ne voit pas »." } },

    { part: "eco", who: "schumpeter", kind: "Débat", title: "La voiture thermique",
      ctx: "Une loi européenne de 2023 interdit la vente de voitures neuves essence et diesel à partir de 2035. Fin 2025, la Commission a proposé de l’assouplir.",
      ask: "Que faire ?",
      answers: [
        { t: "Tenir 2035 : sans date ferme, la transition n’arrivera jamais.", p: "nordhaus", ax: { NAT: -0.5, BUD: 0.5, IMP: 0.3 }, o: "Une voiture électrique reste chère pour beaucoup de ménages, surtout hors des grandes villes." },
        { t: "Repousser, et laisser le choix entre plusieurs technologies : hybrides, carburants de synthèse.", p: "schumpeter", ax: {}, o: "Repousser sans cesse, c’est laisser l’industrie chinoise prendre définitivement l’avance." },
        { t: "Abandonner l’interdiction : c’est aux gens de choisir leur voiture, pas à Bruxelles.", p: "hayek", ax: { NAT: 0.7, IMP: -0.3 }, o: "Les transports sont la première source de gaz à effet de serre en France." },
        { t: "Aller plus vite : moins de voitures tout court, plus de trains et de vélo.", p: "illich", ax: { NAT: -0.3, BUD: 0.6, IMP: 0.5, RUP: 0.6 }, o: "À la campagne, sans voiture, on ne va ni au travail ni chez le médecin." }
      ],
      reveal: { text: "Schumpeter (1942) voit l’innovation comme une « destruction créatrice » qui balaie les anciennes industries. William Nordhaus, prix Nobel 2018, a montré qu’attendre pour agir sur le climat coûte plus cher que d’agir tôt." } },

    { part: "eco", who: "hayek", kind: "Débat", title: "Le bouclier tarifaire",
      ctx: "En 2022, les prix de l’énergie flambent. L’État bloque les prix du gaz et de l’électricité pour tous les ménages, pour des dizaines de milliards d’euros.",
      ask: "Bonne idée ?",
      answers: [
        { t: "Oui : personne ne doit avoir à choisir entre se chauffer et manger.", p: "colbert", ax: { BUD: 0.7, IMP: 0.5 }, o: "Le bouclier a aussi aidé les plus aisés, qui chauffent de grandes maisons." },
        { t: "Non : mieux vaut un chèque réservé aux ménages modestes.", p: "friedman", ax: { BUD: -0.3, IMP: 0.1 }, o: "Repérer les « modestes » est difficile, et beaucoup passent entre les mailles." },
        { t: "Non : bloquer les prix empêche qu’ils poussent à économiser l’énergie.", p: "hayek", ax: { BUD: -0.8, IMP: -0.6 }, o: "On ne réduit pas son chauffage du jour au lendemain, et sans bouclier l’inflation aurait été nettement plus forte." },
        { t: "Oui, et sortir du marché européen de l’électricité pour fixer nous-mêmes nos prix.", p: "degaulle", ax: { BUD: 0.5, NAT: 0.9, ECH: 0.6 }, o: "En 2022, quand une grande partie des réacteurs était à l’arrêt, ce sont les importations européennes qui ont évité les coupures." }
      ],
      reveal: { text: "Pour Hayek (1945), un prix est une information : le bloquer, c’est brouiller le signal qui pousse chacun à économiser ou à produire plus. Colbert, lui, incarne l’État qui encadre les prix et protège." } }
  ];
  Q.forEach(function (q) { P.questions.push(q); });
})(globalThis.PHILO);
