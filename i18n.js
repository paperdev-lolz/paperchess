/* PaperChess Zero-Dependency Internationalisation
 * Supported locales (strictly NO American locales):
 *   - en-GB: English (UK)
 *   - es-ES: Español (España)
 *   - uz-UZ: Oʻzbekcha (Oʻzbekiston)
 *   - ga-IE: Gaeilge (Éire)
 *   - gd-GB: Gàidhlig (Alba)
 *   - de-DE: Deutsch (Deutschland)
 *   - fil-PH: Filipino (Pilipinas)
 */
(() => {
  const LANG_KEY = "paperchess_lang_v1";
  const SUPPORTED = ["en-GB", "es-ES", "uz-UZ", "ga-IE", "gd-GB", "de-DE", "fil-PH", "ru-RU", "fr-FR", "pt-PT"];
  const listeners = new Set();

  // Badge / Move-Label translations for all 13 badges
  const BADGE_I18N = {
    "en-GB": {
      brilliant: "Brilliant", great: "Great", best: "Best", excellent: "Excellent",
      good: "Good", okay: "Okay", book: "Book", forced: "Forced", tricky: "Tricky",
      inaccuracy: "Inaccuracy", mistake: "Mistake", miss: "Miss", blunder: "Blunder", worst: "Worst"
    },
    "es-ES": {
      brilliant: "Brillante", great: "Genial", best: "Mejor", excellent: "Excelente",
      good: "Buena", okay: "Aceptable", book: "De libro", forced: "Forzada", tricky: "Truco",
      inaccuracy: "Imprecisión", mistake: "Error", miss: "Fallo", blunder: "Grave error", worst: "Peor"
    },
    "uz-UZ": {
      brilliant: "Ajoyib", great: "Zoʻr", best: "Eng yaxshi", excellent: "Mukammal",
      good: "Yaxshi", okay: "Oʻrtacha", book: "Nazariy", forced: "Majburiy", tricky: "Hiyla",
      inaccuracy: "Noaniqlik", mistake: "Xato", miss: "Oʻtkazildi", blunder: "Qoʻpol xato", worst: "Eng yomon"
    },
    "ga-IE": {
      brilliant: "Sármhaith", great: "Iontach", best: "Is fearr", excellent: "Ar fheabhas",
      good: "Maith", okay: "Ceart go leor", book: "Leabhar", forced: "Éigeantach", tricky: "Cleasach",
      inaccuracy: "Míchruinneas", mistake: "Botún", miss: "Caillte", blunder: "Botún mór", worst: "Is measa"
    },
    "gd-GB": {
      brilliant: "Sàr-mhath", great: "Mìorbhaileach", best: "As fheàrr", excellent: "Air leth",
      good: "Math", okay: "Ceart gu leòr", book: "Leabhar", forced: "Èignichte", tricky: "Cleasach",
      inaccuracy: "Mì-chruinneas", mistake: "Mearachd", miss: "Caillte", blunder: "Mòr-mhearachd", worst: "As miosa"
    },
    "de-DE": {
      brilliant: "Brillant", great: "Großartig", best: "Bester", excellent: "Ausgezeichnet",
      good: "Gut", okay: "Okay", book: "Buchzug", forced: "Erzwungen", tricky: "Knifflig",
      inaccuracy: "Ungenauigkeit", mistake: "Fehler", miss: "Verpasst", blunder: "Grober Patzer", worst: "Schlechtester"
    },
    "fil-PH": {
      brilliant: "Napakagaling", great: "Husay", best: "Pinakamaganda", excellent: "Mahusay",
      good: "Maganda", okay: "Ayos lang", book: "Aklat", forced: "Sapilitan", tricky: "Mautak",
      inaccuracy: "Di-tumpak", mistake: "Pagkakamali", miss: "Pinalampas", blunder: "Malaking Mali", worst: "Pinakamalala"
    },
    "ru-RU": {
      brilliant: "Бриллиантовый", great: "Отличный", best: "Лучший", excellent: "Прекрасный",
      good: "Хороший", okay: "Неплохой", book: "Теория", forced: "Единственный", tricky: "Хитрый",
      inaccuracy: "Неточность", mistake: "Ошибка", miss: "Упущение", blunder: "Зевок", worst: "Худший"
    },
    "fr-FR": {
      brilliant: "Brillant", great: "Superbe", best: "Meilleur", excellent: "Excellent",
      good: "Bon", okay: "Correct", book: "Théorique", forced: "Forcé", tricky: "Piégeux",
      inaccuracy: "Imprécision", mistake: "Erreur", miss: "Manqué", blunder: "Gaffe", worst: "Pire"
    },
    "pt-PT": {
      brilliant: "Brilhante", great: "Ótimo", best: "Melhor", excellent: "Excelente",
      good: "Bom", okay: "Razoável", book: "Livro", forced: "Forçado", tricky: "Traiçoeiro",
      inaccuracy: "Imprecisão", mistake: "Erro", miss: "Falha", blunder: "Erro Grave", worst: "Pior"
    }
  };

  // Non-analysis coach greetings (shown before a move is selected)
  const COACH_START_I18N = {
    "es-ES": {
      paper:  "¡Bienvenido a PaperChess! Elige una partida o pega tu PGN y la analizamos gratis.",
      shrimp: "¡Miau! Soy Shrimp. ¡Enséñame tus partidas para bufarle a tus errores!",
      levy:   "¡Muy buenas! Listos para revisar la partida en directo. ¡A por esas Brillantes!",
      maggy:  "Veamos qué tienes. Carga una partida y te digo dónde fallaste."
    },
    "uz-UZ": {
      paper:  "PaperChessga xush kelibsiz! Oʻyinni tanlang yoki PGN qoʻying — bepul tahlil qilamiz.",
      shrimp: "Miyov! Men Shrimpman. Oʻyinlaringizni koʻrsating, xatolaringizga pishqiraman!",
      levy:   "Salom! Oʻyinni jonli koʻrib chiqishga tayyormiz. Ajoyib yurishlarni topamiz!",
      maggy:  "Qani koʻraylik-chi. Oʻyinni yuklang, qayerda xato qilganingizni aytaman."
    },
    "ga-IE": {
      paper:  "Fáilte go PaperChess! Roghnaigh cluiche nó greamaigh do PGN agus déanfaimid anailís saor in aisce.",
      shrimp: "Míabh! Is mise Shrimp. Taispeáin dom do chluichí go ndéanfaidh mé siosarnach ar do bhotúin!",
      levy:   "Dia duit! Réidh chun an cluiche a athbhreithniú beo. Faighimis na bogtha sármhaithe!",
      maggy:  "Feicimis cad atá agat. Lódáil cluiche agus inseoidh mé duit cá raibh an botún."
    },
    "gd-GB": {
      paper:  "Fàilte gu PaperChess! Tagh geama no cuir a-steach do PGN agus nì sinn mion-sgrùdadh an-asgaidh.",
      shrimp: "Mìau! Is mise Shrimp. Seall dhomh na geamannan agad agus nì mi siosarnach air na mearachdan!",
      levy:   "Halò! Deiseil airson a' gheama a sgrùdadh beò. Lorgamaid na gluasadan sàr-mhath!",
      maggy:  "Chì sinn dè th' agad. Luchdaich geama agus innsidh mi dhut càit an do rinn thu mearachd."
    },
    "de-DE": {
      paper:  "Willkommen bei PaperChess! Wähle eine Partie oder füge dein PGN ein — wir analysieren kostenlos.",
      shrimp: "Miau! Ich bin Shrimp. Zeig mir deine Partien, damit ich deine Patzer anfauchen kann!",
      levy:   "Hallo zusammen! Bereit für die Live-Analyse. Lass uns die brillanten Züge finden!",
      maggy:  "Mal sehen, was du hast. Lade eine Partie und ich zeige dir, wo es schiefging."
    },
    "fil-PH": {
      paper:  "Maligayang pagdating sa PaperChess! Pumili ng laro o i-paste ang PGN mo at susuriin natin nang libre.",
      shrimp: "Meow! Ako si Shrimp. Ipakita mo ang mga laro mo para masungitan ko ang mga blunder mo!",
      levy:   "Kamusta! Handa na tayong suriin nang live ang laro. Hanapin natin ang mga Brilliant moves!",
      maggy:  "Tingnan natin ang laro mo. Mag-load ng laban at sasabihin ko kung saan ka nagkamali."
    },
    "ru-RU": {
      paper:  "Добро пожаловать в PaperChess! Выберите партию или вставьте PGN — проанализируем бесплатно.",
      shrimp: "Мяу! Я Shrimp. Покажи свои партии, чтобы я мог пошипеть на зевки!",
      levy:   "Привет! Готовы разбирать партию вживую. Ищем бриллиантовые ходы!",
      maggy:  "Посмотрим, что тут у тебя. Загрузи партию, и я покажу ошибки."
    },
    "fr-FR": {
      paper:  "Bienvenue sur PaperChess ! Choisissez une partie ou collez votre PGN pour une analyse gratuite.",
      shrimp: "Miaou ! Je suis Shrimp. Montre-moi tes parties que je feule sur tes gaffes !",
      levy:   "Salut ! Prêt pour l'analyse en direct. Allons chercher des coups Brillants !",
      maggy:  "Voyons ce que tu as. Charge une partie et je te dirai où tu as raté."
    },
    "pt-PT": {
      paper:  "Bem-vindo ao PaperChess! Escolhe uma partida ou cola o teu PGN para análise gratuita.",
      shrimp: "Miau! Sou o Shrimp. Mostra as tuas partidas para eu bufar aos teus erros!",
      levy:   "Olá! Pronto para analisar a partida ao vivo. Vamos procurar lances Brilhantes!",
      maggy:  "Vamos ver o que tens. Carrega uma partida e digo-te onde falhaste."
    }
  };

  // Non-analysis Post-Game modal coach reactions
  const POST_GAME_I18N = {
    "es-ES": {
      win: ["¡Buena victoria! Pulsa Análisis para ver tus mejores jugadas.", "¡GG! Gran partida — revisa tus Brillantes gratis."],
      lose: ["Dura derrota. Pulsa Análisis para ver qué salió mal y pide revancha.", "No pasa nada. Revisemos el error y a por la siguiente."],
      draw: ["¡Tablas! Partida muy igualada. ¿Otra para desempatar?", "Medio punto para cada uno. ¡Pide revancha!"],
      stalemate: ["¡Ahogado! Cuidado con dejar al rey rival sin casillas legales.", "¿Ahogado? Qué final tan loco."],
      timeout: ["¡Por tiempo! El reloj también juega.", "Se acabó el tiempo. ¡Más rápido en la revancha!"],
      resign: ["Rendición temprana. Pulsa Análisis para revisar la posición.", "GG — la próxima luchamos hasta el mate."]
    },
    "uz-UZ": {
      win: ["Ajoyib gʻalaba! Eng yaxshi yurishlaringizni koʻrish uchun Tahlilni bosing.", "GG! Zoʻr oʻyin — bepul tahlil qiling."],
      lose: ["Qiyin magʻlubiyat. Nima xato ketganini koʻrish uchun Tahlilni bosing.", "Hechqisi yoʻq. Xatolarni koʻrib, revansh oling."],
      draw: ["Durang! Teng kurash boʻldi. Yana oʻynaymizmi?", "Yarim ochkodan — revansh oling!"],
      stalemate: ["Pat! Raqib shohiga yurish qoldirishga ehtiyot boʻling.", "Pat boʻldi! Qiziqarli yakun."],
      timeout: ["Vaqt tugadi! Soat ham oʻyinda muhim.", "Vaqt yetmadi. Revanshda tezroq oʻynang!"],
      resign: ["Taslim boʻlish. Holatni koʻrish uchun Tahlilni bosing.", "GG — keyingi oʻyinda oxirigacha kurashamiz."]
    },
    "ga-IE": {
      win: ["Bua iontach! Brúigh Anailís chun na bogtha is fearr a fheiceáil.", "GG! Cluiche den scoth — seiceáil na bogtha sármhaithe saor in aisce."],
      lose: ["Caillteanas crua. Brúigh Anailís chun an botún a fheiceáil agus iarr athimirt.", "Ná bac leis. Déanaimis anailís agus ar aghaidh linn!"],
      draw: ["Comhscór! Cluiche an-chothrom. Ceann eile?", "Leathphointe an duine. Athimirt!"],
      stalemate: ["Leamhsháinn! Bí cúramach gan an rí eile a sháinniú gan chasadh dlíthiúil.", "Leamhsháinn? Nach craiceáilte an deireadh é!"],
      timeout: ["As am! Tá an clog sa chluiche freisin.", "D'imigh an t-am. Níos tapúla san athimirt!"],
      resign: ["Gháill tú luath. Brúigh Anailís chun an suíomh a athbhreithniú.", "GG — troidfimid go dtí an marbhsháinn an chéad uair eile."]
    },
    "gd-GB": {
      win: ["Buaidh mhìorbhaileach! Brùth Mion-sgrùdadh airson na gluasadan as fheàrr fhaicinn.", "GG! Geama math — thoir sùil air na sàr-ghluasadan an-asgaidh."],
      lose: ["Call cruaidh. Brùth Mion-sgrùdadh gus faicinn dè chaidh ceàrr agus iarr geama eile.", "Na gabh dragh. Thoir sùil air a' mhearachd agus feuch a-rithist!"],
      draw: ["Geama co-ionann! Sabaid chothrom. Fear eile?", "Leth-phuing an duine. Geama eile!"],
      stalemate: ["Stad-shàth! Bi faiceallach mu bhith a' fàgail an rìgh gun ghluasad.", "Stad-shàth? Abair deireadh neònach!"],
      timeout: ["Àm seachad! Tha an uaireadair sa gheama cuideachd.", "Dh'fhalbh an t-àm. Nas luaithe an ath thuras!"],
      resign: ["Ghabh thu seachad tràth. Brùth Mion-sgrùdadh gus an suidheachadh a sgrùdadh.", "GG — sabaididh sinn gu mate an ath thuras."]
    },
    "de-DE": {
      win: ["Starker Sieg! Klicke auf Analyse für deine besten Züge.", "GG! Großartige Partie — schau dir deine Brillanten gratis an."],
      lose: ["Bittere Niederlage. Klicke auf Analyse und starte die Revanche.", "Kein Problem. Fehler checken und weiter geht's!"],
      draw: ["Remis! Sehr ausgeglichene Partie. Noch eine?", "Ein halber Punkt für jeden. Revanche?"],
      stalemate: ["Patt! Pass auf, den gegnerischen König nicht einzumauern.", "Patt? Was für ein verrücktes Ende."],
      timeout: ["Zeit abgelaufen! Die Uhr spielt immer mit.", "Die Zeit war um. Nächstes Mal schneller!"],
      resign: ["Früh aufgegeben. Klicke auf Analyse für die Stellung.", "GG — nächstes Mal bis zum Matt!"]
    },
    "fil-PH": {
      win: ["Ang galing ng panalo! Pindutin ang Pagsusuri para makita ang pinakamagaganda mong tira.", "GG! Astig ang laro — tingnan nang libre ang mga Brilliant mo."],
      lose: ["Mahirap na talo. Pindutin ang Pagsusuri para makita ang mali at bumawi.", "Ayos lang 'yan! Suriin ang mali at laban ulit."],
      draw: ["Tabla! Pantay ang laban. Isa pa?", "Kalahating puntos bawat isa. Rematch na!"],
      stalemate: ["Stalemate! Ingat na huwag ma-trap ang kalabang hari nang walang legal na tira.", "Stalemate? Ang lupet ng dulo!"],
      timeout: ["Ubos ang oras! Kasama sa laro ang orasan.", "Naubusan ng oras. Mas mabilis sa susunod!"],
      resign: ["Maagang sumuko. Pindutin ang Pagsusuri para tingnan ang posisyon.", "GG — laban hanggang checkmate sa susunod!"]
    }
  };

  // Non-analysis Mistake drill coach prompts
  const MISTAKE_I18N = {
    "es-ES": {
      empty: "Analiza cualquier partida o pulsa Traer revisión para practicar tus errores gratis.",
      intro: "En esta posición se jugó <b>{played}</b>{drop}. Encuentra la mejor jugada.",
      solved: "¡Genial! <b>{best}</b> arregla el error.",
      repeatBlunder: "¡<b>{played}</b> es exactamente el error que jugaste! Prueba otra jugada.",
      wrong: "No exactamente — prueba otra jugada o pulsa Pista.",
      hint: "Pista: mueve de <b>{from}</b> a <b>{to}</b>.",
      reveal: "La mejor jugada era <b>{best}</b> (en vez de <b>{played}</b>)."
    },
    "uz-UZ": {
      empty: "Istalgan oʻyinni tahlil qiling — barcha xatolaringiz bu yerda bepul mashq qilinadi.",
      intro: "Bu holatda <b>{played}</b>{drop} oʻynaldi. Eng yaxshi yurishni toping!",
      solved: "Barakalla! <b>{best}</b> xatoni tuzatadi!",
      repeatBlunder: "<b>{played}</b> — bu oʻsha eski xato! Boshqa yurish sinab koʻring.",
      wrong: "Toʻgʻri emas — boshqa yurish sinang yoki Maslahatni bosing.",
      hint: "Maslahat: <b>{from}</b> dan <b>{to}</b> ga yuring.",
      reveal: "Eng yaxshi yurish <b>{best}</b> edi (<b>{played}</b> oʻrniga)."
    },
    "ga-IE": {
      empty: "Déan anailís ar aon chluiche nó brúigh Tarraing Athbhreithniú chun do bhotúin a chleachtadh saor in aisce.",
      intro: "Imríodh <b>{played}</b>{drop} sa suíomh seo. Aimsigh an bogadh is fearr!",
      solved: "Maith thú! Réitíonn <b>{best}</b> an botún.",
      repeatBlunder: "Is é <b>{played}</b> an botún céanna a rinne tú! Bain triail as bogadh eile.",
      wrong: "Níl sé sin ceart — bain triail as bogadh eile nó brúigh Leid.",
      hint: "Leid: bog ó <b>{from}</b> go <b>{to}</b>.",
      reveal: "Ba é <b>{best}</b> an bogadh is fearr (in ionad <b>{played}</b>)."
    },
    "gd-GB": {
      empty: "Dèan mion-sgrùdadh air geama sam bith gus do mhearachdan a chleachdadh an-asgaidh.",
      intro: "Chaidh <b>{played}</b>{drop} a chluich san t-suidheachadh seo. Lorg an gluasad as fheàrr!",
      solved: "Math dhut! Bidh <b>{best}</b> a' càradh na mearachd.",
      repeatBlunder: "Is e <b>{played}</b> a' cheart mhearachd a rinn thu! Feuch gluasad eile.",
      wrong: "Chan eil sin ceart — feuch gluasad eile no brùth Sanas.",
      hint: "Sanas: gluais bho <b>{from}</b> gu <b>{to}</b>.",
      reveal: "B' e <b>{best}</b> an gluasad as fheàrr (an àite <b>{played}</b>)."
    },
    "de-DE": {
      empty: "Analysiere eine beliebige Partie, um deine Fehler hier kostenlos zu üben.",
      intro: "In dieser Stellung wurde <b>{played}</b>{drop} gespielt. Finde den besten Zug!",
      solved: "Stark! <b>{best}</b> behebt den Fehler.",
      repeatBlunder: "<b>{played}</b> ist genau der Patzer, den du gespielt hast! Versuche einen anderen Zug.",
      wrong: "Nicht ganz — probiere einen anderen Zug oder klicke auf Hinweis.",
      hint: "Hinweis: Ziehe von <b>{from}</b> nach <b>{to}</b>.",
      reveal: "Der beste Zug war <b>{best}</b> (statt <b>{played}</b>)."
    },
    "fil-PH": {
      empty: "Suriin ang kahit anong laro para mapag-aralan nang libre ang mga pagkakamali mo.",
      intro: "Sa posisyong ito, <b>{played}</b>{drop} ang itinira. Hanapin ang pinakamagandang tira!",
      solved: "Magaling! Inaayos ng <b>{best}</b> ang pagkakamali.",
      repeatBlunder: "Ang <b>{played}</b> ang mismong maling tira mo! Subukan ang ibang tira.",
      wrong: "Hindi tama — subukan ang ibang tira o pindutin ang Pahiwatig.",
      hint: "Pahiwatig: itira mula <b>{from}</b> papuntang <b>{to}</b>.",
      reveal: "Ang pinakamagandang tira ay <b>{best}</b> (sa halip na <b>{played}</b>)."
    }
  };

  // Exact selector -> { "en-GB", "es-ES", "uz-UZ", "ga-IE", "gd-GB", "de-DE", "fil-PH" }
  const UI_MAP = [
    ['.nav-tab[data-view="home"]',      { "en-GB": "Home",       "es-ES": "Inicio",     "uz-UZ": "Bosh sahifa",  "ga-IE": "Baile",       "gd-GB": "Dachaigh",       "de-DE": "Start",       "fil-PH": "Home",       "ru-RU": "Главная",     "fr-FR": "Accueil",    "pt-PT": "Início" }],
    ['.nav-tab[data-view="community"]', { "en-GB": "Community",  "es-ES": "Comunidad",  "uz-UZ": "Hamjamiyat",   "ga-IE": "Pobal",       "gd-GB": "Coimhearsnachd", "de-DE": "Community",   "fil-PH": "Komunidad",  "ru-RU": "Сообщество",  "fr-FR": "Communauté", "pt-PT": "Comunidade" }],
    ['.nav-tab[data-view="bots"]',      { "en-GB": "Play",       "es-ES": "Jugar",      "uz-UZ": "Oʻynash",      "ga-IE": "Imir",        "gd-GB": "Cluich",         "de-DE": "Spielen",     "fil-PH": "Maglaro" }],
    ['.nav-tab[data-view="analyze"]',   { "en-GB": "Analyse",    "es-ES": "Analizar",   "uz-UZ": "Tahlil",       "ga-IE": "Anailís",     "gd-GB": "Mion-sgrùdadh",  "de-DE": "Analysieren", "fil-PH": "Suriin" }],
    ['.nav-tab[data-view="puzzles"]',   { "en-GB": "Puzzles",    "es-ES": "Puzles",     "uz-UZ": "Boshqotirma",  "ga-IE": "Puzail",      "gd-GB": "Tòimhseachain",  "de-DE": "Aufgaben",    "fil-PH": "Palaisipan" }],
    ['.nav-tab[data-view="learn"]',     { "en-GB": "Learn",      "es-ES": "Aprender",   "uz-UZ": "Oʻrganish",    "ga-IE": "Foghlaim",    "gd-GB": "Ionnsaich",      "de-DE": "Lernen",      "fil-PH": "Matuto" }],
    ['.nav-tab[data-view="minigames"]', { "en-GB": "Mini Games", "es-ES": "Minijuegos", "uz-UZ": "Mini oʻyinlar","ga-IE": "Mionchluichí","gd-GB": "Meanbh-gheamannan","de-DE": "Minispiele","fil-PH": "Mini Games" }],
    ['.nav-tab[data-view="chess"]',     { "en-GB": "Chess",      "es-ES": "Ajedrez",    "uz-UZ": "Shaxmat",      "ga-IE": "Ficheall",    "gd-GB": "Tàileasg",       "de-DE": "Schach",      "fil-PH": "Ahedres" }],
    ['.nav-tab[data-view="news"]',      { "en-GB": "News",       "es-ES": "Novedades",  "uz-UZ": "Yangiliklar",  "ga-IE": "Nuacht",      "gd-GB": "Naidheachdan",   "de-DE": "Neuigkeiten", "fil-PH": "Balita" }],
    ['.nav-tab[data-view="download"]',  { "en-GB": "Download",   "es-ES": "Descargar",  "uz-UZ": "Yuklab olish", "ga-IE": "Íoslódáil",   "gd-GB": "Luchdaich a-nuas","de-DE": "Download",   "fil-PH": "I-download" }],

    ['.msb-link[data-msb-view="home"]',      { "en-GB": "🏠 Home",       "es-ES": "🏠 Inicio",     "uz-UZ": "🏠 Bosh sahifa",  "ga-IE": "🏠 Baile",        "gd-GB": "🏠 Dachaigh",        "de-DE": "🏠 Start",       "fil-PH": "🏠 Home" }],
    ['.msb-link[data-msb-view="bots"]',      { "en-GB": "▶ Play",        "es-ES": "▶ Jugar",      "uz-UZ": "▶ Oʻynash",      "ga-IE": "▶ Imir",         "gd-GB": "▶ Cluich",          "de-DE": "▶ Spielen",     "fil-PH": "▶ Maglaro" }],
    ['.msb-link[data-msb-view="analyze"]',   { "en-GB": "📊 Analyse",    "es-ES": "📊 Analizar",   "uz-UZ": "📊 Tahlil",       "ga-IE": "📊 Anailís",      "gd-GB": "📊 Mion-sgrùdadh",   "de-DE": "📊 Analysieren", "fil-PH": "📊 Suriin" }],
    ['.msb-link[data-msb-view="puzzles"]',   { "en-GB": "🧩 Puzzles",    "es-ES": "🧩 Puzles",     "uz-UZ": "🧩 Boshqotirma",  "ga-IE": "🧩 Puzail",       "gd-GB": "🧩 Tòimhseachain",   "de-DE": "🧩 Aufgaben",    "fil-PH": "🧩 Palaisipan" }],
    ['.msb-link[data-msb-view="learn"]',     { "en-GB": "🎓 Learn",      "es-ES": "🎓 Aprender",   "uz-UZ": "🎓 Oʻrganish",    "ga-IE": "🎓 Foghlaim",     "gd-GB": "🎓 Ionnsaich",       "de-DE": "🎓 Lernen",      "fil-PH": "🎓 Matuto" }],
    ['.msb-link[data-msb-view="minigames"]', { "en-GB": "🎮 Mini Games", "es-ES": "🎮 Minijuegos", "uz-UZ": "🎮 Mini oʻyinlar","ga-IE": "🎮 Mionchluichí", "gd-GB": "🎮 Meanbh-gheamannan","de-DE": "🎮 Minispiele", "fil-PH": "🎮 Mini Games" }],
    ['.msb-link[data-msb-view="chess"]',     { "en-GB": "♟ Chess",       "es-ES": "♟ Ajedrez",    "uz-UZ": "♟ Shaxmat",      "ga-IE": "♟ Ficheall",     "gd-GB": "♟ Tàileasg",        "de-DE": "♟ Schach",      "fil-PH": "♟ Ahedres" }],
    ['.msb-link[data-msb-view="news"]',      { "en-GB": "📰 News",       "es-ES": "📰 Novedades",  "uz-UZ": "📰 Yangiliklar",  "ga-IE": "📰 Nuacht",       "gd-GB": "📰 Naidheachdan",    "de-DE": "📰 Neuigkeiten", "fil-PH": "📰 Balita" }],
    ['.msb-link[data-msb-view="download"]',  { "en-GB": "⬇ Download",    "es-ES": "⬇ Descargar",  "uz-UZ": "⬇ Yuklab olish", "ga-IE": "⬇ Íoslódáil",    "gd-GB": "⬇ Luchdaich a-nuas", "de-DE": "⬇ Download",    "fil-PH": "⬇ I-download" }],

    ['[data-side="moves"]',   { "en-GB": "Moves",   "es-ES": "Jugadas",  "uz-UZ": "Yurishlar", "ga-IE": "Bogtha",     "gd-GB": "Gluasadan",       "de-DE": "Züge",          "fil-PH": "Mga Tira" }],
    ['[data-side="summary"]', { "en-GB": "Summary", "es-ES": "Resumen",  "uz-UZ": "Xulosa",    "ga-IE": "Achoimre",   "gd-GB": "Geàrr-chunntas",  "de-DE": "Überblick",     "fil-PH": "Buod" }],
    ['[data-side="import"]',  { "en-GB": "Import",  "es-ES": "Importar", "uz-UZ": "Import",    "ga-IE": "Iompórtáil", "gd-GB": "Ion-phortaich",   "de-DE": "Importieren",   "fil-PH": "I-import" }],
    ['[data-side="saved"]',   { "en-GB": "Saved",   "es-ES": "Guardados","uz-UZ": "Saqlangan", "ga-IE": "Sábháilte",  "gd-GB": "Air a shàbhaladh","de-DE": "Gespeichert",   "fil-PH": "Naka-save" }],

    ['#btnPlay .ctrl-label',          { "en-GB": "Play",      "es-ES": "Reproducir", "uz-UZ": "Ijro",     "ga-IE": "Seinn",       "gd-GB": "Cluich",        "de-DE": "Abspielen",   "fil-PH": "I-play" }],
    ['#btnSaveAnalysis .ctrl-label',  { "en-GB": "Save",      "es-ES": "Guardar",    "uz-UZ": "Saqlash",  "ga-IE": "Sábháil",     "gd-GB": "Sàbhail",       "de-DE": "Speichern",   "fil-PH": "I-save" }],
    ['#btnShareAnalysis .ctrl-label', { "en-GB": "Share",     "es-ES": "Compartir",  "uz-UZ": "Ulashish", "ga-IE": "Roinn",       "gd-GB": "Roinn",         "de-DE": "Teilen",      "fil-PH": "Ibahagi" }],
    ['#btnReviewCard .ctrl-label',    { "en-GB": "Card",      "es-ES": "Tarjeta",    "uz-UZ": "Karta",    "ga-IE": "Cárta",       "gd-GB": "Cairt",         "de-DE": "Karte",       "fil-PH": "Kard" }],
    ['#btnReplayFx .ctrl-label',      { "en-GB": "Replay FX", "es-ES": "Repetir FX", "uz-UZ": "FX qayta", "ga-IE": "Athsheinn FX","gd-GB": "Ath-chluich FX","de-DE": "FX nochmal",  "fil-PH": "Ulitin FX" }],

    ['[data-playmode="bots"]',   { "en-GB": "🤖 Bots",         "es-ES": "🤖 Bots",           "uz-UZ": "🤖 Botlar",     "ga-IE": "🤖 Botaí",          "gd-GB": "🤖 Botaichean",      "de-DE": "🤖 Bots",           "fil-PH": "🤖 Mga Bot" }],
    ['[data-playmode="pass"]',   { "en-GB": "👥 Pass & Play",  "es-ES": "👥 Dos Jugadores",  "uz-UZ": "👥 2 oʻyinchi", "ga-IE": "👥 Beirt Imreoirí", "gd-GB": "👥 Dà Chluicheadair","de-DE": "👥 Zu zweit",       "fil-PH": "👥 Pass & Play" }],
    ['[data-playmode="online"]', { "en-GB": "🌐 Online",       "es-ES": "🌐 En línea",       "uz-UZ": "🌐 Onlayn",     "ga-IE": "🌐 Ar líne",        "gd-GB": "🌐 Air loidhne",     "de-DE": "🌐 Online",         "fil-PH": "🌐 Online" }],

    ['#btnQuickMatch',  { "en-GB": "⚡ Quick Match", "es-ES": "⚡ Partida rápida", "uz-UZ": "⚡ Tezkor oʻyin", "ga-IE": "⚡ Cluiche tapa", "gd-GB": "⚡ Geama luath",     "de-DE": "⚡ Schnelles Spiel", "fil-PH": "⚡ Mabilis na Laban" }],
    ['#btnCreateRoom',  { "en-GB": "Create Room",   "es-ES": "Crear sala",       "uz-UZ": "Xona ochish",   "ga-IE": "Cruthaigh seomra","gd-GB": "Cruthaich seòmar",  "de-DE": "Raum erstellen",    "fil-PH": "Gumawa ng Silid" }],
    ['#btnJoinRoom',    { "en-GB": "Join",          "es-ES": "Unirse",           "uz-UZ": "Qoʻshilish",    "ga-IE": "Bí páirteach",   "gd-GB": "Gabh pàirt",        "de-DE": "Beitreten",         "fil-PH": "Sumali" }],

    ['#btnBotNewGame .ctrl-label',  { "en-GB": "New",          "es-ES": "Nueva",            "uz-UZ": "Yangi",                 "ga-IE": "Nua",                   "gd-GB": "Ùr",                   "de-DE": "Neu",                "fil-PH": "Bago" }],
    ['#btnBotUndo .ctrl-label',     { "en-GB": "Undo",         "es-ES": "Deshacer",         "uz-UZ": "Bekor",                 "ga-IE": "Cealaigh",              "gd-GB": "Neo-dhèan",            "de-DE": "Zurück",             "fil-PH": "I-undo" }],
    ['#btnBotFlip .ctrl-label',     { "en-GB": "Flip",         "es-ES": "Girar",            "uz-UZ": "Aylantirish",           "ga-IE": "Smeach",                "gd-GB": "Tionndaidh",           "de-DE": "Drehen",             "fil-PH": "Ibalik" }],
    ['#btnBotResign .ctrl-label',   { "en-GB": "Resign",       "es-ES": "Rendirse",         "uz-UZ": "Taslim",                "ga-IE": "Géill",                 "gd-GB": "Gabh seachad",         "de-DE": "Aufgeben",           "fil-PH": "Sumuko" }],
    ['#btnBotDraw .ctrl-label',     { "en-GB": "Draw",         "es-ES": "Tablas",           "uz-UZ": "Durang",                "ga-IE": "Comhscór",              "gd-GB": "Co-ionann",            "de-DE": "Remis",              "fil-PH": "Tabla" }],
    ['#btnBotRematch .ctrl-label',  { "en-GB": "Rematch",      "es-ES": "Revancha",         "uz-UZ": "Revansh",               "ga-IE": "Athimirt",              "gd-GB": "Geama eile",           "de-DE": "Revanche",           "fil-PH": "Rematch" }],
    ['#btnBotAnalyze .ctrl-label',  { "en-GB": "Analyse Game", "es-ES": "Analizar partida", "uz-UZ": "Oʻyinni tahlil qilish", "ga-IE": "Anailís ar an gCluiche","gd-GB": "Mion-sgrùd an Geama",  "de-DE": "Partie analysieren", "fil-PH": "Suriin ang Laro" }],

    ['[data-lnside="lessons"]',  { "en-GB": "Lessons",   "es-ES": "Lecciones",    "uz-UZ": "Darslar",    "ga-IE": "Ceachtanna",   "gd-GB": "Leasanan",   "de-DE": "Lektionen",   "fil-PH": "Mga Aralin" }],
    ['[data-lnside="trainer"]',  { "en-GB": "Trainer",   "es-ES": "Entrenador",   "uz-UZ": "Trener",     "ga-IE": "Traenálaí",    "gd-GB": "Trèanair",   "de-DE": "Trainer",     "fil-PH": "Tagasanay" }],
    ['[data-lnside="mistakes"]', { "en-GB": "Mistakes",  "es-ES": "Errores",      "uz-UZ": "Xatolar",    "ga-IE": "Botúin",       "gd-GB": "Mearachdan", "de-DE": "Fehler",      "fil-PH": "Mga Mali" }],
    ['[data-lnside="vscoach"]',  { "en-GB": "Vs. Coach", "es-ES": "Vs. Coach",    "uz-UZ": "Murabbiy",   "ga-IE": "Vs. Cóitseálaí","gd-GB": "Vs. Coidse","de-DE": "Vs. Coach",   "fil-PH": "Vs. Coach" }],
    ['[data-lnside="guide"]',    { "en-GB": "⭐ Skills",  "es-ES": "⭐ Habilidades","uz-UZ": "⭐ Koʻnikma", "ga-IE": "⭐ Scileanna",  "gd-GB": "⭐ Sgilean",  "de-DE": "⭐ Fähigkeiten","fil-PH": "⭐ Kasanayan" }],
    ['[data-lnside="chess"]',    { "en-GB": "♟ Chess",   "es-ES": "♟ Ajedrez",    "uz-UZ": "♟ Shaxmat",  "ga-IE": "♟ Ficheall",   "gd-GB": "♟ Tàileasg", "de-DE": "♟ Schach",    "fil-PH": "♟ Ahedres" }],

    ['#chessSubTabs [data-chtab="rules"]',   { "en-GB": "📖 Rules",            "es-ES": "📖 Reglas",           "uz-UZ": "📖 Qoidalar",          "ga-IE": "📖 Rialacha",         "gd-GB": "📖 Riaghailtean",      "de-DE": "📖 Regeln",          "fil-PH": "📖 Mga Patakaran" }],
    ['#chessSubTabs [data-chtab="terms"]',   { "en-GB": "📚 Terms",            "es-ES": "📚 Términos",         "uz-UZ": "📚 Atamalar",          "ga-IE": "📚 Téarmaí",          "gd-GB": "📚 Briathran",         "de-DE": "📚 Begriffe",        "fil-PH": "📚 Mga Termino" }],
    ['#chessSubTabs [data-chtab="games"]',   { "en-GB": "🏆 Famous Games",     "es-ES": "🏆 Partidas famosas", "uz-UZ": "🏆 Mashhur oʻyinlar",  "ga-IE": "🏆 Cluichí Cáiliúla", "gd-GB": "🏆 Geamannan Ainmeil", "de-DE": "🏆 Berühmte Partien","fil-PH": "🏆 Sikat na Laro" }],
    ['#chessSubTabs [data-chtab="clock"]',   { "en-GB": "⏱ OTB Clock",        "es-ES": "⏱ Reloj OTB",         "uz-UZ": "⏱ OTB soati",          "ga-IE": "⏱ Clog OTB",          "gd-GB": "⏱ Uaireadair OTB",     "de-DE": "⏱ Schachuhr",        "fil-PH": "⏱ Orasan" }],
    ['#chessSubTabs [data-chtab="builder"]', { "en-GB": "🧱 Position Builder", "es-ES": "🧱 Constructor",       "uz-UZ": "🧱 Pozitsiya tuzuvchi","ga-IE": "🧱 Tógálaí Suímh",    "gd-GB": "🧱 Togair Suidheachaidh","de-DE": "🧱 Stellungseditor","fil-PH": "🧱 Tagabuo ng Posisyon" }],
    ['#chessSubTabs [data-chtab="elocalc"]', { "en-GB": "🧮 Elo Calc",         "es-ES": "🧮 Calc. Elo",        "uz-UZ": "🧮 Elo kalkulyator",   "ga-IE": "🧮 Áireamhán Elo",    "gd-GB": "🧮 Àireamhair Elo",    "de-DE": "🧮 Elo-Rechner",     "fil-PH": "🧮 Elo Calc",          "ru-RU": "🧮 Эло",             "fr-FR": "🧮 Calc. Elo",        "pt-PT": "🧮 Calc. Elo" }],
    ['#chessSubTabs [data-chtab="endgames"]',{ "en-GB": "♟️ Endgame Lab",      "es-ES": "♟️ Finales",          "uz-UZ": "♟️ Endshpil",          "ga-IE": "♟️ Deireadh Cluiche", "gd-GB": "♟️ Deireadh-Gheama",   "de-DE": "♟️ Endspiel-Labor",  "fil-PH": "♟️ Endgame Lab",       "ru-RU": "♟️ Эндшпили",        "fr-FR": "♟️ Finales",          "pt-PT": "♟️ Finais" }],
    ['#commSubTabs [data-commtab="clans"]',       { "en-GB": "🛡️ Clans",          "es-ES": "🛡️ Clanes",         "uz-UZ": "🛡️ Klanlar",          "ga-IE": "🛡️ Clanna",           "gd-GB": "🛡️ Clanna",            "de-DE": "🛡️ Clans",           "fil-PH": "🛡️ Mga Klan",          "ru-RU": "🛡️ Кланы",           "fr-FR": "🛡️ Clans",            "pt-PT": "🛡️ Clãs" }],
    ['#commSubTabs [data-commtab="tournaments"]', { "en-GB": "🏆 Tournaments",    "es-ES": "🏆 Torneos",          "uz-UZ": "🏆 Turnirlar",         "ga-IE": "🏆 Comórtais",        "gd-GB": "🏆 Farpaisean",        "de-DE": "🏆 Turniere",        "fil-PH": "🏆 Mga Torneo",        "ru-RU": "🏆 Турниры",         "fr-FR": "🏆 Tournois",         "pt-PT": "🏆 Torneios" }],
    ['#commSubTabs [data-commtab="checkers"]',    { "en-GB": "⚫ Checkers",       "es-ES": "⚫ Damas",            "uz-UZ": "⚫ Shashka",           "ga-IE": "⚫ Dám",              "gd-GB": "⚫ Dàm",               "de-DE": "⚫ Dame",            "fil-PH": "⚫ Dama",              "ru-RU": "⚫ Шашки",           "fr-FR": "⚫ Dames",            "pt-PT": "⚫ Damas" }],
    ['#commSubTabs [data-commtab="variants"]',    { "en-GB": "🎲 Chess Variants", "es-ES": "🎲 Variantes",        "uz-UZ": "🎲 Variantlar",        "ga-IE": "🎲 Leaganacha",       "gd-GB": "🎲 Caochlaidhean",     "de-DE": "🎲 Varianten",       "fil-PH": "🎲 Mga Variant",       "ru-RU": "🎲 Варианты",        "fr-FR": "🎲 Variantes",        "pt-PT": "🎲 Variantes" }],
    ['#commSubTabs [data-commtab="forums"]',      { "en-GB": "💬 Forums",         "es-ES": "💬 Foros",            "uz-UZ": "💬 Forum",             "ga-IE": "💬 Fóraim",           "gd-GB": "💬 Fòraman",           "de-DE": "💬 Foren",           "fil-PH": "💬 Forums",            "ru-RU": "💬 Форум",           "fr-FR": "💬 Forums",           "pt-PT": "💬 Fóruns" }],
    ['#commSubTabs [data-commtab="gauntlet"]',    { "en-GB": "🐾 Cat Gauntlet",   "es-ES": "🐾 Reto Felino",      "uz-UZ": "🐾 Mushuk Sinovi",     "ga-IE": "🐾 Lámh na gCat",     "gd-GB": "🐾 Dùn nan Cat",       "de-DE": "🐾 Katzen-Lauf",     "fil-PH": "🐾 Cat Gauntlet",      "ru-RU": "🐾 Кошки",           "fr-FR": "🐾 Défi Chats",       "pt-PT": "🐾 Desafio Gatos" }],
    ['[data-pzside="rush"]',                      { "en-GB": "⚡ Rush",           "es-ES": "⚡ Rush",             "uz-UZ": "⚡ Rush",              "ga-IE": "⚡ Ruathar",          "gd-GB": "⚡ Ruith",             "de-DE": "⚡ Rush",            "fil-PH": "⚡ Rush",              "ru-RU": "⚡ Штурм",           "fr-FR": "⚡ Rush",             "pt-PT": "⚡ Rush" }],
    ['#btnThreatMap .ctrl-label',                 { "en-GB": "Threats",           "es-ES": "Amenazas",           "uz-UZ": "Tahdid",              "ga-IE": "Bagairtí",           "gd-GB": "Bagairtean",          "de-DE": "Drohungen",         "fil-PH": "Banta",               "ru-RU": "Угрозы",            "fr-FR": "Menaces",            "pt-PT": "Ameaças" }],
    ['#mgTabs [data-mg="queens"]',                { "en-GB": "👑 Eight Queens",   "es-ES": "👑 Ocho Reinas",      "uz-UZ": "👑 8 Farzin",          "ga-IE": "👑 Ocht mBanríon",    "gd-GB": "👑 Ochd Banrighrean",  "de-DE": "👑 Acht Damen",      "fil-PH": "👑 Eight Queens",      "ru-RU": "👑 8 ферзей",        "fr-FR": "👑 Huit Reines",      "pt-PT": "👑 Oito Rainhas" }],
    ['#mgTabs [data-mg="memory"]',                { "en-GB": "🧠 Position Flash", "es-ES": "🧠 Memoria",          "uz-UZ": "🧠 Xotira",            "ga-IE": "🧠 Cuimhne",          "gd-GB": "🧠 Cuimhne",           "de-DE": "🧠 Gedächtnis",      "fil-PH": "🧠 Position Flash",    "ru-RU": "🧠 Память",          "fr-FR": "🧠 Mémoire",          "pt-PT": "🧠 Memória" }],

    ['#newsPageTabs [data-newspage="changelogs"]',  { "en-GB": "Changelogs",      "es-ES": "Cambios",         "uz-UZ": "Yangilanishlar", "ga-IE": "Logaí Athraithe",   "gd-GB": "Clàran Atharrachaidh",   "de-DE": "Änderungsprotokoll","fil-PH": "Mga Pagbabago" }],
    ['#newsPageTabs [data-newspage="bugs"]',        { "en-GB": "🐞 Report a Bug", "es-ES": "🐞 Informar fallo","uz-UZ": "🐞 Xato xabar",    "ga-IE": "🐞 Tuairiscigh Fabht","gd-GB": "🐞 Dèan aithris air mearachd","de-DE": "🐞 Fehler melden","fil-PH": "🐞 Mag-ulat ng Bug" }],
    ['#newsFilterPills [data-newsfilter="all"]',     { "en-GB": "All",      "es-ES": "Todo",           "uz-UZ": "Barchasi",  "ga-IE": "Uile",        "gd-GB": "Uile",         "de-DE": "Alle",          "fil-PH": "Lahat" }],
    ['#newsFilterPills [data-newsfilter="feature"]', { "en-GB": "Features", "es-ES": "Novedades",      "uz-UZ": "Yangi",     "ga-IE": "Gnéithe",     "gd-GB": "Feartan",      "de-DE": "Funktionen",    "fil-PH": "Mga Tampok" }],
    ['#newsFilterPills [data-newsfilter="fix"]',     { "en-GB": "Fixes",    "es-ES": "Correcciones",   "uz-UZ": "Tuzatish",  "ga-IE": "Ceartúcháin", "gd-GB": "Càraidhean",   "de-DE": "Fixes",         "fil-PH": "Mga Ayos" }],
    ['#newsFilterPills [data-newsfilter="update"]',  { "en-GB": "Updates",  "es-ES": "Actualizaciones","uz-UZ": "Yangilash", "ga-IE": "Nuashonruithe","gd-GB": "Ùrachaidhean","de-DE": "Updates",       "fil-PH": "Mga Update" }],

    ['#settingsTabs [data-settab="engine"]',   { "en-GB": "Engine",   "es-ES": "Motor",      "uz-UZ": "Dvigatel",  "ga-IE": "Inneall",     "gd-GB": "Einnsean",  "de-DE": "Engine",        "fil-PH": "Engine" }],
    ['#settingsTabs [data-settab="coach"]',    { "en-GB": "Coach",    "es-ES": "Entrenador", "uz-UZ": "Murabbiy",  "ga-IE": "Cóitseálaí",  "gd-GB": "Coidse",    "de-DE": "Coach",         "fil-PH": "Coach" }],
    ['#settingsTabs [data-settab="board"]',    { "en-GB": "Board",    "es-ES": "Tablero",    "uz-UZ": "Doska",     "ga-IE": "Clár",        "gd-GB": "Bòrd",      "de-DE": "Brett",         "fil-PH": "Board" }],
    ['#settingsTabs [data-settab="gameplay"]', { "en-GB": "Play",     "es-ES": "Juego",      "uz-UZ": "Oʻyin",     "ga-IE": "Imirt",       "gd-GB": "Cluich",    "de-DE": "Spiel",         "fil-PH": "Laro" }],
    ['#settingsTabs [data-settab="labels"]',   { "en-GB": "Labels",   "es-ES": "Etiquetas",  "uz-UZ": "Yorliqlar", "ga-IE": "Lipéid",      "gd-GB": "Leubailean","de-DE": "Labels",        "fil-PH": "Mga Label" }],
    ['#settingsTabs [data-settab="data"]',     { "en-GB": "Data",     "es-ES": "Datos",      "uz-UZ": "Maʼlumot",  "ga-IE": "Sonraí",      "gd-GB": "Dàta",      "de-DE": "Daten",         "fil-PH": "Datos" }],

    ['#authTabs [data-authtab="login"]',       { "en-GB": "Log In",      "es-ES": "Entrar",        "uz-UZ": "Kirish",            "ga-IE": "Logáil isteach",  "gd-GB": "Log a-steach",   "de-DE": "Anmelden",      "fil-PH": "Mag-login" }],
    ['#authTabs [data-authtab="signup"]',      { "en-GB": "Sign Up",     "es-ES": "Registrarse",   "uz-UZ": "Roʻyxatdan oʻtish", "ga-IE": "Cláraigh",        "gd-GB": "Clàraich",       "de-DE": "Registrieren",  "fil-PH": "Mag-sign up" }],
    ['#authTabs [data-authtab="profile"]',     { "en-GB": "Profile",     "es-ES": "Perfil",        "uz-UZ": "Profil",            "ga-IE": "Próifíl",         "gd-GB": "Pròifil",        "de-DE": "Profil",        "fil-PH": "Profile" }],
    ['#authTabs [data-authtab="friends"]',     { "en-GB": "Friends",     "es-ES": "Amigos",        "uz-UZ": "Doʻstlar",          "ga-IE": "Cairde",          "gd-GB": "Caraidean",      "de-DE": "Freunde",       "fil-PH": "Mga Kaibigan" }],
    ['#authTabs [data-authtab="leaderboard"]', { "en-GB": "Leaderboard", "es-ES": "Clasificación", "uz-UZ": "Reyting",           "ga-IE": "Clár ceannairí",  "gd-GB": "Clàr-stiùiridh", "de-DE": "Bestenliste",   "fil-PH": "Leaderboard" }],

    ['#btnGoReview',  { "en-GB": "★ Analysis", "es-ES": "★ Análisis", "uz-UZ": "★ Tahlil", "ga-IE": "★ Anailís", "gd-GB": "★ Mion-sgrùdadh", "de-DE": "★ Analyse",  "fil-PH": "★ Pagsusuri" }],
    ['#btnGoRematch', { "en-GB": "Rematch",    "es-ES": "Revancha",   "uz-UZ": "Revansh",  "ga-IE": "Athimirt",  "gd-GB": "Geama eile",      "de-DE": "Revanche",   "fil-PH": "Rematch" }],
    ['#settingsModal .settings-head h3', { "en-GB": "⚙ Settings", "es-ES": "⚙ Ajustes", "uz-UZ": "⚙ Sozlamalar", "ga-IE": "⚙ Socruithe", "gd-GB": "⚙ Roghainnean", "de-DE": "⚙ Einstellungen", "fil-PH": "⚙ Mga Setting" }],
    ['#lblLanguage',    { "en-GB": "Language", "es-ES": "Idioma", "uz-UZ": "Til", "ga-IE": "Teanga", "gd-GB": "Cànan", "de-DE": "Sprache", "fil-PH": "Wika" }],
    ['#lblLanguageSub', {
      "en-GB": "English (UK), Spanish (Spain), Uzbek, Irish, Scottish Gaelic, German & Filipino",
      "es-ES": "Inglés británico, español (España), uzbeko, irlandés, gaélico escocés, alemán y filipino",
      "uz-UZ": "Ingliz (UK), ispan, oʻzbek, irland, shotland gael, nemis va filippin tillari",
      "ga-IE": "Béarla (RA), Spáinnis (An Spáinn), Úisbéiceastáinis, Gaeilge, Gàidhlig, Gearmáinis & Filipínis",
      "gd-GB": "Beurla (RA), Spàinntis (An Spàinn), Usbagais, Gaeilge, Gàidhlig, Gearmailtis & Filipinis",
      "de-DE": "Englisch (UK), Spanisch (Spanien), Usbekisch, Irisch, Schottisch-Gälisch, Deutsch & Filipino",
      "fil-PH": "Ingles (UK), Espanyol (Espanya), Uzbek, Irish, Scottish Gaelic, Aleman at Filipino"
    }]
  ];

  // Broad exact-text dictionary for body-wide translation (cached with WeakMap so switching back to en-GB restores cleanly!)
  const PHRASES = {
    "es-ES": {
      "Sign In": "Iniciar sesión", "Log In": "Entrar", "Sign Up": "Registrarse", "Log Out": "Salir",
      "Create Account": "Crear cuenta", "Save": "Guardar", "Cancel": "Cancelar", "Close": "Cerrar",
      "Copy": "Copiar", "Apply": "Aplicar", "Refresh": "Actualizar", "Search": "Buscar",
      "Post": "Publicar", "Send": "Enviar", "Delete": "Eliminar", "Reset": "Restablecer",
      "Back": "Atrás", "Next": "Siguiente", "Hint": "Pista", "Flip": "Girar",
      "Undo": "Deshacer", "Resign": "Rendirse", "Rematch": "Revancha", "Draw": "Tablas",
      "Starting Position": "Posición inicial", "Ready to Analyse": "Listo para analizar",
      "Analyse Game": "Analizar partida", "Analyse This Game in PaperChess": "Analizar esta partida en PaperChess",
      "TOP ENGINE LINES (HOVER TO PREVIEW)": "MEJORES LÍNEAS DEL MOTOR (PASA EL RATÓN)",
      "EVALUATION ADVANTAGE GRAPH": "GRÁFICA DE VENTAJA",
      "Recent Games": "Partidas recientes", "Linked Accounts": "Cuentas vinculadas",
      "Active Theme": "Tema activo", "Copy Code": "Copiar código", "Notes": "Notas",
      "Change Password": "Cambiar contraseña", "Update Password": "Actualizar contraseña",
      "Incoming Requests": "Solicitudes entrantes", "Sent Requests": "Solicitudes enviadas",
      "Friends": "Amigos", "Users": "Usuarios", "Reports": "Reportes",
      "Blocked Players": "Jugadores bloqueados", "Gameplay & Audio": "Juego y sonido",
      "Sound Effects": "Efectos de sonido", "Sound Pack": "Paquete de sonidos",
      "Board Coordinates": "Coordenadas del tablero", "Piece Animations": "Animaciones de piezas",
      "Legal Move Dots": "Puntos de jugada legal", "Streamer Mode": "Modo Streamer",
      "Desktop Notifications": "Notificaciones de escritorio", "Show Owner Badge": "Mostrar insignia Owner",
      "Board Theme": "Tema del tablero", "Piece Set": "Estilo de piezas",
      "Shareable Theme Code": "Código de tema compartible",
      "Custom Arrow Colours (RMB)": "Colores de flechas (clic derecho)",
      "Custom Move Label Sounds": "Sonidos personalizados",
      "Rename Move Labels & Colours": "Renombrar etiquetas y colores",
      "Data & Reset": "Datos y reinicio", "Reset Puzzle Stats": "Reiniciar estadísticas de puzles",
      "Reset All Settings": "Restablecer ajustes", "Choose Profile Picture": "Elegir foto de perfil",
      "Download PNG": "Descargar PNG", "Copy Image": "Copiar imagen",
      "You Won!": "¡Has ganado!", "You Lost": "Has perdido", "Draw!": "¡Tablas!",
      "By Checkmate": "Por jaque mate", "By Resignation": "Por rendición",
      "By Timeout": "Por tiempo", "By Stalemate": "Por ahogado",
      "By Threefold": "Por triple repetición", "By Agreement": "Por acuerdo",
      "By Abandonment": "Por abandono", "Test": "Probar", "All": "Todo",
      "Unsolved": "Sin resolver", "Blunders": "Graves errores", "Mistakes": "Errores", "Misses": "Fallos",
      "Clear Fixed": "Limpiar resueltos", "Start Match": "Empezar partida",
      "Select Difficulty": "Elegir dificultad", "Play As": "Jugar como",
      "White": "Blancas", "Black": "Negras", "Random": "Aleatorio",
      "Rapid": "Rápida", "Blitz": "Blitz", "Bullet": "Bala", "Puzzle": "Puzle",
      "Pro Subscriber": "Suscriptor Pro", "Diamond Subscriber": "Suscriptor Diamond",
      "Player Profile": "Perfil del jugador", "Report Player": "Reportar jugador",
      "Online Lobby": "Sala en línea", "Find a match or share a room code.": "Busca partida o comparte un código.",
      "Learn from your Mistakes": "Aprende de tus errores",
      "FREE": "GRATIS", "OPEN": "ABIERTO", "FIXED": "RESUELTO", "UNLOCKED": "DESBLOQUEADO",
      "Notifications": "Notificaciones", "Clear": "Limpiar",
      "Changelogs": "Cambios", "Report a Bug": "Informar fallo",
      "Moves Covered": "Jugadas vistas", "Current Idea": "Idea actual",
      "Game Review": "Análisis", "Analysis": "Análisis"
    },
    "uz-UZ": {
      "Sign In": "Kirish", "Log In": "Kirish", "Sign Up": "Roʻyxatdan oʻtish", "Log Out": "Chiqish",
      "Create Account": "Akkaunt yaratish", "Save": "Saqlash", "Cancel": "Bekor", "Close": "Yopish",
      "Copy": "Nusxalash", "Apply": "Qoʻllash", "Refresh": "Yangilash", "Search": "Qidirish",
      "Post": "Joylashtirish", "Send": "Yuborish", "Delete": "Oʻchirish", "Reset": "Qaytarish",
      "Back": "Orqaga", "Next": "Keyingi", "Hint": "Maslahat", "Flip": "Aylantirish",
      "Undo": "Bekor", "Resign": "Taslim", "Rematch": "Revansh", "Draw": "Durang",
      "Starting Position": "Boshlangʻich holat", "Ready to Analyse": "Tahlilga tayyor",
      "Analyse Game": "Oʻyinni tahlil qilish", "Analyse This Game in PaperChess": "Ushbu oʻyinni PaperChessda tahlil qilish",
      "TOP ENGINE LINES (HOVER TO PREVIEW)": "ENG YAXSHI DVIGATEL YURISHLARI",
      "EVALUATION ADVANTAGE GRAPH": "USTUNLIK GRAFIGI",
      "Recent Games": "Oxirgi oʻyinlar", "Linked Accounts": "Ulangan akkauntlar",
      "Active Theme": "Faol mavzu", "Copy Code": "Kodni nusxalash", "Notes": "Qaydlar",
      "Change Password": "Parolni oʻzgartirish", "Update Password": "Parolni yangilash",
      "Incoming Requests": "Kelgan soʻrovlar", "Sent Requests": "Yuborilgan soʻrovlar",
      "Friends": "Doʻstlar", "Users": "Foydalanuvchilar", "Reports": "Shikoyatlar",
      "Blocked Players": "Bloklangan oʻyinchilar", "Gameplay & Audio": "Oʻyin va ovoz",
      "Sound Effects": "Ovoz effektlari", "Sound Pack": "Ovoz toʻplami",
      "Board Coordinates": "Doska koordinatalari", "Piece Animations": "Dona animatsiyalari",
      "Legal Move Dots": "Ruxsat etilgan yurishlar", "Streamer Mode": "Strimer rejimi",
      "Desktop Notifications": "Ish stoli bildirishnomalari", "Show Owner Badge": "Owner nishonini koʻrsatish",
      "Board Theme": "Doska mavzusi", "Piece Set": "Donalar uslubi",
      "Shareable Theme Code": "Ulashiladigan mavzu kodi",
      "Custom Arrow Colours (RMB)": "Oʻq ranglari (oʻng tugma)",
      "Custom Move Label Sounds": "Maxsus yurish ovozlari",
      "Rename Move Labels & Colours": "Yorliqlar va ranglarni tahrirlash",
      "Data & Reset": "Maʼlumot va tiklash", "Reset Puzzle Stats": "Boshqotirma statistikasini tiklash",
      "Reset All Settings": "Barcha sozlamalarni tiklash", "Choose Profile Picture": "Profil rasmini tanlash",
      "Download PNG": "PNG yuklab olish", "Copy Image": "Rasmni nusxalash",
      "You Won!": "Siz yutdingiz!", "You Lost": "Siz yutqazdingiz", "Draw!": "Durang!",
      "By Checkmate": "Mat bilan", "By Resignation": "Taslim boʻlish bilan",
      "By Timeout": "Vaqt tugashi bilan", "By Stalemate": "Pat bilan",
      "By Threefold": "Uch marta takrorlanish", "By Agreement": "Kelishuv bilan",
      "By Abandonment": "Oʻyindan chiqish bilan", "Test": "Sinash", "All": "Barchasi",
      "Unsolved": "Yechilmagan", "Blunders": "Qoʻpol xatolar", "Mistakes": "Xatolar", "Misses": "Oʻtkazilganlar",
      "Clear Fixed": "Hal qilinganlarni tozalash", "Start Match": "Oʻyinni boshlash",
      "Select Difficulty": "Qiyinlikni tanlash", "Play As": "Rang tanlash",
      "White": "Oqlar", "Black": "Qoralar", "Random": "Tasodifiy",
      "Rapid": "Tezkor", "Blitz": "Blits", "Bullet": "Oʻq", "Puzzle": "Boshqotirma",
      "Pro Subscriber": "Pro obunachi", "Diamond Subscriber": "Diamond obunachi",
      "Player Profile": "Oʻyinchi profili", "Report Player": "Oʻyinchidan shikoyat",
      "Online Lobby": "Onlayn zal", "Find a match or share a room code.": "Oʻyin toping yoki xona kodini ulashing.",
      "Learn from your Mistakes": "Xatolaringizdan oʻrganing",
      "FREE": "BEPUL", "OPEN": "OCHIQ", "FIXED": "TUZATILDI", "UNLOCKED": "OCHILDI",
      "Notifications": "Bildirishnomalar", "Clear": "Tozalash",
      "Changelogs": "Yangilanishlar", "Report a Bug": "Xato haqida xabar",
      "Moves Covered": "Koʻrilgan yurishlar", "Current Idea": "Hozirgi gʻoya",
      "Game Review": "Tahlil", "Analysis": "Tahlil"
    },
    "ga-IE": {
      "Sign In": "Logáil isteach", "Log In": "Logáil isteach", "Sign Up": "Cláraigh", "Log Out": "Logáil amach",
      "Create Account": "Cruthaigh cuntas", "Save": "Sábháil", "Cancel": "Cealaigh", "Close": "Dún",
      "Copy": "Cóipeáil", "Apply": "Cuir i bhfeidhm", "Refresh": "Athnuaigh", "Search": "Cuardaigh",
      "Post": "Postáil", "Send": "Seol", "Delete": "Scrios", "Reset": "Athshocraigh",
      "Back": "Siar", "Next": "Ar aghaidh", "Hint": "Leid", "Flip": "Smeach",
      "Undo": "Cealaigh", "Resign": "Géill", "Rematch": "Athimirt", "Draw": "Comhscór",
      "Starting Position": "Suíomh tosaigh", "Ready to Analyse": "Réidh le hAnailís",
      "Analyse Game": "Anailís ar an gCluiche", "Analyse This Game in PaperChess": "Déan anailís ar an gcluiche seo i PaperChess",
      "TOP ENGINE LINES (HOVER TO PREVIEW)": "NA LÍNTE IS FEARR ÓN INNEALL",
      "EVALUATION ADVANTAGE GRAPH": "GRAF AN BHUNTÁISTE",
      "Recent Games": "Cluichí le déanaí", "Linked Accounts": "Cuntais nasctha",
      "Active Theme": "Téama gníomhach", "Copy Code": "Cóipeáil cód", "Notes": "Nótaí",
      "Change Password": "Athraigh pasfhocal", "Update Password": "Nuashonraigh pasfhocal",
      "Incoming Requests": "Iarratais isteach", "Sent Requests": "Iarratais seolta",
      "Friends": "Cairde", "Users": "Úsáideoirí", "Reports": "Tuairiscí",
      "Blocked Players": "Imreoirí bactha", "Gameplay & Audio": "Imirt & Fuaim",
      "Sound Effects": "Maisíochtaí fuaime", "Sound Pack": "Pacáiste fuaime",
      "Board Coordinates": "Comhordanáidí an chláir", "Piece Animations": "Beochana píosaí",
      "Legal Move Dots": "Poncanna bogtha dlíthiúla", "Streamer Mode": "Mód Sruthaithe",
      "Desktop Notifications": "Fógraí deisce", "Show Owner Badge": "Taispeáin suaitheantas Owner",
      "Board Theme": "Téama an chláir", "Piece Set": "Tacar píosaí",
      "Shareable Theme Code": "Cód téama inroinnte",
      "Custom Arrow Colours (RMB)": "Dathanna saigheada saincheaptha",
      "Custom Move Label Sounds": "Fuaimeanna lipéid saincheaptha",
      "Rename Move Labels & Colours": "Athainmnigh lipéid & dathanna",
      "Data & Reset": "Sonraí & Athshocrú", "Reset Puzzle Stats": "Athshocraigh staitisticí puzal",
      "Reset All Settings": "Athshocraigh gach socrú", "Choose Profile Picture": "Roghnaigh pictiúr próifíle",
      "Download PNG": "Íoslódáil PNG", "Copy Image": "Cóipeáil íomhá",
      "You Won!": "Bhuaigh tú!", "You Lost": "Chaill tú", "Draw!": "Comhscór!",
      "By Checkmate": "Le marbhsháinn", "By Resignation": "Le géilleadh",
      "By Timeout": "Le ham caite", "By Stalemate": "Le leamhsháinn",
      "By Threefold": "Le hathrá faoi thrí", "By Agreement": "Le comhaontú",
      "By Abandonment": "Le tréigean", "Test": "Tástáil", "All": "Uile",
      "Unsolved": "Gan réiteach", "Blunders": "Botúin mhóra", "Mistakes": "Botúin", "Misses": "Caillte",
      "Clear Fixed": "Glan réitithe", "Start Match": "Tosaigh cluiche",
      "Select Difficulty": "Roghnaigh deacracht", "Play As": "Imir mar",
      "White": "Bán", "Black": "Dubh", "Random": "Randamach",
      "Rapid": "Tapa", "Blitz": "Blits", "Bullet": "Urchar", "Puzzle": "Puzal",
      "Pro Subscriber": "Síntiúsóir Pro", "Diamond Subscriber": "Síntiúsóir Diamond",
      "Player Profile": "Próifíl an Imreora", "Report Player": "Tuairiscigh imreoir",
      "Online Lobby": "Stocaireacht ar líne", "Find a match or share a room code.": "Aimsigh cluiche nó roinn cód seomra.",
      "Learn from your Mistakes": "Foghlaim ó do bhotúin",
      "FREE": "SAOR IN AISCE", "OPEN": "OSCAILTE", "FIXED": "RÉITITHE", "UNLOCKED": "DÍGHLAILTE",
      "Notifications": "Fógraí", "Clear": "Glan",
      "Changelogs": "Logaí Athraithe", "Report a Bug": "Tuairiscigh Fabht",
      "Moves Covered": "Bogtha clúdaithe", "Current Idea": "Smaoineamh reatha",
      "Game Review": "Anailís", "Analysis": "Anailís"
    },
    "gd-GB": {
      "Sign In": "Log a-steach", "Log In": "Log a-steach", "Sign Up": "Clàraich", "Log Out": "Log a-mach",
      "Create Account": "Cruthaich cunntas", "Save": "Sàbhail", "Cancel": "Sguir dheth", "Close": "Dùin",
      "Copy": "Dèan lethbhreac", "Apply": "Cuir an sàs", "Refresh": "Ath-ùraich", "Search": "Lorg",
      "Post": "Postaich", "Send": "Cuir", "Delete": "Sguab às", "Reset": "Ath-shuidhich",
      "Back": "Air ais", "Next": "Air adhart", "Hint": "Sanas", "Flip": "Tionndaidh",
      "Undo": "Neo-dhèan", "Resign": "Gabh seachad", "Rematch": "Geama eile", "Draw": "Co-ionann",
      "Starting Position": "Suidheachadh tòiseachaidh", "Ready to Analyse": "Deiseil airson Mion-sgrùdaidh",
      "Analyse Game": "Mion-sgrùd an Geama", "Analyse This Game in PaperChess": "Mion-sgrùd an geama seo ann am PaperChess",
      "TOP ENGINE LINES (HOVER TO PREVIEW)": "NA LOIDHNICHEAN AS FHEÀRR ON EINNSEAN",
      "EVALUATION ADVANTAGE GRAPH": "GRAF A' BHUANNACHD",
      "Recent Games": "Geamannan o chionn ghoirid", "Linked Accounts": "Cunntasan ceangailte",
      "Active Theme": "Cuspair gnìomhach", "Copy Code": "Dèan lethbhreac den chòd", "Notes": "Nòtaichean",
      "Change Password": "Atharraich facal-faire", "Update Password": "Ùraich facal-faire",
      "Incoming Requests": "Iarrtasan a-steach", "Sent Requests": "Iarrtasan air an cur",
      "Friends": "Caraidean", "Users": "Cleachdaichean", "Reports": "Aithisgean",
      "Blocked Players": "Cluicheadairean air am bacadh", "Gameplay & Audio": "Cluich & Fuaim",
      "Sound Effects": "Buaidhean fuaime", "Sound Pack": "Pasgan fuaime",
      "Board Coordinates": "Co-chomharran a' bhùird", "Piece Animations": "Beòthachaidhean pìosan",
      "Legal Move Dots": "Puincean gluasad laghail", "Streamer Mode": "Modh Sruthadh",
      "Desktop Notifications": "Brathan deasg", "Show Owner Badge": "Seall bràiste Owner",
      "Board Theme": "Cuspair a' bhùird", "Piece Set": "Seata phìosan",
      "Shareable Theme Code": "Còd cuspair ri roinn",
      "Custom Arrow Colours (RMB)": "Dathan saighead gnàthaichte",
      "Custom Move Label Sounds": "Fuaimean leubail gnàthaichte",
      "Rename Move Labels & Colours": "Ath-ainmich leubailean & dathan",
      "Data & Reset": "Dàta & Ath-shuidheachadh", "Reset Puzzle Stats": "Ath-shuidhich staitistig",
      "Reset All Settings": "Ath-shuidhich a h-uile roghainn", "Choose Profile Picture": "Tagh dealbh pròifil",
      "Download PNG": "Luchdaich sìos PNG", "Copy Image": "Dèan lethbhreac den dealbh",
      "You Won!": "Bhuannaich thu!", "You Lost": "Chaill thu", "Draw!": "Co-ionann!",
      "By Checkmate": "Le marbh-shàth", "By Resignation": "Le gabhail seachad",
      "By Timeout": "Le àm seachad", "By Stalemate": "Le stad-shàth",
      "By Threefold": "Le ath-aithris trì tursan", "By Agreement": "Le aonta",
      "By Abandonment": "Le trèigsinn", "Test": "Deuchainn", "All": "Uile",
      "Unsolved": "Gun fhuasgladh", "Blunders": "Mòr-mhearachdan", "Mistakes": "Mearachdan", "Misses": "Caillte",
      "Clear Fixed": "Glan air am fuasgladh", "Start Match": "Tòisich geama",
      "Select Difficulty": "Tagh duilgheadas", "Play As": "Cluich mar",
      "White": "Geal", "Black": "Dubh", "Random": "Air thuaiream",
      "Rapid": "Luath", "Blitz": "Blits", "Bullet": "Peilear", "Puzzle": "Tòimhseachan",
      "Pro Subscriber": "Ball Pro", "Diamond Subscriber": "Ball Diamond",
      "Player Profile": "Pròifil a' Chluicheadair", "Report Player": "Dèan aithris air cluicheadair",
      "Online Lobby": "Lòbaidh air loidhne", "Find a match or share a room code.": "Lorg geama no roinn còd seòmair.",
      "Learn from your Mistakes": "Ionnsaich bho do mhearachdan",
      "FREE": "AN-ASGAIDH", "OPEN": "FOSGAILTE", "FIXED": "AIR A CHÀRADH", "UNLOCKED": "AIR FHUASGLADH",
      "Notifications": "Brathan", "Clear": "Glan",
      "Changelogs": "Clàran Atharrachaidh", "Report a Bug": "Dèan aithris air mearachd",
      "Moves Covered": "Gluasadan còmhdaichte", "Current Idea": "Beachd làithreach",
      "Game Review": "Mion-sgrùdadh", "Analysis": "Mion-sgrùdadh"
    }
  };

  const LEARN_PHRASES = {
    "es-ES": {
      "Opening": "Apertura", "Core Tactics": "Tácticas clave", "Endgames": "Finales",
      "Main Line": "Línea principal", "In progress": "En curso",
      "Next Step →": "Siguiente paso →", "Next Lesson →": "Siguiente lección →",
      "Lesson Coach": "Coach de lecciones", "Pick a lesson and let's dive in!": "¡Elige una lección y empezamos!",
      "Lesson Complete! 🎉": "¡Lección completada! 🎉", "Line Complete!": "¡Línea completada!", "Completed!": "¡Completada!",
      "Demonstrating…": "Demostrando…",
      "Tactic": "Táctica", "Mate": "Mate", "Endgame": "Final", "Strategy": "Estrategia",
      "Structure": "Estructura", "Habit": "Hábito", "Rating": "Nivel",
      "Scandinavian Defence": "Defensa Escandinava",
      "Immediate central challenge vs 1. e4 with tempo.": "Desafío central inmediato contra 1. e4 con tiempo.",
      "Englund Gambit Trap": "Trampa del Gambito Englund",
      "Play 1… e5 against 1. d4 and arm the b4/b2 trap.": "Juega 1… e5 contra 1. d4 y prepara la trampa b4/b2.",
      "Bird's / Paper System": "Sistema Bird / Paper",
      "Bord & PaperBot's signature 1. f4 kingside clamp.": "El clásico cierre 1. f4 en el flanco de rey de PaperBot.",
      "Pins & Skewers": "Clavadas y enfiladas",
      "Freeze defenders to their king and win material for free.": "Inmoviliza defensores contra su rey y gana material gratis.",
      "Knight & Royal Forks": "Dobles de caballo y reales",
      "Attack king and rook simultaneously with one knight hop.": "Ataca rey y torre a la vez con un solo salto de caballo.",
      "Back-Rank Decoy & Mate": "Atracción y mate del pasillo",
      "Use a queen sacrifice to deflect the sole defender.": "Sacrifica la dama para desviar al único defensor.",
      "Pawn Opposition Endgame": "Final de oposición de peones",
      "Lead with your king to escort the pawn cleanly.": "Lidera con tu rey para escoltar al peón hasta la corona.",
      "Rook Box Checkmate": "Mate con caja de torre",
      "Trap the king on the edge and deliver the back-rank mate.": "Encierra al rey en el borde y remata en la última fila.",
      "Italian Game (Giuoco Piano)": "Apertura Italiana (Giuoco Piano)",
      "Classical rapid development and central d4 breakthrough.": "Desarrollo rápido clásico y ruptura central con d4.",
      "London System": "Sistema Londres",
      "Rock-solid pyramid setup playable against almost anything.": "Pirámide sólida jugable contra casi cualquier respuesta.",
      "Fried Liver Attack": "Ataque Fegatello (Hígado Frito)",
      "Classic knight sacrifice blasting open the king on f7.": "Clásico sacrificio de caballo reventando f7.",
      "Queen's Gambit": "Gambito de Dama",
      "Offer a wing pawn to dominate the center from move 2.": "Ofrece un peón lateral para dominar el centro desde la jugada 2.",
      "Legal's Queen Sacrifice": "Sacrificio de dama de Légal",
      "Give up your queen and force a brutal 2-move mate.": "Entrega la dama y fuerza un mate brutal en 2 jugadas.",
      "Morphy's Opera Sacrifice": "Sacrificio de la Ópera de Morphy",
      "The most iconic queen sacrifice finish in chess history.": "El sacrificio de dama más icónico de la historia.",
      "Smothered Corner Mate": "Mate de la coz en la esquina",
      "When the enemy king is boxed in by its own pieces.": "Cuando el rey rival queda atrapado por sus propias piezas.",
      "Arabian Mate Pattern": "Patrón de mate árabe",
      "Knight guards the rook and cuts off the corner escape.": "El caballo protege la torre y corta la huida.",
      "Queen Kiss Checkmate": "Mate del beso de la dama",
      "Walk your queen right next to the king backed by yours.": "Acerca tu dama al rey enemigo protegida por el tuyo.",
      "Passed Pawn Promotion": "Coronación de peón pasado",
      "March the final rank and promote cleanly into a Queen.": "Avanza hasta la última fila y corona dama.",
      "Sicilian Defence (Open)": "Defensa Siciliana (Abierta)",
      "The sharpest, most ambitious reply to 1. e4.": "La respuesta más agresiva y ambiciosa contra 1. e4.",
      "Caro-Kann Defence": "Defensa Caro-Kann",
      "Rock-solid structure that frees the light-squared bishop.": "Estructura muy sólida que libera el alfil de casillas claras.",
      "Ruy Lopez (Spanish)": "Ruy López (Española)",
      "Timeless grandmaster opening pressuring the e5 knight.": "Apertura clásica de grandes maestros presionando e5.",
      "French Defence (Advance)": "Defensa Francesa (Avance)",
      "Fight back against White's pawn chain with … c5.": "Golpea la cadena de peones blanca con … c5.",
      "Stafford Gambit Trap": "Trampa del Gambito Stafford",
      "Dangerous blitz gambit punishing greedy Bg5 players.": "Peligroso gambito de blitz contra jugadores codiciosos.",
      "Alien Gambit (Witty Alien)": "Gambito Alienígena (Witty Alien)",
      "Sacrifice the knight on f7 against the Caro-Kann for pure cosmic chaos!": "Sacrifica el caballo en f7 contra la Caro-Kann para puro caos cósmico.",
      "Scholar's Mate Trap": "Trampa del mate pastor",
      "The classic 4-move mate—learn it so you spot and stop it.": "El clásico mate en 4: apréndelo para frenarlo.",
      "Fool's Mate (2 Moves)": "Mate del loco (2 jugadas)",
      "The fastest possible checkmate in chess history.": "El jaque mate más rápido posible en ajedrez.",
      "Double Rook Corridor": "Pasillo de doble torre",
      "Overload the back rank using two rooks on one file.": "Sobrecarga la última fila con dos torres en columna.",
      "Classic Back-Rank Sac": "Sacrificio clásico del pasillo",
      "Queen sacrifice on e8 clears the path for your rook.": "Sacrificio de dama en e8 que despeja la torre.",
      "Promote with Check": "Coronación con jaque",
      "Promote right into check to steal tempo in the endgame.": "Corona dando jaque para ganar tiempo en el final.",
      "Rook Corner Finish": "Remate con torre en esquina",
      "Use your king to trap theirs, then swing the rook home.": "Usa tu rey para encerrar al rival y remata con torre.",
      "Back-Rank Queen Mate": "Mate de dama en la última fila",
      "Punish a king trapped behind three unmoved pawns.": "Castiga al rey encerrado tras sus tres peones.",
      "♟ Goal of Chess": "♟ Objetivo del ajedrez",
      "🧩 Piece Values & Moves": "🧩 Valor y movimiento de piezas",
      "🏰 Castling (O-O / O-O-O)": "🏰 Enroque (O-O / O-O-O)",
      "⚡ En Passant": "⚡ Captura al paso",
      "👑 Pawn Promotion": "👑 Coronación de peón",
      "½ Draws": "½ Tablas",
      "📝 Algebraic Notation": "📝 Notación algebraica",
      "The Opera Game": "La Partida de la Ópera",
      "The Immortal Game": "La Partida Inmortal",
      "The Evergreen Game": "La Siempreviva"
    },
    "uz-UZ": {
      "Opening": "Debyut", "Core Tactics": "Asosiy taktika", "Endgames": "Endshpil",
      "Main Line": "Asosiy variant", "In progress": "Jarayonda",
      "Next Step →": "Keyingi qadam →", "Next Lesson →": "Keyingi dars →",
      "Lesson Coach": "Dars murabbiyi", "Pick a lesson and let's dive in!": "Darsni tanlang va boshlaymiz!",
      "Lesson Complete! 🎉": "Dars tugadi! 🎉", "Line Complete!": "Variant tugadi!", "Completed!": "Yakunlandi!",
      "Demonstrating…": "Koʻrsatilmoqda…",
      "Tactic": "Taktika", "Mate": "Mat", "Endgame": "Endshpil", "Strategy": "Strategiya",
      "Structure": "Tuzilma", "Habit": "Odat", "Rating": "Reyting",
      "Scandinavian Defence": "Skandinaviya himoyasi",
      "Immediate central challenge vs 1. e4 with tempo.": "1. e4 ga qarshi darhol markazga temp bilan hujum.",
      "Englund Gambit Trap": "Englund gambiti tuzogʻi",
      "Play 1… e5 against 1. d4 and arm the b4/b2 trap.": "1. d4 ga qarshi 1… e5 oʻynab, b4/b2 tuzogʻini quring.",
      "Bird's / Paper System": "Bird / Paper tizimi",
      "Bord & PaperBot's signature 1. f4 kingside clamp.": "Bord va PaperBotning mashhur 1. f4 shoh qanoti qamali.",
      "Pins & Skewers": "Bogʻlash va shish",
      "Freeze defenders to their king and win material for free.": "Himoyachilarni shohiga bogʻlab, bepul dona yuting.",
      "Knight & Royal Forks": "Ot va qirollik sanchqilari",
      "Attack king and rook simultaneously with one knight hop.": "Bitta ot sakrashi bilan shoh va ruxga birga hujum qiling.",
      "Back-Rank Decoy & Mate": "Oxirgi qator mati",
      "Use a queen sacrifice to deflect the sole defender.": "Yagona himoyachini chalgʻitish uchun farzinni qurbon qiling.",
      "Pawn Opposition Endgame": "Piyoda oppozitsiyasi",
      "Lead with your king to escort the pawn cleanly.": "Piyodani bemalol olib oʻtish uchun shohingizni oldinga chiqaring.",
      "Rook Box Checkmate": "Rux qutisi mati",
      "Trap the king on the edge and deliver the back-rank mate.": "Shohni chetga qamab, oxirgi qator matini qoʻying.",
      "Italian Game (Giuoco Piano)": "Italyan partiyasi",
      "Classical rapid development and central d4 breakthrough.": "Tez klassik rivojlanish va markazda d4 yorib oʻtishi.",
      "London System": "London tizimi",
      "Rock-solid pyramid setup playable against almost anything.": "Deyarli hamma narsaga qarshi mustahkam piramida tuzilishi.",
      "Fried Liver Attack": "Fried Liver hujumi",
      "Classic knight sacrifice blasting open the king on f7.": "f7 dagi shohni yorib tashlaydigan klassik ot qurbonligi.",
      "Queen's Gambit": "Farzin gambiti",
      "Offer a wing pawn to dominate the center from move 2.": "2-yurishdan markazni egallash uchun qanot piyodasini taklif qiling.",
      "Legal's Queen Sacrifice": "Legal farzin qurbonligi",
      "Give up your queen and force a brutal 2-move mate.": "Farzinni berib, 2 yurishda majburiy mat qoʻying.",
      "Morphy's Opera Sacrifice": "Morfi opera qurbonligi",
      "The most iconic queen sacrifice finish in chess history.": "Shaxmat tarixidagi eng mashhur farzin qurbonligi yakuni.",
      "Smothered Corner Mate": "Burchakdagi boʻgʻma mat",
      "When the enemy king is boxed in by its own pieces.": "Raqib shohi oʻz donalari orasida qamalib qolganda.",
      "Arabian Mate Pattern": "Arab mati",
      "Knight guards the rook and cuts off the corner escape.": "Ot ruxni qoʻriqlab, burchakdan qochish yoʻlini yopadi.",
      "Queen Kiss Checkmate": "Farzin boʻsasi mati",
      "Walk your queen right next to the king backed by yours.": "Oʻz shohingiz yordamida farzinni raqib shohi yoniga olib boring.",
      "Passed Pawn Promotion": "Oʻtuvchi piyoda chiqishi",
      "March the final rank and promote cleanly into a Queen.": "Oxirgi qatorga yetib borib, farzinga aylantiring.",
      "Sicilian Defence (Open)": "Sitsiliya himoyasi (Ochiq)",
      "The sharpest, most ambitious reply to 1. e4.": "1. e4 ga qarshi eng keskin va jasur javob.",
      "Caro-Kann Defence": "Karo-Kann himoyasi",
      "Rock-solid structure that frees the light-squared bishop.": "Oq katakli filni ochadigan oʻta mustahkam tuzilma.",
      "Ruy Lopez (Spanish)": "Ruy Lopes (Ispan)",
      "Timeless grandmaster opening pressuring the e5 knight.": "e5 dagi otga bosim oʻtkazadigan klassik grossmeyster debyuti.",
      "French Defence (Advance)": "Fransuz himoyasi",
      "Fight back against White's pawn chain with … c5.": "Oqlarning piyoda zanjiriga … c5 bilan qarshi hujum qiling.",
      "Stafford Gambit Trap": "Stafford gambiti tuzogʻi",
      "Dangerous blitz gambit punishing greedy Bg5 players.": "Ochkoʻz Bg5 oʻyinchilarini jazolaydigan xavfli blits gambiti.",
      "Alien Gambit (Witty Alien)": "Alien gambiti",
      "Sacrifice the knight on f7 against the Caro-Kann for pure cosmic chaos!": "Karo-Kannga qarshi f7 da otni qurbon qilib, haqiqiy kosmik tartibsizlik yarating!",
      "Scholar's Mate Trap": "Bolalar mati tuzogʻi",
      "The classic 4-move mate—learn it so you spot and stop it.": "Klassik 4 yurishlik mat — uni payqash va toʻxtatish uchun oʻrganing.",
      "Fool's Mate (2 Moves)": "Eng tez mat (2 yurish)",
      "The fastest possible checkmate in chess history.": "Shaxmat tarixidagi eng tez mat.",
      "Double Rook Corridor": "Qoʻsh rux yoʻlagi",
      "Overload the back rank using two rooks on one file.": "Bitta vertikalda ikkita rux bilan oxirgi qatorni ortiqcha yuklang.",
      "Classic Back-Rank Sac": "Oxirgi qator qurbonligi",
      "Queen sacrifice on e8 clears the path for your rook.": "e8 dagi farzin qurbonligi rux uchun yoʻlni ochadi.",
      "Promote with Check": "Shoh bilan piyoda chiqarish",
      "Promote right into check to steal tempo in the endgame.": "Endshpilda temp yutish uchun darhol shoh bilan aylantiring.",
      "Rook Corner Finish": "Rux burchak mati",
      "Use your king to trap theirs, then swing the rook home.": "Shohingiz bilan raqibni qamab, rux bilan mat qoʻying.",
      "Back-Rank Queen Mate": "Farzin oxirgi qator mati",
      "Punish a king trapped behind three unmoved pawns.": "Uchta qimirlamagan piyoda ortida qolgan shohni jazolang.",
      "♟ Goal of Chess": "♟ Shaxmat maqsadi",
      "🧩 Piece Values & Moves": "🧩 Donalar qiymati va yurishi",
      "🏰 Castling (O-O / O-O-O)": "🏰 Rokirovka (O-O / O-O-O)",
      "⚡ En Passant": "⚡ Yoʻlda urish (En Passant)",
      "👑 Pawn Promotion": "👑 Piyodani aylantirish",
      "½ Draws": "½ Durang",
      "📝 Algebraic Notation": "📝 Algebraik yozuv",
      "The Opera Game": "Opera oʻyini",
      "The Immortal Game": "Oʻlmas oʻyin",
      "The Evergreen Game": "Doimiy yashil oʻyin"
    },
    "ga-IE": {
      "Opening": "Oscailt", "Core Tactics": "Príomhbheartaíocht", "Endgames": "Críochchluichí",
      "Main Line": "Príomhlíne", "In progress": "Ar siúl",
      "Next Step →": "An chéad chéim →", "Next Lesson →": "An chéad cheacht →",
      "Lesson Coach": "Cóitseálaí Ceachta", "Pick a lesson and let's dive in!": "Roghnaigh ceacht agus tosaímis!",
      "Lesson Complete! 🎉": "Ceacht Críochnaithe! 🎉", "Line Complete!": "Líne Críochnaithe!", "Completed!": "Críochnaithe!",
      "Demonstrating…": "Ag taispeáint…",
      "Tactic": "Beartaíocht", "Mate": "Marbhsháinn", "Endgame": "Críochchluiche", "Strategy": "Straitéis",
      "Structure": "Struchtúr", "Habit": "Nós", "Rating": "Rátáil",
      "Scandinavian Defence": "Cosaint Lochlannach",
      "Immediate central challenge vs 1. e4 with tempo.": "Dúshlán láithreach lárnach in aghaidh 1. e4 le luas.",
      "Englund Gambit Trap": "Gaiste Gaimbit Englund",
      "Play 1… e5 against 1. d4 and arm the b4/b2 trap.": "Imir 1… e5 in aghaidh 1. d4 agus ullmhaigh gaiste b4/b2.",
      "Bird's / Paper System": "Córas Bird / Paper",
      "Bord & PaperBot's signature 1. f4 kingside clamp.": "Teanntán sínithe 1. f4 Bord & PaperBot ar thaobh an rí.",
      "Pins & Skewers": "Bioranna & Sceabha",
      "Freeze defenders to their king and win material for free.": "Reoigh cosantóirí lena rí agus buaigh píosaí saor in aisce.",
      "Knight & Royal Forks": "Gabhláin Ridire & Ríoga",
      "Attack king and rook simultaneously with one knight hop.": "Ionsaigh rí agus caisleán le chéile le léim ridire amháin.",
      "Back-Rank Decoy & Mate": "Mealladh & Marbhsháinn Cúil",
      "Use a queen sacrifice to deflect the sole defender.": "Íobair an bhanríon chun an t-aon chosantóir a atreorú.",
      "Pawn Opposition Endgame": "Críochchluiche Freasúra Ceithearnaigh",
      "Lead with your king to escort the pawn cleanly.": "Stiúir le do rí chun an ceithearnach a thionlacan go slán.",
      "Rook Box Checkmate": "Marbhsháinn Bosca Caisleáin",
      "Trap the king on the edge and deliver the back-rank mate.": "Gaistigh an rí ar an imeall agus tabhair marbhsháinn cúil.",
      "Italian Game (Giuoco Piano)": "Cluiche Iodálach",
      "Classical rapid development and central d4 breakthrough.": "Forbairt thapa chlasaiceach agus briseadh trí lár d4.",
      "London System": "Córas Londan",
      "Rock-solid pyramid setup playable against almost anything.": "Socrú pirimide láidir in aghaidh beagnach gach rud.",
      "Fried Liver Attack": "Ionsaí an Ae Friochta",
      "Classic knight sacrifice blasting open the king on f7.": "Íobairt ridire chlasaiceach ag pléascadh an rí ar f7.",
      "Queen's Gambit": "Gaimbit na Banríona",
      "Offer a wing pawn to dominate the center from move 2.": "Tairg ceithearnach cliatháin chun an lár a ghabháil ó bhog 2.",
      "Legal's Queen Sacrifice": "Íobairt Banríona Légal",
      "Give up your queen and force a brutal 2-move mate.": "Tabhair suas do bhanríon le haghaidh marbhsháinn i 2 bhogadh.",
      "Morphy's Opera Sacrifice": "Íobairt Ceoldráma Morphy",
      "The most iconic queen sacrifice finish in chess history.": "An críoch íobairt banríona is cáiliúla i stair na fichille.",
      "Smothered Corner Mate": "Marbhsháinn Tachtaithe sa Chúinne",
      "When the enemy king is boxed in by its own pieces.": "Nuair atá rí an namhad gaistithe ag a phíosaí féin.",
      "Arabian Mate Pattern": "Patrún Marbhsháinn Arabach",
      "Knight guards the rook and cuts off the corner escape.": "Cosnaíonn an ridire an caisleán agus dúnann an cúinne.",
      "Queen Kiss Checkmate": "Marbhsháinn Póg na Banríona",
      "Walk your queen right next to the king backed by yours.": "Siúil do bhanríon in aice leis an rí le tacaíocht ó do rí féin.",
      "Passed Pawn Promotion": "Ardú Ceithearnaigh Pasáilte",
      "March the final rank and promote cleanly into a Queen.": "Máirseáil go dtí an líne dheireanach agus ardaigh go Banríon.",
      "Sicilian Defence (Open)": "Cosaint Sicileach (Oscailte)",
      "The sharpest, most ambitious reply to 1. e4.": "An freagra is géire agus is uaillmhianaí ar 1. e4.",
      "Caro-Kann Defence": "Cosaint Caro-Kann",
      "Rock-solid structure that frees the light-squared bishop.": "Struchtúr láidir a shaorann an t-easpag geal.",
      "Ruy Lopez (Spanish)": "Ruy López (Spáinneach)",
      "Timeless grandmaster opening pressuring the e5 knight.": "Oscailt chlasaiceach máistrí ag brú ar ridire e5.",
      "French Defence (Advance)": "Cosaint Fhrancach",
      "Fight back against White's pawn chain with … c5.": "Troid siar in aghaidh slabhra ceithearnaigh an Bháin le … c5.",
      "Stafford Gambit Trap": "Gaiste Gaimbit Stafford",
      "Dangerous blitz gambit punishing greedy Bg5 players.": "Gaimbit chontúirteach blits in aghaidh imreoirí santacha Bg5.",
      "Alien Gambit (Witty Alien)": "Gaimbit Eachtránach",
      "Sacrifice the knight on f7 against the Caro-Kann for pure cosmic chaos!": "Íobair an ridire ar f7 in aghaidh Caro-Kann le haghaidh cíor thuathail chosmaigh!",
      "Scholar's Mate Trap": "Gaiste na Scoláirí",
      "The classic 4-move mate—learn it so you spot and stop it.": "An marbhsháinn clasaiceach 4 bhogadh — foghlaim é chun é a stopadh.",
      "Fool's Mate (2 Moves)": "Marbhsháinn an Amadáin",
      "The fastest possible checkmate in chess history.": "An marbhsháinn is tapúla i stair na fichille.",
      "Double Rook Corridor": "Conair Dhá Chaisleán",
      "Overload the back rank using two rooks on one file.": "Ró-ualaigh an líne chúil le dhá chaisleán ar aon cholún amháin.",
      "Classic Back-Rank Sac": "Íobairt Chlasaiceach Cúil",
      "Queen sacrifice on e8 clears the path for your rook.": "Glanann íobairt banríona ar e8 an cosán do do chaisleán.",
      "Promote with Check": "Ardaigh le Sáinn",
      "Promote right into check to steal tempo in the endgame.": "Ardaigh díreach isteach i sáinn chun luas a ghoid sa chríochchluiche.",
      "Rook Corner Finish": "Críoch Caisleáin sa Chúinne",
      "Use your king to trap theirs, then swing the rook home.": "Úsáid do rí chun a rí a ghaistiú agus críochnaigh leis an gcaisleán.",
      "Back-Rank Queen Mate": "Marbhsháinn Banríona Cúil",
      "Punish a king trapped behind three unmoved pawns.": "Cuir pionós ar rí atá gaistithe taobh thiar de thrí cheithearnach.",
      "♟ Goal of Chess": "♟ Aidhm na Fichille",
      "🧩 Piece Values & Moves": "🧩 Luach & Bogtha na bPíosaí",
      "🏰 Castling (O-O / O-O-O)": "🏰 Caisleánú (O-O / O-O-O)",
      "⚡ En Passant": "⚡ En Passant",
      "👑 Pawn Promotion": "👑 Ardú Ceithearnaigh",
      "½ Draws": "½ Comhscór",
      "📝 Algebraic Notation": "📝 Nodaireacht Ailgéabrach",
      "The Opera Game": "Cluiche an Cheoldráma",
      "The Immortal Game": "An Cluiche Neamhbhásmhar",
      "The Evergreen Game": "An Cluiche Síorghlas"
    },
    "gd-GB": {
      "Opening": "Fosgladh", "Core Tactics": "Prìomh Ro-innleachd", "Endgames": "Geamannan Deireadh",
      "Main Line": "Prìomh Loidhne", "In progress": "A' dol air adhart",
      "Next Step →": "An ath cheum →", "Next Lesson →": "An ath leasan →",
      "Lesson Coach": "Coidse Leasain", "Pick a lesson and let's dive in!": "Tagh leasan agus tòisicheamaid!",
      "Lesson Complete! 🎉": "Leasan Deiseil! 🎉", "Line Complete!": "Loidhne Deiseil!", "Completed!": "Deiseil!",
      "Demonstrating…": "A' sealltainn…",
      "Tactic": "Innleachd", "Mate": "Marbh-shàth", "Endgame": "Deireadh", "Strategy": "Ro-innleachd",
      "Structure": "Structar", "Habit": "Cleachdadh", "Rating": "Rangachadh",
      "Scandinavian Defence": "Dìon Lochlannach",
      "Immediate central challenge vs 1. e4 with tempo.": "Dùbhlan sa mheadhan an aghaidh 1. e4 le luaths.",
      "Englund Gambit Trap": "Ribe Gaimbit Englund",
      "Play 1… e5 against 1. d4 and arm the b4/b2 trap.": "Cluich 1… e5 an aghaidh 1. d4 agus ullaich ribe b4/b2.",
      "Bird's / Paper System": "Siostam Bird / Paper",
      "Bord & PaperBot's signature 1. f4 kingside clamp.": "Teannadh sònraichte 1. f4 Bord & PaperBot air taobh an rìgh.",
      "Pins & Skewers": "Prìnichean & Sgiùran",
      "Freeze defenders to their king and win material for free.": "Reòdh luchd-dìon dhan rìgh aca agus buannaich pìosan an-asgaidh.",
      "Knight & Royal Forks": "Gabhlaichean Ridire & Rìoghail",
      "Attack king and rook simultaneously with one knight hop.": "Thoir ionnsaigh air rìgh is caisteal còmhla le aon leum ridire.",
      "Back-Rank Decoy & Mate": "Marbh-shàth Sàth Cùil",
      "Use a queen sacrifice to deflect the sole defender.": "Ìobair a' bànrigh gus an aon neach-dìon a thionndadh air falbh.",
      "Pawn Opposition Endgame": "Geama Deireadh Pàin",
      "Lead with your king to escort the pawn cleanly.": "Stiùir le do rìgh gus am pàn a thoirt air adhart gu sàbhailte.",
      "Rook Box Checkmate": "Marbh-shàth Bogsa Caisteil",
      "Trap the king on the edge and deliver the back-rank mate.": "Glac an rìgh air an oir agus thoir marbh-shàth cùil.",
      "Italian Game (Giuoco Piano)": "Geama Eadailteach",
      "Classical rapid development and central d4 breakthrough.": "Leasachadh luath clasaigeach agus briseadh d4 sa mheadhan.",
      "London System": "Siostam Lunnainn",
      "Rock-solid pyramid setup playable against almost anything.": "Suidheachadh pioramaid làidir an aghaidh cha mhòr rud sam bith.",
      "Fried Liver Attack": "Ionnsaigh Grùthan Frigte",
      "Classic knight sacrifice blasting open the king on f7.": "Ìobairt ridire chlasaigeach a' fosgladh an rìgh air f7.",
      "Queen's Gambit": "Gaimbit na Bànrigh",
      "Offer a wing pawn to dominate the center from move 2.": "Tairg pàn cliathaich gus am meadhan a ghlacadh bho ghluasad 2.",
      "Legal's Queen Sacrifice": "Ìobairt Bànrigh Légal",
      "Give up your queen and force a brutal 2-move mate.": "Leig seachad do bànrigh airson marbh-shàth ann an 2 ghluasad.",
      "Morphy's Opera Sacrifice": "Ìobairt Opara Morphy",
      "The most iconic queen sacrifice finish in chess history.": "An crìoch ìobairt bànrigh as ainmeile ann an eachdraidh.",
      "Smothered Corner Mate": "Marbh-shàth Tachta san Oisean",
      "When the enemy king is boxed in by its own pieces.": "Nuair a tha rìgh an nàmhaid glaiste le a phìosan fhèin.",
      "Arabian Mate Pattern": "Pàtran Marbh-shàth Arabach",
      "Knight guards the rook and cuts off the corner escape.": "Bidh an ridire a' dìon a' chaisteil agus a' dùnadh an oisein.",
      "Queen Kiss Checkmate": "Marbh-shàth Pòg na Bànrigh",
      "Walk your queen right next to the king backed by yours.": "Coisich do bànrigh ri taobh an rìgh le taic bho do rìgh fhèin.",
      "Passed Pawn Promotion": "Àrdachadh Pàin",
      "March the final rank and promote cleanly into a Queen.": "Ruig an t-sreath mu dheireadh agus àrdaich gu Bànrigh.",
      "Sicilian Defence (Open)": "Dìon Sicileach (Fosgailte)",
      "The sharpest, most ambitious reply to 1. e4.": "Am freagairt as gèire agus as àrd-amasaiche do 1. e4.",
      "Caro-Kann Defence": "Dìon Caro-Kann",
      "Rock-solid structure that frees the light-squared bishop.": "Structar làidir a dh'fhosglas an easbaig gheal.",
      "Ruy Lopez (Spanish)": "Ruy López (Spàinnteach)",
      "Timeless grandmaster opening pressuring the e5 knight.": "Fosgladh clasaigeach a' cur cuideam air ridire e5.",
      "French Defence (Advance)": "Dìon Frangach",
      "Fight back against White's pawn chain with … c5.": "Sabaid air ais an aghaidh sreath phànan Geal le … c5.",
      "Stafford Gambit Trap": "Ribe Gaimbit Stafford",
      "Dangerous blitz gambit punishing greedy Bg5 players.": "Gaimbit chunnartach blits an aghaidh cluicheadairean sanntach.",
      "Alien Gambit (Witty Alien)": "Gaimbit Coigreach",
      "Sacrifice the knight on f7 against the Caro-Kann for pure cosmic chaos!": "Ìobair an ridire air f7 an aghaidh Caro-Kann airson caos cosmach!",
      "Scholar's Mate Trap": "Ribe nan Sgoilearan",
      "The classic 4-move mate—learn it so you spot and stop it.": "Am marbh-shàth clasaigeach 4 ghluasad — ionnsaich e gus a stad.",
      "Fool's Mate (2 Moves)": "Marbh-shàth an Amadain",
      "The fastest possible checkmate in chess history.": "Am marbh-shàth as luaithe ann an eachdraidh tàileasg.",
      "Double Rook Corridor": "Trannsa Dà Chaisteil",
      "Overload the back rank using two rooks on one file.": "Cuir cus eallach air an t-sreath chùil le dà chaisteal.",
      "Classic Back-Rank Sac": "Ìobairt Chlasaigeach Cùil",
      "Queen sacrifice on e8 clears the path for your rook.": "Glanaidh ìobairt bànrigh air e8 an t-slighe airson a' chaisteil.",
      "Promote with Check": "Àrdaich le Sàth",
      "Promote right into check to steal tempo in the endgame.": "Àrdaich gu sàth gus luaths a ghoid sa deireadh-gheama.",
      "Rook Corner Finish": "Crìoch Caisteil san Oisean",
      "Use your king to trap theirs, then swing the rook home.": "Cleachd do rìgh gus an rìgh aca a ghlacadh is crìochnaich leis a' chaisteal.",
      "Back-Rank Queen Mate": "Marbh-shàth Bànrigh Cùil",
      "Punish a king trapped behind three unmoved pawns.": "Peanasaich rìgh a tha glaiste air cùl trì phànan.",
      "♟ Goal of Chess": "♟ Amas Tàileasg",
      "🧩 Piece Values & Moves": "🧩 Luach & Gluasadan nam Pìosan",
      "🏰 Castling (O-O / O-O-O)": "🏰 Caistealachadh (O-O / O-O-O)",
      "⚡ En Passant": "⚡ En Passant",
      "👑 Pawn Promotion": "👑 Àrdachadh Pàin",
      "½ Draws": "½ Co-ionann",
      "📝 Algebraic Notation": "📝 Sgrìobhadh Ailseabra",
      "The Opera Game": "Geama an Opara",
      "The Immortal Game": "An Geama Neo-bhàsmhor",
      "The Evergreen Game": "An Geama Sìor-uaine"
    }
  };
  for (const [lang, extra] of Object.entries(LEARN_PHRASES)) {
    if (PHRASES[lang]) Object.assign(PHRASES[lang], extra);
  }

  // Season 6 (v6.0.0): Woodpecker Cycle Mode + Board Diagram Scanner across all 5 languages
  // Note: uz-UZ strictly uses classic Uzbek Latin (sh, ch, oʻ, gʻ).
  const SEASON6_PHRASES = {
    "es-ES": {
      "🪵 Woodpecker": "🪵 Pájaro carpintero",
      "Woodpecker Cycle Mode": "Modo Ciclo Woodpecker",
      "Solve the same tactical set in faster cycles to build razor-sharp pattern recognition. 100% free & saved locally.": "Resuelve el mismo bloque táctico en ciclos más rápidos para afilar tu reconocimiento de patrones. 100% gratis y guardado localmente.",
      "42 Curated": "42 seleccionadas",
      "Blunder Shield": "Escudo de errores",
      "Cycle": "Ciclo",
      "Elapsed": "Tiempo",
      "Accuracy": "Precisión",
      "Best Time": "Mejor tiempo",
      "Ready": "Listo",
      "Running": "En curso",
      "Done!": "¡Listo!",
      "Cycle Complete!": "¡Ciclo completado!",
      "Start Cycle": "Iniciar ciclo",
      "Resume Cycle": "Reanudar ciclo",
      "Exit Cycle": "Salir del ciclo",
      "Start Next Cycle →": "Iniciar siguiente ciclo →",
      "Reset": "Reiniciar",
      "📷 Scan Board": "📷 Escanear tablero",
      "📷 Scan": "📷 Escanear",
      "Board Diagram Scanner": "Escáner de diagramas de tablero",
      "Upload, drag & drop, or Ctrl+V paste any chess board screenshot — 100% offline.": "Sube, arrastra y suelta o pega (Ctrl+V) cualquier captura de tablero — 100% sin conexión.",
      "Drop a board image, paste (Ctrl+V), or click to upload": "Suelta una imagen, pega (Ctrl+V) o haz clic para subir",
      "Works with PNG, JPG & WebP screenshots or book diagrams": "Compatible con PNG, JPG y WebP o diagramas de libros",
      "1. Adjust 8×8 Grid Corners": "1. Ajusta las esquinas de la cuadrícula 8×8",
      "2. Verify Pieces & FEN": "2. Verifica piezas y FEN",
      "Auto-Detect": "Autodetectar",
      "New Image": "Nueva imagen",
      "Scan 8×8 Grid →": "Escanear cuadrícula 8×8 →",
      "⇅ Flip": "⇅ Girar",
      "White to move": "Juegan blancas",
      "Black to move": "Juegan negras",
      "Copy": "Copiar",
      "Position Builder": "Constructor de posición",
      "Analyse w/ SF19 →": "Analizar con SF19 →",
      "FEN copied!": "¡FEN copiado!",
      "Please drop or paste a valid image file.": "Por favor, suelta o pega una imagen válida.",
      "Could not read that image.": "No se pudo leer esa imagen.",
      "Stockfish 19 Lite NNUE": "Stockfish 19 Lite NNUE"
    },
    "uz-UZ": {
      "🪵 Woodpecker": "🪵 Woodpecker",
      "Woodpecker Cycle Mode": "Woodpecker sikl rejimi",
      "Solve the same tactical set in faster cycles to build razor-sharp pattern recognition. 100% free & saved locally.": "Shablonlarni tez anglash uchun bir xil taktik toʻplamni tobora tezroq sikllarda yeching. 100% bepul va mahalliy saqlanadi.",
      "42 Curated": "42 tanlangan",
      "Blunder Shield": "Xatolar qalqoni",
      "Cycle": "Sikl",
      "Elapsed": "Oʻtgan vaqt",
      "Accuracy": "Aniqlik",
      "Best Time": "Eng yaxshi vaqt",
      "Ready": "Tayyor",
      "Running": "Davom etmoqda",
      "Done!": "Tugadi!",
      "Cycle Complete!": "Sikl yakunlandi!",
      "Start Cycle": "Siklni boshlash",
      "Resume Cycle": "Siklni davom ettirish",
      "Exit Cycle": "Sikldan chiqish",
      "Start Next Cycle →": "Keyingi siklni boshlash →",
      "Reset": "Qayta boshlash",
      "📷 Scan Board": "📷 Taxtani skanerlash",
      "📷 Scan": "📷 Skanerlash",
      "Board Diagram Scanner": "Shaxmat diagramma skaneri",
      "Upload, drag & drop, or Ctrl+V paste any chess board screenshot — 100% offline.": "Istalgan shaxmat taxtasi rasmini yuklang, tashlang yoki Ctrl+V bilan joylang — 100% oflayn.",
      "Drop a board image, paste (Ctrl+V), or click to upload": "Taxta rasmini tashlang, joylang (Ctrl+V) yoki yuklash uchun bosing",
      "Works with PNG, JPG & WebP screenshots or book diagrams": "PNG, JPG, WebP skrinshotlar va kitob diagrammalari bilan ishlaydi",
      "1. Adjust 8×8 Grid Corners": "1. 8×8 toʻr burchaklarini sozlang",
      "2. Verify Pieces & FEN": "2. Donalar va FENni tekshiring",
      "Auto-Detect": "Avto-aniqlash",
      "New Image": "Yangi rasm",
      "Scan 8×8 Grid →": "8×8 toʻrni skanerlash →",
      "⇅ Flip": "⇅ Aylantirish",
      "White to move": "Oqlar navbati",
      "Black to move": "Qoralar navbati",
      "Copy": "Nusxalash",
      "Position Builder": "Pozitsiya tuzuvchi",
      "Analyse w/ SF19 →": "SF19 bilan tahlil →",
      "FEN copied!": "FEN nusxalandi!",
      "Please drop or paste a valid image file.": "Iltimos, toʻgʻri rasm faylini tashlang yoki joylang.",
      "Could not read that image.": "Ushbu rasmni oʻqib boʻlmadi.",
      "Stockfish 19 Lite NNUE": "Stockfish 19 Lite NNUE"
    },
    "ga-IE": {
      "🪵 Woodpecker": "🪵 Cnagaire",
      "Woodpecker Cycle Mode": "Mód Timthriall Woodpecker",
      "Solve the same tactical set in faster cycles to build razor-sharp pattern recognition. 100% free & saved locally.": "Réitigh an tsraith chéanna taicticí i dtimthriallta níos tapúla chun aithint patrún ghéar a thógáil. 100% saor in aisce agus sábháilte go háitiúil.",
      "42 Curated": "42 Roghnaithe",
      "Blunder Shield": "Sciath Botún",
      "Cycle": "Timthriall",
      "Elapsed": "Am caite",
      "Accuracy": "Cruinneas",
      "Best Time": "Am is fearr",
      "Ready": "Réidh",
      "Running": "Ar siúl",
      "Done!": "Déanta!",
      "Cycle Complete!": "Timthriall críochnaithe!",
      "Start Cycle": "Tosaigh timthriall",
      "Resume Cycle": "Lean ar aghaidh",
      "Exit Cycle": "Fág timthriall",
      "Start Next Cycle →": "Tosaigh an chéad timthriall →",
      "Reset": "Athshocraigh",
      "📷 Scan Board": "📷 Scan clár",
      "📷 Scan": "📷 Scan",
      "Board Diagram Scanner": "Scanóir Léaráide Cláir",
      "Upload, drag & drop, or Ctrl+V paste any chess board screenshot — 100% offline.": "Uaslódáil, tarraing & scaoil, nó greamaigh (Ctrl+V) aon scáileán cláir fichille — 100% as líne.",
      "Drop a board image, paste (Ctrl+V), or click to upload": "Scaoil íomhá cláir, greamaigh (Ctrl+V), nó cliceáil chun uaslódáil",
      "Works with PNG, JPG & WebP screenshots or book diagrams": "Oibríonn le scáileáin PNG, JPG & WebP nó léaráidí leabhar",
      "1. Adjust 8×8 Grid Corners": "1. Coigeartaigh coirnéil na greille 8×8",
      "2. Verify Pieces & FEN": "2. Deimhnigh píosaí & FEN",
      "Auto-Detect": "Uath-bhrath",
      "New Image": "Íomhá nua",
      "Scan 8×8 Grid →": "Scan greille 8×8 →",
      "⇅ Flip": "⇅ Cas",
      "White to move": "Bán le bogadh",
      "Black to move": "Dubh le bogadh",
      "Copy": "Cóipeáil",
      "Position Builder": "Tógálaí Suímh",
      "Analyse w/ SF19 →": "Anailís le SF19 →",
      "FEN copied!": "FEN cóipeáilte!",
      "Please drop or paste a valid image file.": "Scaoil nó greamaigh comhad íomhá bailí le do thoil.",
      "Could not read that image.": "Níorbh fhéidir an íomhá sin a léamh.",
      "Stockfish 19 Lite NNUE": "Stockfish 19 Lite NNUE"
    },
    "gd-GB": {
      "🪵 Woodpecker": "🪵 Snag-dharaich",
      "Woodpecker Cycle Mode": "Modh Cearcall Woodpecker",
      "Solve the same tactical set in faster cycles to build razor-sharp pattern recognition. 100% free & saved locally.": "Fuasgail an aon sheata taictigean ann an cearcallan nas luaithe gus aithneachadh phàtran a neartachadh. 100% an-asgaidh & air a shàbhaladh gu h-ionadail.",
      "42 Curated": "42 Taghte",
      "Blunder Shield": "Sgiath Mearachdan",
      "Cycle": "Cearcall",
      "Elapsed": "Ùine air dol seachad",
      "Accuracy": "Cruinneas",
      "Best Time": "Ùine as fheàrr",
      "Ready": "Deiseil",
      "Running": "A' ruith",
      "Done!": "Deiseil!",
      "Cycle Complete!": "Cearcall deiseil!",
      "Start Cycle": "Tòisich cearcall",
      "Resume Cycle": "Lean air adhart",
      "Exit Cycle": "Fàg cearcall",
      "Start Next Cycle →": "Tòisich an ath chearcall →",
      "Reset": "Ath-shuidhich",
      "📷 Scan Board": "📷 Sgan bòrd",
      "📷 Scan": "📷 Sgan",
      "Board Diagram Scanner": "Sganair Diagram Bùird",
      "Upload, drag & drop, or Ctrl+V paste any chess board screenshot — 100% offline.": "Luchdaich suas, slaod & leig às, no cuir a-steach (Ctrl+V) dealbh bòrd tàileisg — 100% far-loidhne.",
      "Drop a board image, paste (Ctrl+V), or click to upload": "Leig às dealbh bùird, cuir a-steach (Ctrl+V), no briog gus luchdadh suas",
      "Works with PNG, JPG & WebP screenshots or book diagrams": "Ag obair le PNG, JPG & WebP no diagraman leabhair",
      "1. Adjust 8×8 Grid Corners": "1. Atharraich oiseanan a' chliath 8×8",
      "2. Verify Pieces & FEN": "2. Dearbhaich pìosan & FEN",
      "Auto-Detect": "Fèin-lorg",
      "New Image": "Dealbh ùr",
      "Scan 8×8 Grid →": "Sgan cliath 8×8 →",
      "⇅ Flip": "⇅ Tionndaidh",
      "White to move": "Geal ri gluasad",
      "Black to move": "Dubh ri gluasad",
      "Copy": "Dèan lethbhreac",
      "Position Builder": "Togair Suidheachaidh",
      "Analyse w/ SF19 →": "Mion-sgrùd le SF19 →",
      "FEN copied!": "FEN air lethbhreacadh!",
      "Please drop or paste a valid image file.": "Leig às no cuir a-steach faidhle deilbh dligheach.",
      "Could not read that image.": "Cha b' urrainn dhuinn an dealbh sin a leughadh.",
      "Stockfish 19 Lite NNUE": "Stockfish 19 Lite NNUE"
    }
  };
  for (const [lang, extra] of Object.entries(SEASON6_PHRASES)) {
    if (PHRASES[lang]) Object.assign(PHRASES[lang], extra);
  }

  // Season 6 (v6.0.0): Home Tab Dashboard & Default Start Page Setting (classic Uzbek sh/ch/oʻ/gʻ!)
  const SEASON6_HOME_PHRASES = {
    "es-ES": {
      "Home": "Inicio",
      "Welcome back!": "¡Bienvenido de nuevo!",
      "Ready for your next game, tactic, or Stockfish 19 Lite review?": "¿Listo para tu próxima partida, táctica o revisión con Stockfish 19 Lite?",
      "Rapid": "Rápidas",
      "Blitz": "Blitz",
      "Bullet": "Bullet",
      "Puzzle": "Problema",
      "Streak": "Racha",
      "Daily Puzzle": "Problema diario",
      "Fresh tactical challenge for today": "Un nuevo reto táctico para hoy",
      "Blunder Shield": "Escudo de errores",
      "0 Unsolved Mistakes": "0 errores sin resolver",
      "Continue Lesson": "Continuar lección",
      "Instant Game Review": "Revisión instantánea",
      "Paste PGN or scan a board diagram": "Pega PGN o escanea un diagrama de tablero",
      "Recent Games — Chess.com & Lichess": "Partidas recientes — Chess.com y Lichess",
      "1-click import straight into Stockfish 19 Lite NNUE review.": "Importación en 1 clic directa al análisis de Stockfish 19 Lite NNUE.",
      "All": "Todo",
      "↻ Refresh": "↻ Actualizar",
      "Link your Chess.com or Lichess account to pull recent games in 1 click!": "¡Vincula tu cuenta de Chess.com o Lichess para traer tus partidas recientes en 1 clic!",
      "Link your Chess.com username to pull recent games in 1 click!": "¡Vincula tu usuario de Chess.com para traer tus partidas recientes en 1 clic!",
      "Link your Lichess username to pull recent games in 1 click!": "¡Vincula tu usuario de Lichess para traer tus partidas recientes en 1 clic!",
      "Sign in to link your Chess.com or Lichess account and pull recent games in 1 click!": "¡Inicia sesión para vincular tu cuenta de Chess.com o Lichess y traer partidas en 1 clic!",
      "Connect Chess.com / Lichess": "Conectar Chess.com / Lichess",
      "Analyse →": "Analizar →",
      "Loading recent games…": "Cargando partidas recientes…",
      "No recent games found yet.": "Aún no se encontraron partidas recientes.",
      "Default Start Page": "Página de inicio predeterminada",
      "Choose where PaperChess opens (direct links still open straight into Analyse)": "Elige dónde se abre PaperChess (los enlaces directos siguen abriendo Analizar)",
      "Play Online": "Jugar en línea",
      "Start Game": "Iniciar partida",
      "Play Coach": "Jugar contra coach",
      "Play a Friend": "Jugar con un amigo",
      "Solve Puzzles": "Resolver problemas",
      "Next Lesson": "Siguiente lección",
      "Play Bots": "Jugar contra bots",
      "Recommended Match": "Partida recomendada",
      "NEW OPPONENT": "NUEVO RIVAL",
      "Challenge": "Desafiar",
      "Game History": "Historial de partidas",
      "⚡ Review": "⚡ Revisar",
      "Solve Daily Puzzle": "Resolver problema diario",
      "Days": "Días",
      "Download": "Descargar",
      "Download PaperChess": "Descargar PaperChess",
      "Coming soon.": "Próximamente.",
      "Offline Mode — SF19 Lite, Bots, Puzzles, Learn, Scanner & OTB Clock work offline. Online features are paused.": "Modo sin conexión — SF19 Lite, Bots, Problemas, Aprender, Escáner y Reloj OTB funcionan offline. Funciones online en pausa.",
      "Retry": "Reintentar"
    },
    "uz-UZ": {
      "Home": "Bosh sahifa",
      "Welcome back!": "Xush kelibsiz!",
      "Ready for your next game, tactic, or Stockfish 19 Lite review?": "Keyingi oʻyin, taktika yoki Stockfish 19 Lite tahliliga tayyormisiz?",
      "Rapid": "Rapid",
      "Blitz": "Blits",
      "Bullet": "Bullet",
      "Puzzle": "Masalalar",
      "Streak": "Seriya",
      "Daily Puzzle": "Kunlik masala",
      "Fresh tactical challenge for today": "Bugungi yangi taktik sinov",
      "Blunder Shield": "Xatolar qalqoni",
      "0 Unsolved Mistakes": "0 ta yechilmagan xato",
      "Continue Lesson": "Darsni davom ettirish",
      "Instant Game Review": "Tezkor oʻyin tahlili",
      "Paste PGN or scan a board diagram": "PGN joylashtiring yoki taxta rasmini skanerlang",
      "Recent Games — Chess.com & Lichess": "Soʻnggi oʻyinlar — Chess.com va Lichess",
      "1-click import straight into Stockfish 19 Lite NNUE review.": "1 bosishda toʻgʻridan-toʻgʻri Stockfish 19 Lite NNUE tahliliga import.",
      "All": "Hammasi",
      "↻ Refresh": "↻ Yangilash",
      "Link your Chess.com or Lichess account to pull recent games in 1 click!": "Soʻnggi oʻyinlarni 1 bosishda olish uchun Chess.com yoki Lichess akkauntingizni ulang!",
      "Link your Chess.com username to pull recent games in 1 click!": "Soʻnggi oʻyinlarni 1 bosishda olish uchun Chess.com foydalanuvchi nomingizni ulang!",
      "Link your Lichess username to pull recent games in 1 click!": "Soʻnggi oʻyinlarni 1 bosishda olish uchun Lichess foydalanuvchi nomingizni ulang!",
      "Sign in to link your Chess.com or Lichess account and pull recent games in 1 click!": "Chess.com yoki Lichess akkauntingizni ulash va oʻyinlarni 1 bosishda olish uchun tizimga kiring!",
      "Connect Chess.com / Lichess": "Chess.com / Lichess ulash",
      "Analyse →": "Tahlil →",
      "Loading recent games…": "Soʻnggi oʻyinlar yuklanmoqda…",
      "No recent games found yet.": "Hozircha soʻnggi oʻyinlar topilmadi.",
      "Default Start Page": "Asosiy ochilish sahifasi",
      "Choose where PaperChess opens (direct links still open straight into Analyse)": "PaperChess qayerdan ochilishini tanlang (toʻgʻridan-toʻgʻri havolalar Tahlilda ochiladi)",
      "Play Online": "Onlayn oʻynash",
      "Start Game": "Oʻyinni boshlash",
      "Play Coach": "Murabbiy bilan oʻyin",
      "Play a Friend": "Doʻst bilan oʻyin",
      "Solve Puzzles": "Masala yechish",
      "Next Lesson": "Keyingi dars",
      "Play Bots": "Botlar bilan oʻyin",
      "Recommended Match": "Tavsiya etilgan oʻyin",
      "NEW OPPONENT": "YANGI RAQIB",
      "Challenge": "Chaqiruv",
      "Game History": "Oʻyinlar tarixi",
      "⚡ Review": "⚡ Tahlil",
      "Solve Daily Puzzle": "Kunlik masalani yechish",
      "Days": "Kun",
      "Download": "Yuklab olish",
      "Download PaperChess": "PaperChess yuklab olish",
      "Coming soon.": "Tez kunda.",
      "Offline Mode — SF19 Lite, Bots, Puzzles, Learn, Scanner & OTB Clock work offline. Online features are paused.": "Oflayn rejim — SF19 Lite, Botlar, Masalalar, Oʻrganish, Skaner va OTB Soat oflayn ishlaydi. Onlayn imkoniyatlar toʻxtatilgan.",
      "Retry": "Qayta urinish"
    },
    "ga-IE": {
      "Home": "Baile",
      "Welcome back!": "Fáilte ar ais!",
      "Ready for your next game, tactic, or Stockfish 19 Lite review?": "Réidh don chéad chluiche eile, don taictic, nó d'athbhreithniú Stockfish 19 Lite?",
      "Rapid": "Mear",
      "Blitz": "Blitz",
      "Bullet": "Bullet",
      "Puzzle": "Puzal",
      "Streak": "Sraith",
      "Daily Puzzle": "Puzal an Lae",
      "Fresh tactical challenge for today": "Dúshlán taicticiúil úr don lá inniu",
      "Blunder Shield": "Sciath Botún",
      "0 Unsolved Mistakes": "0 botún gan réiteach",
      "Continue Lesson": "Lean leis an gCeacht",
      "Instant Game Review": "Athbhreithniú Láithreach",
      "Paste PGN or scan a board diagram": "Greamaigh PGN nó scanáil léaráid cláir",
      "Recent Games — Chess.com & Lichess": "Cluichí le Déanaí — Chess.com & Lichess",
      "1-click import straight into Stockfish 19 Lite NNUE review.": "Iompórtáil le 1 chlic díreach chuig athbhreithniú Stockfish 19 Lite NNUE.",
      "All": "Uile",
      "↻ Refresh": "↻ Athnuaigh",
      "Link your Chess.com or Lichess account to pull recent games in 1 click!": "Nasc do chuntas Chess.com nó Lichess chun cluichí le déanaí a fháil le 1 chlic!",
      "Link your Chess.com username to pull recent games in 1 click!": "Nasc d'ainm úsáideora Chess.com chun cluichí le déanaí a fháil le 1 chlic!",
      "Link your Lichess username to pull recent games in 1 click!": "Nasc d'ainm úsáideora Lichess chun cluichí le déanaí a fháil le 1 chlic!",
      "Sign in to link your Chess.com or Lichess account and pull recent games in 1 click!": "Sínigh isteach chun do chuntas Chess.com nó Lichess a nascadh le 1 chlic!",
      "Connect Chess.com / Lichess": "Ceangail Chess.com / Lichess",
      "Analyse →": "Anailísigh →",
      "Loading recent games…": "Cluichí le déanaí á lódáil…",
      "No recent games found yet.": "Níor aimsíodh cluichí le déanaí fós.",
      "Default Start Page": "Leathanach Tosaigh Réamhshocraithe",
      "Choose where PaperChess opens (direct links still open straight into Analyse)": "Roghnaigh cá n-osclaíonn PaperChess (osclaíonn naisc dhíreacha san Anailís)",
      "Play Online": "Imir Ar Líne",
      "Start Game": "Tosaigh Cluiche",
      "Play Coach": "Imir i gCoinne Cóitseálaí",
      "Play a Friend": "Imir le Cara",
      "Solve Puzzles": "Réitigh Puzail",
      "Next Lesson": "An Chéad Cheacht",
      "Play Bots": "Imir i gCoinne Róbónna",
      "Recommended Match": "Cluiche Molta",
      "NEW OPPONENT": "CÉILE COMHRAIC NUA",
      "Challenge": "Tabhair Dúshlán",
      "Game History": "Stair na gCluichí",
      "⚡ Review": "⚡ Athbhreithniú",
      "Solve Daily Puzzle": "Réitigh Puzal an Lae",
      "Days": "Lá",
      "Download": "Íoslódáil",
      "Download PaperChess": "Íoslódáil PaperChess",
      "Coming soon.": "Ag teacht go luath.",
      "Offline Mode — SF19 Lite, Bots, Puzzles, Learn, Scanner & OTB Clock work offline. Online features are paused.": "Mód as líne — oibríonn SF19 Lite, Róbónna, Puzail, Foghlaim, Scanóir & Clog OTB as líne. Tá gnéithe ar líne ar sos.",
      "Retry": "Bain triail eile"
    },
    "gd-GB": {
      "Home": "Dachaigh",
      "Welcome back!": "Fàilte air ais!",
      "Ready for your next game, tactic, or Stockfish 19 Lite review?": "Deiseil airson an ath gheama agad, innleachd, no ath-sgrùdadh Stockfish 19 Lite?",
      "Rapid": "Luath",
      "Blitz": "Blitz",
      "Bullet": "Bullet",
      "Puzzle": "Tòimhseachan",
      "Streak": "Sreath",
      "Daily Puzzle": "Tòimhseachan an Latha",
      "Fresh tactical challenge for today": "Dùbhlan innleachdach ùr airson an-diugh",
      "Blunder Shield": "Sgiath Mearachd",
      "0 Unsolved Mistakes": "0 mearachdan gun fuasgladh",
      "Continue Lesson": "Lean air adhart leis an Leasan",
      "Instant Game Review": "Ath-sgrùdadh Geama Sa Bhad",
      "Paste PGN or scan a board diagram": "Cuir a-steach PGN no sgan diagram bùird",
      "Recent Games — Chess.com & Lichess": "Geamannan O Chionn Goirid — Chess.com & Lichess",
      "1-click import straight into Stockfish 19 Lite NNUE review.": "Ion-phortaich le 1 bhriogadh dìreach gu mion-sgrùdadh Stockfish 19 Lite NNUE.",
      "All": "Uile",
      "↻ Refresh": "↻ Ùraich",
      "Link your Chess.com or Lichess account to pull recent games in 1 click!": "Ceangail do chunntas Chess.com no Lichess gus geamannan fhaighinn le 1 bhriogadh!",
      "Link your Chess.com username to pull recent games in 1 click!": "Ceangail d' ainm-cleachdaiche Chess.com gus geamannan fhaighinn le 1 bhriogadh!",
      "Link your Lichess username to pull recent games in 1 click!": "Ceangail d' ainm-cleachdaiche Lichess gus geamannan fhaighinn le 1 bhriogadh!",
      "Sign in to link your Chess.com or Lichess account and pull recent games in 1 click!": "Clàraich a-steach gus do chunntas Chess.com no Lichess a cheangal le 1 bhriogadh!",
      "Connect Chess.com / Lichess": "Ceangail Chess.com / Lichess",
      "Analyse →": "Mion-sgrùd →",
      "Loading recent games…": "A' luchdachadh gheamannan…",
      "No recent games found yet.": "Cha deach geamannan o chionn goirid a lorg fhathast.",
      "Default Start Page": "Duilleag Tòiseachaidh Bhunaiteach",
      "Choose where PaperChess opens (direct links still open straight into Analyse)": "Tagh càit am fosgail PaperChess (fosglaidh ceanglaichean dìreach ann am Mion-sgrùdadh)",
      "Play Online": "Cluich Air-loidhne",
      "Start Game": "Tòisich Geama",
      "Play Coach": "Cluich an aghaidh Coidse",
      "Play a Friend": "Cluich le Caraid",
      "Solve Puzzles": "Fuasgail Tòimhseachain",
      "Next Lesson": "An Ath Leasan",
      "Play Bots": "Cluich an aghaidh Botaichean",
      "Recommended Match": "Geama air a Mholadh",
      "NEW OPPONENT": "CO-FHARPAISEACH ÙR",
      "Challenge": "Thoir Dùbhlan",
      "Game History": "Eachdraidh Gheamannan",
      "⚡ Review": "⚡ Ath-sgrùdadh",
      "Solve Daily Puzzle": "Fuasgail Tòimhseachan an Latha",
      "Days": "Làithean",
      "Download": "Luchdaich a-nuas",
      "Download PaperChess": "Luchdaich a-nuas PaperChess",
      "Coming soon.": "Ri thighinn a dh'aithghearr.",
      "Offline Mode — SF19 Lite, Bots, Puzzles, Learn, Scanner & OTB Clock work offline. Online features are paused.": "Modh far-loidhne — obraichidh SF19 Lite, Botaichean, Tòimhseachain, Ionnsachadh, Sganair & Uaireadair OTB far-loidhne.",
      "Retry": "Feuch a-rithist"
    }
  };
  for (const [lang, extra] of Object.entries(SEASON6_HOME_PHRASES)) {
    if (PHRASES[lang]) Object.assign(PHRASES[lang], extra);
  }

  // Season 6.2 (v6.2.x): Full German (de-DE) & Filipino (fil-PH) packs + Mini Games, How Pieces Move & Parental Controls across ALL 7 languages
  PHRASES["de-DE"] = {
    "Sign In": "Anmelden", "Log In": "Anmelden", "Sign Up": "Registrieren", "Log Out": "Abmelden",
    "Create Account": "Konto erstellen", "Save": "Speichern", "Cancel": "Abbrechen", "Close": "Schließen",
    "Copy": "Kopieren", "Apply": "Übernehmen", "Refresh": "Aktualisieren", "Search": "Suchen",
    "Post": "Veröffentlichen", "Send": "Senden", "Delete": "Löschen", "Reset": "Zurücksetzen",
    "Back": "Zurück", "Next": "Weiter", "Hint": "Hinweis", "Flip": "Drehen",
    "Undo": "Zurück", "Resign": "Aufgeben", "Rematch": "Revanche", "Draw": "Remis",
    "Starting Position": "Startstellung", "Ready to Analyse": "Bereit zur Analyse",
    "Analyse Game": "Partie analysieren", "Analyse This Game in PaperChess": "Diese Partie in PaperChess analysieren",
    "TOP ENGINE LINES (HOVER TO PREVIEW)": "BESTE ENGINE-VARIANTEN (VORSCHAU)",
    "EVALUATION ADVANTAGE GRAPH": "BEWERTUNGSVERLAUF",
    "Recent Games": "Letzte Partien", "Linked Accounts": "Verknüpfte Konten",
    "Active Theme": "Aktives Design", "Copy Code": "Code kopieren", "Notes": "Notizen",
    "Change Password": "Passwort ändern", "Update Password": "Passwort aktualisieren",
    "Incoming Requests": "Eingehende Anfragen", "Sent Requests": "Gesendete Anfragen",
    "Friends": "Freunde", "Users": "Nutzer", "Reports": "Meldungen",
    "Blocked Players": "Blockierte Spieler", "Gameplay & Audio": "Spiel & Audio",
    "Sound Effects": "Soundeffekte", "Sound Pack": "Soundpaket",
    "Board Coordinates": "Brettkoordinaten", "Piece Animations": "Figurenanimationen",
    "Legal Move Dots": "Erlaubte Züge anzeigen", "Streamer Mode": "Streamer-Modus",
    "Desktop Notifications": "Desktop-Benachrichtigungen", "Show Owner Badge": "Owner-Abzeichen anzeigen",
    "Board Theme": "Brettdesign", "Piece Set": "Figurensatz",
    "Shareable Theme Code": "Teilbarer Design-Code",
    "Custom Arrow Colours (RMB)": "Pfeilfarben (Rechtsklick)",
    "Custom Move Label Sounds": "Eigene Zug-Sounds",
    "Rename Move Labels & Colours": "Labels & Farben anpassen",
    "Data & Reset": "Daten & Zurücksetzen", "Reset Puzzle Stats": "Aufgaben-Statistik zurücksetzen",
    "Reset All Settings": "Alle Einstellungen zurücksetzen", "Choose Profile Picture": "Profilbild wählen",
    "Download PNG": "PNG herunterladen", "Copy Image": "Bild kopieren",
    "You Won!": "Du hast gewonnen!", "You Lost": "Du hast verloren", "Draw!": "Remis!",
    "By Checkmate": "Durch Schachmatt", "By Resignation": "Durch Aufgabe",
    "By Timeout": "Durch Zeitüberschreitung", "By Stalemate": "Durch Patt",
    "By Threefold": "Durch dreifache Stellungswiederholung", "By Agreement": "Durch Einigung",
    "By Abandonment": "Durch Verlassen", "Test": "Testen", "All": "Alle",
    "Unsolved": "Ungelöst", "Blunders": "Grobe Patzer", "Mistakes": "Fehler", "Misses": "Verpasst",
    "Clear Fixed": "Gelöste leeren", "Start Match": "Partie starten",
    "Select Difficulty": "Schwierigkeit wählen", "Play As": "Spielen als",
    "White": "Weiß", "Black": "Schwarz", "Random": "Zufällig",
    "Rapid": "Schnellschach", "Blitz": "Blitz", "Bullet": "Bullet", "Puzzle": "Aufgabe",
    "Pro Subscriber": "Pro-Mitglied", "Diamond Subscriber": "Diamond-Mitglied",
    "Player Profile": "Spielerprofil", "Report Player": "Spieler melden",
    "Online Lobby": "Online-Lobby", "Find a match or share a room code.": "Suche eine Partie oder teile einen Raumcode.",
    "Learn from your Mistakes": "Lerne aus deinen Fehlern",
    "FREE": "GRATIS", "OPEN": "OFFEN", "FIXED": "GELÖST", "UNLOCKED": "FREIGESCHALTET",
    "Notifications": "Benachrichtigungen", "Clear": "Leeren",
    "Changelogs": "Änderungsprotokoll", "Report a Bug": "Fehler melden",
    "Moves Covered": "Gelernte Züge", "Current Idea": "Aktuelle Idee",
    "Game Review": "Analyse", "Analysis": "Analyse",
    "Opening": "Eröffnung", "Core Tactics": "Grundtaktiken", "Endgames": "Endspiele",
    "Main Line": "Hauptvariante", "In progress": "Läuft",
    "Next Step →": "Nächster Schritt →", "Next Lesson →": "Nächste Lektion →",
    "Lesson Coach": "Lektions-Coach", "Pick a lesson and let's dive in!": "Wähle eine Lektion und los geht's!",
    "Lesson Complete! 🎉": "Lektion geschafft! 🎉", "Line Complete!": "Variante fertig!", "Completed!": "Abgeschlossen!",
    "Demonstrating…": "Zeige Zug…",
    "Tactic": "Taktik", "Mate": "Matt", "Endgame": "Endspiel", "Strategy": "Strategie",
    "Structure": "Struktur", "Habit": "Gewohnheit", "Rating": "Wertung",
    "Woodpecker Cycle Mode": "Woodpecker-Zyklusmodus",
    "🪵 Woodpecker": "🪵 Woodpecker",
    "42 Curated": "42 ausgewählt",
    "Blunder Shield": "Patzer-Schutz",
    "Cycle": "Zyklus", "Elapsed": "Zeit", "Accuracy": "Genauigkeit", "Best Time": "Bestzeit",
    "Ready": "Bereit", "Running": "Läuft", "Done!": "Fertig!", "Cycle Complete!": "Zyklus abgeschlossen!",
    "Start Cycle": "Zyklus starten", "Resume Cycle": "Zyklus fortsetzen", "Exit Cycle": "Zyklus beenden",
    "Start Next Cycle →": "Nächsten Zyklus starten →",
    "📷 Scan Board": "📷 Brett scannen", "📷 Scan": "📷 Scannen",
    "Board Diagram Scanner": "Brettdiagramm-Scanner",
    "Auto-Detect": "Automatisch erkennen", "New Image": "Neues Bild", "Scan 8×8 Grid →": "8×8-Raster scannen →",
    "⇅ Flip": "⇅ Drehen", "White to move": "Weiß am Zug", "Black to move": "Schwarz am Zug",
    "Position Builder": "Stellungseditor", "Analyse w/ SF19 →": "Mit SF19 analysieren →",
    "FEN copied!": "FEN kopiert!",
    "Please drop or paste a valid image file.": "Bitte lege eine gültige Bilddatei ab.",
    "Could not read that image.": "Dieses Bild konnte nicht gelesen werden.",
    "Stockfish 19 Lite NNUE": "Stockfish 19 Lite NNUE",
    "Home": "Start", "Welcome back!": "Willkommen zurück!",
    "Ready for your next game, tactic, or Stockfish 19 Lite review?": "Bereit für deine nächste Partie, Taktik oder Stockfish-19-Lite-Analyse?",
    "Streak": "Serie", "Daily Puzzle": "Tagesaufgabe", "Fresh tactical challenge for today": "Die heutige Taktik-Herausforderung",
    "0 Unsolved Mistakes": "0 ungelöste Fehler", "Continue Lesson": "Lektion fortsetzen",
    "Instant Game Review": "Sofort-Analyse", "Paste PGN or scan a board diagram": "PGN einfügen oder Diagramm scannen",
    "Recent Games — Chess.com & Lichess": "Letzte Partien — Chess.com & Lichess",
    "1-click import straight into Stockfish 19 Lite NNUE review.": "1-Klick-Import direkt in die Stockfish-19-Lite-Analyse.",
    "↻ Refresh": "↻ Aktualisieren",
    "Connect Chess.com / Lichess": "Chess.com / Lichess verbinden",
    "Analyse →": "Analysieren →", "Loading recent games…": "Lade letzte Partien…",
    "No recent games found yet.": "Noch keine letzten Partien gefunden.",
    "Default Start Page": "Standard-Startseite",
    "Choose where PaperChess opens (direct links still open straight into Analyse)": "Wähle, wo PaperChess startet (Direktlinks öffnen weiterhin die Analyse)",
    "Play Online": "Online spielen", "Start Game": "Partie starten", "Play Coach": "Gegen Coach spielen",
    "Play a Friend": "Gegen einen Freund", "Solve Puzzles": "Aufgaben lösen", "Next Lesson": "Nächste Lektion",
    "Play Bots": "Gegen Bots spielen", "Recommended Match": "Empfohlene Partie", "NEW OPPONENT": "NEUER GEGNER",
    "Challenge": "Herausfordern", "Game History": "Partieverlauf", "⚡ Review": "⚡ Analysieren",
    "Solve Daily Puzzle": "Tagesaufgabe lösen", "Days": "Tage",
    "Download": "Download", "Download PaperChess": "PaperChess herunterladen", "Coming soon.": "Kommt bald.",
    "Offline Mode — SF19 Lite, Bots, Puzzles, Learn, Scanner & OTB Clock work offline. Online features are paused.": "Offline-Modus — SF19 Lite, Bots, Aufgaben, Lernen, Scanner & Schachuhr funktionieren offline. Online-Funktionen pausiert.",
    "Retry": "Nochmal"
  };

  PHRASES["fil-PH"] = {
    "Sign In": "Mag-sign in", "Log In": "Mag-login", "Sign Up": "Mag-sign up", "Log Out": "Mag-logout",
    "Create Account": "Gumawa ng account", "Save": "I-save", "Cancel": "Kanselahin", "Close": "Isara",
    "Copy": "Kopyahin", "Apply": "Ilapat", "Refresh": "I-refresh", "Search": "Maghanap",
    "Post": "I-post", "Send": "Ipadala", "Delete": "Tanggalin", "Reset": "I-reset",
    "Back": "Bumalik", "Next": "Susunod", "Hint": "Pahiwatig", "Flip": "Ibalik",
    "Undo": "I-undo", "Resign": "Sumuko", "Rematch": "Rematch", "Draw": "Tabla",
    "Starting Position": "Panimulang Posisyon", "Ready to Analyse": "Handang Suriin",
    "Analyse Game": "Suriin ang Laro", "Analyse This Game in PaperChess": "Suriin ang Larong Ito sa PaperChess",
    "TOP ENGINE LINES (HOVER TO PREVIEW)": "MGA PINAKAMAGANDANG LINYA NG ENGINE",
    "EVALUATION ADVANTAGE GRAPH": "GRAPO NG LAMANG",
    "Recent Games": "Mga Kamakailang Laro", "Linked Accounts": "Mga Nakakabit na Account",
    "Active Theme": "Aktibong Tema", "Copy Code": "Kopyahin ang Code", "Notes": "Mga Tala",
    "Change Password": "Palitan ang Password", "Update Password": "I-update ang Password",
    "Incoming Requests": "Mga Papasok na Hiling", "Sent Requests": "Mga Ipinadalang Hiling",
    "Friends": "Mga Kaibigan", "Users": "Mga User", "Reports": "Mga Ulat",
    "Blocked Players": "Mga Na-block na Manlalaro", "Gameplay & Audio": "Laro at Tunog",
    "Sound Effects": "Mga Sound Effect", "Sound Pack": "Sound Pack",
    "Board Coordinates": "Mga Koordina ng Board", "Piece Animations": "Mga Animasyon ng Piyesa",
    "Legal Move Dots": "Mga Tuldok ng Legal na Tira", "Streamer Mode": "Streamer Mode",
    "Desktop Notifications": "Mga Abiso sa Desktop", "Show Owner Badge": "Ipakita ang Owner Badge",
    "Board Theme": "Tema ng Board", "Piece Set": "Set ng Piyesa",
    "Shareable Theme Code": "Maibabahaging Theme Code",
    "Custom Arrow Colours (RMB)": "Mga Kulay ng Palaso (Right-click)",
    "Custom Move Label Sounds": "Mga Custom na Tunog",
    "Rename Move Labels & Colours": "Palitan ang mga Label at Kulay",
    "Data & Reset": "Datos at Pag-reset", "Reset Puzzle Stats": "I-reset ang Estadistika ng Palaisipan",
    "Reset All Settings": "I-reset ang Lahat ng Setting", "Choose Profile Picture": "Pumili ng Larawan",
    "Download PNG": "I-download ang PNG", "Copy Image": "Kopyahin ang Larawan",
    "You Won!": "Nanalo Ka!", "You Lost": "Natalo Ka", "Draw!": "Tabla!",
    "By Checkmate": "Sa Checkmate", "By Resignation": "Sa Pagsuko",
    "By Timeout": "Naubusan ng Oras", "By Stalemate": "Sa Stalemate",
    "By Threefold": "Sa Tatlong Beses na Pag-ulit", "By Agreement": "Sa Kasunduan",
    "By Abandonment": "Sa Pag-iwan ng Laro", "Test": "Subukan", "All": "Lahat",
    "Unsolved": "Hindi pa Nalulutas", "Blunders": "Mga Malaking Mali", "Mistakes": "Mga Pagkakamali", "Misses": "Mga Pinalampas",
    "Clear Fixed": "Linisin ang Nalutas", "Start Match": "Simulan ang Laban",
    "Select Difficulty": "Pumili ng Hirap", "Play As": "Maglaro Bilang",
    "White": "Puti", "Black": "Itim", "Random": "Random",
    "Rapid": "Rapid", "Blitz": "Blitz", "Bullet": "Bullet", "Puzzle": "Palaisipan",
    "Pro Subscriber": "Pro Subscriber", "Diamond Subscriber": "Diamond Subscriber",
    "Player Profile": "Profile ng Manlalaro", "Report Player": "Iulat ang Manlalaro",
    "Online Lobby": "Online Lobby", "Find a match or share a room code.": "Maghanap ng laban o magbahagi ng room code.",
    "Learn from your Mistakes": "Matuto sa Mga Pagkakamali Mo",
    "FREE": "LIBRE", "OPEN": "BUKAS", "FIXED": "NALUTAS", "UNLOCKED": "BUKAS NA",
    "Notifications": "Mga Abiso", "Clear": "Linisin",
    "Changelogs": "Mga Pagbabago", "Report a Bug": "Mag-ulat ng Bug",
    "Moves Covered": "Mga Tirang Saklaw", "Current Idea": "Kasalukuyang Ideya",
    "Game Review": "Pagsusuri", "Analysis": "Pagsusuri",
    "Opening": "Pambungad", "Core Tactics": "Mga Pangunahing Taktika", "Endgames": "Mga Endgame",
    "Main Line": "Pangunahing Linya", "In progress": "Nagpapatuloy",
    "Next Step →": "Susunod na Hakbang →", "Next Lesson →": "Susunod na Aralin →",
    "Lesson Coach": "Coach ng Aralin", "Pick a lesson and let's dive in!": "Pumili ng aralin at magsimula na tayo!",
    "Lesson Complete! 🎉": "Tapos ang Aralin! 🎉", "Line Complete!": "Tapos ang Linya!", "Completed!": "Tapos Na!",
    "Demonstrating…": "Ipinapakita…",
    "Tactic": "Taktika", "Mate": "Mate", "Endgame": "Endgame", "Strategy": "Estratehiya",
    "Structure": "Estruktura", "Habit": "Ugali", "Rating": "Rating",
    "Woodpecker Cycle Mode": "Woodpecker Cycle Mode",
    "🪵 Woodpecker": "🪵 Woodpecker",
    "42 Curated": "42 Pili",
    "Blunder Shield": "Kalasag sa Blunder",
    "Cycle": "Siklo", "Elapsed": "Oras", "Accuracy": "Katumpakan", "Best Time": "Pinakamabilis",
    "Ready": "Handa", "Running": "Tumatakbo", "Done!": "Tapos!", "Cycle Complete!": "Tapos ang Siklo!",
    "Start Cycle": "Simulan ang Siklo", "Resume Cycle": "Ituloy ang Siklo", "Exit Cycle": "Lumabas sa Siklo",
    "Start Next Cycle →": "Simulan ang Susunod na Siklo →",
    "📷 Scan Board": "📷 I-scan ang Board", "📷 Scan": "📷 I-scan",
    "Board Diagram Scanner": "Scanner ng Diagram ng Board",
    "Auto-Detect": "Auto-Detect", "New Image": "Bagong Larawan", "Scan 8×8 Grid →": "I-scan ang 8×8 Grid →",
    "⇅ Flip": "⇅ Ibalik", "White to move": "Puti ang titira", "Black to move": "Itim ang titira",
    "Position Builder": "Tagabuo ng Posisyon", "Analyse w/ SF19 →": "Suriin gamit ang SF19 →",
    "FEN copied!": "Nakopya ang FEN!",
    "Please drop or paste a valid image file.": "Mangyaring maglagay ng wastong larawan.",
    "Could not read that image.": "Hindi mabasa ang larawang iyan.",
    "Stockfish 19 Lite NNUE": "Stockfish 19 Lite NNUE",
    "Home": "Home", "Welcome back!": "Maligayang pagbabalik!",
    "Ready for your next game, tactic, or Stockfish 19 Lite review?": "Handa ka na ba sa susunod mong laro, taktika, o pagsusuri sa Stockfish 19 Lite?",
    "Streak": "Sunod-sunod", "Daily Puzzle": "Araw-araw na Palaisipan", "Fresh tactical challenge for today": "Bagong hamong taktika ngayong araw",
    "0 Unsolved Mistakes": "0 mali na di pa nalulutas", "Continue Lesson": "Ituloy ang Aralin",
    "Instant Game Review": "Agarang Pagsusuri", "Paste PGN or scan a board diagram": "I-paste ang PGN o mag-scan ng board",
    "Recent Games — Chess.com & Lichess": "Mga Kamakailang Laro — Chess.com at Lichess",
    "1-click import straight into Stockfish 19 Lite NNUE review.": "1-click import diretso sa Stockfish 19 Lite NNUE review.",
    "↻ Refresh": "↻ I-refresh",
    "Connect Chess.com / Lichess": "Ikabit ang Chess.com / Lichess",
    "Analyse →": "Suriin →", "Loading recent games…": "Kinukuha ang mga laro…",
    "No recent games found yet.": "Wala pang nakitang kamakailang laro.",
    "Default Start Page": "Unang Pahina sa Pagbukas",
    "Choose where PaperChess opens (direct links still open straight into Analyse)": "Piliin kung saan bubukas ang PaperChess",
    "Play Online": "Maglaro Online", "Start Game": "Simulan ang Laro", "Play Coach": "Labanan ang Coach",
    "Play a Friend": "Makipaglaro sa Kaibigan", "Solve Puzzles": "Lutasin ang Palaisipan", "Next Lesson": "Susunod na Aralin",
    "Play Bots": "Labanan ang mga Bot", "Recommended Match": "Inirerekomendang Laban", "NEW OPPONENT": "BAGONG KALABAN",
    "Challenge": "Hamunin", "Game History": "Kasaysayan ng Laro", "⚡ Review": "⚡ Suriin",
    "Solve Daily Puzzle": "Lutasin ang Palaisipan Ngayon", "Days": "Araw",
    "Download": "I-download", "Download PaperChess": "I-download ang PaperChess", "Coming soon.": "Malapit na.",
    "Offline Mode — SF19 Lite, Bots, Puzzles, Learn, Scanner & OTB Clock work offline. Online features are paused.": "Offline Mode — Gumagana offline ang SF19 Lite, Bots, Palaisipan, Matuto, Scanner at Orasan.",
    "Retry": "Subukan Ulit"
  };

  // All 6 non-English languages: Mini Games + 9 "How Pieces Move" Lessons + Parental Controls + Misc
  const UNIVERSAL_UI_PACK = {
    "es-ES": {
      "How Pieces Move": "Cómo se mueven las piezas",
      "The Pawn": "El Peón", "Forward 1 square (or 2 on its first move), captures diagonally.": "Avanza 1 casilla (o 2 en su primer movimiento) y captura en diagonal.",
      "The Rook": "La Torre", "Slides any distance straight up, down, left, or right.": "Se desliza cualquier distancia en línea recta.",
      "The Bishop": "El Alfil", "Diagonal sniper — stays on its starting colour forever.": "Francotirador diagonal — siempre permanece en su color.",
      "The Queen": "La Dama", "Rook + Bishop combined — the strongest piece on the board.": "Torre + Alfil juntos — la pieza más fuerte del tablero.",
      "The Knight": "El Caballo", "Moves in an L-shape and is the ONLY piece that can jump!": "Se mueve en forma de L y es la ÚNICA pieza que salta.",
      "The King": "El Rey", "Moves 1 square in any direction — protect him at all costs!": "Avanza 1 casilla en cualquier dirección — ¡protégelo siempre!",
      "Castling": "El Enroque", "The special King + Rook move that tucks your King to safety.": "Jugada especial de Rey + Torre para poner al Rey a salvo.",
      "En Passant": "Captura al paso", "The sneaky pawn capture everyone thinks is a glitch.": "La astuta captura de peón que muchos creen que es un error.",
      "Pawn Promotion": "Coronación del peón", "Reach the far end of the board and turn your pawn into a Queen!": "¡Llega al final del tablero y convierte tu peón en Dama!",
      "🎮 Chess Mini Games": "🎮 Minijuegos de Ajedrez",
      "Fast, kid-friendly chess games to build vision, piece moves & board mastery — 100% offline.": "Minijuegos rápidos para niños y adultos para entrenar visión y movimientos — 100% sin conexión.",
      "🎯 Coord Rush": "🎯 Coordenadas", "🎨 Light or Dark?": "🎨 ¿Clara u Oscura?", "🐴 Knight's Tour": "🐴 Salto del Caballo", "⭐ Piece Catch": "⭐ Atrapaestrellas",
      "FIND THIS SQUARE": "ENCUENTRA ESTA CASILLA", "WHAT COLOUR IS THIS SQUARE?": "¿DE QUÉ COLOR ES ESTA CASILLA?",
      "KNIGHT'S TOUR": "RECORRIDO DEL CABALLO", "⭐ PIECE CATCH (KIDS' MODE)": "⭐ ATRAPAESTRELLAS (MODO NIÑOS)",
      "Score": "Puntos", "Streak": "Racha", "Time": "Tiempo", "Best": "Récord", "Visited": "Visitadas", "Moves Left": "Movimientos", "Stars": "Estrellas",
      "▶ Start 30s Rush": "▶ Iniciar 30s", "▶ Start 30s": "▶ Iniciar 30s", "Chill Mode": "Modo tranquilo",
      "Labels: ON": "Etiquetas: SÍ", "Labels: OFF": "Etiquetas: NO", "⇅ White View": "⇅ Vista Blancas", "⇅ Black View": "⇅ Vista Negras",
      "⬜ Light Square": "⬜ Casilla clara", "⬛ Dark Square": "⬛ Casilla oscura",
      "↻ New Tour": "↻ Nuevo recorrido", "↶ Undo": "↶ Deshacer",
      "♛ Queen": "♛ Dama", "♜ Rook": "♜ Torre", "♝ Bishop": "♝ Alfil", "♞ Knight": "♞ Caballo",
      "Tap the matching square on the board!": "¡Toca la casilla correcta en el tablero!",
      "Tap any highlighted green dot to jump!": "¡Toca un punto verde para saltar!",
      "Tap a green dot to jump · Right-click drag to draw arrows!": "Toca un punto verde para saltar · Clic derecho para flechas",
      "Tap a highlighted square to grab the ⭐ star!": "¡Toca una casilla iluminada para atrapar la ⭐!",
      "Jump in an L-shape and visit as many unique squares as you can without landing twice!": "Salta en forma de L y visita tantas casillas únicas como puedas sin repetir.",
      "Pick a piece and capture as many shiny ⭐ stars as you can using legal moves!": "Elige una pieza y atrapa todas las ⭐ estrellas con jugadas legales.",
      "👨‍👩‍👧 Parental Controls": "👨‍👩‍👧 Control Parental",
      "Enable Parental Controls": "Activar Control Parental", "Protect settings with an optional 4-digit Parent PIN": "Protege los ajustes con un PIN opcional de 4 dígitos",
      "Parent PIN (4 digits)": "PIN parental (4 dígitos)", "No PIN set yet": "Aún sin PIN", "Save PIN": "Guardar PIN", "Clear PIN": "Quitar PIN",
      "Disable Online Chat": "Desactivar chat online", "Hides multiplayer chat logs and message input": "Oculta el chat multijugador y el cuadro de mensajes",
      "Disable Online Multiplayer": "Desactivar multijugador online", "Keeps play limited to Bots, Pass & Play, Puzzles, Learn & Mini Games": "Limita el juego a Bots, 2 Jugadores, Puzles, Aprender y Minijuegos",
      "Kid-Safe Coach Mode": "Coach apto para niños", "Locks coaching to gentle Paper lines for younger players": "Fija el coach en el modo amable de Paper",
      "Daily Play-Time Limit": "Límite diario de tiempo", "No daily limit": "Sin límite diario", "Off": "Desactivado",
      "🔒 Parental Controls are locked. Enter Parent PIN to change settings.": "🔒 Control parental bloqueado. Introduce el PIN para cambiar ajustes.",
      "Unlock": "Desbloquear", "Daily Play-Time Limit Reached": "Límite diario alcanzado",
      "Time for a break! Come back tomorrow or ask a parent to unlock with the Parent PIN.": "¡Hora de descansar! Vuelve mañana o pide a tus padres el PIN.",
      "Unlock (+30 min)": "Desbloquear (+30 min)"
    },
    "uz-UZ": {
      "How Pieces Move": "Donalar qanday yuradi",
      "The Pawn": "Piyoda", "Forward 1 square (or 2 on its first move), captures diagonally.": "Oldinga 1 katak (birinchi yurishda 2), diagonal boʻylab uradi.",
      "The Rook": "Rux", "Slides any distance straight up, down, left, or right.": "Toʻgʻri chiziq boʻylab istalgan masofaga yuradi.",
      "The Bishop": "Fil", "Diagonal sniper — stays on its starting colour forever.": "Diagonal boʻylab yuradi va doim oʻz rangida qoladi.",
      "The Queen": "Farzin", "Rook + Bishop combined — the strongest piece on the board.": "Rux + Fil birga — taxtadagi eng kuchli dona.",
      "The Knight": "Ot", "Moves in an L-shape and is the ONLY piece that can jump!": "L shaklida yuradi va sakray oladigan YAGONA dona!",
      "The King": "Shoh", "Moves 1 square in any direction — protect him at all costs!": "Har tomonga 1 katak yuradi — uni doim himoya qiling!",
      "Castling": "Rokirovka", "The special King + Rook move that tucks your King to safety.": "Shoh va Ruxning maxsus himoya yurishi.",
      "En Passant": "Yoʻlda urish", "The sneaky pawn capture everyone thinks is a glitch.": "Hamma xato deb oʻylaydigan hiylakor piyoda yurishi.",
      "Pawn Promotion": "Piyodani aylantirish", "Reach the far end of the board and turn your pawn into a Queen!": "Oxirgi qatorga yetib, piyodani Farzinga aylantiring!",
      "🎮 Chess Mini Games": "🎮 Shaxmat Mini Oʻyinlari",
      "Fast, kid-friendly chess games to build vision, piece moves & board mastery — 100% offline.": "Bolalar va kattalar uchun tezkor oflayn shaxmat oʻyinlari.",
      "🎯 Coord Rush": "🎯 Koordinatalar", "🎨 Light or Dark?": "🎨 Oq yoki Qora?", "🐴 Knight's Tour": "🐴 Ot sayohati", "⭐ Piece Catch": "⭐ Yulduz tutish",
      "FIND THIS SQUARE": "SHU KATAKNI TOPING", "WHAT COLOUR IS THIS SQUARE?": "BU KATAK QANDAY RANGDA?",
      "KNIGHT'S TOUR": "OT SAYOHATI", "⭐ PIECE CATCH (KIDS' MODE)": "⭐ YULDUZ TUTISH (BOLALAR REJIMI)",
      "Score": "Ball", "Streak": "Seriya", "Time": "Vaqt", "Best": "Rekord", "Visited": "Koʻrilgan", "Moves Left": "Yurishlar", "Stars": "Yulduzlar",
      "▶ Start 30s Rush": "▶ 30s boshlash", "▶ Start 30s": "▶ 30s boshlash", "Chill Mode": "Erkin rejim",
      "Labels: ON": "Yozuvlar: YON", "Labels: OFF": "Yozuvlar: OʻCH", "⇅ White View": "⇅ Oqlar tomoni", "⇅ Black View": "⇅ Qoralar tomoni",
      "⬜ Light Square": "⬜ Oq katak", "⬛ Dark Square": "⬛ Qora katak",
      "↻ New Tour": "↻ Yangi sayohat", "↶ Undo": "↶ Bekor",
      "♛ Queen": "♛ Farzin", "♜ Rook": "♜ Rux", "♝ Bishop": "♝ Fil", "♞ Knight": "♞ Ot",
      "Tap the matching square on the board!": "Taxtadagi mos katakni bosing!",
      "Tap any highlighted green dot to jump!": "Sakrash uchun yashil nuqtani bosing!",
      "Tap a green dot to jump · Right-click drag to draw arrows!": "Yashil nuqtani bosing · Oʻng tugma bilan oʻq chizing!",
      "Tap a highlighted square to grab the ⭐ star!": "⭐ yulduzni olish uchun yoritilgan katakni bosing!",
      "Jump in an L-shape and visit as many unique squares as you can without landing twice!": "L shaklida sakrab, bir katakka ikki marta tushmay koʻproq katakni aylanib chiqing!",
      "Pick a piece and capture as many shiny ⭐ stars as you can using legal moves!": "Dona tanlab, qonuniy yurishlar bilan koʻproq ⭐ yulduz yigʻing!",
      "👨‍👩‍👧 Parental Controls": "👨‍👩‍👧 Ota-ona nazorati",
      "Enable Parental Controls": "Ota-ona nazoratini yoqish", "Protect settings with an optional 4-digit Parent PIN": "Sozlamalarni 4 xonali PIN kod bilan himoyalang",
      "Parent PIN (4 digits)": "Ota-ona PIN kodi (4 raqam)", "No PIN set yet": "PIN oʻrnatilmagan", "Save PIN": "PIN saqlash", "Clear PIN": "PIN oʻchirish",
      "Disable Online Chat": "Onlayn chatni oʻchirish", "Hides multiplayer chat logs and message input": "Chat xabarlari va yozish oynasini yashiradi",
      "Disable Online Multiplayer": "Onlayn oʻyinni oʻchirish", "Keeps play limited to Bots, Pass & Play, Puzzles, Learn & Mini Games": "Faqat botlar, 2 oʻyinchi, masalalar va darslarni qoldiradi",
      "Kid-Safe Coach Mode": "Bolalar uchun murabbiy", "Locks coaching to gentle Paper lines for younger players": "Murabbiyni yumshoq Paper rejimiga qulflaydi",
      "Daily Play-Time Limit": "Kunlik vaqt chegarasi", "No daily limit": "Chegara yoʻq", "Off": "Oʻchiq",
      "🔒 Parental Controls are locked. Enter Parent PIN to change settings.": "🔒 Ota-ona nazorati qulflangan. Oʻzgartirish uchun PIN kiriting.",
      "Unlock": "Ochish", "Daily Play-Time Limit Reached": "Kunlik oʻyin vaqti tugadi",
      "Time for a break! Come back tomorrow or ask a parent to unlock with the Parent PIN.": "Dam olish vaqti! Ertaga qayting yoki ota-onadan PIN soʻrang.",
      "Unlock (+30 min)": "Ochish (+30 daq)"
    },
    "ga-IE": {
      "How Pieces Move": "Conas a Bhogann na Píosaí",
      "The Pawn": "An Ceithearnach", "Forward 1 square (or 2 on its first move), captures diagonally.": "Ar aghaidh 1 chearnóg (nó 2 ar dtús), gabhann go trasnánach.",
      "The Rook": "An Caisleán", "Slides any distance straight up, down, left, or right.": "Sleamhnaíonn aon fhad go díreach suas, síos, clé nó deas.",
      "The Bishop": "An tEaspag", "Diagonal sniper — stays on its starting colour forever.": "Fanann sé ar an dath céanna go deo ar na trasnáin.",
      "The Queen": "An Bhanríon", "Rook + Bishop combined — the strongest piece on the board.": "Caisleán + Easpag le chéile — an píosa is láidre.",
      "The Knight": "An Ridire", "Moves in an L-shape and is the ONLY piece that can jump!": "Bogann i gcruth L — an t-aon phíosa a fhéadann léim!",
      "The King": "An Rí", "Moves 1 square in any direction — protect him at all costs!": "1 chearnóg in aon treo — cosain é ar gach costas!",
      "Castling": "Caisleánú", "The special King + Rook move that tucks your King to safety.": "Bogadh speisialta Rí + Caisleáin chun sábháilteachta.",
      "En Passant": "En Passant", "The sneaky pawn capture everyone thinks is a glitch.": "An ghabháil cheithearnaigh a cheaptar gur fabht é.",
      "Pawn Promotion": "Ardú Ceithearnaigh", "Reach the far end of the board and turn your pawn into a Queen!": "Sroich an taobh eile agus déan Banríon de!",
      "🎮 Chess Mini Games": "🎮 Mionchluichí Fichille",
      "Fast, kid-friendly chess games to build vision, piece moves & board mastery — 100% offline.": "Mionchluichí tapa fichille — 100% as líne.",
      "🎯 Coord Rush": "🎯 Rith Comhordanáidí", "🎨 Light or Dark?": "🎨 Geal nó Dorcha?", "🐴 Knight's Tour": "🐴 Turas an Ridire", "⭐ Piece Catch": "⭐ Gabh na Réaltaí",
      "FIND THIS SQUARE": "AIMSIÚ AN CHEARNÓG SEO", "WHAT COLOUR IS THIS SQUARE?": "CÉN DATH ATÁ AR AN gCEARNÓG SEO?",
      "KNIGHT'S TOUR": "TURAS AN RIDIRE", "⭐ PIECE CATCH (KIDS' MODE)": "⭐ GABH NA RÉALTAÍ (PÁISTÍ)",
      "Score": "Scór", "Streak": "Sraith", "Time": "Am", "Best": "Is Fearr", "Visited": "Cuairteanna", "Moves Left": "Bogtha Fágtha", "Stars": "Réaltaí",
      "▶ Start 30s Rush": "▶ Tosaigh 30s", "▶ Start 30s": "▶ Tosaigh 30s", "Chill Mode": "Mód Suaimhneach",
      "Labels: ON": "Lipéid: AR", "Labels: OFF": "Lipéid: AS", "⇅ White View": "⇅ Radharc Bán", "⇅ Black View": "⇅ Radharc Dubh",
      "⬜ Light Square": "⬜ Cearnóg Gheal", "⬛ Dark Square": "⬛ Cearnóg Dhorcha",
      "↻ New Tour": "↻ Turas Nua", "↶ Undo": "↶ Cealaigh",
      "♛ Queen": "♛ Banríon", "♜ Rook": "♜ Caisleán", "♝ Bishop": "♝ Easpag", "♞ Knight": "♞ Ridire",
      "Tap the matching square on the board!": "Tapáil an chearnóg cheart ar an gclár!",
      "Tap any highlighted green dot to jump!": "Tapáil ponc glas chun léim!",
      "Tap a green dot to jump · Right-click drag to draw arrows!": "Tapáil ponc glas · Deaschliceáil le haghaidh saigheada!",
      "Tap a highlighted square to grab the ⭐ star!": "Tapáil cearnóg chun an ⭐ réalta a ghabháil!",
      "👨‍👩‍👧 Parental Controls": "👨‍👩‍👧 Rialuithe Tuismitheoirí",
      "Enable Parental Controls": "Cumasaigh Rialuithe Tuismitheoirí", "Protect settings with an optional 4-digit Parent PIN": "Cosain socruithe le UAP 4 dhigit",
      "Parent PIN (4 digits)": "UAP Tuismitheora (4 dhigit)", "No PIN set yet": "Gan UAP fós", "Save PIN": "Sábháil UAP", "Clear PIN": "Glan UAP",
      "Disable Online Chat": "Díchumasaigh Comhrá", "Disable Online Multiplayer": "Díchumasaigh Il-imreoir Ar Líne",
      "Kid-Safe Coach Mode": "Cóitseálaí Sábháilte do Pháistí", "Daily Play-Time Limit": "Teorainn Laethúil Ama", "No daily limit": "Gan teorainn", "Off": "As",
      "Unlock": "Díghlasáil", "Daily Play-Time Limit Reached": "Teorainn Ama an Lae Sroichte", "Unlock (+30 min)": "Díghlasáil (+30 nóim)"
    },
    "gd-GB": {
      "How Pieces Move": "Mar a Ghluaiseas na Pìosan",
      "The Pawn": "Am Pàn", "Forward 1 square (or 2 on its first move), captures diagonally.": "Air adhart 1 cheàrnag (no 2 an toiseach), glacaidh gu trastanach.",
      "The Rook": "An Caisteal", "Slides any distance straight up, down, left, or right.": "Sleamhnaichidh e dìreach suas, sìos, clì no deas.",
      "The Bishop": "An t-Easbaig", "Diagonal sniper — stays on its starting colour forever.": "Fuirichidh e air an aon dath gu bràth.",
      "The Queen": "A' Bhanrigh", "Rook + Bishop combined — the strongest piece on the board.": "Caisteal + Easbaig còmhla — am pìos as làidire.",
      "The Knight": "An Ridire", "Moves in an L-shape and is the ONLY piece that can jump!": "Gluaisidh e ann an cumadh L agus leumaidh e thairis!",
      "The King": "An Rìgh", "Moves 1 square in any direction — protect him at all costs!": "1 cheàrnag ann an taobh sam bith — dìon e!",
      "Castling": "Caistealachadh", "The special King + Rook move that tucks your King to safety.": "Gluasad sònraichte Rìgh + Caisteil airson sàbhailteachd.",
      "En Passant": "En Passant", "The sneaky pawn capture everyone thinks is a glitch.": "Glacadh pàin sònraichte nach e mearachd a th' ann.",
      "Pawn Promotion": "Àrdachadh Pàin", "Reach the far end of the board and turn your pawn into a Queen!": "Ruig an deireadh is tionndaidh gu Bànrigh!",
      "🎮 Chess Mini Games": "🎮 Meanbh-gheamannan Tàileisg",
      "Fast, kid-friendly chess games to build vision, piece moves & board mastery — 100% offline.": "Geamannan luatha tàileisg — 100% far-loidhne.",
      "🎯 Coord Rush": "🎯 Rèis Co-chomharran", "🎨 Light or Dark?": "🎨 Solas no Dorcha?", "🐴 Knight's Tour": "🐴 Turas an Ridire", "⭐ Piece Catch": "⭐ Glac Rionnagan",
      "FIND THIS SQUARE": "LORG A' CHEÀRNAG SEO", "WHAT COLOUR IS THIS SQUARE?": "DÈ AN DATH A THA AIR A' CHEÀRNAG SEO?",
      "KNIGHT'S TOUR": "TURAS AN RIDIRE", "⭐ PIECE CATCH (KIDS' MODE)": "⭐ GLAC RIONNAGAN (CLANN)",
      "Score": "Sgòr", "Streak": "Sreath", "Time": "Ùine", "Best": "As Fheàrr", "Visited": "Tadhail", "Moves Left": "Gluasadan Air Fàgail", "Stars": "Rionnagan",
      "▶ Start 30s Rush": "▶ Tòisich 30s", "▶ Start 30s": "▶ Tòisich 30s", "Chill Mode": "Modh Sàmhach",
      "Labels: ON": "Leubailean: AIR", "Labels: OFF": "Leubailean: DHETH", "⇅ White View": "⇅ Sealladh Geal", "⇅ Black View": "⇅ Sealladh Dubh",
      "⬜ Light Square": "⬜ Ceàrnag Gheal", "⬛ Dark Square": "⬛ Ceàrnag Dhorcha",
      "↻ New Tour": "↻ Turas Ùr", "↶ Undo": "↶ Neo-dhèan",
      "♛ Queen": "♛ Bànrigh", "♜ Rook": "♜ Caisteal", "♝ Bishop": "♝ Easbaig", "♞ Knight": "♞ Ridire",
      "Tap the matching square on the board!": "Briog air a' cheàrnag cheart air a' bhòrd!",
      "Tap any highlighted green dot to jump!": "Briog air dot uaine airson leum!",
      "Tap a green dot to jump · Right-click drag to draw arrows!": "Briog air dot uaine · Deas-bhriog airson saighdean!",
      "Tap a highlighted square to grab the ⭐ star!": "Briog air ceàrnag airson an ⭐ rionnag fhaighinn!",
      "👨‍👩‍👧 Parental Controls": "👨‍👩‍👧 Smachd Pàrantan",
      "Enable Parental Controls": "Cuir an comas Smachd Pàrantan", "Protect settings with an optional 4-digit Parent PIN": "Dìon roghainnean le PIN 4-figear",
      "Parent PIN (4 digits)": "PIN Pàrant (4 figearan)", "No PIN set yet": "Gun PIN fhathast", "Save PIN": "Sàbhail PIN", "Clear PIN": "Glan PIN",
      "Disable Online Chat": "Cuir às do Chòmhradh", "Disable Online Multiplayer": "Cuir às do Chluich Air-loidhne",
      "Kid-Safe Coach Mode": "Coidse Sàbhailte do Chloinn", "Daily Play-Time Limit": "Crìoch Ùine Làitheil", "No daily limit": "Gun chrìoch", "Off": "Dheth",
      "Unlock": "Fuasgail", "Daily Play-Time Limit Reached": "Crìoch Ùine an Latha air a Ruigsinn", "Unlock (+30 min)": "Fuasgail (+30 mion)"
    },
    "de-DE": {
      "How Pieces Move": "Wie die Figuren ziehen",
      "The Pawn": "Der Bauer", "Forward 1 square (or 2 on its first move), captures diagonally.": "1 Feld vor (beim ersten Zug 2), schlägt diagonal.",
      "The Rook": "Der Turm", "Slides any distance straight up, down, left, or right.": "Zieht beliebig weit geradeaus, zurück oder seitwärts.",
      "The Bishop": "Der Läufer", "Diagonal sniper — stays on its starting colour forever.": "Diagonaler Scharfschütze — bleibt immer auf seiner Farbe.",
      "The Queen": "Die Dame", "Rook + Bishop combined — the strongest piece on the board.": "Turm + Läufer vereint — die stärkste Figur.",
      "The Knight": "Der Springer", "Moves in an L-shape and is the ONLY piece that can jump!": "Zieht in L-Form und darf als EINZIGE Figur springen!",
      "The King": "Der König", "Moves 1 square in any direction — protect him at all costs!": "1 Feld in jede Richtung — schütze ihn um jeden Preis!",
      "Castling": "Rochade", "The special King + Rook move that tucks your King to safety.": "Spezialzug mit König & Turm für mehr Sicherheit.",
      "En Passant": "En Passant", "The sneaky pawn capture everyone thinks is a glitch.": "Das Schlagen im Vorbeigehen — kein Bug, echte Regel!",
      "Pawn Promotion": "Bauernumwandlung", "Reach the far end of the board and turn your pawn into a Queen!": "Erreiche die letzte Reihe und verwandle den Bauern in eine Dame!",
      "🎮 Chess Mini Games": "🎮 Schach-Minispiele",
      "Fast, kid-friendly chess games to build vision, piece moves & board mastery — 100% offline.": "Schnelle, kinderfreundliche Schachspiele — 100% offline.",
      "🎯 Coord Rush": "🎯 Koordinaten-Sprint", "🎨 Light or Dark?": "🎨 Hell oder Dunkel?", "🐴 Knight's Tour": "🐴 Springerrundreise", "⭐ Piece Catch": "⭐ Sternenjagd",
      "FIND THIS SQUARE": "FINDE DIESES FELD", "WHAT COLOUR IS THIS SQUARE?": "WELCHE FARBE HAT DIESES FELD?",
      "KNIGHT'S TOUR": "SPRINGERRUNDREISE", "⭐ PIECE CATCH (KIDS' MODE)": "⭐ STERNENJAGD (KINDERMODUS)",
      "Score": "Punkte", "Streak": "Serie", "Time": "Zeit", "Best": "Rekord", "Visited": "Besucht", "Moves Left": "Züge frei", "Stars": "Sterne",
      "▶ Start 30s Rush": "▶ 30s starten", "▶ Start 30s": "▶ 30s starten", "Chill Mode": "Entspannt",
      "Labels: ON": "Beschriftung: AN", "Labels: OFF": "Beschriftung: AUS", "⇅ White View": "⇅ Weiß-Ansicht", "⇅ Black View": "⇅ Schwarz-Ansicht",
      "⬜ Light Square": "⬜ Helles Feld", "⬛ Dark Square": "⬛ Dunkles Feld",
      "↻ New Tour": "↻ Neue Tour", "↶ Undo": "↶ Zurück",
      "♛ Queen": "♛ Dame", "♜ Rook": "♜ Turm", "♝ Bishop": "♝ Läufer", "♞ Knight": "♞ Springer",
      "Tap the matching square on the board!": "Tippe das passende Feld auf dem Brett an!",
      "Tap any highlighted green dot to jump!": "Tippe auf einen grünen Punkt, um zu springen!",
      "Tap a green dot to jump · Right-click drag to draw arrows!": "Grüner Punkt = Sprung · Rechtsklick = Pfeile zeichnen!",
      "Tap a highlighted square to grab the ⭐ star!": "Tippe ein markiertes Feld an, um den ⭐ zu fangen!",
      "Jump in an L-shape and visit as many unique squares as you can without landing twice!": "Springe in L-Form und besuche möglichst viele Felder ohne Wiederholung!",
      "Pick a piece and capture as many shiny ⭐ stars as you can using legal moves!": "Wähle eine Figur und sammle mit legalen Zügen so viele ⭐ wie möglich!",
      "👨‍👩‍👧 Parental Controls": "👨‍👩‍👧 Kindersicherung",
      "Enable Parental Controls": "Kindersicherung aktivieren", "Protect settings with an optional 4-digit Parent PIN": "Einstellungen mit optionaler 4-stelliger PIN schützen",
      "Parent PIN (4 digits)": "Eltern-PIN (4 Ziffern)", "No PIN set yet": "Noch keine PIN gesetzt", "Save PIN": "PIN speichern", "Clear PIN": "PIN löschen",
      "Disable Online Chat": "Online-Chat deaktivieren", "Hides multiplayer chat logs and message input": "Blendet Chatverlauf und Eingabefeld aus",
      "Disable Online Multiplayer": "Online-Mehrspieler deaktivieren", "Keeps play limited to Bots, Pass & Play, Puzzles, Learn & Mini Games": "Beschränkt auf Bots, Zu zweit, Aufgaben, Lernen & Minispiele",
      "Kid-Safe Coach Mode": "Kinderfreundlicher Coach", "Locks coaching to gentle Paper lines for younger players": "Setzt den Coach auf den freundlichen Paper-Modus",
      "Daily Play-Time Limit": "Tägliches Zeitlimit", "No daily limit": "Kein Limit", "Off": "Aus",
      "🔒 Parental Controls are locked. Enter Parent PIN to change settings.": "🔒 Kindersicherung gesperrt. Gib die Eltern-PIN ein.",
      "Unlock": "Entsperren", "Daily Play-Time Limit Reached": "Tageslimit erreicht",
      "Time for a break! Come back tomorrow or ask a parent to unlock with the Parent PIN.": "Zeit für eine Pause! Komm morgen wieder oder frag nach der Eltern-PIN.",
      "Unlock (+30 min)": "Entsperren (+30 Min.)"
    },
    "fil-PH": {
      "How Pieces Move": "Paano Gumalaw ang mga Piyesa",
      "The Pawn": "Ang Pawn", "Forward 1 square (or 2 on its first move), captures diagonally.": "1 parisukat pasulong (o 2 sa unang tira), kumakain nang pahilis.",
      "The Rook": "Ang Rook", "Slides any distance straight up, down, left, or right.": "Dumudulas nang diretso pataas, pababa, pakaliwa, o pakanan.",
      "The Bishop": "Ang Bishop", "Diagonal sniper — stays on its starting colour forever.": "Dumudulas nang pahilis — habambuhay sa sariling kulay.",
      "The Queen": "Ang Queen", "Rook + Bishop combined — the strongest piece on the board.": "Rook + Bishop na pinagsama — pinakamalakas na piyesa.",
      "The Knight": "Ang Knight", "Moves in an L-shape and is the ONLY piece that can jump!": "Gumagalaw nang L-shape at TANGING piyesang nakakatalon!",
      "The King": "Ang King", "Moves 1 square in any direction — protect him at all costs!": "1 parisukat kahit saang direksyon — protektahan siya!",
      "Castling": "Castling", "The special King + Rook move that tucks your King to safety.": "Espesyal na galaw ng Hari + Rook para sa kaligtasan.",
      "En Passant": "En Passant", "The sneaky pawn capture everyone thinks is a glitch.": "Ang kakaibang huli ng pawn na akala ng iba ay daya.",
      "Pawn Promotion": "Promosyon ng Pawn", "Reach the far end of the board and turn your pawn into a Queen!": "Abutin ang dulo ng board at gawing Queen ang pawn mo!",
      "🎮 Chess Mini Games": "🎮 Mga Mini Game sa Ahedres",
      "Fast, kid-friendly chess games to build vision, piece moves & board mastery — 100% offline.": "Mabilis at pambatang larong ahedres — 100% offline.",
      "🎯 Coord Rush": "🎯 Coord Rush", "🎨 Light or Dark?": "🎨 Maliwanag o Madilim?", "🐴 Knight's Tour": "🐴 Lakbay ng Kabayo", "⭐ Piece Catch": "⭐ Huli ng Bituin",
      "FIND THIS SQUARE": "HANAPIN ANG PARISUKAT", "WHAT COLOUR IS THIS SQUARE?": "ANONG KULAY ANG PARISUKAT NA ITO?",
      "KNIGHT'S TOUR": "LAKBAY NG KABAYO", "⭐ PIECE CATCH (KIDS' MODE)": "⭐ HULI NG BITUIN (PAMBATA)",
      "Score": "Puntos", "Streak": "Sunod-sunod", "Time": "Oras", "Best": "Pinakamataas", "Visited": "Napuntahan", "Moves Left": "Natitirang Tira", "Stars": "Mga Bituin",
      "▶ Start 30s Rush": "▶ Simulan 30s", "▶ Start 30s": "▶ Simulan 30s", "Chill Mode": "Relax Mode",
      "Labels: ON": "Label: BUKAS", "Labels: OFF": "Label: SARADO", "⇅ White View": "⇅ Tingin ng Puti", "⇅ Black View": "⇅ Tingin ng Itim",
      "⬜ Light Square": "⬜ Maliwanag", "⬛ Dark Square": "⬛ Madilim",
      "↻ New Tour": "↻ Bagong Lakbay", "↶ Undo": "↶ I-undo",
      "♛ Queen": "♛ Queen", "♜ Rook": "♜ Rook", "♝ Bishop": "♝ Bishop", "♞ Knight": "♞ Knight",
      "Tap the matching square on the board!": "Pindutin ang tamang parisukat sa board!",
      "Tap any highlighted green dot to jump!": "Pindutin ang berdeng tuldok para tumalon!",
      "Tap a green dot to jump · Right-click drag to draw arrows!": "Pindutin ang berdeng tuldok · Right-click para mag-drawing ng palaso!",
      "Tap a highlighted square to grab the ⭐ star!": "Pindutin ang parisukat para kunin ang ⭐ bituin!",
      "Jump in an L-shape and visit as many unique squares as you can without landing twice!": "Tumalon nang L-shape at puntahan ang maraming parisukat nang walang ulit!",
      "Pick a piece and capture as many shiny ⭐ stars as you can using legal moves!": "Pumili ng piyesa at kunin ang maraming ⭐ bituin gamit ang legal na tira!",
      "👨‍👩‍👧 Parental Controls": "👨‍👩‍👧 Kontrol ng Magulang",
      "Enable Parental Controls": "I-on ang Kontrol ng Magulang", "Protect settings with an optional 4-digit Parent PIN": "Protektahan ang settings gamit ang 4-digit na PIN",
      "Parent PIN (4 digits)": "PIN ng Magulang (4 na numero)", "No PIN set yet": "Wala pang PIN", "Save PIN": "I-save ang PIN", "Clear PIN": "Alisin ang PIN",
      "Disable Online Chat": "I-off ang Online Chat", "Hides multiplayer chat logs and message input": "Itinatago ang chat at message box sa online",
      "Disable Online Multiplayer": "I-off ang Online Multiplayer", "Keeps play limited to Bots, Pass & Play, Puzzles, Learn & Mini Games": "Para sa Bots, Pass & Play, Palaisipan, Aral at Mini Games lang",
      "Kid-Safe Coach Mode": "Pambatang Coach Mode", "Locks coaching to gentle Paper lines for younger players": "Nililimitahan sa mabait na Paper coach",
      "Daily Play-Time Limit": "Limitasyon sa Oras Bawat Araw", "No daily limit": "Walang limitasyon", "Off": "Naka-off",
      "🔒 Parental Controls are locked. Enter Parent PIN to change settings.": "🔒 Naka-lock ang Kontrol ng Magulang. Ilagay ang PIN.",
      "Unlock": "Buksan", "Daily Play-Time Limit Reached": "Naabot na ang Limitasyon Ngayong Araw",
      "Time for a break! Come back tomorrow or ask a parent to unlock with the Parent PIN.": "Pahinga muna! Bumalik bukas o magpatulong sa magulang para buksan.",
      "Unlock (+30 min)": "Buksan (+30 min)"
    }
  };
  for (const [lang, extra] of Object.entries(UNIVERSAL_UI_PACK)) {
    if (PHRASES[lang]) Object.assign(PHRASES[lang], extra);
  }
  PHRASES["ru-RU"] = {
    "Home": "Главная", "Play": "Играть", "Analyse": "Анализ", "Puzzles": "Задачи", "Learn": "Обучение",
    "Mini Games": "Мини-игры", "Community": "Сообщество", "Chess": "Шахматы", "News": "Новости", "Download": "Скачать",
    "Language": "Язык", "Use English for Coach Lines": "Использовать английский для реплик тренера",
    "Clans": "Кланы", "Tournaments": "Турниры", "Bot vs Bot": "Бот против бота", "Bracket Mode": "Сетка турнира",
    "Save": "Сохранить", "Cancel": "Отмена", "Close": "Закрыть", "Search": "Поиск", "Back": "Назад", "Next": "Далее",
    "Hint": "Подсказка", "Flip": "Повернуть", "Undo": "Отменить", "Resign": "Сдаться", "Draw": "Ничья", "Rematch": "Реванш",
    "Parental Controls": "Родительский контроль", "Blindfold Mode": "Слепой режим", "Focus / Zen Mode": "Режим фокуса",
    "Streak Reminders": "Напоминания о серии", "Daily Play-Time Limit": "Дневной лимит времени"
  };
  PHRASES["fr-FR"] = {
    "Home": "Accueil", "Play": "Jouer", "Analyse": "Analyser", "Puzzles": "Problèmes", "Learn": "Apprendre",
    "Mini Games": "Mini-jeux", "Community": "Communauté", "Chess": "Échecs", "News": "Actualités", "Download": "Télécharger",
    "Language": "Langue", "Use English for Coach Lines": "Utiliser l'anglais pour les coachs",
    "Clans": "Clans", "Tournaments": "Tournois", "Bot vs Bot": "Bot vs Bot", "Bracket Mode": "Mode Tournoi",
    "Save": "Enregistrer", "Cancel": "Annuler", "Close": "Fermer", "Search": "Rechercher", "Back": "Retour", "Next": "Suivant",
    "Hint": "Indice", "Flip": "Retourner", "Undo": "Annuler", "Resign": "Abandonner", "Draw": "Nulle", "Rematch": "Revanche",
    "Parental Controls": "Contrôle parental", "Blindfold Mode": "Mode à l'aveugle", "Focus / Zen Mode": "Mode Zen",
    "Streak Reminders": "Rappels de série", "Daily Play-Time Limit": "Limite quotidienne"
  };
  PHRASES["pt-PT"] = {
    "Home": "Início", "Play": "Jogar", "Analyse": "Analisar", "Puzzles": "Problemas", "Learn": "Aprender",
    "Mini Games": "Minijogos", "Community": "Comunidade", "Chess": "Xadrez", "News": "Notícias", "Download": "Transferir",
    "Language": "Idioma", "Use English for Coach Lines": "Usar inglês para as falas do treinador",
    "Clans": "Clãs", "Tournaments": "Torneios", "Bot vs Bot": "Bot vs Bot", "Bracket Mode": "Modo Eliminatórias",
    "Save": "Guardar", "Cancel": "Cancelar", "Close": "Fechar", "Search": "Pesquisar", "Back": "Voltar", "Next": "Seguinte",
    "Hint": "Dica", "Flip": "Rodar", "Undo": "Anular", "Resign": "Desistir", "Draw": "Empate", "Rematch": "Desforra",
    "Parental Controls": "Controlo Parental", "Blindfold Mode": "Modo às Cegas", "Focus / Zen Mode": "Modo Zen",
    "Streak Reminders": "Lembretes de série", "Daily Play-Time Limit": "Limite diário"
  };

  const SEASON7_NEWS_I18N = {
    "es-ES": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Temporada 7: Comunidad, Turso SQLite persistente, 10 idiomas y control parental",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horda, Racing Kings, Memoria, Estadísticas, Trofeos y IA de variantes.",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, mapa de amenazas, Ocho Reinas y laboratorio de finales.",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), Ajedrez para 4 (14×14), Foros y 5 variantes.",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 bots, El Guantelete Felino, Damas, títulos WGM y voz localizada.",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Coaches más listos, flechas móviles y jugadas estrella"
    },
    "uz-UZ": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "7-mavsum: Hamjamiyat, Turso Cloud SQLite, 10 ta til va ota-ona nazorati!",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horde, Racing Kings, Xotira, Statistika, Kuboklar va bot tuzatishlari!",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, tahdid xaritasi, Sakkiz Farzin va endshpil laboratoriyasi!",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), 4 kishilik shaxmat (14×14), Forum va 5 ta variant!",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 bot, Mushuk Sinovi, Shashka, WGM unvonlari va oʻzbekcha yurish talaffuzi!",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Aqlliroq murabbiylar, mobil oʻqlar rejimi va sariq yulduzli yurishlar!"
    },
    "ga-IE": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Séasúr 7: Pobal, Turso Cloud SQLite, 10 dTeanga & Rialuithe Tuismitheoirí!",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horde, Racing Kings, Cuimhne, Staitisticí, Trófaithe & Ceartúcháin AI!",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, Léarscáil Bhagairtí, Ocht mBanríon & Saotharlann Deireadh Cluiche!",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), Ficheall 4 Imreoir (14×14), Fóraim & 5 Leagan!",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 Bota, Lámh-Éadaigh na gCat, Dám, Teidil WGM & Caint Bogtha Logánaithe!",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Cóitseálaithe Níos Cliste, Mód Saigheada Soghluaiste & Bogtha Réalta Bhuí!"
    },
    "gd-GB": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Ràith 7: Coimhearsnachd, Turso Cloud SQLite, 10 Cànanan & Smachd Pàrantan!",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horde, Racing Kings, Cuimhne, Staitistig, Duaisean & Càradh AI!",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, Mapa Bagairtean, Ochd Banrighrean & Obair-lann Deireadh-Gheama!",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), Tàileasg 4 Cluicheadairean (14×14), Fòraman & 5 Caochlaidhean!",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 Botaichean, Dùn nan Cat, Dàm, Tiotalan WGM & Bruidhinn Ghluasaid!",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Coidsean Nas Glic, Modh Saighdean Fòn & Gluasadan Rionnag Buidhe!"
    },
    "de-DE": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Saison 7: Community, Turso Cloud SQLite, 10 Sprachen & Kindersicherung!",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horde, Racing Kings, Gedächtnis, Karriere-Stats, Trophäen & KI-Fixes!",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, Bedrohungs-Heatmap, Acht Damen & Endspiel-Labor!",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), 4-Spieler-Schach (14×14), Foren & 5 Varianten!",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 Bots, Katzen-Spießrutenlauf, Dame, WGM-Titel & lokalisierte Zugansage!",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Schlauere Coaches, Mobile Pfeile & Gelbe-Stern-Züge!"
    },
    "fil-PH": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Season 7: Komunidad, Turso Cloud SQLite, 10 Wika at Kontrol ng Magulang!",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horde, Racing Kings, Position Flash, Stats, Tropeo at Variant AI Fixes!",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, Threat Heatmap, Eight Queens at Endgame Lab!",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), 4-Player Chess (14×14), Forums at 5 Variants!",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 Bots, The Cat Gauntlet, Dama, mga Titulong WGM at Lokal na Boses!",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Mas Matalinong Coach, Mobile Arrows Mode at mga Star Moves!"
    },
    "ru-RU": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Сезон 7: Сообщество, Turso Cloud SQLite, 10 языков и родительский контроль!",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Орда, Гонки королей, Память, Статистика, Трофеи и фиксы ИИ вариантов!",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, тепловая карта угроз, Восемь ферзей и эндшпиль-лаборатория!",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Шведские шахматы (2v2), Шахматы на 4 (14×14), Форум и 5 вариантов!",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 ботов, Кошачье испытание, шашки, титулы WGM и озвучка ходов!",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Более умные тренеры, мобильные стрелки и звёздные ходы!"
    },
    "fr-FR": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Saison 7 : Communauté, Turso Cloud SQLite, 10 langues et contrôle parental !",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horde, Racing Kings, Mémoire, Stats, Trophées et correctifs IA !",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, carte des menaces, Huit Reines et labo de finales !",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), Échecs à 4 (14×14), Forums & 5 variantes !",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 bots, Défi des Chats, Dames, titres WGM et voix localisée !",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Coachs plus intelligents, flèches mobiles et coups étoilés !"
    },
    "pt-PT": {
      "Season 7: Community, Persistent Turso Cloud SQLite, 10 Languages & Parental Controls!": "Temporada 7: Comunidade, Turso Cloud SQLite, 10 idiomas e controlo parental!",
      "Horde, Racing Kings, Position Flash, Career Insights, Trophies & Variant AI Fixes!": "Horda, Racing Kings, Memória, Estatísticas, Troféus e correções de IA!",
      "Puzzle Rush, Board Vision Threat Heatmap, Eight Queens & Endgame Lab!": "Puzzle Rush, mapa de ameaças, Oito Rainhas e laboratório de finais!",
      "Bughouse (2v2), 4-Player Chess (14×14), Forums & 5 Chess Variants!": "Bughouse (2v2), Xadrez de 4 (14×14), Fóruns e 5 variantes!",
      "67 Bots, The Cat Gauntlet, Checkers, WGM Titles & Localized Move Speech!": "67 bots, Desafio dos Gatos, Damas, títulos WGM e voz localizada!",
      "Tactically Smarter Coaches, Mobile Arrows Mode & Yellow-Star Moves!": "Treinadores mais inteligentes, setas móveis e lances com estrela!"
    }
  };
  for (const [lang, extra] of Object.entries(SEASON7_NEWS_I18N)) {
    if (PHRASES[lang]) Object.assign(PHRASES[lang], extra);
  }

  // Regex pattern translators for dynamic counters/status text
  const PATTERNS = {
    "es-ES": [
      [/^✓\s*Done$/, "✓ Hecho"],
      [/^✓\s*Completed$/, "✓ Completada"],
      [/^(\d+)\s+steps?$/i, "$1 pasos"],
      [/^Step\s+(\d+)\s*\/\s*(\d+)$/i, "Paso $1 / $2"],
      [/^Next Line\s*\(([^)]+)\)\s*→$/i, "Siguiente línea ($1) →"],
      [/^Your turn\s*\(White\)$/i, "Tu turno (Blancas)"],
      [/^Your turn\s*\(Black\)$/i, "Tu turno (Negras)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Demonstrating…$/i, "$1Paso $2 / $3 · Demostrando…"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(White\)$/i, "$1Paso $2 / $3 · Tu turno (Blancas)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(Black\)$/i, "$1Paso $2 / $3 · Tu turno (Negras)"],
      [/^(.+?)\s+Complete!\s*·\s*(\d+)\s+more lines?$/i, "¡$1 completada! · $2 líneas más"],
      [/^Up next:\s*(.+)$/i, "Siguiente: $1"],
      [/^You finished all lines in\s+(.+?)\.?$/i, "Has completado todas las líneas de $1."],
      [/^Welcome back,\s*(.+?)!$/i, "¡Bienvenido de nuevo, $1!"],
      [/^(\d+)\s+Unsolved Mistakes$/i, "$1 errores sin resolver"],
      [/^(\d+)\s+playable lessons$/i, "$1 lecciones jugables"],
      [/^All\s+(\d+)\s+lessons completed!$/i, "¡Las $1 lecciones completadas!"],
      [/^(\d+)\s+Day Streak$/i, "Racha de $1 días"],
      [/^Show more games\s*\((\d+)\s+left\)$/i, "Mostrar más partidas ($1 restantes)"]
    ],
    "uz-UZ": [
      [/^✓\s*Done$/, "✓ Tayyor"],
      [/^✓\s*Completed$/, "✓ Yakunlandi"],
      [/^(\d+)\s+steps?$/i, "$1 qadam"],
      [/^Step\s+(\d+)\s*\/\s*(\d+)$/i, "$1 / $2-qadam"],
      [/^Next Line\s*\(([^)]+)\)\s*→$/i, "Keyingi variant ($1) →"],
      [/^Your turn\s*\(White\)$/i, "Sizning navbat (Oqlar)"],
      [/^Your turn\s*\(Black\)$/i, "Sizning navbat (Qoralar)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Demonstrating…$/i, "$1$2 / $3-qadam · Koʻrsatilmoqda…"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(White\)$/i, "$1$2 / $3-qadam · Oqlar navbati"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(Black\)$/i, "$1$2 / $3-qadam · Qoralar navbati"],
      [/^(.+?)\s+Complete!\s*·\s*(\d+)\s+more lines?$/i, "$1 tugadi! · yana $2 variant"],
      [/^Up next:\s*(.+)$/i, "Keyingisi: $1"],
      [/^You finished all lines in\s+(.+?)\.?$/i, "$1 dagi barcha variantlar tugatildi."],
      [/^Welcome back,\s*(.+?)!$/i, "Xush kelibsiz, $1!"],
      [/^(\d+)\s+Unsolved Mistakes$/i, "$1 ta yechilmagan xato"],
      [/^(\d+)\s+playable lessons$/i, "$1 ta interaktiv dars"],
      [/^All\s+(\d+)\s+lessons completed!$/i, "Barcha $1 ta dars yakunlandi!"],
      [/^(\d+)\s+Day Streak$/i, "$1 kunlik seriya"],
      [/^Show more games\s*\((\d+)\s+left\)$/i, "Yana oʻyinlarni koʻrsatish ($1 qoldi)"]
    ],
    "ga-IE": [
      [/^✓\s*Done$/, "✓ Déanta"],
      [/^✓\s*Completed$/, "✓ Críochnaithe"],
      [/^(\d+)\s+steps?$/i, "$1 céim"],
      [/^Step\s+(\d+)\s*\/\s*(\d+)$/i, "Céim $1 / $2"],
      [/^Next Line\s*\(([^)]+)\)\s*→$/i, "An chéad líne ($1) →"],
      [/^Your turn\s*\(White\)$/i, "Do sheal (Bán)"],
      [/^Your turn\s*\(Black\)$/i, "Do sheal (Dubh)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Demonstrating…$/i, "$1Céim $2 / $3 · Ag taispeáint…"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(White\)$/i, "$1Céim $2 / $3 · Do sheal (Bán)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(Black\)$/i, "$1Céim $2 / $3 · Do sheal (Dubh)"],
      [/^(.+?)\s+Complete!\s*·\s*(\d+)\s+more lines?$/i, "$1 críochnaithe! · $2 líne eile"],
      [/^Up next:\s*(.+)$/i, "Ar aghaidh: $1"],
      [/^Welcome back,\s*(.+?)!$/i, "Fáilte ar ais, $1!"],
      [/^(\d+)\s+Unsolved Mistakes$/i, "$1 botún gan réiteach"],
      [/^(\d+)\s+playable lessons$/i, "$1 ceacht inimirthe"],
      [/^All\s+(\d+)\s+lessons completed!$/i, "Gach ceacht ($1) críochnaithe!"],
      [/^(\d+)\s+Day Streak$/i, "Sraith $1 lá"],
      [/^Show more games\s*\((\d+)\s+left\)$/i, "Taispeáin tuilleadh cluichí ($1 fágtha)"]
    ],
    "gd-GB": [
      [/^✓\s*Done$/, "✓ Deiseil"],
      [/^✓\s*Completed$/, "✓ Coileanta"],
      [/^(\d+)\s+steps?$/i, "$1 ceumannan"],
      [/^Step\s+(\d+)\s*\/\s*(\d+)$/i, "Ceum $1 / $2"],
      [/^Next Line\s*\(([^)]+)\)\s*→$/i, "An ath loidhne ($1) →"],
      [/^Your turn\s*\(White\)$/i, "Do thuras (Geal)"],
      [/^Your turn\s*\(Black\)$/i, "Do thuras (Dubh)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Demonstrating…$/i, "$1Ceum $2 / $3 · A' sealltainn…"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(White\)$/i, "$1Ceum $2 / $3 · Do thuras (Geal)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(Black\)$/i, "$1Ceum $2 / $3 · Do thuras (Dubh)"],
      [/^(.+?)\s+Complete!\s*·\s*(\d+)\s+more lines?$/i, "$1 deiseil! · $2 loidhne eile"],
      [/^Up next:\s*(.+)$/i, "Air adhart: $1"],
      [/^Welcome back,\s*(.+?)!$/i, "Fàilte air ais, $1!"],
      [/^(\d+)\s+Unsolved Mistakes$/i, "$1 mearachdan gun fuasgladh"],
      [/^(\d+)\s+playable lessons$/i, "$1 leasanan cluich"],
      [/^All\s+(\d+)\s+lessons completed!$/i, "A h-uile $1 leasan coileanta!"],
      [/^(\d+)\s+Day Streak$/i, "Sreath $1 latha"],
      [/^Show more games\s*\((\d+)\s+left\)$/i, "Seall barrachd gheamannan ($1 air fhàgail)"]
    ],
    "de-DE": [
      [/^✓\s*Done$/, "✓ Fertig"],
      [/^✓\s*Completed$/, "✓ Abgeschlossen"],
      [/^(\d+)\s+steps?$/i, "$1 Schritte"],
      [/^Step\s+(\d+)\s*\/\s*(\d+)$/i, "Schritt $1 / $2"],
      [/^Next Line\s*\(([^)]+)\)\s*→$/i, "Nächste Variante ($1) →"],
      [/^Your turn\s*\(White\)$/i, "Dein Zug (Weiß)"],
      [/^Your turn\s*\(Black\)$/i, "Dein Zug (Schwarz)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Demonstrating…$/i, "$1Schritt $2 / $3 · Zeige Zug…"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(White\)$/i, "$1Schritt $2 / $3 · Dein Zug (Weiß)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(Black\)$/i, "$1Schritt $2 / $3 · Dein Zug (Schwarz)"],
      [/^(.+?)\s+Complete!\s*·\s*(\d+)\s+more lines?$/i, "$1 fertig! · $2 weitere Varianten"],
      [/^Up next:\s*(.+)$/i, "Als Nächstes: $1"],
      [/^Welcome back,\s*(.+?)!$/i, "Willkommen zurück, $1!"],
      [/^(\d+)\s+Unsolved Mistakes$/i, "$1 ungelöste Fehler"],
      [/^(\d+)\s+playable lessons$/i, "$1 spielbare Lektionen"],
      [/^All\s+(\d+)\s+lessons completed!$/i, "Alle $1 Lektionen abgeschlossen!"],
      [/^(\d+)\s+Day Streak$/i, "$1 Tage Serie"],
      [/^Show more games\s*\((\d+)\s+left\)$/i, "Mehr Partien anzeigen ($1 übrig)"]
    ],
    "fil-PH": [
      [/^✓\s*Done$/, "✓ Tapos"],
      [/^✓\s*Completed$/, "✓ Kumpleto"],
      [/^(\d+)\s+steps?$/i, "$1 hakbang"],
      [/^Step\s+(\d+)\s*\/\s*(\d+)$/i, "Hakbang $1 / $2"],
      [/^Next Line\s*\(([^)]+)\)\s*→$/i, "Susunod na linya ($1) →"],
      [/^Your turn\s*\(White\)$/i, "Tira mo (Puti)"],
      [/^Your turn\s*\(Black\)$/i, "Tira mo (Itim)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Demonstrating…$/i, "$1Hakbang $2 / $3 · Ipinapakita…"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(White\)$/i, "$1Hakbang $2 / $3 · Tira mo (Puti)"],
      [/^(.*?)Step\s+(\d+)\s*\/\s*(\d+)\s*·\s*Your turn\s*\(Black\)$/i, "$1Hakbang $2 / $3 · Tira mo (Itim)"],
      [/^(.+?)\s+Complete!\s*·\s*(\d+)\s+more lines?$/i, "$1 tapos na! · $2 linya pa"],
      [/^Up next:\s*(.+)$/i, "Susunod: $1"],
      [/^Welcome back,\s*(.+?)!$/i, "Maligayang pagbabalik, $1!"],
      [/^(\d+)\s+Unsolved Mistakes$/i, "$1 mali na di pa nalulutas"],
      [/^(\d+)\s+playable lessons$/i, "$1 nalalarong aralin"],
      [/^All\s+(\d+)\s+lessons completed!$/i, "Tapos na lahat ng $1 aralin!"],
      [/^(\d+)\s+Day Streak$/i, "$1 araw na sunod-sunod"],
      [/^Show more games\s*\((\d+)\s+left\)$/i, "Magpakita pa ng laro ($1 natitira)"]
    ]
  };

  const UK_SPELLING = [
    [/\bAnalyze\b/g, "Analyse"], [/\banalyze\b/g, "analyse"],
    [/\bDefense\b/g, "Defence"], [/\bdefense\b/g, "defence"],
    [/\bFavorites\b/g, "Favourites"], [/\bfavorites\b/g, "favourites"],
    [/\bColor\b/g, "Colour"], [/\bcolor\b/g, "colour"],
    [/\bColors\b/g, "Colours"], [/\bcolors\b/g, "colours"],
    [/\bCenter\b/g, "Centre"], [/\bcenter\b/g, "centre"]
  ];

  // Cache original text node content + last value we wrote so dynamic DOM updates always re-translate cleanly
  const origText = new WeakMap();
  const lastWritten = new WeakMap();
  const origPh = new WeakMap();
  let isApplying = false;
  let moTimer = null;

  let curLang = "en-GB";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (SUPPORTED.includes(saved)) curLang = saved;
  } catch {}

  function translateSingleText(trimmed, lang) {
    const dict = PHRASES[lang];
    if (dict && dict[trimmed]) return dict[trimmed];
    const pats = PATTERNS[lang];
    if (pats) {
      for (const [re, rep] of pats) {
        if (re.test(trimmed)) return trimmed.replace(re, rep);
      }
    }
    return null;
  }

  function translateTextNodes(lang) {
    const dict = PHRASES[lang] || null;
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        const p = node.parentElement;
        if (!p || ["SCRIPT", "STYLE", "CODE", "TEXTAREA", "INPUT", "OPTION"].includes(p.tagName)) return NodeFilter.FILTER_REJECT;
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    let n;
    while ((n = walker.nextNode())) {
      const cur = n.nodeValue;
      // If JS updated an existing node with fresh text, refresh its cached base string
      if (!origText.has(n) || (lastWritten.has(n) && cur !== lastWritten.get(n))) {
        origText.set(n, cur);
      }
      const base = origText.get(n);
      const trimmed = base.trim();
      let next = base;
      if (lang === "en-GB") {
        for (const [re, rep] of UK_SPELLING) next = next.replace(re, rep);
      } else {
        const tr = translateSingleText(trimmed, lang);
        if (tr !== null) next = base.replace(trimmed, tr);
      }
      if (next !== cur) {
        n.nodeValue = next;
        lastWritten.set(n, next);
      } else if (!lastWritten.has(n)) {
        lastWritten.set(n, cur);
      }
    }
    // Translate placeholders on inputs
    document.querySelectorAll("input[placeholder], textarea[placeholder]").forEach(el => {
      if (!origPh.has(el)) origPh.set(el, el.getAttribute("placeholder") || "");
      const base = origPh.get(el);
      if (lang === "en-GB") el.setAttribute("placeholder", base);
      else if (dict && dict[base]) el.setAttribute("placeholder", dict[base]);
      else el.setAttribute("placeholder", base);
    });
  }

  function applyDom(lang = curLang) {
    if (isApplying || !document.body) return;
    isApplying = true;
    try {
      // 1. Exact + regex text-node phrase sweep
      translateTextNodes(lang);

      // 2. Priority selector overrides (nav, tabs, controls, buttons)
      for (const [sel, map] of UI_MAP) {
        const txt = map[lang];
        if (!txt) continue;
        document.querySelectorAll(sel).forEach(el => {
          if (el.children.length === 0) {
            if (el.textContent !== txt) el.textContent = txt;
            if (el.firstChild && el.firstChild.nodeType === Node.TEXT_NODE) {
              lastWritten.set(el.firstChild, txt);
            }
          } else {
            const tNode = Array.from(el.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim());
            if (tNode) {
              if (tNode.nodeValue !== txt) tNode.nodeValue = txt;
              lastWritten.set(tNode, txt);
            }
          }
        });
      }
    } finally {
      isApplying = false;
    }
  }

  function apply(lang = curLang) {
    if (!SUPPORTED.includes(lang)) lang = "en-GB";
    curLang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    document.documentElement.lang = lang;

    applyDom(lang);

    const selEl = document.getElementById("setLanguage");
    if (selEl && selEl.value !== lang) selEl.value = lang;
    document.querySelectorAll("#langSvgPicker [data-langpick]").forEach(b => {
      b.classList.toggle("active", b.dataset.langpick === lang);
    });

    if (lang === "es-ES") document.title = "PaperChess — Analizar · PaperPurr Studios";
    else if (lang === "uz-UZ") document.title = "PaperChess — Tahlil · PaperPurr Studios";
    else if (lang === "ga-IE") document.title = "PaperChess — Anailís · PaperPurr Studios";
    else if (lang === "gd-GB") document.title = "PaperChess — Mion-sgrùdadh · PaperPurr Studios";
    else if (lang === "de-DE") document.title = "PaperChess — Analysieren · PaperPurr Studios";
    else if (lang === "fil-PH") document.title = "PaperChess — Suriin · PaperPurr Studios";
    else if (lang === "ru-RU") document.title = "PaperChess — Анализ · PaperPurr Studios";
    else if (lang === "fr-FR") document.title = "PaperChess — Analyser · PaperPurr Studios";
    else if (lang === "pt-PT") document.title = "PaperChess — Analisar · PaperPurr Studios";
    else document.title = "PaperChess — Analyse · PaperPurr Studios";

    listeners.forEach(fn => { try { fn(lang); } catch {} });
  }

  function t(enText) {
    if (curLang === "en-GB") {
      let s = String(enText || "");
      for (const [re, rep] of UK_SPELLING) s = s.replace(re, rep);
      return s;
    }
    return (PHRASES[curLang] && PHRASES[curLang][enText]) || enText;
  }

  function badgeLabel(badgeKey, fallback) {
    return (BADGE_I18N[curLang] && BADGE_I18N[curLang][badgeKey]) || fallback || badgeKey;
  }

  function coachMoveLine(san, badgeKey, fallbackLabel) {
    try { if (localStorage.getItem("paperchess_coach_english_v1") === "1") return null; } catch {}
    const lbl = badgeLabel(badgeKey, fallbackLabel);
    if (curLang === "es-ES") return `<b>${san}</b> es <b>${lbl}</b>`;
    if (curLang === "uz-UZ") return `<b>${san}</b> — <b>${lbl}</b>`;
    if (curLang === "ga-IE") return `Is <b>${lbl}</b> é <b>${san}</b>`;
    if (curLang === "gd-GB") return `Is e <b>${lbl}</b> a th' ann an <b>${san}</b>`;
    if (curLang === "de-DE") return `<b>${san}</b> ist <b>${lbl}</b>`;
    if (curLang === "fil-PH") return `Ang <b>${san}</b> ay <b>${lbl}</b>`;
    if (curLang === "ru-RU") return `<b>${san}</b> — <b>${lbl}</b>`;
    if (curLang === "fr-FR") return `<b>${san}</b> est <b>${lbl}</b>`;
    if (curLang === "pt-PT") return `<b>${san}</b> é <b>${lbl}</b>`;
    return null;
  }

  function coachStartLine(coachId) {
    try { if (localStorage.getItem("paperchess_coach_english_v1") === "1") return null; } catch {}
    return (COACH_START_I18N[curLang] && COACH_START_I18N[curLang][coachId]) || null;
  }

  function postGameLine(bucket) {
    const bank = POST_GAME_I18N[curLang];
    if (!bank) return null;
    const arr = bank[bucket] || bank.win || [];
    return arr.length ? arr[Math.floor(Math.random() * arr.length)] : null;
  }

  function mistakeLine(kind, vars = {}) {
    const bank = MISTAKE_I18N[curLang];
    if (!bank || !bank[kind]) return null;
    let s = bank[kind];
    for (const [k, v] of Object.entries(vars)) s = s.replaceAll(`{${k}}`, String(v ?? ""));
    return s;
  }

  function lessonStepLine(san, isAuto, coachId = "paper") {
    const cid = ["paper", "shrimp", "levy", "maggy"].includes(coachId) ? coachId : "paper";
    const STEP_VOICE = {
      "es-ES": {
        paper:  isAuto ? `Observa <b>${san}</b>.` : `Juega <b>${san}</b>.`,
        shrimp: isAuto ? `¡Miau! Mira <b>${san}</b>.` : `¡Miau! Juega <b>${san}</b>.`,
        levy:   isAuto ? `Atento a <b>${san}</b>.` : `¡BOOM! Juega <b>${san}</b>!`,
        maggy:  isAuto ? `Fíjate en <b>${san}</b>.` : `Aquí toca <b>${san}</b>.`
      },
      "uz-UZ": {
        paper:  isAuto ? `<b>${san}</b> ni kuzating.` : `<b>${san}</b> yuring.`,
        shrimp: isAuto ? `Miyov! <b>${san}</b> ni koʻring.` : `Miyov! <b>${san}</b> yuring!`,
        levy:   isAuto ? `<b>${san}</b> ga eʼtibor bering!` : `BOOM! <b>${san}</b> yuring!`,
        maggy:  isAuto ? `<b>${san}</b> — oddiy va aniq.` : `Bu yerda <b>${san}</b>.`
      },
      "ga-IE": {
        paper:  isAuto ? `Féach ar <b>${san}</b>.` : `Imir <b>${san}</b>.`,
        shrimp: isAuto ? `Míabh! Féach <b>${san}</b>.` : `Míabh! Imir <b>${san}</b>!`,
        levy:   isAuto ? `Tabhair faoi deara <b>${san}</b>!` : `BOOM! Imir <b>${san}</b>!`,
        maggy:  isAuto ? `Gluaiseacht shoiléir: <b>${san}</b>.` : `Anseo: <b>${san}</b>.`
      },
      "gd-GB": {
        paper:  isAuto ? `Coimhead air <b>${san}</b>.` : `Cluich <b>${san}</b>.`,
        shrimp: isAuto ? `Mìau! Faic <b>${san}</b>.` : `Mìau! Cluich <b>${san}</b>!`,
        levy:   isAuto ? `Seall air <b>${san}</b>!` : `BOOM! Cluich <b>${san}</b>!`,
        maggy:  isAuto ? `Gluasad glan: <b>${san}</b>.` : `An seo: <b>${san}</b>.`
      },
      "de-DE": {
        paper:  isAuto ? `Schau dir <b>${san}</b> an.` : `Spiele <b>${san}</b>.`,
        shrimp: isAuto ? `Miau! Sieh dir <b>${san}</b> an.` : `Miau! Spiele <b>${san}</b>!`,
        levy:   isAuto ? `Achte auf <b>${san}</b>!` : `BOOM! Spiele <b>${san}</b>!`,
        maggy:  isAuto ? `Klarer Zug: <b>${san}</b>.` : `Hier passt <b>${san}</b>.`
      },
      "fil-PH": {
        paper:  isAuto ? `Tingnan ang <b>${san}</b>.` : `Itira ang <b>${san}</b>.`,
        shrimp: isAuto ? `Meow! Tingnan ang <b>${san}</b>.` : `Meow! Itira ang <b>${san}</b>!`,
        levy:   isAuto ? `Pansinin ang <b>${san}</b>!` : `BOOM! Itira ang <b>${san}</b>!`,
        maggy:  isAuto ? `Malinaw na tira: <b>${san}</b>.` : `Dito: <b>${san}</b>.`
      }
    };
    return (STEP_VOICE[curLang] && STEP_VOICE[curLang][cid]) || null;
  }

  function lessonDoneLine(lineName, nextLineName, coachId = "paper") {
    const cid = ["paper", "shrimp", "levy", "maggy"].includes(coachId) ? coachId : "paper";
    const DONE_VOICE = {
      "es-ES": {
        paper:  nextLineName ? `¡<b>${lineName}</b> completada! Pulsa <b>Siguiente línea →</b> para <b>${nextLineName}</b>.` : `¡Bien hecho! Has completado <b>${lineName}</b>.`,
        shrimp: nextLineName ? `¡PRRR! <b>${lineName}</b> lista. ¡Vamos con <b>${nextLineName}</b>!` : `¡PRRR! ¡Has terminado <b>${lineName}</b>!`,
        levy:   nextLineName ? `¡BOOM! <b>${lineName}</b> destrozada. ¡Siguiente: <b>${nextLineName}</b>!` : `¡BOOM! ¡<b>${lineName}</b> liquidada!`,
        maggy:  nextLineName ? `Correcto: <b>${lineName}</b>. Ahora veamos <b>${nextLineName}</b>.` : `Bien. <b>${lineName}</b> completada.`
      },
      "uz-UZ": {
        paper:  nextLineName ? `<b>${lineName}</b> tugadi! <b>${nextLineName}</b> uchun Keyingi variantni bosing.` : `Barakalla! <b>${lineName}</b> tugatildi.`,
        shrimp: nextLineName ? `PRRR! <b>${lineName}</b> tayyor! Endi <b>${nextLineName}</b>!` : `PRRR! <b>${lineName}</b> tugadi!`,
        levy:   nextLineName ? `BOOM! <b>${lineName}</b> yakunlandi! Keyingisi: <b>${nextLineName}</b>!` : `BOOM! <b>${lineName}</b> yanchildi!`,
        maggy:  nextLineName ? `Yaxshi. <b>${lineName}</b> tayyor, endi <b>${nextLineName}</b>.` : `Yaxshi. <b>${lineName}</b> yakunlandi.`
      },
      "ga-IE": {
        paper:  nextLineName ? `<b>${lineName}</b> críochnaithe! Brúigh <b>An chéad líne →</b> do <b>${nextLineName}</b>.` : `Maith thú! Tá <b>${lineName}</b> críochnaithe agat.`,
        shrimp: nextLineName ? `PRRR! <b>${lineName}</b> déanta! An chéad ceann: <b>${nextLineName}</b>!` : `PRRR! <b>${lineName}</b> déanta!`,
        levy:   nextLineName ? `BOOM! <b>${lineName}</b> brúite! Ar aghaidh go <b>${nextLineName}</b>!` : `BOOM! <b>${lineName}</b> déanta!`,
        maggy:  nextLineName ? `Ceart go leor: <b>${lineName}</b>. Anois <b>${nextLineName}</b>.` : `Maith go leor. <b>${lineName}</b> críochnaithe.`
      },
      "gd-GB": {
        paper:  nextLineName ? `<b>${lineName}</b> deiseil! Brùth <b>An ath loidhne →</b> airson <b>${nextLineName}</b>.` : `Math dhut! Rinn thu <b>${lineName}</b>.`,
        shrimp: nextLineName ? `PRRR! <b>${lineName}</b> deiseil! A-nis <b>${nextLineName}</b>!` : `PRRR! <b>${lineName}</b> deiseil!`,
        levy:   nextLineName ? `BOOM! <b>${lineName}</b> deiseil! Air adhart gu <b>${nextLineName}</b>!` : `BOOM! <b>${lineName}</b> deiseil!`,
        maggy:  nextLineName ? `Math gu leòr: <b>${lineName}</b>. A-nis <b>${nextLineName}</b>.` : `Math gu leòr. <b>${lineName}</b> deiseil.`
      },
      "de-DE": {
        paper:  nextLineName ? `<b>${lineName}</b> fertig! Klicke <b>Nächste Variante →</b> für <b>${nextLineName}</b>.` : `Gut gemacht! <b>${lineName}</b> abgeschlossen.`,
        shrimp: nextLineName ? `PRRR! <b>${lineName}</b> fertig! Weiter mit <b>${nextLineName}</b>!` : `PRRR! <b>${lineName}</b> geschafft!`,
        levy:   nextLineName ? `BOOM! <b>${lineName}</b> zerlegt! Nächste: <b>${nextLineName}</b>!` : `BOOM! <b>${lineName}</b> erledigt!`,
        maggy:  nextLineName ? `Sauber: <b>${lineName}</b>. Jetzt <b>${nextLineName}</b>.` : `Gut. <b>${lineName}</b> abgeschlossen.`
      },
      "fil-PH": {
        paper:  nextLineName ? `Tapos na ang <b>${lineName}</b>! Pindutin ang <b>Susunod na linya →</b> para sa <b>${nextLineName}</b>.` : `Magaling! Natapos mo ang <b>${lineName}</b>.`,
        shrimp: nextLineName ? `PRRR! Tapos na ang <b>${lineName}</b>! Sunod: <b>${nextLineName}</b>!` : `PRRR! Tapos na ang <b>${lineName}</b>!`,
        levy:   nextLineName ? `BOOM! Wasak ang <b>${lineName}</b>! Sunod: <b>${nextLineName}</b>!` : `BOOM! Tapos ang <b>${lineName}</b>!`,
        maggy:  nextLineName ? `Ayos: <b>${lineName}</b>. Ngayon <b>${nextLineName}</b>.` : `Ayos. Tapos na ang <b>${lineName}</b>.`
      }
    };
    return (DONE_VOICE[curLang] && DONE_VOICE[curLang][cid]) || null;
  }

  function startObserver() {
    if (typeof MutationObserver === "undefined" || !document.body) return;
    const obs = new MutationObserver(() => {
      if (isApplying) return;
      if (moTimer) return;
      moTimer = setTimeout(() => {
        moTimer = null;
        applyDom(curLang);
      }, 25);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }

  function renderLangSvgPicker() {
    const box = document.getElementById("langSvgPicker");
    if (!box) return;
    const items = [
      ["en-GB",  "GB",     "English (UK)"],
      ["es-ES",  "ES",     "Español"],
      ["uz-UZ",  "UZ",     "Oʻzbekcha"],
      ["ga-IE",  "IE",     "Gaeilge"],
      ["gd-GB",  "GB-SCT", "Gàidhlig"],
      ["de-DE",  "DE",     "Deutsch"],
      ["fil-PH", "PH",     "Filipino"],
      ["ru-RU",  "RU",     "Русский"],
      ["fr-FR",  "FR",     "Français"],
      ["pt-PT",  "PT",     "Português"]
    ];
    const flagFn = window.PaperChessFlags?.getFlagSvg;
    box.innerHTML = items.map(([code, fcode, label]) =>
      `<button type="button" class="lang-svg-btn${code === curLang ? " active" : ""}" data-langpick="${code}">${flagFn ? flagFn(fcode, 12) : ""}<span>${label}</span></button>`
    ).join("");
    box.querySelectorAll("[data-langpick]").forEach(btn => {
      btn.addEventListener("click", () => apply(btn.dataset.langpick));
    });
  }

  function init() {
    const selEl = document.getElementById("setLanguage");
    if (selEl) {
      selEl.value = curLang;
      selEl.addEventListener("change", () => apply(selEl.value));
    }
    apply(curLang);
    renderLangSvgPicker();
    startObserver();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.PaperChessI18n = {
    getLang: () => curLang,
    setLang: apply,
    apply,
    t,
    badgeLabel,
    coachMoveLine,
    coachStartLine,
    postGameLine,
    mistakeLine,
    lessonStepLine,
    lessonDoneLine,
    onChange: fn => listeners.add(fn),
    SUPPORTED
  };
})();
