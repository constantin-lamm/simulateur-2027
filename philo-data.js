/* ==========================================================================
   Pronostic 2027 — jeu « Quel philosophe politique êtes-vous ? » (V1)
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

  questions: [
    { who: "socrate", kind: "Casse-tête", title: "Le Criton",
      ctx: "Athènes, 399 avant J.-C. Socrate a été condamné à mort à l’issue d’un procès injuste. Ses amis ont payé les gardiens : il peut s’évader cette nuit.",
      ask: "Que devrait-il faire ?",
      answers: [
        { t: "Rester. On ne désobéit pas aux lois de sa cité, même quand elles se trompent.", p: "socrate", ax: { SEC: 0.5, RUP: -0.5 } },
        { t: "Fuir. Une loi injuste n’oblige personne.", p: "thoreau", ax: { SEC: -0.7 } },
        { t: "Fuir et continuer le combat à l’étranger : vivant, il sera plus utile.", p: "machiavel", ax: { RUP: 0.5 } }
      ],
      reveal: { text: "Socrate refuse l’évasion et boit la ciguë. Pour lui, fuir aurait détruit les lois qui l’ont fait citoyen : on ne rend pas l’injustice pour l’injustice.",
        critique: "Thoreau, Gandhi, Martin Luther King : si tout le monde obéit aux lois injustes, elles ne changent jamais.",
        today: "La désobéissance civile : les militants qui bloquent des routes, les faucheurs d’OGM." } },

    { who: "platon", kind: "Casse-tête", title: "Le navire de l’État",
      ctx: "Un navire pris dans la tempête. Les passagers votent pour choisir le capitaine : le plus beau parleur l’emporte. À bord, il y a pourtant un vrai navigateur, que personne n’écoute.",
      ask: "Qui devrait tenir la barre ?",
      answers: [
        { t: "Le navigateur. Gouverner est un métier : il faut les plus compétents.", p: "platon", ax: {} },
        { t: "Celui que les passagers ont élu. C’est leur vie, c’est à eux de choisir, même mal.", p: "pericles", ax: {} },
        { t: "L’élu, mais entouré d’experts qu’il est obligé d’écouter.", p: "montesquieu", ax: {} }
      ],
      reveal: { text: "Dans La République (livre VI), Platon compare la cité à un navire : la démocratie confie la barre au plus flatteur, pas au plus savant. D’où son idéal : des philosophes-rois.",
        critique: "Qui choisit les « compétents » ? Dans la réalité, ce sont souvent des experts que personne n’a élus.",
        today: "Le gouvernement d’experts, le conseil scientifique pendant le Covid, « les élites » contre « les populistes »." } },

    { who: "aristote", kind: "Casse-tête", title: "La plus belle flûte",
      ctx: "Il n’y a qu’une seule flûte, magnifique, et plusieurs musiciens qui la veulent.",
      ask: "À qui la donner ?",
      answers: [
        { t: "Au meilleur flûtiste : une chose doit aller à celui qui en fera le meilleur usage.", p: "aristote", ax: { IMP: -0.5 } },
        { t: "Au plus pauvre, qui n’a jamais rien eu.", p: "rawls", ax: { IMP: 0.8 } },
        { t: "À celui qui paie le plus cher.", p: "hayek", ax: { IMP: -1 } },
        { t: "On tire au sort : tout le monde a autant de droits.", p: "babeuf", ax: { IMP: 0.6 } }
      ],
      reveal: { text: "Pour Aristote (Politique, livre III), la justice consiste à donner à chacun selon sa valeur pour la chose : la meilleure flûte au meilleur flûtiste, parce que c’est à ça que sert une flûte.",
        critique: "Rawls : le talent est un hasard de naissance. Personne ne « mérite » d’être doué.",
        today: "Parcoursup, les places en médecine, les logements sociaux : le mérite, le besoin ou le tirage au sort ?" } },

    { who: "machiavel", kind: "Thèse", title: "Craint ou aimé ?",
      ctx: "« Il est beaucoup plus sûr d’être craint que d’être aimé », écrit Machiavel, quand un prince doit choisir entre les deux (Le Prince, chapitre XVII).",
      ask: "Êtes-vous d’accord ?",
      answers: [
        { t: "D’accord : l’amour des peuples est changeant, la peur tient.", p: "machiavel", ax: { SEC: 1 } },
        { t: "D’accord, mais seulement en temps de crise.", p: "weber", ax: { SEC: 0.4 } },
        { t: "Pas d’accord : un pouvoir qui fait peur finit renversé.", p: "rousseau", ax: { SEC: -0.4 } },
        { t: "Pas d’accord : un pouvoir doit être juste, ni craint ni aimé.", p: "kant", ax: { SEC: -0.6 } }
      ],
      reveal: { text: "Machiavel : les hommes aiment selon leur humeur, mais ils craignent selon la volonté du prince. Un prince sage compte sur ce qui dépend de lui.",
        critique: "Machiavel lui-même met une limite : craint, oui, mais jamais haï. La frontière est mince.",
        today: "L’autorité de l’État, le 49.3, le maintien de l’ordre." } },

    { who: "hobbes", kind: "Casse-tête", title: "Plus d’État demain matin",
      ctx: "Demain matin, plus d’État : plus de police, plus de tribunaux, plus de lois.",
      ask: "Que se passe-t-il ?",
      answers: [
        { t: "Le chaos : sans pouvoir fort, c’est la guerre de tous contre tous.", p: "hobbes", ax: { SEC: 1 } },
        { t: "Les gens s’entraident : c’est la société qui nous rend méchants.", p: "rousseau", ax: { SEC: -0.6 } },
        { t: "Les gens signent des contrats entre eux et paient des polices privées.", p: "nozick", ax: { SEC: -0.3, IMP: -0.8 } },
        { t: "Les gens s’organisent en communes autogérées.", p: "proudhon", ax: { SEC: -1, RUP: 0.8, IMP: 0.5 } }
      ],
      reveal: { text: "Pour Hobbes, sans pouvoir commun, la vie humaine est « solitaire, besogneuse, pénible, quasi animale et brève » (Léviathan, 1651). D’où le Léviathan : on confie tout le pouvoir à un souverain, en échange de la sécurité.",
        critique: "Locke : c’est se protéger des putois et des renards en acceptant d’être dévoré par un lion.",
        today: "Les émeutes, les « zones de non-droit », l’État régalien." } },

    { who: "locke", kind: "Casse-tête", title: "Le champ en friche",
      ctx: "Vous défrichez et cultivez un terrain dont personne ne se servait. Il vous faut dix ans de travail.",
      ask: "Ce champ est-il à vous ?",
      answers: [
        { t: "Oui : mon travail l’a rendu mien.", p: "locke", ax: { IMP: -0.6 } },
        { t: "Oui, mais seulement s’il reste assez de terre, et d’aussi bonne qualité, pour les autres.", p: "locke", ax: { IMP: 0.1 } },
        { t: "Non : la terre appartient à tous. « La propriété, c’est le vol. »", p: "proudhon", ax: { IMP: 1, RUP: 0.6 } },
        { t: "Il est à moi seulement si la loi le dit : c’est l’État qui crée la propriété.", p: "hobbes", ax: { SEC: 0.4 } }
      ],
      reveal: { text: "Locke (Second traité du gouvernement civil, 1690) : en mêlant son travail à la terre, on la fait sienne. Avec une condition : en laisser assez, et d’aussi bonne qualité, pour les autres.",
        critique: "Rousseau : « Le premier qui, ayant enclos un terrain, s’avisa de dire : Ceci est à moi, et trouva des gens assez simples pour le croire, fut le vrai fondateur de la société civile. »",
        today: "L’impôt sur l’héritage et sur la fortune : ce que vous avez gagné est-il à vous tout entier ?" } },

    { who: "montesquieu", kind: "Casse-tête", title: "Les juges contre les élus",
      ctx: "Une majorité élue vote une loi. Le Conseil constitutionnel, neuf membres qui ne sont pas élus, l’annule.",
      ask: "Qu’en pensez-vous ?",
      answers: [
        { t: "C’est normal : il faut que le pouvoir arrête le pouvoir.", p: "montesquieu", ax: { SEC: -0.5 } },
        { t: "C’est anormal : le peuple a voté, des juges n’ont pas à le contredire.", p: "rousseau", ax: { SEC: 0.4 } },
        { t: "C’est normal, mais le peuple devrait pouvoir passer outre par référendum.", p: "degaulle", ax: { SEC: 0.2, NAT: 0.2 } }
      ],
      reveal: { text: "Montesquieu : « Pour qu’on ne puisse abuser du pouvoir, il faut que, par la disposition des choses, le pouvoir arrête le pouvoir » (De l’esprit des lois, 1748). C’est la séparation des pouvoirs.",
        critique: "Ses adversaires parlent de « gouvernement des juges » : le peuple perd le dernier mot.",
        today: "La censure d’une partie de la loi immigration en janvier 2024, les peines d’inéligibilité." } },

    { who: "rousseau", kind: "Thèse", title: "Libre seulement le jour du vote ?",
      ctx: "« Le peuple anglais pense être libre ; il se trompe fort, il ne l’est que durant l’élection des membres du parlement : sitôt qu’ils sont élus, il est esclave, il n’est rien. » (Du contrat social, 1762)",
      ask: "Êtes-vous d’accord ?",
      answers: [
        { t: "D’accord : le peuple doit voter lui-même les lois, par référendum.", p: "rousseau", ax: {} },
        { t: "D’accord sur le constat, mais le référendum permanent est impossible dans un pays de 68 millions d’habitants.", p: "tocqueville", ax: {} },
        { t: "Pas d’accord : on élit des représentants justement pour qu’ils prennent le temps de décider.", p: "montesquieu", ax: {} }
      ],
      reveal: { text: "Pour Rousseau, la souveraineté ne se délègue pas : une loi que le peuple n’a pas votée lui-même n’est pas une loi.",
        critique: "Benjamin Constant (1819) : les Modernes veulent vivre leur vie privée, pas passer leurs journées sur la place publique. D’où les représentants.",
        today: "Le référendum d’initiative citoyenne (RIC) réclamé par les Gilets jaunes, les conventions citoyennes." } },

    { who: "robespierre", kind: "Thèse", title: "La vertu et la terreur",
      ctx: "« Le ressort du gouvernement populaire en révolution est à la fois la vertu et la terreur : la vertu, sans laquelle la terreur est funeste ; la terreur, sans laquelle la vertu est impuissante. » (Robespierre, 5 février 1794)",
      ask: "La République est menacée de l’intérieur. A-t-on le droit de suspendre des libertés pour la sauver ?",
      answers: [
        { t: "Oui : pas de liberté pour les ennemis de la liberté.", p: "robespierre", ax: { SEC: 0.8, RUP: 0.8 } },
        { t: "Oui, mais pour une durée limitée et sous le contrôle d’un juge.", p: "hobbes", ax: { SEC: 0.5 } },
        { t: "Non : en suspendant les libertés, on devient ce qu’on combat.", p: "constant", ax: { SEC: -0.8 } }
      ],
      reveal: { text: "Robespierre organise la Terreur au nom de la vertu républicaine. Il est lui-même guillotiné le 28 juillet 1794. La formule « pas de liberté pour les ennemis de la liberté » est attribuée à Saint-Just.",
        critique: "Le mot prêté au girondin Vergniaud, avant sa propre exécution : la Révolution, comme Saturne, dévore ses enfants.",
        today: "L’état d’urgence de 2015 à 2017, les dissolutions d’associations." } },

    { who: "kant", kind: "Casse-tête", title: "Le meurtrier à la porte",
      ctx: "Un ami se cache chez vous. Un tueur frappe à la porte et vous demande s’il est là.",
      ask: "Que faites-vous ?",
      answers: [
        { t: "Je mens : sauver une vie passe avant tout.", p: "constant", ax: {} },
        { t: "Je ne mens pas : si le mensonge devient la règle, plus personne ne peut faire confiance à personne.", p: "kant", ax: {} }
      ],
      reveal: { text: "En 1797, Kant répond à Benjamin Constant : on n’a jamais le droit de mentir, même là. Une règle morale vaut pour tous et toujours, sinon ce n’est pas une règle.",
        critique: "Péguy : « Le kantisme a les mains pures, mais il n’a pas de mains. »",
        today: "Peut-on mentir pour la bonne cause ? La question se pose à chaque scandale d’État." } },

    { who: "kant", kind: "Thèse", title: "La paix perpétuelle",
      ctx: "Pour en finir avec les guerres, écrit Kant en 1795, les États doivent s’unir dans une fédération de peuples libres.",
      ask: "Êtes-vous d’accord ?",
      answers: [
        { t: "D’accord : l’Union européenne en est la preuve, il faut aller plus loin.", p: "kant", ax: { NAT: -1 } },
        { t: "D’accord sur le but, mais chaque nation doit garder le dernier mot.", p: "degaulle", ax: { NAT: 0.4 } },
        { t: "Pas d’accord : seule une nation souveraine et forte protège la paix.", p: "hobbes", ax: { NAT: 1, SEC: 0.3 } }
      ],
      reveal: { text: "Dans le Projet de paix perpétuelle (1795), Kant imagine une fédération d’États libres et un droit cosmopolitique : l’idée qui inspirera la Société des Nations, puis l’ONU et l’Union européenne.",
        critique: "Hegel : entre les États, il n’y a pas de juge au-dessus d’eux. Au bout du compte, c’est la force qui tranche.",
        today: "L’armée européenne, la défense de l’Ukraine, la sortie de l’OTAN." } },

    { who: "burke", kind: "Thèse", title: "Tout changer d’un coup ?",
      ctx: "Une société n’est pas une machine qu’on démonte, écrit Burke en 1790 : c’est un contrat entre les morts, les vivants et ceux qui vont naître.",
      ask: "Êtes-vous d’accord ?",
      answers: [
        { t: "D’accord : on réforme prudemment, en gardant ce qui a marché.", p: "burke", ax: { RUP: -1, SOC: 0.4 } },
        { t: "D’accord, sauf quand le système est à bout : alors il faut une rupture.", p: "tocqueville", ax: { RUP: 0.3 } },
        { t: "Pas d’accord : les traditions sont souvent des injustices qui ont duré.", p: "paine", ax: { RUP: 1, SOC: -0.6 } }
      ],
      reveal: { text: "Dans ses Réflexions sur la Révolution en France (1790), Burke annonce, avant la Terreur, que la Révolution finira dans le sang et la dictature militaire. Il devient le père du conservatisme.",
        critique: "Thomas Paine lui répond en 1791 : prétendre gouverner au-delà de la tombe est la plus ridicule des tyrannies.",
        today: "La VIe République, la réforme des retraites, le « dégagisme »." } },

    { who: "bentham", kind: "Casse-tête", title: "Le tramway",
      ctx: "Un tramway fou fonce sur cinq ouvriers. Vous pouvez tirer un levier : il change de voie et ne tue qu’un seul ouvrier.",
      ask: "Tirez-vous le levier ?",
      answers: [
        { t: "Je tire : cinq vies valent plus qu’une.", p: "bentham", ax: {} },
        { t: "Je ne tire pas : je n’ai pas le droit de décider de tuer quelqu’un.", p: "kant", ax: {} }
      ],
      reveal: { text: "C’est le dilemme de Philippa Foot (1967). La plupart des gens tirent le levier : c’est la logique de Bentham, l’utilitarisme, qui juge une action à ses conséquences, « le plus grand bonheur du plus grand nombre ».",
        critique: "Attendez la question suivante.",
        today: "" } },

    { who: "bentham", kind: "Casse-tête", title: "Le tramway, le piège",
      ctx: "Même situation, mais il n’y a pas de levier. Pour arrêter le tramway, il faut pousser un homme corpulent du haut d’un pont. Le calcul est le même : un mort au lieu de cinq.",
      ask: "Poussez-vous l’homme ?",
      answers: [
        { t: "Je pousse : le calcul est le même.", p: "bentham", ax: {} },
        { t: "Je ne pousse pas : on ne se sert pas d’un homme comme d’un objet.", p: "kant", ax: {} }
      ],
      reveal: { text: "Presque tout le monde tire le levier, mais refuse de pousser l’homme, alors que le calcul est le même. C’est Judith Jarvis Thomson qui a posé le piège. Kant l’explique : on ne traite jamais une personne simplement comme un moyen.",
        critique: "Bentham répondrait que votre dégoût ne change rien au nombre de morts.",
        today: "Pendant le Covid, on a confiné tout un pays pour sauver des vies, au prix de l’économie et de la jeunesse. Tirer un levier, c’est facile ; pousser, beaucoup moins." } },

    { who: "mill", kind: "Thèse", title: "Libre de se faire du mal ?",
      ctx: "La seule raison légitime d’user du pouvoir contre quelqu’un, écrit Mill en 1859, c’est de l’empêcher de nuire aux autres. Son propre bien n’est pas une raison suffisante.",
      ask: "Faut-il légaliser le cannabis pour les adultes ?",
      answers: [
        { t: "Oui : chacun est maître de son corps, tant qu’il ne nuit à personne.", p: "mill", ax: { SOC: -0.8, SEC: -0.5 } },
        { t: "Oui, mais pour casser les trafics, pas par principe.", p: "bentham", ax: { SOC: -0.3, SEC: -0.3 } },
        { t: "Non : l’État doit protéger les gens contre eux-mêmes.", p: "hobbes", ax: { SEC: 0.6, SOC: 0.3 } },
        { t: "Non : une société a le droit de défendre sa morale commune.", p: "burke", ax: { SOC: 1, SEC: 0.4 } }
      ],
      reveal: { text: "C’est le principe de non-nuisance de Mill (De la liberté, 1859) : sur lui-même, sur son corps et son esprit, l’individu est souverain.",
        critique: "Le juge anglais Patrick Devlin (1959) : une société qui laisse tout faire en privé se défait de l’intérieur.",
        today: "Le cannabis, la fin de vie, la ceinture de sécurité." } },

    { who: "tocqueville", kind: "Thèse", title: "Le despotisme doux",
      ctx: "Tocqueville redoute un « pouvoir immense et tutélaire » qui se charge de tout pour nous, et qui finit par nous ôter jusqu’au goût d’agir par nous-mêmes (De la démocratie en Amérique, 1840).",
      ask: "Un État qui protège de tout (santé, retraite, chômage) rend-il moins libre ?",
      answers: [
        { t: "Oui : à force d’être assisté, on ne décide plus rien soi-même.", p: "tocqueville", ax: { IMP: -0.6 } },
        { t: "Non : on n’est pas libre quand on a peur de finir à la rue.", p: "rawls", ax: { IMP: 0.8 } },
        { t: "Ça dépend : il faut un filet de sécurité, pas un hamac.", p: "mill", ax: { IMP: 0 } }
      ],
      reveal: { text: "Tocqueville admire la démocratie américaine, mais il craint qu’elle n’enfante un pouvoir doux, prévoyant, qui ne tyrannise pas mais « réduit chaque nation à n’être plus qu’un troupeau d’animaux timides et industrieux ».",
        critique: "Jaurès, et plus tard Rawls : sans protection sociale, la liberté n’est réelle que pour ceux qui en ont les moyens.",
        today: "Le RSA sous conditions d’activité, l’assurance chômage, la dette." } },

    { who: "renan", kind: "Thèse", title: "Qu’est-ce qu’une nation ?",
      ctx: "« L’existence d’une nation est (pardonnez-moi cette métaphore) un plébiscite de tous les jours. » (Ernest Renan, 1882)",
      ask: "Qu’est-ce qui fait qu’on est Français ?",
      answers: [
        { t: "Vouloir vivre ensemble et partager une histoire.", p: "renan", ax: { SOC: 0 } },
        { t: "La langue, la culture, les racines.", p: "barres", ax: { SOC: 1, NAT: 0.3 } },
        { t: "Les papiers et l’adhésion aux valeurs de la République, rien d’autre.", p: "habermas", ax: { SOC: -0.8 } },
        { t: "Le droit du sol : être né en France suffit.", p: "republicains", ax: { SOC: -0.5 } }
      ],
      reveal: { text: "Pour Renan, une nation n’est ni une race, ni une langue, ni une religion : c’est une âme, faite d’un passé partagé et du consentement, chaque jour renouvelé, à vivre ensemble.",
        critique: "Maurice Barrès lui oppose « la terre et les morts » : on ne choisit pas d’être Français, on l’hérite.",
        today: "La suppression du droit du sol, l’assimilation ou l’intégration." } },

    { who: "marx", kind: "Casse-tête", title: "Les robots et l’IA",
      ctx: "Une IA fait en une heure le travail de 1 000 employés. L’entreprise fait des profits record et licencie.",
      ask: "À qui doivent revenir ces gains ?",
      answers: [
        { t: "Aux actionnaires : ils ont pris le risque d’investir.", p: "friedman", ax: { IMP: -1 } },
        { t: "À tous, par un revenu universel financé par une taxe sur les robots.", p: "paine", ax: { IMP: 0.7 } },
        { t: "Aux travailleurs : les machines doivent appartenir à ceux qui les font tourner.", p: "marx", ax: { IMP: 1, RUP: 0.8 } },
        { t: "Il faut freiner l’IA pour protéger l’emploi.", p: "luddites", ax: { ECH: 0.6, SOC: 0.3 } }
      ],
      reveal: { text: "Pour Marx, la valeur vient du travail, et le profit, c’est du travail non payé : la plus-value. « Les philosophes n’ont fait qu’interpréter le monde de différentes manières, ce qui importe, c’est de le transformer. » (1845)",
        critique: "Schumpeter : la « destruction créatrice ». Les machines détruisent des emplois, mais en créent d’autres.",
        today: "L’IA générative, la taxe sur les robots, le revenu universel. Thomas Paine proposait déjà un revenu de base en 1797." } },

    { who: "weber", kind: "Casse-tête", title: "Conviction ou responsabilité",
      ctx: "Vous êtes président, pacifiste convaincu. Un pays voisin est envahi et vous demande des armes.",
      ask: "Que faites-vous ?",
      answers: [
        { t: "Je refuse : envoyer des armes, c’est contraire à mes principes.", p: "jaures", ax: { NAT: 0.3 } },
        { t: "J’envoie les armes : je juge sur les conséquences, pas sur mes principes.", p: "weber", ax: { NAT: -0.5, SEC: 0.3 } },
        { t: "J’envoie seulement de l’aide humanitaire.", p: "kant", ax: { NAT: 0 } }
      ],
      reveal: { text: "Max Weber, Le Savant et le Politique (1919) : l’éthique de conviction s’en tient aux principes, l’éthique de responsabilité répond des conséquences. Pour lui, un vrai responsable politique doit savoir assumer les deux.",
        critique: "Les pacifistes répondent : à force de « responsabilité », on finit toujours par justifier la guerre.",
        today: "L’aide militaire à l’Ukraine." } },

    { who: "arendt", kind: "Thèse", title: "La banalité du mal",
      ctx: "Le pire mal n’est pas commis par des monstres, mais par des gens ordinaires qui obéissent sans penser. C’est la conclusion d’Hannah Arendt au procès d’Adolf Eichmann (1963).",
      ask: "Un fonctionnaire applique une loi injuste. Est-il coupable ?",
      answers: [
        { t: "Oui : obéir n’excuse rien, chacun doit penser par lui-même.", p: "arendt", ax: { SEC: -0.8 } },
        { t: "Non : il applique la loi, c’est aux élus de la changer.", p: "hobbes", ax: { SEC: 0.7 } },
        { t: "Ça dépend de la gravité : au-delà d’un seuil, il faut désobéir.", p: "sophocle", ax: { SEC: -0.3 } }
      ],
      reveal: { text: "Arendt voit en Eichmann non pas un démon, mais un fonctionnaire zélé, incapable de penser à ce qu’il fait. D’où l’expression « banalité du mal » : le mal naît de l’absence de pensée.",
        critique: "On lui a reproché de minimiser la responsabilité des bourreaux. Elle répondait l’inverse : personne n’a le droit de ne pas penser.",
        today: "Les lanceurs d’alerte, l’obéissance aux ordres illégaux." } },

    { who: "jonas", kind: "Thèse", title: "Le principe responsabilité",
      ctx: "« Agis de façon que les effets de ton action soient compatibles avec la permanence d’une vie authentiquement humaine sur terre. » (Hans Jonas, Le Principe responsabilité, 1979)",
      ask: "Faut-il renoncer à une partie de notre confort aujourd’hui pour des gens qui naîtront dans cent ans ?",
      answers: [
        { t: "Oui : nous n’avons pas le droit de leur laisser une planète abîmée.", p: "jonas", ax: {} },
        { t: "Non : ce sont les innovations, pas les privations, qui sauveront le climat.", p: "schumpeter", ax: {} },
        { t: "Oui, et il faut aller plus loin : sortir de la course à la croissance.", p: "illich", ax: {} },
        { t: "Non : on ne peut pas sacrifier les gens d’aujourd’hui pour des gens qui n’existent pas encore.", p: "bentham", ax: {} }
      ],
      reveal: { text: "Pour Jonas, notre puissance technique change la morale : pour la première fois, l’humanité peut détruire les conditions de sa propre survie. D’où un devoir nouveau envers les générations futures, et le principe de précaution.",
        critique: "Ses critiques : à force de redouter le pire, on n’ose plus rien, ni nucléaire, ni OGM, ni innovation. La peur devient un programme.",
        today: "Le principe de précaution, inscrit dans la Constitution française depuis 2005 ; la décroissance ou la croissance verte." } },

    { who: "rawls", kind: "Casse-tête", title: "Le voile d’ignorance",
      ctx: "Vous dessinez une société sans savoir qui vous y serez : riche ou pauvre, malade ou en bonne santé, doué ou non.",
      ask: "Quelle règle choisissez-vous ?",
      answers: [
        { t: "Protéger d’abord les plus mal lotis : je pourrais en faire partie.", p: "rawls", ax: { IMP: 0.8 } },
        { t: "Maximiser la richesse moyenne : j’ai plus de chances d’être dans la moyenne.", p: "bentham", ax: { IMP: -0.4 } },
        { t: "Que tout le monde ait exactement la même chose.", p: "babeuf", ax: { IMP: 1, RUP: 0.5 } },
        { t: "Garantir la liberté de chacun, peu importent les inégalités.", p: "nozick", ax: { IMP: -1 } }
      ],
      reveal: { text: "Rawls, Théorie de la justice (1971) : derrière le voile d’ignorance, des gens raisonnables choisiraient le « principe de différence ». Les inégalités ne sont justes que si elles profitent aussi aux plus défavorisés.",
        critique: "Robert Nozick lui répond dans la question suivante.",
        today: "" } },

    { who: "nozick", kind: "Casse-tête", title: "Le cas Mbappé",
      ctx: "On part d’une société parfaitement égale. Un million de personnes donnent chacune 1 € pour voir Mbappé jouer. Il devient millionnaire, et tout le monde a payé librement.",
      ask: "Cette nouvelle inégalité est-elle juste ?",
      answers: [
        { t: "Oui : personne n’a été volé.", p: "nozick", ax: { IMP: -1 } },
        { t: "Non : il faut en reprendre une partie par l’impôt.", p: "rawls", ax: { IMP: 0.8 } }
      ],
      reveal: { text: "C’est l’argument de Nozick (Anarchie, État et utopie, 1974), avec le basketteur Wilt Chamberlain : pour maintenir l’égalité, il faudrait interdire aux gens de dépenser leur argent comme ils veulent.",
        critique: "Ses critiques : la liberté de chacun dépend de ce qu’il possède au départ. Sans redistribution, les inégalités se transmettent.",
        today: "Les salaires des footballeurs, la taxation des très hauts revenus." } }
  ]
};
