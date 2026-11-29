/* ==========================================================================
   Simulateur 2027 — jeu « Quel philosophe politique êtes-vous ? » (V1)
   who = philosophe de la page ; chaque réponse : p = philosophe dont elle est la plus proche,
   ax = effet sur les axes (de -1 à 1). Sept axes, chacun une question politique concrète dont les deux bouts sont défendables :
   IMP (− baisser impôts et charges / + redistribuer), BUD (− réduire la dette / + investir, relancer),
   ECH (− ouvrir les échanges / + protéger la production), SEC (− prévention, droits / + fermeté, autorité),
   SOC (− ouverture / + tradition), NAT (− plus d’Europe / + souveraineté nationale), RUP (− réformer pas à pas / + changer en profondeur).
   Questions sans ax (dilemmes moraux, navire, référendum, Jonas) : éducatives, elles ne comptent pas dans le classement.
   cands : placement des candidats sur ces axes, validé le 24 novembre 2026.
   ========================================================================== */
globalThis.PHILO = {
  philos: {
    socrate:     { name: "Socrate", dates: "vers 470-399 av. J.-C.", color: "#9a6b2f", img: 1, tag: "Le citoyen qui obéit aux lois, même injustes" },
    platon:      { name: "Platon", dates: "vers 428-348 av. J.-C.", color: "#1f4e8c", img: 1, tag: "Le pouvoir aux plus compétents" },
    aristote:    { name: "Aristote", dates: "384-322 av. J.-C.", color: "#2f7a55", img: 1, tag: "À chacun selon son mérite" },
    machiavel:   { name: "Machiavel", dates: "1469-1527", color: "#7a1e2e", img: 1, tag: "Le réalisme du pouvoir" },
    hobbes:      { name: "Thomas Hobbes", dates: "1588-1679", color: "#34374f", img: 1, tag: "L’État fort contre le chaos" },
    locke:       { name: "John Locke", dates: "1632-1704", color: "#b8641f", img: 1, tag: "La propriété et les libertés" },
    montesquieu: { name: "Montesquieu", dates: "1689-1755", color: "#5b3f8c", img: 1, tag: "Le pouvoir arrête le pouvoir" },
    rousseau:    { name: "Jean-Jacques Rousseau", dates: "1712-1778", color: "#3c7d3a", img: 1, tag: "Le peuple souverain" },
    robespierre: { name: "Robespierre", dates: "1758-1794", color: "#b3202a", img: 1, tag: "La vertu et la terreur" },
    kant:        { name: "Emmanuel Kant", dates: "1724-1804", color: "#27407a", img: 1, tag: "Le devoir, sans exception" },
    burke:       { name: "Edmund Burke", dates: "1729-1797", color: "#6e4f30", img: 1, tag: "La tradition contre les révolutions" },
    bentham:     { name: "Jeremy Bentham", dates: "1748-1832", color: "#0f7173", img: 1, tag: "Le plus grand bonheur du plus grand nombre" },
    mill:        { name: "John Stuart Mill", dates: "1806-1873", color: "#b5831a", img: 1, tag: "Libre tant qu’on ne nuit à personne" },
    tocqueville: { name: "Alexis de Tocqueville", dates: "1805-1859", color: "#3f6aa6", img: 1, tag: "Contre l’État qui fait tout à votre place" },
    renan:       { name: "Ernest Renan", dates: "1823-1892", color: "#8c2f5b", img: 1, tag: "La nation, un plébiscite de tous les jours" },
    marx:        { name: "Karl Marx", dates: "1818-1883", color: "#c1121f", img: 1, tag: "Le travail contre le capital" },
    weber:       { name: "Max Weber", dates: "1864-1920", color: "#3d405b", img: 1, tag: "L’éthique de responsabilité" },
    arendt:      { name: "Hannah Arendt", dates: "1906-1975", color: "#1f8a7d", img: 1, tag: "Penser plutôt qu’obéir" },
    jonas:       { name: "Hans Jonas", dates: "1903-1993", color: "#3a7d5c", img: 1, tag: "La responsabilité envers les générations futures" },
    rawls:       { name: "John Rawls", dates: "1921-2002", color: "#d0603f", img: 1, tag: "La justice d’abord pour les plus mal lotis" },
    nozick:      { name: "Robert Nozick", dates: "1938-2002", color: "#22505f", img: 1, tag: "Ce qui est gagné librement est juste" },
    /* Pensées sans page à elles (réponses seulement) */
    thoreau:     { name: "Henry David Thoreau", dates: "1817-1862", color: "#4d7c3a", img: 1, tag: "La désobéissance civile" },
    proudhon:    { name: "Pierre-Joseph Proudhon", dates: "1809-1865", color: "#2b2b2b", img: 1, tag: "L’anarchie, c’est l’ordre sans le pouvoir" },
    constant:    { name: "Benjamin Constant", dates: "1767-1830", color: "#4a5a8a", img: 1, tag: "La liberté des Modernes" },
    paine:       { name: "Thomas Paine", dates: "1737-1809", color: "#9b3d2a", img: 1, tag: "Les droits de l’homme contre la tradition" },
    babeuf:      { name: "Gracchus Babeuf", dates: "1760-1797", color: "#a4161a", img: 1, tag: "La « Conspiration des Égaux » : la même chose pour tous" },
    pericles:    { name: "Périclès", dates: "vers 495-429 av. J.-C.", color: "#1d6fa3", img: 1, tag: "La démocratie athénienne" },
    degaulle:    { name: "le général de Gaulle", dates: "1890-1970", color: "#1b3a6b", img: 1, tag: "Le peuple tranche par référendum" },
    barres:      { name: "Maurice Barrès", dates: "1862-1923", color: "#5a3e2b", img: 1, tag: "La terre et les morts" },
    habermas:    { name: "Jürgen Habermas", dates: "né en 1929", color: "#355c7d", img: 1, tag: "Le patriotisme constitutionnel" },
    republicains:{ name: "la tradition républicaine", dates: "", color: "#1f4e8c", img: 1, tag: "Être né en France suffit" },
    luddites:    { name: "les luddites", dates: "1811-1816", color: "#6b705c", img: 1, tag: "Briser les machines" },
    jaures:      { name: "Jean Jaurès", dates: "1859-1914", color: "#c44536", img: 1, tag: "Le pacifisme" },
    sophocle:    { name: "Antigone, chez Sophocle", dates: "", color: "#7b2d26", img: 1, tag: "Les lois non écrites avant celles de la cité" }
  },

  axes: {
    IMP: ["Baisser impôts et charges", "Redistribuer davantage"],
    BUD: ["Réduire la dette d’abord", "Investir, relancer d’abord"],
    ECH: ["Ouvrir les échanges", "Protéger la production"],
    SEC: ["Prévention, droits de la défense", "Fermeté, autorité"],
    SOC: ["Ouverture", "Tradition"],
    NAT: ["Plus d’Europe", "Plus de souveraineté nationale"],
    RUP: ["Réformer pas à pas", "Changer en profondeur"]
  },

  /* Placement validé le 24 novembre 2026 : même grille pour tous, d’après les programmes et déclarations */
  cands: {
    arthaud:      { IMP: 1, BUD: 1, ECH: 0.1, SEC: -0.6, SOC: -0.7, NAT: -0.2, RUP: 1 },
    roussel:      { IMP: 0.9, BUD: 0.9, ECH: 0.7, SEC: 0.3, SOC: 0, NAT: 0.4, RUP: 0.4 },
    tondelier:    { IMP: 0.7, BUD: 0.7, ECH: 0.6, SEC: -0.6, SOC: -0.8, NAT: -0.7, RUP: 0.5 },
    melenchon:    { IMP: 0.9, BUD: 1, ECH: 0.8, SEC: -0.6, SOC: -0.7, NAT: 0.4, RUP: 0.9 },
    glucksmann:   { IMP: 0.4, BUD: 0.4, ECH: 0.3, SEC: -0.2, SOC: -0.6, NAT: -1, RUP: -0.3 },
    villepin:     { IMP: 0.2, BUD: 0.2, ECH: 0, SEC: 0.1, SOC: -0.1, NAT: 0.2, RUP: -0.2 },
    riner:        { IMP: 0, BUD: 0, ECH: -0.2, SEC: 0, SOC: -0.3, NAT: -0.3, RUP: -0.2 },
    attal:        { IMP: -0.3, BUD: -0.4, ECH: -0.6, SEC: 0.4, SOC: -0.3, NAT: -0.7, RUP: -0.3 },
    philippe:     { IMP: -0.5, BUD: -0.7, ECH: -0.6, SEC: 0.6, SOC: 0.1, NAT: -0.6, RUP: 0 },
    retailleau:   { IMP: -0.5, BUD: -0.7, ECH: 0, SEC: 1, SOC: 0.8, NAT: 0.4, RUP: 0.1 },
    lisnard:      { IMP: -0.9, BUD: -1, ECH: -0.7, SEC: 0.6, SOC: 0.3, NAT: 0.1, RUP: 0.7 },
    lepen:        { IMP: 0.3, BUD: 0.4, ECH: 0.9, SEC: 0.9, SOC: 0.6, NAT: 0.9, RUP: 0.5 },
    dupontaignan: { IMP: 0.2, BUD: 0.3, ECH: 0.9, SEC: 0.7, SOC: 0.5, NAT: 1, RUP: 0.3 },
    zemmour:      { IMP: -0.6, BUD: -0.8, ECH: 0.3, SEC: 1, SOC: 1, NAT: 0.9, RUP: 0.8 },
    durif:        { IMP: 0.5, BUD: 0.3, ECH: 0.5, SEC: -0.5, SOC: -0.3, NAT: 0.4, RUP: 1 }
  },

  /* Questions de départage (28/11) : posées seulement si les deux premiers candidats sont à moins de 5 points */
  bonus: [
    { who: "weber", kind: "Départage", title: "Les fonctionnaires",
      ctx: "La France compte environ 5,7 millions d’agents publics, soit un emploi sur cinq. Les deux tiers sont fonctionnaires, avec un emploi garanti à vie.",
      ask: "Que faire ?",
      answers: [
        { t: "Supprimer le statut à vie pour les nouveaux recrutés, sauf police, armée et justice, et réduire fortement les effectifs.", p: "bastiat", ax: { IMP: -1, BUD: -1, RUP: 0.8 }, o: "Moins d’agents, ce sont aussi des classes plus chargées et des urgences plus engorgées." },
        { t: "Ne pas remplacer une partie des départs à la retraite, et réformer le statut pas à pas.", p: "weber", ax: { IMP: -0.5, BUD: -0.6, RUP: -0.3 }, o: "Entre 2007 et 2012, on a remplacé un départ sur deux seulement : les économies ont été modestes et les services en ont souffert." },
        { t: "Garder les effectifs, mais les déplacer : moins dans les bureaux, plus sur le terrain.", p: "tocqueville", ax: { IMP: 0, BUD: 0, RUP: -0.2 }, o: "Chaque réorganisation promise depuis vingt ans s’est arrêtée aux portes des ministères." },
        { t: "Recruter, dans les écoles, les hôpitaux et la justice : les services publics manquent de bras.", p: "beveridge", ax: { IMP: 0.8, BUD: 0.8 }, o: "La dépense publique dépasse déjà 57 % de la richesse nationale, l’un des niveaux les plus élevés au monde." }
      ],
      reveal: { text: "Max Weber voyait dans la bureaucratie la forme la plus efficace de l’administration moderne, mais aussi une « cage d’acier » qui finit par vivre pour elle-même. Le statut de la fonction publique date pour l’essentiel de 1946 et de 1983." } },

    { who: "monnet", kind: "Départage", title: "L’armée européenne",
      ctx: "Depuis l’invasion de l’Ukraine en 2022, les pays européens réarment et doutent de la protection américaine. La France est le seul pays de l’Union à posséder l’arme nucléaire.",
      ask: "Que doit faire l’Europe ?",
      answers: [
        { t: "Bâtir une vraie défense européenne : un budget commun et, à terme, une armée commune.", p: "monnet", ax: { NAT: -1, BUD: 0.3 }, o: "Une armée commune suppose un chef commun : qui déciderait d’envoyer des soldats français au combat ?" },
        { t: "Acheter et produire des armes ensemble, mais chaque pays garde son armée et décide seul.", p: "kant", ax: { NAT: -0.4 }, o: "Chaque pays protège ses propres usines d’armement : les achats communs restent l’exception." },
        { t: "Une défense française d’abord : notre dissuasion nucléaire ne se partage pas.", p: "degaulle", ax: { NAT: 0.8, SEC: 0.4 }, o: "Seule, la France ne pourrait pas tenir longtemps face à une puissance comme la Russie." },
        { t: "Moins d’armes et plus de diplomatie : la course au réarmement prépare la guerre.", p: "jaures", ax: { SEC: -0.7, BUD: 0.3, IMP: 0.3 }, o: "Sans armée crédible, la diplomatie ne pèse rien face à un pays qui envahit son voisin." }
      ],
      reveal: { text: "En 1950, le projet de Communauté européenne de défense, inspiré par Jean Monnet, prévoit une armée européenne. L’Assemblée nationale le rejette en 1954, sous l’influence des gaullistes et des communistes. Depuis, la défense est restée l’affaire des États et de l’OTAN." } },

    { who: "locke", kind: "Départage", title: "Le voile",
      ctx: "Depuis 2004, les signes religieux ostensibles sont interdits à l’école publique. En 2023, l’abaya l’a été à son tour. Le débat revient sur le sport, l’université et l’espace public.",
      ask: "Faut-il aller plus loin ?",
      answers: [
        { t: "Non, et ne rien interdire de plus : l’État est neutre, pas les citoyens.", p: "constant", ax: { SOC: -0.9 }, o: "Le voile n’est pas toujours un choix : certaines jeunes filles le portent sous la pression de leur entourage." },
        { t: "Garder la règle actuelle : neutralité à l’école et pour les agents publics, liberté ailleurs.", p: "locke", ax: { SOC: -0.1 }, o: "La loi de 2004 n’a pas réglé la question des abayas, qu’il a fallu interdire près de vingt ans plus tard." },
        { t: "L’interdire aussi dans les compétitions sportives, à l’université et pour les mères qui accompagnent les sorties scolaires.", p: "renan", ax: { SOC: 0.7, SEC: 0.7 }, o: "Ces interdictions risquent d’éloigner du sport et des études celles qu’on voudrait émanciper." },
        { t: "L’interdire dans toute la rue : c’est le signe d’un islam politique.", p: "barres", ax: { SOC: 1, SEC: 0.8, NAT: 0.9 }, o: "Interdire un vêtement religieux dans la rue serait sans doute censuré par les juges, français comme européens." }
      ],
      reveal: { text: "En 1689, Locke défend la tolérance : l’État n’a pas à juger les croyances. En France, la loi de 1905 impose la neutralité à l’État, pas aux citoyens. La loi de 2004 interdit les signes religieux ostensibles à l’école, celle de 2010 la dissimulation du visage dans l’espace public." } }
  ],

  questions: [
    /* ===================== Partie 1 : philosophie ===================== */
    { who: "hobbes", kind: "Dilemme", title: "Sécurité ou liberté ?",
      ctx: "Pendant les JO de Paris 2024, des caméras dotées d’algorithmes ont repéré automatiquement les comportements suspects dans la foule.",
      ask: "Faut-il les installer partout dans l’espace public ?",
      answers: [
        { t: "Oui : la sécurité est la première des libertés.", p: "hobbes", ax: { SEC: 1 }, o: "En Chine, des caméras bien plus poussées, avec reconnaissance faciale, servent à surveiller les opposants politiques." },
        { t: "Oui, mais seulement pour des événements précis, sous le contrôle d’un juge.", p: "montesquieu", ax: { SEC: 0.3 }, o: "Les mesures « temporaires » ont tendance à devenir permanentes." },
        { t: "Non : un État qui voit tout finit toujours par en abuser.", p: "constant", ax: { SEC: -0.9 }, o: "Se priver d’un outil qui peut empêcher un attentat, c’est aussi un choix lourd." },
        { t: "Oui, à l’essai deux ans, et on ne les garde que si la délinquance baisse vraiment.", p: "bentham", ax: { SEC: 0.5, RUP: -0.3 }, o: "L’essai ne s’arrête presque jamais : une fois installées, les caméras restent." }
      ],
      reveal: { text: "Pour Hobbes (Léviathan, 1651), les hommes confient tout le pouvoir à l’État en échange de leur sécurité. Benjamin Constant lui répond en 1819 : la liberté moderne, c’est d’abord une sphère privée où l’État n’entre pas." } },

    { who: "montesquieu", kind: "Dilemme", title: "Les juges ou les élus ?",
      ctx: "En janvier 2024, le Conseil constitutionnel, dont les neuf membres sont nommés, censure 35 des 86 articles de la loi immigration votée par le Parlement.",
      ask: "Qui doit avoir le dernier mot ?",
      answers: [
        { t: "Les juges : même une majorité élue doit respecter les droits fondamentaux.", p: "montesquieu", ax: { SEC: -0.6, RUP: -0.4 }, o: "Un pouvoir non élu qui annule une loi votée, c’est une démocratie sous tutelle." },
        { t: "La loi votée : elle exprime la volonté du peuple, aucun juge ne devrait pouvoir l’annuler.", p: "rousseau", ax: { SEC: 0.5, RUP: 0.3 }, o: "Sans juge, une majorité peut retirer ses droits à une minorité." },
        { t: "Le peuple lui-même, par référendum, même contre l’avis des juges.", p: "degaulle", ax: { SEC: 0.4, RUP: 0.8, NAT: 0.3 }, o: "Un référendum gagné à 51 % laisse la moitié du pays de côté." },
        { t: "Les juges, mais le Parlement peut passer outre en revotant le texte à une large majorité, comme au Canada.", p: "locke", ax: { SEC: 0.2, RUP: 0.3 }, o: "Une majorité assez large peut alors priver une minorité de ses droits." }
      ],
      reveal: { text: "« Il faut que, par la disposition des choses, le pouvoir arrête le pouvoir », écrit Montesquieu (De l’esprit des lois, 1748). Pour Rousseau, au contraire, la volonté générale du peuple ne peut pas être limitée par un autre pouvoir." } },

    { who: "kant", kind: "Dilemme", title: "Le droit européen ou le droit français ?",
      ctx: "Quand une loi française contredit le droit européen, c’est aujourd’hui le droit européen qui l’emporte. La Cour de justice européenne l’a posé dès 1964.",
      ask: "Faut-il changer ça ?",
      answers: [
        { t: "Non : c’est la condition d’une Europe unie, qui protège aussi nos droits.", p: "kant", ax: { NAT: -1 }, o: "Les Français n’ont jamais voté directement cette primauté, décidée par des juges." },
        { t: "Oui, sur certains sujets comme l’immigration : là, la France doit avoir le dernier mot.", p: "degaulle", ax: { NAT: 0.5, SOC: 0.3 }, o: "Si chaque pays choisit les règles qu’il respecte, l’Union se défait." },
        { t: "Oui, partout : un peuple souverain ne se soumet pas à des juges étrangers.", p: "hobbes", ax: { NAT: 1 }, o: "Refuser la primauté partout revient à sortir de l’Union : le marché commun ne tient que si tous appliquent les mêmes règles." },
        { t: "Non, et il faut aller plus loin : plus de décisions communes, à la majorité, sur la défense et l’immigration.", p: "monnet", ax: { NAT: -1, RUP: 0.4 }, o: "Un pays mis en minorité devra appliquer une politique que ses électeurs ont refusée." }
      ],
      reveal: { text: "Pour Kant (Vers la paix perpétuelle, 1795), la paix durable passe par une fédération d’États libres qui règlent leurs conflits par le droit. De Gaulle, lui, voulait une « Europe des États », où chaque État garde le dernier mot." } },

    { who: "kant", kind: "Dilemme", title: "L’Ocean Viking",
      ctx: "Novembre 2022 : l’Ocean Viking, avec 234 migrants secourus en Méditerranée, se voit refuser l’accès aux ports italiens. La France l’accueille à Toulon.",
      ask: "Qu’auriez-vous fait ?",
      answers: [
        { t: "L’accueillir : on ne laisse pas des gens en mer, c’est un devoir d’humanité.", p: "kant", ax: { SOC: -0.9, SEC: -0.4 }, o: "Plus l’accueil est assuré, plus les passeurs ont d’arguments pour remplir les bateaux." },
        { t: "L’accueillir, examiner chaque demande et renvoyer ceux qui n’ont pas droit à l’asile.", p: "weber", ax: { SOC: 0, SEC: 0.3 }, o: "En France, seule une petite partie des obligations de quitter le territoire est réellement exécutée." },
        { t: "Le refuser : accueillir les bateaux, c’est encourager les passeurs et les traversées.", p: "hobbes", ax: { SOC: 0.9, SEC: 0.7, NAT: 0.4 }, o: "Le droit de la mer oblige à secourir les naufragés et à les débarquer dans un port sûr." },
        { t: "L’accueillir, puis répartir les migrants entre pays européens, chacun prenant sa part.", p: "habermas", ax: { SOC: -0.5, NAT: -0.6 }, o: "Depuis 2015, les répartitions promises entre pays européens n’ont jamais été tenues." }
      ],
      reveal: { text: "Kant défend un « droit de visite » : un étranger ne peut pas être traité en ennemi parce qu’il arrive chez nous. Max Weber, lui, distingue l’éthique de conviction et l’éthique de responsabilité, qui juge d’abord les conséquences d’une décision." } },

    { who: "renan", kind: "Dilemme", title: "Qui devrait être français ?",
      ctx: "Aujourd’hui, un enfant né en France de parents étrangers devient français à 18 ans s’il y a vécu au moins cinq ans. Certains veulent supprimer ce droit du sol.",
      ask: "Qu’en pensez-vous ?",
      answers: [
        { t: "Le garder : être né et avoir grandi en France, c’est être français.", p: "republicains", ax: { SOC: -0.7 }, o: "Naître quelque part est un hasard ; être français devrait être un choix." },
        { t: "Le remplacer par une démarche volontaire, avec des conditions d’intégration.", p: "renan", ax: { SOC: 0.4 }, o: "Qui juge de « l’intégration », et selon quels critères ?" },
        { t: "Le supprimer : la nationalité se transmet par les parents.", p: "barres", ax: { SOC: 1, NAT: 0.4 }, o: "Des enfants nés et scolarisés en France resteraient étrangers, sauf à demander une naturalisation, longue et incertaine." },
        { t: "Le garder, mais le restreindre là où la situation est exceptionnelle, comme le Parlement l’a fait pour Mayotte en 2025.", p: "montesquieu", ax: { SOC: 0.1 }, o: "Une exception sur un territoire ouvre la porte à d’autres : la règle n’est plus la même pour tous." }
      ],
      reveal: { text: "« L’existence d’une nation est un plébiscite de tous les jours » (Ernest Renan, 1882) : la nation, c’est la volonté de vivre ensemble. Maurice Barrès lui oppose « la terre et les morts » : on hérite d’une nation, on ne la choisit pas." } },

    { who: "mill", kind: "Dilemme", title: "Le cannabis",
      ctx: "Le cannabis est interdit en France, l’un des pays d’Europe où l’on en consomme le plus. L’Allemagne l’a légalisé en partie en 2024.",
      ask: "Faut-il le légaliser pour les adultes ?",
      answers: [
        { t: "Oui : chacun est libre de son corps, tant qu’il ne nuit pas aux autres.", p: "mill", ax: { SOC: -0.9, SEC: -0.6 }, o: "Le cannabis touche aussi les autres, par les accidents de la route et la santé des jeunes." },
        { t: "Oui, mais pour assécher les trafics, avec une vente contrôlée par l’État.", p: "bentham", ax: { SOC: -0.4, SEC: -0.3 }, o: "Au Canada, une partie du marché noir a survécu, moins chère que la vente légale." },
        { t: "Non : la loi doit protéger, surtout les jeunes, et défendre une règle commune.", p: "burke", ax: { SOC: 0.8, SEC: 0.7 }, o: "Cinquante ans d’interdiction n’ont pas fait baisser la consommation." },
        { t: "Non, et sanctionner aussi les consommateurs : ce sont eux qui financent les réseaux.", p: "hobbes", ax: { SOC: 0.9, SEC: 1 }, o: "On le fait depuis cinquante ans, et la France reste l’un des pays d’Europe où l’on en consomme le plus." }
      ],
      reveal: { text: "Pour Mill (De la liberté, 1859), le seul motif légitime de contraindre quelqu’un est d’empêcher qu’il nuise aux autres : son propre bien ne suffit pas. Bentham juge une loi à ses effets : le plus grand bonheur du plus grand nombre." } },

    { who: "kant", kind: "Dilemme", title: "La fin de vie",
      ctx: "En 2026, le Parlement a adopté une loi qui autorise l’aide à mourir pour certains malades incurables qui souffrent. La Belgique et les Pays-Bas l’autorisent depuis 2002.",
      ask: "Auriez-vous voté cette loi ?",
      /* Positions déclarées (29/11) : elles remplacent le calcul par les axes. Lisnard (Le Point, janv. 2025 : « pas favorable »), Le Pen (contre le texte, 2025), Dupont-Aignan (« nouvel eugénisme », mai 2026) : non ; Roussel (pour, à titre d’exception, juin 2026) : oui. */
      decl: { lisnard: 2, lepen: 2, dupontaignan: 2, roussel: 0 },
      answers: [
        { t: "Oui : chacun doit pouvoir choisir sa fin, avec des garde-fous stricts.", p: "mill", ax: { SOC: -0.8 }, o: "Des personnes âgées ou handicapées pourraient demander la mort pour ne plus être un poids." },
        { t: "Pas encore : d’abord des soins palliatifs partout, une vingtaine de départements n’ont aucune unité spécialisée.", p: "jonas", ax: { SOC: 0.3 }, o: "Les soins palliatifs ne soulagent pas toutes les souffrances." },
        { t: "Non : on ne dispose pas d’une vie humaine, même de la sienne.", p: "kant", ax: { SOC: 0.9 }, o: "Laisser souffrir quelqu’un qui demande à partir, est-ce vraiment plus moral ?" },
        { t: "Par référendum : une question pareille, c’est aux Français de la trancher.", p: "rousseau", ax: { SOC: 0.2, RUP: 0.3 }, o: "Une campagne de quelques semaines résume en oui ou non des cas médicaux qui demandent de la nuance." }
      ],
      reveal: { text: "Pour Kant, la vie humaine a une dignité, pas un prix : on ne peut pas en disposer comme d’une chose, même la sienne. Pour Mill, chacun reste souverain sur son corps et sur sa vie." } },

    { who: "nozick", kind: "Dilemme", title: "Le cas Mbappé",
      ctx: "Partons d’une société parfaitement égale. Un million de personnes donnent chacune 1 € pour voir Mbappé jouer. Il devient millionnaire, et chacun a payé librement.",
      ask: "Cette nouvelle inégalité est-elle juste ?",
      answers: [
        { t: "Oui : personne n’a été volé, l’État n’a pas à y toucher.", p: "nozick", ax: { IMP: -1 }, o: "Son talent doit beaucoup aux écoles, aux clubs et aux routes payés par tous." },
        { t: "Non : il faut en reprendre une partie par l’impôt pour ceux qui ont moins.", p: "rawls", ax: { IMP: 0.9 }, o: "Taxer ce que les gens ont choisi librement de payer, c’est leur imposer un autre choix." },
        { t: "Oui pour son salaire, mais il faut taxer bien plus l’héritage de ces fortunes.", p: "mill", ax: { IMP: 0.5, SOC: -0.3 }, o: "Taxer l’héritage, c’est taxer une seconde fois un argent déjà imposé." },
        { t: "Non : gagner en un mois ce qu’une infirmière gagne en une vie, c’est absurde. Il faut plafonner les revenus.", p: "marx", ax: { IMP: 1, RUP: 0.8 }, o: "Plafonner, c’est pousser les meilleurs à partir jouer et payer leurs impôts ailleurs." }
      ],
      reveal: { text: "C’est l’exemple de Robert Nozick (Anarchie, État et utopie, 1974), avec le basketteur Wilt Chamberlain : pour maintenir l’égalité, il faudrait interdire aux gens de disposer librement de leur argent. John Rawls lui répond qu’une inégalité n’est juste que si elle profite aussi aux plus défavorisés." } },

    /* ===================== Partie 3 : histoire ===================== */
    { part: "histo", noCand: true, who: "constant", kind: "1981", title: "La peine de mort",
      ctx: "En 1981, la peine de mort existe encore en France : la dernière exécution, à la guillotine, date de 1977. Selon les sondages de l’époque, une majorité de Français veut garder la peine de mort.",
      ask: "Vous êtes député. Votez-vous l’abolition ?",
      answers: [
        { t: "Oui : l’État n’a pas le droit de tuer, même les pires criminels.", p: "constant", ax: { SEC: -0.9, SOC: -0.5 }, o: "Voter contre l’avis de la majorité, est-ce encore représenter le peuple ?" },
        { t: "Non : pour les crimes les plus graves, c’est la seule peine à la hauteur.", p: "hobbes", ax: { SEC: 1, SOC: 0.6 }, o: "Une erreur judiciaire ne se répare pas après l’exécution." },
        { t: "Je propose un référendum : c’est au peuple de trancher.", p: "rousseau", ax: { SEC: 0.4, RUP: 0.7 }, o: "En 1981, la Constitution ne permettait pas de référendum sur le droit pénal : il aurait d’abord fallu la réviser." },
        { t: "Oui, mais avec une vraie perpétuité, sans sortie possible pour les pires crimes.", p: "bentham", ax: { SEC: 0.6, SOC: 0.2 }, o: "Enfermer quelqu’un sans aucun espoir de sortie, c’est une autre forme de peine de mort." }
      ],
      reveal: { text: "Ce qui s’est passé : l’abolition est votée en septembre 1981 et promulguée le 9 octobre. Depuis 2007, elle est inscrite dans la Constitution." } },

    { part: "histo", noCand: true, who: "monnet", kind: "1983", title: "Le tournant",
      ctx: "Mars 1983. Le franc s’effondre, les déficits se creusent. Rester dans le système monétaire européen et faire la rigueur, ou en sortir, dévaluer et protéger l’économie ?",
      ask: "Que choisissez-vous ?",
      answers: [
        { t: "Rester et faire la rigueur : la France doit tenir sa place en Europe.", p: "monnet", ax: { BUD: -0.7, NAT: -0.7, ECH: -0.4 }, o: "Choisir l’Europe contre ses propres électeurs, c’est nourrir l’idée que « voter ne sert à rien »." },
        { t: "Sortir, dévaluer et protéger : la politique promise aux électeurs d’abord.", p: "list", ax: { BUD: 0.7, NAT: 0.8, ECH: 0.8 }, o: "Un franc dévalué, c’est des importations plus chères et une inflation qui mange les salaires." },
        { t: "Rester en Europe, mais continuer à relancer en négociant une dévaluation avec l’Allemagne.", p: "keynes", ax: { BUD: 0.6, NAT: -0.3 }, o: "Trois dévaluations en dix-huit mois n’avaient rien réglé : l’inflation et le déficit continuaient." },
        { t: "Rester, et aller plus loin que la rigueur : privatiser et libérer les prix.", p: "hayek", ax: { BUD: -1, IMP: -0.8 }, o: "Le pays venait de voter pour l’inverse : le gouvernement n’en avait pas le mandat." }
      ],
      reveal: { text: "Ce qui s’est passé : le 21 mars 1983, la France reste dans le système monétaire européen, au prix d’une nouvelle dévaluation négociée et d’un plan de rigueur. C’est le « tournant de la rigueur »." } },

    { part: "histo", noCand: true, who: "degaulle", kind: "1992", title: "Maastricht",
      ctx: "Le traité prévoit une monnaie unique, qui deviendra l’euro, et crée une citoyenneté européenne. Il est soumis à référendum le 20 septembre 1992.",
      ask: "Votez-vous oui ?",
      answers: [
        { t: "Oui : unis, les Européens pèsent face aux États-Unis et à l’Asie.", p: "monnet", ax: { NAT: -1 }, o: "Une seule monnaie pour des économies très différentes : la crise grecque en a montré le prix." },
        { t: "Non : une monnaie, c’est la souveraineté d’un peuple.", p: "degaulle", ax: { NAT: 1 }, o: "Seul, un pays de 60 millions d’habitants pèse peu face aux marchés." },
        { t: "Oui à l’euro, mais en gardant la main sur l’essentiel : défense, frontières, impôts.", p: "weber", ax: { NAT: -0.3 }, o: "Une monnaie commune sans budget commun : la crise grecque de 2010 en montrera le prix." },
        { t: "Non : cette Europe-là est faite pour les marchés, pas pour les travailleurs.", p: "jaures", ax: { NAT: 0.6, IMP: 0.7 }, o: "Sans l’euro, la France aurait probablement payé des taux d’intérêt bien plus élevés sur sa dette." }
      ],
      reveal: { text: "Ce qui s’est passé : le oui l’emporte avec 51,04 % des voix. L’euro arrive dans les porte-monnaie en 2002." } },

    { part: "histo", noCand: true, who: "jaures", kind: "1998", title: "Les 35 heures",
      ctx: "Le chômage dépasse 10 %. Le gouvernement propose de passer de 39 à 35 heures par semaine pour partager le travail.",
      ask: "Pour ou contre ?",
      answers: [
        { t: "Pour : travailler moins pour que plus de gens travaillent.", p: "jaures", ax: { IMP: 0.7, RUP: 0.5 }, o: "Pour compenser, l’État a dû financer des allègements de charges coûteux." },
        { t: "Contre : on ne crée pas d’emplois en rationnant le travail.", p: "bastiat", ax: { IMP: -0.8 }, o: "Plusieurs études attribuent aux 35 heures des centaines de milliers d’emplois créés." },
        { t: "Pour, mais par la négociation dans chaque entreprise, pas par la loi.", p: "proudhon", ax: { IMP: 0, RUP: -0.6 }, o: "Sans loi, les salariés les moins protégés n’obtiennent rien." },
        { t: "Contre la loi, mais pour laisser travailler plus ceux qui le veulent, avec des heures supplémentaires sans impôt.", p: "smith", ax: { IMP: -0.5 }, o: "Les heures supplémentaires défiscalisées coûtent à l’État sans créer d’emplois." }
      ],
      reveal: { text: "Ce qui s’est passé : les lois Aubry de 1998 et 2000 instaurent les 35 heures, assouplies plusieurs fois depuis." } },

    { part: "histo", noCand: true, who: "kant", kind: "2003", title: "La guerre en Irak",
      ctx: "Les États-Unis veulent renverser Saddam Hussein, accusé de détenir des armes de destruction massive, et demandent à leurs alliés de les suivre.",
      ask: "La France doit-elle y aller ?",
      answers: [
        { t: "Oui : Saddam Hussein défie l’ONU depuis douze ans, il faut le désarmer avec nos alliés.", p: "hobbes", ax: { SEC: 0.7 }, o: "Les armes de destruction massive n’ont jamais été trouvées." },
        { t: "Non : sans mandat de l’ONU, on n’y va pas.", p: "kant", ax: { SEC: -0.3 }, o: "On ne choisit pas ses alliances à la carte, et on peut en avoir besoin un jour." },
        { t: "Non, mais sans menacer d’un veto : inutile de se brouiller avec les Américains.", p: "machiavel", ax: { SEC: 0.3 }, o: "Se taire, c’est cautionner une guerre qu’on juge injuste." },
        { t: "Non, et le dire haut et fort à l’ONU : la France doit garder une voix indépendante.", p: "degaulle", ax: { NAT: 0.7 }, o: "La France le paiera en influence à Washington pendant des années." }
      ],
      reveal: { text: "Ce qui s’est passé : la France refuse, à la tribune de l’ONU, et ne participe pas à la guerre." } },

    { part: "histo", noCand: true, who: "rousseau", kind: "2005-2008", title: "Le référendum contourné ?",
      ctx: "En 2005, les Français rejettent la Constitution européenne à 55 %. En 2008, un traité proche, celui de Lisbonne, est ratifié par le Parlement, sans nouveau référendum.",
      ask: "Est-ce légitime ?",
      answers: [
        { t: "Oui : le Parlement représente le peuple, et le traité avait été modifié.", p: "montesquieu", ax: { NAT: -0.8, RUP: -0.5 }, o: "L’essentiel des mesures refusées en 2005 se retrouve dans le traité de Lisbonne." },
        { t: "Non : ce que le peuple a refusé, seul le peuple peut l’accepter.", p: "rousseau", ax: { NAT: 0.8, RUP: 0.6 }, o: "Un référendum dans un seul pays peut-il bloquer les 26 autres ?" },
        { t: "Oui : un traité de 300 pages ne se tranche pas par oui ou par non.", p: "burke", ax: { RUP: -0.7 }, o: "Alors il ne fallait pas le soumettre au peuple la première fois." },
        { t: "Oui, et c’était nécessaire : l’Europe ne pouvait pas rester bloquée.", p: "monnet", ax: { NAT: -1, RUP: -0.3 }, o: "Une Europe qui passe outre aux votes nourrit ceux qui veulent en sortir." }
      ],
      reveal: { text: "Ce qui s’est passé : le traité de Lisbonne entre en vigueur en 2009." } },

    { part: "histo", noCand: true, who: "mill", kind: "2013", title: "Le mariage pour tous",
      ctx: "Le gouvernement ouvre le mariage et l’adoption aux couples de même sexe. Des centaines de milliers de personnes manifestent contre.",
      ask: "Votez-vous la loi ?",
      answers: [
        { t: "Oui : les mêmes droits pour tous les couples.", p: "mill", ax: { SOC: -1 }, o: "Une réforme aussi profonde de la famille aurait peut-être mérité un référendum." },
        { t: "Non : le mariage et la filiation reposent sur un homme et une femme.", p: "burke", ax: { SOC: 1 }, o: "Refuser un droit à des citoyens à cause de leur orientation, n’est-ce pas une inégalité devant la loi ?" },
        { t: "Une union civile avec les mêmes droits, mais sans le mot « mariage » ni l’adoption.", p: "tocqueville", ax: { SOC: 0.4 }, o: "Des droits presque égaux, c’est encore une différence de traitement." },
        { t: "Organiser un référendum : une réforme de société de cette ampleur, c’est au peuple de la décider.", p: "rousseau", ax: { RUP: 0.5, SOC: 0.3 }, o: "On ne soumet pas les droits d’une minorité au vote de la majorité." }
      ],
      reveal: { text: "Ce qui s’est passé : la loi est promulguée le 17 mai 2013." } },

    { part: "histo", noCand: true, who: "hobbes", kind: "2015", title: "L’état d’urgence",
      ctx: "Après les attentats du 13 novembre, l’état d’urgence permet des perquisitions et des assignations à résidence sans l’autorisation préalable d’un juge.",
      ask: "Combien de temps le garder ?",
      answers: [
        { t: "Tant que la menace dure.", p: "hobbes", ax: { SEC: 1 }, o: "Pendant la COP21, des militants écologistes ont été assignés à résidence, sans lien avec le terrorisme." },
        { t: "Quelques semaines, puis retour au droit commun.", p: "constant", ax: { SEC: -0.8 }, o: "La menace terroriste ne s’est pas arrêtée au bout de quelques semaines." },
        { t: "Le lever, mais inscrire ses principales mesures dans la loi ordinaire.", p: "weber", ax: { SEC: 0.5 }, o: "Inscrire l’exception dans la loi ordinaire, c’est la rendre permanente." },
        { t: "Le prolonger, mais avec un contrôle du Parlement et des juges sur chaque mesure.", p: "montesquieu", ax: { SEC: 0.4 }, o: "Un contrôle a posteriori ne rend pas sa liberté à celui qui a été assigné à tort." }
      ],
      reveal: { text: "Ce qui s’est passé : l’état d’urgence dure deux ans. En 2017, plusieurs de ses mesures passent dans la loi ordinaire." } }
  ]
};
