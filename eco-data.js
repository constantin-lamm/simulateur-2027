/* ==========================================================================
   Pronostic 2027 — jeu, partie 2 : « Quel économiste êtes-vous ? »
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
    retraites: { type: "bars", unit: "", title: "Cotisants pour un retraité", dec: 1,
      pts: [["1990", 4.0, "plus de 4"], ["2025", 2.5, "environ 2,5"], ["2070", 1.6, "1,6 (projection)"]],
      src: "Direction générale du Trésor, octobre 2026" },
    coiffeur: { type: "calc", title: "Exemple simplifié : le salon de coiffure",
      rows: [["3 coiffeurs au SMIC", "≈ 1 480 € net chacun"], ["Coût pour le salon, aujourd’hui", "≈ 6 000 € par mois"], ["SMIC porté à 1 700 € net (+15 %)", "≈ 6 900 € par mois"], ["Ce qu’il faut trouver en plus", "≈ 900 € par mois"]],
      src: "SMIC 2026 : service-public.fr. Coût employeur arrondi, pour l’exemple." }
  };

  var Q = [
    { part: "eco", who: "smith", kind: "Casse-tête", title: "Le boulanger",
      ctx: "« Ce n’est pas de la bienveillance du boucher, du brasseur ou du boulanger que nous attendons notre dîner, mais du soin qu’ils apportent à leurs propres intérêts. » (Adam Smith, La Richesse des nations, 1776)",
      ask: "Pour avoir du pain bon et pas cher dans votre ville, qu’est-ce qui marche le mieux ?",
      answers: [
        { t: "Laisser plusieurs boulangers se faire concurrence.", p: "smith", ax: { IMP: -0.6, BUD: -0.3 } },
        { t: "Fixer un prix maximum pour la baguette.", p: "colbert", ax: { IMP: 0.4, BUD: 0.2 } },
        { t: "Ouvrir une boulangerie publique.", p: "marx", ax: { IMP: 0.8, BUD: 0.6 } },
        { t: "La concurrence, mais avec des normes et des contrôles stricts.", p: "pigou", ax: { IMP: 0 } }
      ],
      reveal: { text: "C’est la « main invisible » : chacun cherche son intérêt, mais la concurrence l’oblige à servir celui des autres. Le boulanger qui fait du mauvais pain trop cher perd ses clients.",
        critique: "Smith lui-même se méfiait des patrons : selon lui, les gens d’un même métier se réunissent rarement sans finir par comploter contre le public pour faire monter les prix.",
        today: "En France, le prix de la baguette a été fixé par l’État jusqu’en 1978." } },

    { part: "eco", who: "ricardo", kind: "Casse-tête", title: "Les voitures chinoises",
      ctx: "Une voiture électrique fabriquée en Chine coûte nettement moins cher qu’une voiture européenne équivalente. Les usines européennes ferment.",
      ask: "Faut-il les taxer à l’entrée ?",
      answers: [
        { t: "Non : chacun doit produire ce qu’il fait le mieux, et le consommateur y gagne.", p: "ricardo", ax: { ECH: -1 } },
        { t: "Oui, fortement : il faut protéger nos usines et nos emplois.", p: "colbert", ax: { ECH: 1, NAT: 0.4 } },
        { t: "Oui, le temps que notre industrie rattrape son retard.", p: "list", ax: { ECH: 0.5 } },
        { t: "Oui, mais au niveau européen : la France seule ne pèse rien.", p: "monnet", ax: { ECH: 0.4, NAT: -0.6 } }
      ],
      reveal: { text: "Ricardo (1817) démontre l’« avantage comparatif » : même si un pays fait tout mieux qu’un autre, les deux gagnent à se spécialiser et à échanger. L’Angleterre fait le drap, le Portugal le vin, et tout le monde y gagne.",
        critique: "Friedrich List (1841) : le libre-échange arrange surtout les pays déjà industrialisés. Une industrie naissante doit d’abord être protégée pour grandir.",
        today: "L’Union européenne a surtaxé les voitures électriques chinoises en 2024 ; les États-Unis ont relevé leurs droits de douane." } },

    { part: "eco", who: "friedman", kind: "Casse-tête", title: "Le salon de coiffure", chart: "coiffeur",
      ctx: "Un salon de coiffure emploie trois coiffeurs au SMIC, environ 1 480 € net par mois en 2026. Une loi porte le SMIC à 1 700 € net, soit environ 15 % de plus.",
      ask: "Que va-t-il se passer ?",
      answers: [
        { t: "Le patron se sépare d’un coiffeur, ou n’embauche plus : deux salaires augmentent, un emploi disparaît.", p: "friedman", ax: { IMP: -0.8, BUD: -0.3 } },
        { t: "Les coiffeurs dépensent plus, l’activité repart, et le salon s’y retrouve.", p: "keynes", ax: { IMP: 0.6, BUD: 0.4 } },
        { t: "Le patron augmente un peu ses prix et rogne sa marge, sans licencier.", p: "card", ax: { IMP: 0.5 } },
        { t: "On peut augmenter le SMIC si l’État baisse les charges des employeurs en compensation.", p: "malinvaud", ax: { IMP: 0.2, BUD: 0.5 } }
      ],
      reveal: { text: "Pour Milton Friedman, un salaire minimum trop élevé exclut du travail ceux dont la productivité est la plus faible : les jeunes, les moins qualifiés. En France, le SMIC tourne autour de 60 % du salaire médian, l’un des niveaux les plus élevés des pays riches, et la plupart des économistes estiment qu’une hausse forte et rapide pèserait sur l’emploi peu qualifié. L’ampleur de l’effet, elle, fait débat.",
        critique: "David Card (prix Nobel 2021) a montré qu’une hausse modérée du salaire minimum dans le New Jersey, en 1992, n’avait pas détruit d’emplois dans les fast-foods.",
        today: "Le SMIC à 1 600 € net proposé par la gauche en 2024 ; les allègements de charges sur les bas salaires, l’une des plus grosses dépenses de l’État." } },

    { part: "eco", who: "keynes", kind: "Casse-tête", title: "La crise",
      ctx: "Une crise éclate. Les entreprises n’investissent plus, les ménages épargnent par peur, le chômage explose.",
      ask: "L’État doit-il dépenser plus, quitte à s’endetter ?",
      answers: [
        { t: "Oui, massivement : quand le privé ne dépense plus, l’État doit le faire.", p: "keynes", ax: { BUD: 1 } },
        { t: "Oui, mais seulement pendant la crise : ensuite, il faut rembourser.", p: "keynes", ax: { BUD: 0.3 } },
        { t: "Non : la crise purge l’économie, l’État ne ferait que retarder l’ajustement.", p: "hayek", ax: { BUD: -1, IMP: -0.5 } },
        { t: "Non : il faut plutôt baisser les impôts et laisser les entreprises respirer.", p: "friedman", ax: { BUD: -0.6, IMP: -0.6 } }
      ],
      reveal: { text: "Keynes (Théorie générale, 1936) : en crise, si tout le monde épargne en même temps, la demande s’effondre et le chômage s’installe. L’État doit alors dépenser à la place du privé, puis se désendetter quand la croissance revient. « À long terme, nous sommes tous morts. »",
        critique: "Hayek : l’État ne sait pas où dépenser utilement, et les déficits « provisoires » deviennent permanents.",
        today: "Le « quoi qu’il en coûte » de 2020 : la France a protégé les emplois pendant le Covid, et sa dette a bondi de 98 % à 115 % du PIB." } },

    { part: "eco", who: "ricardo", kind: "Thèse", title: "La dette", chart: "dette",
      ctx: "Fin juin 2026, la dette publique atteint 3 595 milliards d’euros, soit 119 % de toute la richesse produite en France en un an. Elle était de 60 % en 2000.",
      ask: "Que faire ?",
      answers: [
        { t: "Réduire les dépenses publiques : la dette d’aujourd’hui, ce sont les impôts de demain.", p: "ricardo", ax: { BUD: -1 } },
        { t: "Augmenter les impôts, surtout ceux des plus riches.", p: "piketty", ax: { BUD: 0.3, IMP: 0.8 } },
        { t: "Laisser filer : un État ne fait pas faillite, l’inflation allégera la dette.", p: "kelton", ax: { BUD: 1 } },
        { t: "Miser sur la croissance : c’est elle qui rend la dette plus légère.", p: "schumpeter", ax: { BUD: 0, IMP: -0.2 } }
      ],
      reveal: { text: "Ricardo : emprunter ou taxer, c’est au fond la même chose, car un emprunt n’est qu’un impôt reporté. Et ce qu’on emprunte coûte : les intérêts de la dette publique ont atteint environ 65 milliards d’euros en 2025, plus que le budget de la Défense.",
        chart: "taux",
        critique: "Les keynésiens : couper les dépenses en pleine faiblesse peut casser la croissance et alourdir la dette au lieu de l’alléger. C’est ce qu’on a vu en Grèce après 2010.",
        today: "La France emprunte désormais à près de 5 % sur dix ans (octobre 2026), contre moins de 0 % en 2020." } },

    { part: "eco", who: "piketty", kind: "Thèse", title: "L’héritage",
      ctx: "Pour Thomas Piketty (Le Capital au XXIe siècle, 2013), le capital rapporte plus vite que la croissance : les fortunes héritées grossissent plus vite que les salaires. En France, chaque enfant peut recevoir 100 000 € de chacun de ses parents sans impôt ; au-delà, le taux monte par tranches jusqu’à 45 %.",
      ask: "Faut-il taxer plus fortement l’héritage ?",
      answers: [
        { t: "Oui, fortement : il faut rebattre les cartes à chaque génération.", p: "piketty", ax: { IMP: 1 } },
        { t: "Oui, mais seulement les très gros héritages.", p: "mill", ax: { IMP: 0.4 } },
        { t: "Non : transmettre à ses enfants est un droit, et cet argent a déjà été taxé.", p: "nozick", ax: { IMP: -0.8 } },
        { t: "Non, il faut même le baisser : sinon les fortunes et les entreprises partent.", p: "laffer", ax: { IMP: -1, BUD: -0.4 } }
      ],
      reveal: { text: "Piketty montre qu’au XIXe siècle, l’héritage comptait plus que le travail pour s’enrichir, et que nous y revenons. Sa solution : un impôt progressif sur le capital et sur les successions.",
        critique: "Ses critiques : les grandes fortunes sont surtout des entreprises. Les taxer lourdement à chaque succession obligerait à vendre des entreprises familiales, parfois à l’étranger.",
        today: "Le débat sur la « taxe Zucman » sur les très hauts patrimoines, en 2025." } },

    { part: "eco", who: "hayek", kind: "Casse-tête", title: "Le prix bloqué",
      ctx: "Le prix de l’énergie flambe. L’État décide de bloquer le prix du gaz et de l’électricité pour tout le monde.",
      ask: "Bonne idée ?",
      answers: [
        { t: "Non : un prix, c’est une information. Le bloquer, c’est casser le signal qui pousse à économiser et à produire plus.", p: "hayek", ax: { IMP: -0.6, BUD: -0.5 } },
        { t: "Oui : personne ne doit avoir à choisir entre se chauffer et manger.", p: "colbert", ax: { IMP: 0.6, BUD: 0.6 } },
        { t: "Oui, mais seulement pour les ménages modestes, avec un chèque plutôt qu’un prix bloqué.", p: "friedman", ax: { IMP: 0.2 } }
      ],
      reveal: { text: "Pour Hayek (1945), le prix rassemble des millions d’informations que personne ne connaît seul : la rareté, les coûts, les envies de chacun. Bloquer un prix, c’est piloter à l’aveugle, et finir par des pénuries.",
        critique: "En pleine crise, les prix peuvent s’envoler bien au-delà de la rareté réelle, et l’ajustement fait des dégâts sociaux énormes.",
        today: "Le bouclier tarifaire de 2022-2023 a contenu l’inflation en France, mais il a coûté des dizaines de milliards d’euros." } },

    { part: "eco", who: "schumpeter", kind: "Casse-tête", title: "Les taxis contre les VTC",
      ctx: "Une application de VTC arrive en ville, nettement moins chère que les taxis. Les taxis, qui ont payé leur licence très cher, bloquent les rues.",
      ask: "Que faire ?",
      answers: [
        { t: "Laisser faire : l’innovation profite à tous, même si elle bouscule.", p: "schumpeter", ax: { IMP: -0.4, RUP: 0.5 } },
        { t: "Protéger les taxis : on ne change pas les règles en cours de route.", p: "burke", ax: { IMP: 0.2, RUP: -0.6 } },
        { t: "Accepter les VTC, mais indemniser les taxis et protéger les chauffeurs.", p: "rawls", ax: { IMP: 0.5 } }
      ],
      reveal: { text: "Schumpeter (1942) : le capitalisme avance par « destruction créatrice ». Chaque innovation détruit des emplois et des entreprises anciennes, et en crée de nouvelles, plus productives. Sans elle, pas de croissance.",
        critique: "Ceux qui perdent ne sont pas ceux qui gagnent : le taxi endetté pour sa licence n’est pas le client qui paie moins cher.",
        today: "Les taxis contre Uber en 2015-2016 ; demain, l’intelligence artificielle face à des millions d’emplois de bureau." } },

    { part: "eco", who: "bastiat", kind: "Casse-tête", title: "La vitre cassée",
      ctx: "Un gamin casse la vitrine d’une boulangerie. Le boulanger paie 1 000 € au vitrier, qui fait travailler son apprenti.",
      ask: "Est-ce une bonne nouvelle pour l’économie ?",
      answers: [
        { t: "Oui : l’argent circule, le vitrier travaille, ça fait de l’activité.", p: "keynes", ax: { BUD: 0.5 } },
        { t: "Non : ces 1 000 € auraient servi à autre chose, des chaussures ou un livre. On voit le vitrier, on ne voit pas le cordonnier.", p: "bastiat", ax: { BUD: -0.6, IMP: -0.4 } }
      ],
      reveal: { text: "C’est la parabole de Bastiat, « Ce qu’on voit et ce qu’on ne voit pas » (1850) : une dépense crée des emplois visibles, mais elle en empêche d’autres, invisibles, là où l’argent serait allé.",
        critique: "Keynes : quand des gens et des machines sont au chômage, l’argent dépensé chez le vitrier ne l’aurait peut-être été nulle part.",
        today: "La prime à la casse, et chaque fois qu’on vante les emplois créés par une dépense publique sans dire ce qu’elle coûte ailleurs." } },

    { part: "eco", who: "pigou", kind: "Thèse", title: "La taxe carbone",
      ctx: "Celui qui pollue ne paie pas les dégâts qu’il cause aux autres. En 1920, Pigou propose de lui faire payer une taxe égale à ces dégâts.",
      ask: "Faut-il une taxe carbone, même si l’essence coûte plus cher ?",
      answers: [
        { t: "Oui : le pollueur doit payer.", p: "pigou", ax: { IMP: 0.5 } },
        { t: "Oui, mais en rendant tout l’argent aux ménages, sous forme de chèque.", p: "nordhaus", ax: { IMP: 0.7 } },
        { t: "Non : ce sont les ménages modestes et les ruraux qui paient.", p: "gilets", ax: { IMP: 0.2 } },
        { t: "Non : c’est l’innovation, pas la taxe, qui réglera le problème.", p: "schumpeter", ax: { IMP: -0.5 } }
      ],
      reveal: { text: "Pigou (L’Économie du bien-être, 1920) invente l’idée d’« externalité » : un coût que l’on fait payer aux autres sans les payer soi-même. La taxe le remet dans le prix.",
        critique: "Les Gilets jaunes sont nés en 2018 d’une hausse de la taxe sur le carburant : une taxe juste en théorie peut être injuste pour ceux qui n’ont pas le choix de leur voiture.",
        today: "Le marché européen du carbone doit s’étendre au chauffage et au carburant à partir de 2027-2028." } },

    { part: "eco", who: "beveridge", kind: "Casse-tête", title: "Les retraites", chart: "retraites",
      ctx: "En France, les actifs d’aujourd’hui paient les pensions d’aujourd’hui : c’est la répartition. Mais il y a de moins en moins de cotisants pour chaque retraité.",
      ask: "Comment financer les retraites ?",
      answers: [
        { t: "Travailler plus longtemps : reculer l’âge de départ.", p: "bismarck", ax: { BUD: -0.6, IMP: -0.3 } },
        { t: "Augmenter les cotisations, surtout sur les hauts salaires et le capital.", p: "beveridge", ax: { IMP: 0.7, BUD: 0.4 } },
        { t: "Baisser un peu les pensions : les retraités ont en moyenne le même niveau de vie que les actifs.", p: "ricardo", ax: { BUD: -0.8 } },
        { t: "Ajouter une part de capitalisation : chacun épargne pour sa propre retraite.", p: "friedman", ax: { IMP: -0.8 } }
      ],
      reveal: { text: "Le rapport Beveridge (1942) fonde la protection sociale moderne : une sécurité « du berceau à la tombe », financée par la solidarité. La Sécurité sociale française de 1945 s’en inspire.",
        critique: "Les partisans de la capitalisation : un système qui dépend du nombre d’enfants nés il y a vingt-cinq ans est fragile. La Suède et les Pays-Bas mêlent répartition et épargne.",
        today: "La réforme de 2023, qui repousse l’âge légal à 64 ans, toujours au cœur des débats." } },

    { part: "eco", who: "marx", kind: "Thèse", title: "Les autoroutes",
      ctx: "En 2006, l’État a vendu ses parts dans les sociétés d’autoroutes. Depuis, les péages ont augmenté et les concessionnaires font des bénéfices jugés « exceptionnels » par l’Autorité de la concurrence (2014).",
      ask: "Faut-il renationaliser les autoroutes ?",
      answers: [
        { t: "Oui : les infrastructures essentielles doivent appartenir à tous.", p: "marx", ax: { IMP: 0.9, BUD: 0.5 } },
        { t: "Non : l’État gère mal, il vaut mieux bien négocier les contrats.", p: "friedman", ax: { IMP: -0.6 } },
        { t: "Oui, mais seulement les monopoles naturels : autoroutes, réseaux électriques, rails.", p: "mill", ax: { IMP: 0.4 } }
      ],
      reveal: { text: "Pour Marx, les moyens de production doivent appartenir à ceux qui travaillent. Ses héritiers en ont tiré les nationalisations de 1945 et de 1982 en France.",
        critique: "Hayek et Friedman : une entreprise publique n’a ni concurrent ni faillite à craindre, et elle finit souvent par coûter plus cher aux contribuables.",
        today: "Les concessions d’autoroutes arrivent à échéance à partir de 2031 : faut-il les reprendre ?" } }
  ];
  Q.forEach(function (q) { P.questions.push(q); });
})(globalThis.PHILO);
