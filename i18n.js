/* PaperChess Zero-Dependency Internationalisation
 * Supported locales (strictly NO American locales):
 *   - en-GB: English (UK)
 *   - es-ES: Español (España)
 *   - uz-UZ: Oʻzbekcha (Oʻzbekiston)
 *   - ga-IE: Gaeilge (Éire)
 *   - gd-GB: Gàidhlig (Alba)
 */
(() => {
  const LANG_KEY = "paperchess_lang_v1";
  const SUPPORTED = ["en-GB", "es-ES", "uz-UZ", "ga-IE", "gd-GB"];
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
    }
  };

  // Exact selector -> { "en-GB", "es-ES", "uz-UZ", "ga-IE", "gd-GB" }
  const UI_MAP = [
    ['.nav-tab[data-view="bots"]',    { "en-GB": "Play",     "es-ES": "Jugar",     "uz-UZ": "Oʻynash",     "ga-IE": "Imir",      "gd-GB": "Cluich" }],
    ['.nav-tab[data-view="analyze"]', { "en-GB": "Analyse",  "es-ES": "Analizar",  "uz-UZ": "Tahlil",      "ga-IE": "Anailís",   "gd-GB": "Mion-sgrùdadh" }],
    ['.nav-tab[data-view="puzzles"]', { "en-GB": "Puzzles",  "es-ES": "Puzles",    "uz-UZ": "Boshqotirma", "ga-IE": "Puzail",    "gd-GB": "Tòimhseachain" }],
    ['.nav-tab[data-view="learn"]',   { "en-GB": "Learn",    "es-ES": "Aprender",  "uz-UZ": "Oʻrganish",   "ga-IE": "Foghlaim",  "gd-GB": "Ionnsaich" }],
    ['.nav-tab[data-view="chess"]',   { "en-GB": "Chess",    "es-ES": "Ajedrez",   "uz-UZ": "Shaxmat",     "ga-IE": "Ficheall",  "gd-GB": "Tàileasg" }],
    ['.nav-tab[data-view="news"]',    { "en-GB": "News",     "es-ES": "Novedades", "uz-UZ": "Yangiliklar", "ga-IE": "Nuacht",    "gd-GB": "Naidheachdan" }],

    ['.msb-link[data-msb-view="bots"]',    { "en-GB": "▶ Play",     "es-ES": "▶ Jugar",     "uz-UZ": "▶ Oʻynash",     "ga-IE": "▶ Imir",      "gd-GB": "▶ Cluich" }],
    ['.msb-link[data-msb-view="analyze"]', { "en-GB": "📊 Analyse",  "es-ES": "📊 Analizar",  "uz-UZ": "📊 Tahlil",      "ga-IE": "📊 Anailís",   "gd-GB": "📊 Mion-sgrùdadh" }],
    ['.msb-link[data-msb-view="puzzles"]', { "en-GB": "🧩 Puzzles",  "es-ES": "🧩 Puzles",    "uz-UZ": "🧩 Boshqotirma", "ga-IE": "🧩 Puzail",    "gd-GB": "🧩 Tòimhseachain" }],
    ['.msb-link[data-msb-view="learn"]',   { "en-GB": "🎓 Learn",    "es-ES": "🎓 Aprender",  "uz-UZ": "🎓 Oʻrganish",   "ga-IE": "🎓 Foghlaim",  "gd-GB": "🎓 Ionnsaich" }],
    ['.msb-link[data-msb-view="chess"]',   { "en-GB": "♟ Chess",    "es-ES": "♟ Ajedrez",   "uz-UZ": "♟ Shaxmat",     "ga-IE": "♟ Ficheall",  "gd-GB": "♟ Tàileasg" }],
    ['.msb-link[data-msb-view="news"]',    { "en-GB": "📰 News",     "es-ES": "📰 Novedades", "uz-UZ": "📰 Yangiliklar", "ga-IE": "📰 Nuacht",    "gd-GB": "📰 Naidheachdan" }],

    ['[data-side="moves"]',   { "en-GB": "Moves",   "es-ES": "Jugadas",  "uz-UZ": "Yurishlar", "ga-IE": "Bogtha",     "gd-GB": "Gluasadan" }],
    ['[data-side="summary"]', { "en-GB": "Summary", "es-ES": "Resumen",  "uz-UZ": "Xulosa",    "ga-IE": "Achoimre",   "gd-GB": "Geàrr-chunntas" }],
    ['[data-side="import"]',  { "en-GB": "Import",  "es-ES": "Importar", "uz-UZ": "Import",    "ga-IE": "Iompórtáil", "gd-GB": "Ion-phortaich" }],
    ['[data-side="saved"]',   { "en-GB": "Saved",   "es-ES": "Guardados","uz-UZ": "Saqlangan", "ga-IE": "Sábháilte",  "gd-GB": "Air a shàbhaladh" }],

    ['#btnPlay .ctrl-label',          { "en-GB": "Play",      "es-ES": "Reproducir", "uz-UZ": "Ijro",     "ga-IE": "Seinn",       "gd-GB": "Cluich" }],
    ['#btnSaveAnalysis .ctrl-label',  { "en-GB": "Save",      "es-ES": "Guardar",    "uz-UZ": "Saqlash",  "ga-IE": "Sábháil",     "gd-GB": "Sàbhail" }],
    ['#btnShareAnalysis .ctrl-label', { "en-GB": "Share",     "es-ES": "Compartir",  "uz-UZ": "Ulashish", "ga-IE": "Roinn",       "gd-GB": "Roinn" }],
    ['#btnReviewCard .ctrl-label',    { "en-GB": "Card",      "es-ES": "Tarjeta",    "uz-UZ": "Karta",    "ga-IE": "Cárta",       "gd-GB": "Cairt" }],
    ['#btnReplayFx .ctrl-label',      { "en-GB": "Replay FX", "es-ES": "Repetir FX", "uz-UZ": "FX qayta", "ga-IE": "Athsheinn FX","gd-GB": "Ath-chluich FX" }],

    ['[data-playmode="bots"]',   { "en-GB": "🤖 Bots",         "es-ES": "🤖 Bots",           "uz-UZ": "🤖 Botlar",     "ga-IE": "🤖 Botaí",          "gd-GB": "🤖 Botaichean" }],
    ['[data-playmode="pass"]',   { "en-GB": "👥 Pass & Play",  "es-ES": "👥 Dos Jugadores",  "uz-UZ": "👥 2 oʻyinchi", "ga-IE": "👥 Beirt Imreoirí", "gd-GB": "👥 Dà Chluicheadair" }],
    ['[data-playmode="online"]', { "en-GB": "🌐 Online",       "es-ES": "🌐 En línea",       "uz-UZ": "🌐 Onlayn",     "ga-IE": "🌐 Ar líne",        "gd-GB": "🌐 Air loidhne" }],

    ['#btnQuickMatch',  { "en-GB": "⚡ Quick Match", "es-ES": "⚡ Partida rápida", "uz-UZ": "⚡ Tezkor oʻyin", "ga-IE": "⚡ Cluiche tapa", "gd-GB": "⚡ Geama luath" }],
    ['#btnCreateRoom',  { "en-GB": "Create Room",   "es-ES": "Crear sala",       "uz-UZ": "Xona ochish",   "ga-IE": "Cruthaigh seomra","gd-GB": "Cruthaich seòmar" }],
    ['#btnJoinRoom',    { "en-GB": "Join",          "es-ES": "Unirse",           "uz-UZ": "Qoʻshilish",    "ga-IE": "Bí páirteach",   "gd-GB": "Gabh pàirt" }],

    ['#btnBotNewGame .ctrl-label',  { "en-GB": "New",     "es-ES": "Nueva",    "uz-UZ": "Yangi",       "ga-IE": "Nua",       "gd-GB": "Ùr" }],
    ['#btnBotUndo .ctrl-label',     { "en-GB": "Undo",    "es-ES": "Deshacer", "uz-UZ": "Bekor",       "ga-IE": "Cealaigh",  "gd-GB": "Neo-dhèan" }],
    ['#btnBotFlip .ctrl-label',     { "en-GB": "Flip",    "es-ES": "Girar",    "uz-UZ": "Aylantirish", "ga-IE": "Smeach",    "gd-GB": "Tionndaidh" }],
    ['#btnBotResign .ctrl-label',   { "en-GB": "Resign",  "es-ES": "Rendirse", "uz-UZ": "Taslim",      "ga-IE": "Géill",     "gd-GB": "Gabh seachad" }],
    ['#btnBotDraw .ctrl-label',     { "en-GB": "Draw",    "es-ES": "Tablas",   "uz-UZ": "Durang",      "ga-IE": "Comhscór",  "gd-GB": "Co-ionann" }],
    ['#btnBotRematch .ctrl-label',  { "en-GB": "Rematch", "es-ES": "Revancha", "uz-UZ": "Revansh",     "ga-IE": "Athimirt",  "gd-GB": "Geama eile" }],
    ['#btnBotAnalyze .ctrl-label',  { "en-GB": "Analyse Game", "es-ES": "Analizar partida", "uz-UZ": "Oʻyinni tahlil qilish", "ga-IE": "Anailís ar an gCluiche", "gd-GB": "Mion-sgrùd an Geama" }],

    ['[data-lnside="lessons"]',  { "en-GB": "Lessons",   "es-ES": "Lecciones",    "uz-UZ": "Darslar",    "ga-IE": "Ceachtanna",  "gd-GB": "Leasanan" }],
    ['[data-lnside="trainer"]',  { "en-GB": "Trainer",   "es-ES": "Entrenador",   "uz-UZ": "Trener",     "ga-IE": "Traenálaí",   "gd-GB": "Trèanair" }],
    ['[data-lnside="mistakes"]', { "en-GB": "Mistakes",  "es-ES": "Errores",      "uz-UZ": "Xatolar",    "ga-IE": "Botúin",      "gd-GB": "Mearachdan" }],
    ['[data-lnside="vscoach"]',  { "en-GB": "Vs. Coach", "es-ES": "Vs. Coach",    "uz-UZ": "Murabbiy",   "ga-IE": "Vs. Cóitseálaí","gd-GB": "Vs. Coidse" }],
    ['[data-lnside="guide"]',    { "en-GB": "⭐ Skills",  "es-ES": "⭐ Habilidades","uz-UZ": "⭐ Koʻnikma", "ga-IE": "⭐ Scileanna", "gd-GB": "⭐ Sgilean" }],
    ['[data-lnside="chess"]',    { "en-GB": "♟ Chess",   "es-ES": "♟ Ajedrez",    "uz-UZ": "♟ Shaxmat",  "ga-IE": "♟ Ficheall",  "gd-GB": "♟ Tàileasg" }],

    ['#chessSubTabs [data-chtab="rules"]', { "en-GB": "📖 Rules",        "es-ES": "📖 Reglas",           "uz-UZ": "📖 Qoidalar",        "ga-IE": "📖 Rialacha",         "gd-GB": "📖 Riaghailtean" }],
    ['#chessSubTabs [data-chtab="terms"]', { "en-GB": "📚 Terms",        "es-ES": "📚 Términos",         "uz-UZ": "📚 Atamalar",        "ga-IE": "📚 Téarmaí",          "gd-GB": "📚 Briathran" }],
    ['#chessSubTabs [data-chtab="games"]', { "en-GB": "🏆 Famous Games", "es-ES": "🏆 Partidas famosas", "uz-UZ": "🏆 Mashhur oʻyinlar","ga-IE": "🏆 Cluichí Cáiliúla", "gd-GB": "🏆 Geamannan Ainmeil" }],

    ['#newsPageTabs [data-newspage="changelogs"]', { "en-GB": "Changelogs",      "es-ES": "Cambios",         "uz-UZ": "Yangilanishlar", "ga-IE": "Logaí Athraithe", "gd-GB": "Clàran Atharrachaidh" }],
    ['#newsPageTabs [data-newspage="bugs"]',       { "en-GB": "🐞 Report a Bug", "es-ES": "🐞 Informar fallo","uz-UZ": "🐞 Xato xabar",    "ga-IE": "🐞 Tuairiscigh Fabht","gd-GB": "🐞 Dèan aithris air mearachd" }],
    ['#newsFilterPills [data-newsfilter="all"]',     { "en-GB": "All",      "es-ES": "Todo",           "uz-UZ": "Barchasi",  "ga-IE": "Uile",        "gd-GB": "Uile" }],
    ['#newsFilterPills [data-newsfilter="feature"]', { "en-GB": "Features", "es-ES": "Novedades",      "uz-UZ": "Yangi",     "ga-IE": "Gnéithe",     "gd-GB": "Feartan" }],
    ['#newsFilterPills [data-newsfilter="fix"]',     { "en-GB": "Fixes",    "es-ES": "Correcciones",   "uz-UZ": "Tuzatish",  "ga-IE": "Ceartúcháin", "gd-GB": "Càraidhean" }],
    ['#newsFilterPills [data-newsfilter="update"]',  { "en-GB": "Updates",  "es-ES": "Actualizaciones","uz-UZ": "Yangilash", "ga-IE": "Nuashonruithe","gd-GB": "Ùrachaidhean" }],

    ['#settingsTabs [data-settab="engine"]',   { "en-GB": "Engine",   "es-ES": "Motor",      "uz-UZ": "Dvigatel",  "ga-IE": "Inneall",     "gd-GB": "Einnsean" }],
    ['#settingsTabs [data-settab="coach"]',    { "en-GB": "Coach",    "es-ES": "Entrenador", "uz-UZ": "Murabbiy",  "ga-IE": "Cóitseálaí",  "gd-GB": "Coidse" }],
    ['#settingsTabs [data-settab="board"]',    { "en-GB": "Board",    "es-ES": "Tablero",    "uz-UZ": "Doska",     "ga-IE": "Clár",        "gd-GB": "Bòrd" }],
    ['#settingsTabs [data-settab="gameplay"]', { "en-GB": "Play",     "es-ES": "Juego",      "uz-UZ": "Oʻyin",     "ga-IE": "Imirt",       "gd-GB": "Cluich" }],
    ['#settingsTabs [data-settab="labels"]',   { "en-GB": "Labels",   "es-ES": "Etiquetas",  "uz-UZ": "Yorliqlar", "ga-IE": "Lipéid",      "gd-GB": "Leubailean" }],
    ['#settingsTabs [data-settab="data"]',     { "en-GB": "Data",     "es-ES": "Datos",      "uz-UZ": "Maʼlumot",  "ga-IE": "Sonraí",      "gd-GB": "Dàta" }],

    ['#authTabs [data-authtab="login"]',       { "en-GB": "Log In",      "es-ES": "Entrar",        "uz-UZ": "Kirish",            "ga-IE": "Logáil isteach",  "gd-GB": "Log a-steach" }],
    ['#authTabs [data-authtab="signup"]',      { "en-GB": "Sign Up",     "es-ES": "Registrarse",   "uz-UZ": "Roʻyxatdan oʻtish", "ga-IE": "Cláraigh",        "gd-GB": "Clàraich" }],
    ['#authTabs [data-authtab="profile"]',     { "en-GB": "Profile",     "es-ES": "Perfil",        "uz-UZ": "Profil",            "ga-IE": "Próifíl",         "gd-GB": "Pròifil" }],
    ['#authTabs [data-authtab="friends"]',     { "en-GB": "Friends",     "es-ES": "Amigos",        "uz-UZ": "Doʻstlar",          "ga-IE": "Cairde",          "gd-GB": "Caraidean" }],
    ['#authTabs [data-authtab="leaderboard"]', { "en-GB": "Leaderboard", "es-ES": "Clasificación", "uz-UZ": "Reyting",           "ga-IE": "Clár ceannairí",  "gd-GB": "Clàr-stiùiridh" }],

    ['#btnGoReview',  { "en-GB": "★ Analysis", "es-ES": "★ Análisis", "uz-UZ": "★ Tahlil", "ga-IE": "★ Anailís", "gd-GB": "★ Mion-sgrùdadh" }],
    ['#btnGoRematch', { "en-GB": "Rematch",    "es-ES": "Revancha",   "uz-UZ": "Revansh",  "ga-IE": "Athimirt",  "gd-GB": "Geama eile" }],
    ['#settingsModal .settings-head h3', { "en-GB": "⚙ Settings", "es-ES": "⚙ Ajustes", "uz-UZ": "⚙ Sozlamalar", "ga-IE": "⚙ Socruithe", "gd-GB": "⚙ Roghainnean" }],
    ['#lblLanguage',    { "en-GB": "Language", "es-ES": "Idioma", "uz-UZ": "Til", "ga-IE": "Teanga", "gd-GB": "Cànan" }],
    ['#lblLanguageSub', {
      "en-GB": "English (UK), Spanish (Spain), Uzbek, Irish & Scottish Gaelic",
      "es-ES": "Inglés británico, español (España), uzbeko, irlandés y gaélico escocés",
      "uz-UZ": "Ingliz (UK), ispan, oʻzbek, irland va shotland gael tillari",
      "ga-IE": "Béarla (RA), Spáinnis (An Spáinn), Úisbéiceastáinis, Gaeilge & Gàidhlig",
      "gd-GB": "Beurla (RA), Spàinntis (An Spàinn), Usbagais, Gaeilge & Gàidhlig"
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
      [/^(\d+)\s+Day Streak$/i, "Racha de $1 días"]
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
      [/^(\d+)\s+Day Streak$/i, "$1 kunlik seriya"]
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
      [/^(\d+)\s+Day Streak$/i, "Sraith $1 lá"]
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
      [/^(\d+)\s+Day Streak$/i, "Sreath $1 latha"]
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
    const lbl = badgeLabel(badgeKey, fallbackLabel);
    if (curLang === "es-ES") return `<b>${san}</b> es <b>${lbl}</b>`;
    if (curLang === "uz-UZ") return `<b>${san}</b> — <b>${lbl}</b>`;
    if (curLang === "ga-IE") return `Is <b>${lbl}</b> é <b>${san}</b>`;
    if (curLang === "gd-GB") return `Is e <b>${lbl}</b> a th' ann an <b>${san}</b>`;
    return null;
  }

  function coachStartLine(coachId) {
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
      ["en-GB", "GB",     "English (UK)"],
      ["es-ES", "ES",     "Español"],
      ["uz-UZ", "UZ",     "Oʻzbekcha"],
      ["ga-IE", "IE",     "Gaeilge"],
      ["gd-GB", "GB-SCT", "Gàidhlig"]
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
