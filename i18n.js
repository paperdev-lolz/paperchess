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
      good: "Good", book: "Book", forced: "Forced", tricky: "Tricky",
      inaccuracy: "Inaccuracy", mistake: "Mistake", miss: "Miss", blunder: "Blunder", worst: "Worst"
    },
    "es-ES": {
      brilliant: "Brillante", great: "Genial", best: "Mejor", excellent: "Excelente",
      good: "Buena", book: "De libro", forced: "Forzada", tricky: "Truco",
      inaccuracy: "Imprecisión", mistake: "Error", miss: "Fallo", blunder: "Grave error", worst: "Peor"
    },
    "uz-UZ": {
      brilliant: "Ajoyib", great: "Zoʻr", best: "Eng yaxshi", excellent: "Mukammal",
      good: "Yaxshi", book: "Nazariy", forced: "Majburiy", tricky: "Hiyla",
      inaccuracy: "Noaniqlik", mistake: "Xato", miss: "Oʻtkazildi", blunder: "Qoʻpol xato", worst: "Eng yomon"
    },
    "ga-IE": {
      brilliant: "Sármhaith", great: "Iontach", best: "Is fearr", excellent: "Ar fheabhas",
      good: "Maith", book: "Leabhar", forced: "Éigeantach", tricky: "Cleasach",
      inaccuracy: "Míchruinneas", mistake: "Botún", miss: "Caillte", blunder: "Botún mór", worst: "Is measa"
    },
    "gd-GB": {
      brilliant: "Sàr-mhath", great: "Mìorbhaileach", best: "As fheàrr", excellent: "Air leth",
      good: "Math", book: "Leabhar", forced: "Èignichte", tricky: "Cleasach",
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
    ['.nav-tab[data-view="news"]',    { "en-GB": "News",     "es-ES": "Novedades", "uz-UZ": "Yangiliklar", "ga-IE": "Nuacht",    "gd-GB": "Naidheachdan" }],

    ['.msb-link[data-msb-view="bots"]',    { "en-GB": "▶ Play",     "es-ES": "▶ Jugar",     "uz-UZ": "▶ Oʻynash",     "ga-IE": "▶ Imir",      "gd-GB": "▶ Cluich" }],
    ['.msb-link[data-msb-view="analyze"]', { "en-GB": "📊 Analyse",  "es-ES": "📊 Analizar",  "uz-UZ": "📊 Tahlil",      "ga-IE": "📊 Anailís",   "gd-GB": "📊 Mion-sgrùdadh" }],
    ['.msb-link[data-msb-view="puzzles"]', { "en-GB": "🧩 Puzzles",  "es-ES": "🧩 Puzles",    "uz-UZ": "🧩 Boshqotirma", "ga-IE": "🧩 Puzail",    "gd-GB": "🧩 Tòimhseachain" }],
    ['.msb-link[data-msb-view="learn"]',   { "en-GB": "🎓 Learn",    "es-ES": "🎓 Aprender",  "uz-UZ": "🎓 Oʻrganish",   "ga-IE": "🎓 Foghlaim",  "gd-GB": "🎓 Ionnsaich" }],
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

  const UK_SPELLING = [
    [/\bAnalyze\b/g, "Analyse"], [/\banalyze\b/g, "analyse"],
    [/\bFavorites\b/g, "Favourites"], [/\bfavorites\b/g, "favourites"],
    [/\bColor\b/g, "Colour"], [/\bcolor\b/g, "colour"],
    [/\bColors\b/g, "Colours"], [/\bcolors\b/g, "colours"],
    [/\bCenter\b/g, "Centre"], [/\bcenter\b/g, "centre"]
  ];

  // Cache original text node content so switching back to en-GB always restores cleanly
  const origText = new WeakMap();
  const origPh = new WeakMap();

  let curLang = "en-GB";
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (SUPPORTED.includes(saved)) curLang = saved;
  } catch {}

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
      if (!origText.has(n)) origText.set(n, n.nodeValue);
      const base = origText.get(n);
      const trimmed = base.trim();
      if (lang === "en-GB") {
        let s = base;
        for (const [re, rep] of UK_SPELLING) s = s.replace(re, rep);
        n.nodeValue = s;
      } else if (dict && dict[trimmed]) {
        n.nodeValue = base.replace(trimmed, dict[trimmed]);
      } else if (base !== n.nodeValue) {
        n.nodeValue = base;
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

  function apply(lang = curLang) {
    if (!SUPPORTED.includes(lang)) lang = "en-GB";
    curLang = lang;
    try { localStorage.setItem(LANG_KEY, lang); } catch {}
    document.documentElement.lang = lang;

    // 1. Exact text-node phrase sweep
    translateTextNodes(lang);

    // 2. Priority selector overrides (nav, tabs, controls, buttons)
    for (const [sel, map] of UI_MAP) {
      const txt = map[lang];
      if (!txt) continue;
      document.querySelectorAll(sel).forEach(el => {
        if (el.children.length === 0) el.textContent = txt;
        else {
          const tNode = Array.from(el.childNodes).find(n => n.nodeType === Node.TEXT_NODE && n.nodeValue.trim());
          if (tNode) tNode.nodeValue = txt;
        }
      });
    }

    const selEl = document.getElementById("setLanguage");
    if (selEl && selEl.value !== lang) selEl.value = lang;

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

  function init() {
    const selEl = document.getElementById("setLanguage");
    if (selEl) {
      selEl.value = curLang;
      selEl.addEventListener("change", () => apply(selEl.value));
    }
    apply(curLang);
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
    onChange: fn => listeners.add(fn),
    SUPPORTED
  };
})();
