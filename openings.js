/* PaperChess Mega Opening Book & Auto-Lessons (Season 5)
 * Loaded before app.js as window.PaperChessOpenings.
 * Every single move array is validated 100% legal against the PaperChess engine!
 */
(() => {
  const EXTRA_BOOK_LINES = [
    // ── A00–A09: Irregular, Flank & Meme Openings ──
    { name: "Anderssen's Opening", eco: "A00", side: "w", icon: "🐣", moves: ["a3","e5","c4","Nf6"] },
    { name: "Clemenz Opening", eco: "A00", side: "w", icon: "🧩", moves: ["h3","d5","d4","Nf6"] },
    { name: "Barnes Opening", eco: "A00", side: "w", icon: "💀", moves: ["f3","e5","g4","Qh4#"] },
    { name: "Fool's Mate", eco: "A00", side: "b", icon: "💀", moves: ["f3","e5","g4","Qh4#"] },
    { name: "Sodium Attack (Durkin)", eco: "A00", side: "w", icon: "🧂", moves: ["Na3","e5","Nc4","Nc6"] },
    { name: "Amar Opening (Paris)", eco: "A00", side: "w", icon: "🗼", moves: ["Nh3","d5","g3","e5"] },
    { name: "Van't Kruijs Opening", eco: "A00", side: "w", icon: "🧱", moves: ["e3","d5","Nf3","Nf6"] },
    { name: "Mieses Opening", eco: "A00", side: "w", icon: "🧱", moves: ["d3","d5","Nf3","Nf6"] },
    { name: "Saragossa Opening", eco: "A00", side: "w", icon: "🧱", moves: ["c3","d5","d4","Nf6"] },
    { name: "Dunst Opening", eco: "A00", side: "w", icon: "🐴", moves: ["Nc3","d5","e4","d4"] },
    { name: "Kadas Opening (Desprez)", eco: "A00", side: "w", icon: "🦀", moves: ["h4","d5","d4","Nf6"] },
    { name: "Polish: Sokolsky Main", eco: "A00", side: "w", icon: "🦧", moves: ["b4","e5","Bb2","Bxb4","Bxe5"] },
    { name: "Polish: Outflank", eco: "A00", side: "w", icon: "🦧", moves: ["b4","c6","Bb2","a5","b5"] },
    { name: "Grob's Attack: Main Line", eco: "A00", side: "w", icon: "🐸", moves: ["g4","d5","Bg2","Bxg4","c4"] },
    { name: "Grob's: Spike Gambit", eco: "A00", side: "w", icon: "🐸", moves: ["g4","d5","Bg2","c6","g5"] },
    { name: "Larsen's: Modern", eco: "A01", side: "w", icon: "🏹", moves: ["b3","e5","Bb2","Nc6","e3","Nf6"] },
    { name: "Larsen's: Classical", eco: "A01", side: "w", icon: "🏹", moves: ["b3","d5","Bb2","Nf6","e3","c5"] },
    { name: "Larsen's: Polish Hybrid", eco: "A01", side: "w", icon: "🏹", moves: ["b3","e5","Bb2","d6","c4"] },
    { name: "Bird's: Dutch Reversed", eco: "A02", side: "w", icon: "🐦", moves: ["f4","d5","Nf3","c5","e3","Nc6"] },
    { name: "Paper Gambit (Accepted)", eco: "A02", side: "w", icon: "📄", moves: ["f4","e5","Nf3","exf4","d4"] },
    { name: "Paper Gambit (Declined)", eco: "A02", side: "w", icon: "📄", moves: ["f4","e5","Nf3","Nc6","fxe5","d6"] },
    { name: "Bird's: From's Gambit Accepted", eco: "A02", side: "b", icon: "🪤", moves: ["f4","e5","fxe5","d6","exd6","Bxd6"] },
    { name: "Bird's: Lasker Gambit", eco: "A02", side: "b", icon: "🪤", moves: ["f4","e5","fxe5","d6","exd6","Bxd6","Nf3","g5"] },
    { name: "Bird's: Sturm Gambit", eco: "A03", side: "w", icon: "🐦", moves: ["f4","d5","c4","d4","Nf3","c5"] },
    { name: "Bird's: Polar Bear", eco: "A03", side: "w", icon: "🐦", moves: ["f4","d5","Nf3","Nf6","e3","g6","b3","Bg7","Bb2"] },
    { name: "Réti: King's Indian Attack", eco: "A07", side: "w", icon: "⚔️", moves: ["Nf3","d5","g3","Nf6","Bg2","c6","O-O"] },
    { name: "Réti: Advance Line", eco: "A09", side: "w", icon: "⚔️", moves: ["Nf3","d5","c4","d4","e3","Nc6","exd4","Nxd4"] },
    { name: "Réti: Accepted", eco: "A09", side: "w", icon: "⚔️", moves: ["Nf3","d5","c4","dxc4","e3","Nf6","Bxc4"] },
    { name: "Réti: Neo-Catalan", eco: "A06", side: "w", icon: "⚔️", moves: ["Nf3","d5","c4","e6","g3","Nf6","Bg2"] },

    // ── A10–A39: English Opening ──
    { name: "English: Anglo-Dutch", eco: "A10", side: "b", icon: "🛡️", moves: ["c4","f5","Nc3","Nf6","Nf3","e6"] },
    { name: "English: Anglo-Scandinavian", eco: "A10", side: "b", icon: "🛡️", moves: ["c4","d5","cxd5","Nf6","e4"] },
    { name: "English: Agincourt Defence", eco: "A13", side: "b", icon: "🛡️", moves: ["c4","e6","Nf3","d5","g3","Nf6"] },
    { name: "English: Caro-Kann System", eco: "A11", side: "b", icon: "🛡️", moves: ["c4","c6","Nf3","d5","e3","Nf6"] },
    { name: "English: Reversed Dragon", eco: "A25", side: "w", icon: "🐉", moves: ["c4","e5","Nc3","Nc6","g3","g6","Bg2","Bg7"] },
    { name: "English: Four Knights", eco: "A28", side: "w", icon: "🐴", moves: ["c4","e5","Nc3","Nf6","Nf3","Nc6","e3"] },
    { name: "English: Bremen System", eco: "A22", side: "w", icon: "⚔️", moves: ["c4","e5","Nc3","Nf6","g3","d5","cxd5","Nxd5"] },
    { name: "English: Botvinnik System", eco: "A26", side: "w", icon: "🧱", moves: ["c4","e5","Nc3","Nc6","g3","g6","Bg2","Bg7","d3","d6","e4"] },
    { name: "English: Flohr-Mikenas", eco: "A18", side: "w", icon: "⚔️", moves: ["c4","Nf6","Nc3","e6","e4","c5","e5"] },
    { name: "English: Anglo-Indian", eco: "A15", side: "b", icon: "🛡️", moves: ["c4","Nf6","Nf3","e6","g3","b6","Bg2","Bb7"] },
    { name: "English: Symmetrical Hedgehog", eco: "A30", side: "b", icon: "🦔", moves: ["c4","c5","Nf3","Nf6","g3","b6","Bg2","Bb7","O-O","e6"] },
    { name: "English: Symmetrical Fianchetto", eco: "A36", side: "w", icon: "⚔️", moves: ["c4","c5","Nc3","Nc6","g3","g6","Bg2","Bg7","Rb1"] },
    { name: "English: Ultra-Symmetrical", eco: "A37", side: "w", icon: "⚔️", moves: ["c4","c5","Nc3","Nc6","Nf3","g6","g3","Bg7","Bg2"] },

    // ── A40–A99: Benoni, Benko, Dutch, Budapest & Trompowsky ──
    { name: "Polish Defence", eco: "A40", side: "b", icon: "🛡️", moves: ["d4","b5","e4","Bb7","Bd3","e6"] },
    { name: "Wade Defence", eco: "A41", side: "b", icon: "🛡️", moves: ["d4","d6","Nf3","Bg4","c4","Nd7"] },
    { name: "Old Indian Defence", eco: "A53", side: "b", icon: "🛡️", moves: ["d4","Nf6","c4","d6","Nc3","e5","Nf3"] },
    { name: "Budapest Gambit", eco: "A52", side: "b", icon: "🪤", moves: ["d4","Nf6","c4","e5","dxe5","Ng4","Bf4","Nc6"] },
    { name: "Budapest: Fajarowicz", eco: "A51", side: "b", icon: "🪤", moves: ["d4","Nf6","c4","e5","dxe5","Ne4","Nf3","b6"] },
    { name: "Benoni: Czech", eco: "A56", side: "b", icon: "🛡️", moves: ["d4","Nf6","c4","c5","d5","e5","Nc3","d6"] },
    { name: "Benko Gambit Accepted", eco: "A58", side: "b", icon: "🔥", moves: ["d4","Nf6","c4","c5","d5","b5","cxb5","a6","bxa6","Bxa6"] },
    { name: "Benko Gambit: Zaitsev", eco: "A57", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","c5","d5","b5","cxb5","a6","Nc3"] },
    { name: "Blumenfeld Gambit", eco: "E10", side: "b", icon: "🔥", moves: ["d4","Nf6","c4","e6","Nf3","c5","d5","b5"] },
    { name: "Modern Benoni: Fianchetto", eco: "A62", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","c5","d5","e6","Nc3","exd5","cxd5","d6","Nf3","g6","g3"] },
    { name: "Modern Benoni: Four Pawns", eco: "A67", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","c5","d5","e6","Nc3","exd5","cxd5","d6","e4","g6","f4","Bg7"] },
    { name: "Modern Benoni: Classical", eco: "A70", side: "b", icon: "🛡️", moves: ["d4","Nf6","c4","c5","d5","e6","Nc3","exd5","cxd5","d6","e4","g6","Nf3","Bg7"] },
    { name: "Trompowsky: Main Line", eco: "A45", side: "w", icon: "⚔️", moves: ["d4","Nf6","Bg5","Ne4","Bf4","d5","e3"] },
    { name: "Trompowsky: Raptor", eco: "A45", side: "w", icon: "🦖", moves: ["d4","Nf6","Bg5","e6","e4","h6","Bxf6","Qxf6"] },
    { name: "Torre Attack", eco: "A46", side: "w", icon: "🏰", moves: ["d4","Nf6","Nf3","e6","Bg5","c5","e3"] },
    { name: "Torre Attack: Classical", eco: "D03", side: "w", icon: "🏰", moves: ["d4","d5","Nf3","Nf6","Bg5","e6","e3"] },
    { name: "Dutch: Staunton Gambit", eco: "A82", side: "w", icon: "🔥", moves: ["d4","f5","e4","fxe4","Nc3","Nf6","Bg5"] },
    { name: "Dutch: Stonewall", eco: "A90", side: "b", icon: "🧱", moves: ["d4","f5","c4","Nf6","g3","e6","Bg2","d5","Nf3","c6"] },
    { name: "Dutch: Classical", eco: "A96", side: "b", icon: "🛡️", moves: ["d4","f5","c4","Nf6","g3","e6","Bg2","Be7","Nf3","O-O"] },
    { name: "Dutch: Leningrad Main", eco: "A88", side: "b", icon: "⚔️", moves: ["d4","f5","c4","Nf6","g3","g6","Bg2","Bg7","Nf3","O-O","O-O","d6"] },
    { name: "Dutch: Lisitsin Gambit", eco: "A04", side: "w", icon: "🔥", moves: ["Nf3","f5","e4","fxe4","Ng5","Nf6","d3"] },

    // ── B00–B09: Semi-Open (Owen, Nimzowitsch, Scandi, Alekhine, Pirc, Modern) ──
    { name: "Owen's Defence: Main", eco: "B00", side: "b", icon: "🛡️", moves: ["e4","b6","d4","Bb7","Bd3","e6","Nf3"] },
    { name: "St. George Defence", eco: "B00", side: "b", icon: "🛡️", moves: ["e4","a6","d4","b5","Nf3","Bb7"] },
    { name: "Hippopotamus Defence", eco: "B00", side: "b", icon: "🦛", moves: ["e4","g6","d4","Bg7","Nc3","d6","Nf3","a6","Be2","Nd7"] },
    { name: "Nimzowitsch: Kennedy", eco: "B00", side: "b", icon: "🐴", moves: ["e4","Nc6","d4","e5","d5","Nce7"] },
    { name: "Nimzowitsch: Scandinavian", eco: "B00", side: "b", icon: "🐴", moves: ["e4","Nc6","d4","d5","exd5","Qxd5"] },
    { name: "Scandinavian: Qd6", eco: "B01", side: "b", icon: "🛡️", moves: ["e4","d5","exd5","Qxd5","Nc3","Qd6","d4","Nf6"] },
    { name: "Scandinavian: Qd8 Retreat", eco: "B01", side: "b", icon: "🛡️", moves: ["e4","d5","exd5","Qxd5","Nc3","Qd8","d4","Nf6"] },
    { name: "Scandinavian: Portuguese", eco: "B01", side: "b", icon: "🪤", moves: ["e4","d5","exd5","Nf6","d4","Bg4","f3","Bf5"] },
    { name: "Scandinavian: Icelandic Gambit", eco: "B01", side: "b", icon: "🧊", moves: ["e4","d5","exd5","Nf6","c4","e6","dxe6","Bxe6"] },
    { name: "Scandinavian: Blackburne-Kloosterboer", eco: "B01", side: "b", icon: "🪤", moves: ["e4","d5","exd5","c6","dxc6","Nxc6"] },
    { name: "Alekhine: Four Pawns", eco: "B03", side: "w", icon: "⚔️", moves: ["e4","Nf6","e5","Nd5","d4","d6","c4","Nb6","f4"] },
    { name: "Alekhine: Exchange", eco: "B03", side: "w", icon: "⚔️", moves: ["e4","Nf6","e5","Nd5","d4","d6","c4","Nb6","exd6"] },
    { name: "Alekhine: Modern", eco: "B04", side: "b", icon: "🛡️", moves: ["e4","Nf6","e5","Nd5","d4","d6","Nf3","Bg4","Be2"] },
    { name: "Alekhine: Brooklyn", eco: "B02", side: "b", icon: "🛡️", moves: ["e4","Nf6","e5","Ng8","d4","d6"] },
    { name: "Alekhine: Hunt Variation", eco: "B02", side: "w", icon: "🔥", moves: ["e4","Nf6","e5","Nd5","c4","Nb6","c5","Nd5"] },
    { name: "Modern: Robatsch", eco: "B06", side: "b", icon: "🛡️", moves: ["e4","g6","d4","Bg7","Nc3","d6","f4"] },
    { name: "Modern: Gurgenidze", eco: "B06", side: "b", icon: "🛡️", moves: ["e4","g6","d4","Bg7","Nc3","c6","f4","d5"] },
    { name: "Pirc: Austrian Attack", eco: "B09", side: "w", icon: "🔥", moves: ["e4","d6","d4","Nf6","Nc3","g6","f4","Bg7","Nf3"] },
    { name: "Pirc: Classical", eco: "B08", side: "b", icon: "🛡️", moves: ["e4","d6","d4","Nf6","Nc3","g6","Nf3","Bg7","Be2","O-O"] },
    { name: "Pirc: 150 Attack", eco: "B07", side: "w", icon: "⚔️", moves: ["e4","d6","d4","Nf6","Nc3","g6","Be3","c6","Qd2"] },
    { name: "Pirc: Byrne Variation", eco: "B07", side: "w", icon: "⚔️", moves: ["e4","d6","d4","Nf6","Nc3","g6","Bg5","Bg7","Qd2"] },

    // ── B10–B19: Caro-Kann Defence (incl. Alien Gambit!) ──
    { name: "Alien Gambit (Main Line)", eco: "B12", side: "w", icon: "👽", moves: ["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Nf6","Nxf6+","exf6","Bc4"] },
    { name: "Alien Gambit (Classic Sac)", eco: "B12", side: "w", icon: "👽", moves: ["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Nf6","Ng5","h6","Nxf7","Kxf7"] },
    { name: "Caro-Kann: Two Knights", eco: "B11", side: "w", icon: "🐴", moves: ["e4","c6","Nc3","d5","Nf3","Bg4","h3","Bxf3","Qxf3"] },
    { name: "Caro-Kann: Fantasy", eco: "B12", side: "w", icon: "✨", moves: ["e4","c6","d4","d5","f3","dxe4","fxe4","e5","Nf3"] },
    { name: "Caro-Kann: Advance Short", eco: "B12", side: "w", icon: "⚔️", moves: ["e4","c6","d4","d5","e5","Bf5","Nf3","e6","Be2"] },
    { name: "Caro-Kann: Advance Tal", eco: "B12", side: "w", icon: "🔥", moves: ["e4","c6","d4","d5","e5","Bf5","h4","h5","Bd3","Bxd3","Qxd3"] },
    { name: "Caro-Kann: Botvinnik-Carlsberg", eco: "B12", side: "b", icon: "🧱", moves: ["e4","c6","d4","d5","e5","c5","dxc5","Nc6","Nf3"] },
    { name: "Caro-Kann: Panov-Botvinnik", eco: "B14", side: "w", icon: "⚔️", moves: ["e4","c6","d4","d5","exd5","cxd5","c4","Nf6","Nc3","e6"] },
    { name: "Caro-Kann: Hillbilly Attack", eco: "B10", side: "w", icon: "🤠", moves: ["e4","c6","Bc4","d5","Bb3","dxe4","Qh5"] },
    { name: "Caro-Kann: Tartakower", eco: "B15", side: "b", icon: "🛡️", moves: ["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Nf6","Nxf6+","exf6"] },
    { name: "Caro-Kann: Korchnoi", eco: "B15", side: "b", icon: "🛡️", moves: ["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Nf6","Nxf6+","gxf6"] },
    { name: "Caro-Kann: Karpov (Smyslov)", eco: "B17", side: "b", icon: "🛡️", moves: ["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Nd7","Ng5","Ngf6","Bd3","e6"] },
    { name: "Caro-Kann: Gurgenidze", eco: "B15", side: "b", icon: "🛡️", moves: ["e4","c6","d4","d5","Nc3","g6","Nf3","Bg7","h3"] },
    { name: "Caro-Kann: Main Classical", eco: "B19", side: "b", icon: "🛡️", moves: ["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Bf5","Ng3","Bg6","h4","h6","Nf3","Nd7"] },

    // ── B20–B99: Sicilian Defence Mega Pack ──
    { name: "Sicilian: Wing Gambit", eco: "B20", side: "w", icon: "🔥", moves: ["e4","c5","b4","cxb4","a3","d5"] },
    { name: "Sicilian: Bowdler Attack", eco: "B20", side: "w", icon: "⚔️", moves: ["e4","c5","Bc4","e6","Nc3","a6"] },
    { name: "Sicilian: Smith-Morra Accepted", eco: "B21", side: "w", icon: "🔥", moves: ["e4","c5","d4","cxd4","c3","dxc3","Nxc3","Nc6","Nf3"] },
    { name: "Sicilian: Alapin Main", eco: "B22", side: "w", icon: "⚔️", moves: ["e4","c5","c3","d5","exd5","Qxd5","d4","Nf6","Nf3"] },
    { name: "Sicilian: Alapin Nf6", eco: "B22", side: "b", icon: "🛡️", moves: ["e4","c5","c3","Nf6","e5","Nd5","d4","cxd4"] },
    { name: "Sicilian: Grand Prix Attack", eco: "B23", side: "w", icon: "🏎️", moves: ["e4","c5","Nc3","Nc6","f4","g6","Nf3","Bg7"] },
    { name: "Sicilian: Closed Main", eco: "B25", side: "w", icon: "🧱", moves: ["e4","c5","Nc3","Nc6","g3","g6","Bg2","Bg7","d3","d6"] },
    { name: "Sicilian: Nimzowitsch", eco: "B29", side: "b", icon: "🐴", moves: ["e4","c5","Nf3","Nf6","e5","Nd5","Nc3","e6"] },
    { name: "Sicilian: O'Kelly", eco: "B28", side: "b", icon: "🛡️", moves: ["e4","c5","Nf3","a6","c3","d5","exd5","Qxd5"] },
    { name: "Sicilian: Rossolimo", eco: "B30", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","Nc6","Bb5","g6","O-O","Bg7"] },
    { name: "Sicilian: Accelerated Dragon", eco: "B35", side: "b", icon: "🐉", moves: ["e4","c5","Nf3","Nc6","d4","cxd4","Nxd4","g6","c4","Bg7"] },
    { name: "Sicilian: Hyperaccelerated Dragon", eco: "B27", side: "b", icon: "🐉", moves: ["e4","c5","Nf3","g6","d4","cxd4","Nxd4","Bg7"] },
    { name: "Sicilian: Sveshnikov", eco: "B33", side: "b", icon: "🔥", moves: ["e4","c5","Nf3","Nc6","d4","cxd4","Nxd4","Nf6","Nc3","e5","Ndb5","d6"] },
    { name: "Sicilian: Kalashnikov", eco: "B32", side: "b", icon: "🔥", moves: ["e4","c5","Nf3","Nc6","d4","cxd4","Nxd4","e5","Nb5","d6"] },
    { name: "Sicilian: Löwenthal", eco: "B32", side: "b", icon: "⚔️", moves: ["e4","c5","Nf3","Nc6","d4","cxd4","Nxd4","e5","Nb5","a6","Nd6+","Bxd6"] },
    { name: "Sicilian: Taimanov", eco: "B47", side: "b", icon: "🛡️", moves: ["e4","c5","Nf3","e6","d4","cxd4","Nxd4","Nc6","Nc3","Qc7"] },
    { name: "Sicilian: Four Knights", eco: "B45", side: "b", icon: "🐴", moves: ["e4","c5","Nf3","e6","d4","cxd4","Nxd4","Nf6","Nc3","Nc6"] },
    { name: "Sicilian: Kan (Hedgehog)", eco: "B43", side: "b", icon: "🦔", moves: ["e4","c5","Nf3","e6","d4","cxd4","Nxd4","a6","Nc3","Qc7"] },
    { name: "Sicilian: Moscow (Canal)", eco: "B52", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","d6","Bb5+","Bd7","Bxd7+","Qxd7"] },
    { name: "Sicilian: Prins", eco: "B54", side: "b", icon: "🛡️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","f3","e5"] },
    { name: "Sicilian: Classical", eco: "B56", side: "b", icon: "🛡️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","Nc6"] },
    { name: "Sicilian: Richter-Rauzer", eco: "B60", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","Nc6","Bg5","e6"] },
    { name: "Sicilian: Sozin Attack", eco: "B88", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","Nc6","Bc4"] },
    { name: "Sicilian: Dragon Yugoslav", eco: "B76", side: "w", icon: "🐉", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","g6","Be3","Bg7","f3","O-O","Qd2"] },
    { name: "Sicilian: Scheveningen", eco: "B80", side: "b", icon: "🛡️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","e6","Be2","a6"] },
    { name: "Sicilian: Keres Attack", eco: "B81", side: "w", icon: "🔥", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","e6","g4"] },
    { name: "Sicilian: Najdorf English Attack", eco: "B90", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Be3","e5","Nb3"] },
    { name: "Sicilian: Najdorf Bg5", eco: "B94", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Bg5","e6","f4"] },
    { name: "Sicilian: Najdorf Poisoned Pawn", eco: "B97", side: "b", icon: "☠️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Bg5","e6","f4","Qb6","Qd2","Qxb2"] },
    { name: "Sicilian: Najdorf Opocensky", eco: "B92", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Be2","e5","Nb3"] },
    { name: "Sicilian: Najdorf 6. Bc4", eco: "B90", side: "w", icon: "⚔️", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6","Bc4","e6","Bb3"] },

    // ── C00–C19: French Defence Mega Pack ──
    { name: "French: Two Knights", eco: "C00", side: "w", icon: "🐴", moves: ["e4","e6","Nf3","d5","Nc3","Nf6","e5"] },
    { name: "French: KIA Attack", eco: "C00", side: "w", icon: "⚔️", moves: ["e4","e6","d3","d5","Nd2","Nf6","Ngf3"] },
    { name: "French: Advance Milner-Barry", eco: "C02", side: "w", icon: "🔥", moves: ["e4","e6","d4","d5","e5","c5","c3","Nc6","Nf3","Qb6","Bd3"] },
    { name: "French: Advance Paulsen", eco: "C02", side: "b", icon: "🛡️", moves: ["e4","e6","d4","d5","e5","c5","c3","Nc6","Nf3","Qb6"] },
    { name: "French: Tarrasch Open", eco: "C07", side: "b", icon: "🛡️", moves: ["e4","e6","d4","d5","Nd2","c5","exd5","Qxd5"] },
    { name: "French: Tarrasch Closed", eco: "C05", side: "w", icon: "⚔️", moves: ["e4","e6","d4","d5","Nd2","Nf6","e5","Nfd7","Bd3"] },
    { name: "French: Tarrasch Guimard", eco: "C03", side: "b", icon: "🛡️", moves: ["e4","e6","d4","d5","Nd2","Nc6","Ngf3","Nf6"] },
    { name: "French: Rubinstein", eco: "C10", side: "b", icon: "🛡️", moves: ["e4","e6","d4","d5","Nc3","dxe4","Nxe4","Nd7"] },
    { name: "French: Steinitz", eco: "C11", side: "w", icon: "⚔️", moves: ["e4","e6","d4","d5","Nc3","Nf6","e5","Nfd7","f4"] },
    { name: "French: MacCutcheon", eco: "C12", side: "b", icon: "🔥", moves: ["e4","e6","d4","d5","Nc3","Nf6","Bg5","Bb4","e5","h6"] },
    { name: "French: Burn Variation", eco: "C11", side: "b", icon: "🛡️", moves: ["e4","e6","d4","d5","Nc3","Nf6","Bg5","dxe4","Nxe4","Be7"] },
    { name: "French: Winawer Poisoned Pawn", eco: "C18", side: "w", icon: "☠️", moves: ["e4","e6","d4","d5","Nc3","Bb4","e5","c5","a3","Bxc3+","bxc3","Ne7","Qg4"] },
    { name: "French: Exchange Monte Carlo", eco: "C01", side: "w", icon: "🎰", moves: ["e4","e6","d4","d5","exd5","exd5","c4","Nf6","Nc3"] },

    // ── C20–C39: Open Games, Gambits, Vienna, King's Gambit ──
    { name: "Double Bongcloud (2021)", eco: "C20", side: "w", icon: "👑", moves: ["e4","e5","Ke2","Ke7","Ke1","Ke8","Ke2","Ke7"] },
    { name: "Bongcloud: Main Meme", eco: "C20", side: "w", icon: "👑", moves: ["e4","e5","Ke2","Nc6","Nf3"] },
    { name: "Wayward Queen: Kiddie Counter", eco: "C20", side: "b", icon: "🛡️", moves: ["e4","e5","Qh5","Nc6","Bc4","g6","Qf3","Nf6"] },
    { name: "Danish Gambit Accepted", eco: "C21", side: "w", icon: "🔥", moves: ["e4","e5","d4","exd4","c3","dxc3","Bc4","cxb2","Bxb2"] },
    { name: "Danish Gambit Declined", eco: "C21", side: "b", icon: "🛡️", moves: ["e4","e5","d4","exd4","c3","d5","exd5","Qxd5"] },
    { name: "Ponziani Opening", eco: "C44", side: "w", icon: "⚔️", moves: ["e4","e5","Nf3","Nc6","c3","Nf6","d4"] },
    { name: "Bishop's: Urusov Gambit", eco: "C24", side: "w", icon: "🔥", moves: ["e4","e5","Bc4","Nf6","d4","exd4","Nf3"] },
    { name: "Bishop's: Berlin Defence", eco: "C24", side: "b", icon: "🛡️", moves: ["e4","e5","Bc4","Nf6","d3","c6","Nf3"] },
    { name: "Bishop's: Boden-Kieseritzky", eco: "C24", side: "w", icon: "🔥", moves: ["e4","e5","Bc4","Nf6","Nf3","Nxe4","Nc3","Nxc3","dxc3"] },
    { name: "Vienna: Frankenstein-Dracula", eco: "C27", side: "b", icon: "🧛", moves: ["e4","e5","Nc3","Nf6","Bc4","Nxe4","Qh5","Nd6"] },
    { name: "Vienna: Copycat", eco: "C28", side: "w", icon: "🪞", moves: ["e4","e5","Nc3","Nf6","Bc4","Nc6","d3","Bc5"] },
    { name: "Vienna Gambit Accepted", eco: "C29", side: "w", icon: "🔥", moves: ["e4","e5","Nc3","Nf6","f4","exf4","e5","Ng8"] },
    { name: "Vienna Gambit: Main", eco: "C29", side: "w", icon: "🔥", moves: ["e4","e5","Nc3","Nf6","f4","d5","fxe5","Nxe4","Nf3"] },
    { name: "King's Gambit: Falkbeer", eco: "C31", side: "b", icon: "🔥", moves: ["e4","e5","f4","d5","exd5","e4","d3","Nf6"] },
    { name: "King's Gambit: Classical Declined", eco: "C30", side: "b", icon: "🛡️", moves: ["e4","e5","f4","Bc5","Nf3","d6","c3"] },
    { name: "King's Gambit: Kieseritzky", eco: "C39", side: "w", icon: "🔥", moves: ["e4","e5","f4","exf4","Nf3","g5","h4","g4","Ne5"] },
    { name: "King's Gambit: Muzio Gambit", eco: "C37", side: "w", icon: "☠️", moves: ["e4","e5","f4","exf4","Nf3","g5","Bc4","g4","O-O","gxf3","Qxf3"] },
    { name: "King's Gambit: Bishop's Gambit", eco: "C33", side: "w", icon: "⚔️", moves: ["e4","e5","f4","exf4","Bc4","Qh4+","Kf1"] },

    // ── C40–C59: Elephant, Latvian, Petrov, Scotch, Four Knights, Italian ──
    { name: "Elephant Gambit", eco: "C40", side: "b", icon: "🐘", moves: ["e4","e5","Nf3","d5","exd5","e4","Qe2"] },
    { name: "Latvian Gambit", eco: "C40", side: "b", icon: "🔥", moves: ["e4","e5","Nf3","f5","Nxe5","Qf6","d4","d6"] },
    { name: "Damiano Defence (Trap)", eco: "C40", side: "w", icon: "🪤", moves: ["e4","e5","Nf3","f6","Nxe5","fxe5","Qh5+","g6","Qxe5+"] },
    { name: "Philidor: Hanham", eco: "C41", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","d6","d4","Nd7","Bc4","c6"] },
    { name: "Philidor: Lion", eco: "C41", side: "b", icon: "🦁", moves: ["e4","e5","Nf3","d6","d4","Nf6","Nc3","Nbd7"] },
    { name: "Petrov: Classical", eco: "C42", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nf6","Nxe5","d6","Nf3","Nxe4","d4"] },
    { name: "Petrov: Cochrane Gambit", eco: "C42", side: "w", icon: "🔥", moves: ["e4","e5","Nf3","Nf6","Nxe5","d6","Nxf7","Kxf7"] },
    { name: "Petrov: Three Knights", eco: "C43", side: "w", icon: "🐴", moves: ["e4","e5","Nf3","Nf6","d4","Nxe4","Bd3","d5"] },
    { name: "Stafford: Bc5 Mate Trap", eco: "C42", side: "b", icon: "🪤", moves: ["e4","e5","Nf3","Nf6","Nxe5","Nc6","Nxc6","dxc6","d3","Bc5"] },
    { name: "Scotch: Classical", eco: "C45", side: "w", icon: "⚔️", moves: ["e4","e5","Nf3","Nc6","d4","exd4","Nxd4","Bc5","Be3","Qf6"] },
    { name: "Scotch: Schmidt", eco: "C45", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","d4","exd4","Nxd4","Nf6","Nxc6","bxc6"] },
    { name: "Scotch: Göring Gambit", eco: "C44", side: "w", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","d4","exd4","c3","dxc3","Nxc3"] },
    { name: "Scotch: Belgrade Gambit", eco: "C47", side: "w", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","Nc3","Nf6","d4","exd4","Nd5"] },
    { name: "Four Knights: Halloween Gambit", eco: "C47", side: "w", icon: "🎃", moves: ["e4","e5","Nf3","Nc6","Nc3","Nf6","Nxe5","Nxe5","d4"] },
    { name: "Four Knights: Spanish", eco: "C48", side: "w", icon: "🐴", moves: ["e4","e5","Nf3","Nc6","Nc3","Nf6","Bb5","Bb4","O-O"] },
    { name: "Four Knights: Scotch", eco: "C47", side: "w", icon: "🐴", moves: ["e4","e5","Nf3","Nc6","Nc3","Nf6","d4","exd4","Nxd4","Bb4"] },
    { name: "Italian: Giuoco Pianissimo", eco: "C53", side: "w", icon: "🎻", moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","d3","Nf6","c3","d6"] },
    { name: "Italian: Greco Attack", eco: "C54", side: "w", icon: "⚔️", moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","c3","Nf6","d4","exd4","cxd4","Bb4+"] },
    { name: "Italian: Evans Gambit Accepted", eco: "C51", side: "w", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","b4","Bxb4","c3","Ba5","d4"] },
    { name: "Italian: Evans Gambit Declined", eco: "C51", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","b4","Bb6","a4","a6"] },
    { name: "Italian: Jerome Gambit", eco: "C50", side: "w", icon: "🤪", moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","Bxf7+","Kxf7","Nxe5+","Nxe5"] },
    { name: "Italian: Rousseau Gambit", eco: "C50", side: "b", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","Bc4","f5","d3","Nf6"] },
    { name: "Italian: Hungarian Defence", eco: "C50", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","Bc4","Be7","d4","d6"] },
    { name: "Italian: Nakhmanson Gambit", eco: "C56", side: "w", icon: "💥", moves: ["e4","e5","Nf3","Nc6","Bc4","Nf6","d4","exd4","O-O","Nxe4","Nc3"] },
    { name: "Two Knights: Traxler Counterattack", eco: "C57", side: "b", icon: "☠️", moves: ["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","Bc5","Nxf7","Bxf2+"] },
    { name: "Two Knights: Lolli Attack", eco: "C57", side: "w", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Nxd5","d4"] },
    { name: "Two Knights: Polerio Defence", eco: "C58", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Na5","Bb5+","c6"] },
    { name: "Two Knights: Max Lange Attack", eco: "C55", side: "w", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","Bc4","Nf6","d4","exd4","O-O","Bc5","e5"] },

    // ── C60–C99: Ruy Lopez Mega Pack ──
    { name: "Ruy Lopez: Schliemann (Jaenisch)", eco: "C63", side: "b", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","Bb5","f5","Nc3","fxe4","Nxe4"] },
    { name: "Ruy Lopez: Cozio Defence", eco: "C60", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","Bb5","Nge7","O-O"] },
    { name: "Ruy Lopez: Bird's Defence", eco: "C61", side: "b", icon: "🐦", moves: ["e4","e5","Nf3","Nc6","Bb5","Nd4","Nxd4","exd4"] },
    { name: "Ruy Lopez: Steinitz Deferred", eco: "C71", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","d6","d4"] },
    { name: "Ruy Lopez: Berlin Wall", eco: "C67", side: "b", icon: "🧱", moves: ["e4","e5","Nf3","Nc6","Bb5","Nf6","O-O","Nxe4","d4","Nd6","Bxc6","dxc6","dxe5","Nf5"] },
    { name: "Ruy Lopez: Rio de Janeiro", eco: "C67", side: "b", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","Bb5","Nf6","O-O","Nxe4","d4","Be7"] },
    { name: "Ruy Lopez: Archangel", eco: "C78", side: "b", icon: "⚔️", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","b5","Bb3","Bb7"] },
    { name: "Ruy Lopez: Noah's Ark Trap", eco: "C71", side: "b", icon: "🚢", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","d6","d4","b5","Bb3","Nxd4","Nxd4","exd4","Qxd4","c5"] },
    { name: "Ruy Lopez: Open Variation", eco: "C80", side: "b", icon: "⚔️", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Nxe4","d4","b5","Bb3","d5"] },
    { name: "Ruy Lopez: Anti-Marshall", eco: "C88", side: "w", icon: "🛡️", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","O-O","a4"] },
    { name: "Ruy Lopez: Marshall Attack", eco: "C89", side: "b", icon: "🔥", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","O-O","c3","d5"] },
    { name: "Ruy Lopez: Closed Chigorin", eco: "C97", side: "b", icon: "🏰", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6","c3","O-O","h3","Na5"] },
    { name: "Ruy Lopez: Breyer", eco: "C95", side: "b", icon: "🏰", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6","c3","O-O","h3","Nb8"] },
    { name: "Ruy Lopez: Zaitsev", eco: "C92", side: "b", icon: "🏰", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4","Nf6","O-O","Be7","Re1","b5","Bb3","d6","c3","O-O","h3","Bb7"] },

    // ── D00–D69: d4 Specials, QGD, QGA, Slav & Semi-Slav ──
    { name: "Blackmar-Diemer Gambit", eco: "D00", side: "w", icon: "🔥", moves: ["d4","d5","e4","dxe4","Nc3","Nf6","f3"] },
    { name: "Richter-Veresov Attack", eco: "D01", side: "w", icon: "⚔️", moves: ["d4","d5","Nc3","Nf6","Bg5","Bf5"] },
    { name: "Jobava London: Main", eco: "D01", side: "w", icon: "⚔️", moves: ["d4","d5","Nc3","Nf6","Bf4","e6","Nb5","Na6"] },
    { name: "London: Accelerated", eco: "D02", side: "w", icon: "🇬🇧", moves: ["d4","d5","Bf4","Nf6","e3","c5","c3","Nc6","Nd2"] },
    { name: "Colle-Zukertort System", eco: "D05", side: "w", icon: "🧱", moves: ["d4","d5","Nf3","Nf6","e3","e6","Bd3","c5","b3","Nc6","Bb2"] },
    { name: "Stonewall Attack", eco: "D00", side: "w", icon: "🧱", moves: ["d4","d5","e3","Nf6","Bd3","c5","c3","Nc6","f4"] },
    { name: "QGD: Albin Countergambit", eco: "D08", side: "b", icon: "🪤", moves: ["d4","d5","c4","e5","dxe5","d4","Nf3","Nc6"] },
    { name: "QGD: Chigorin Defence", eco: "D07", side: "b", icon: "🐴", moves: ["d4","d5","c4","Nc6","Nc3","Nf6","Nf3"] },
    { name: "QGD: Baltic Defence", eco: "D06", side: "b", icon: "🛡️", moves: ["d4","d5","c4","Bf5","cxd5","Bxb1","Rxb1","Qxd5"] },
    { name: "Slav: Exchange", eco: "D10", side: "w", icon: "🧱", moves: ["d4","d5","c4","c6","cxd5","cxd5","Nc3","Nf6","Bf4"] },
    { name: "Slav: Main Line", eco: "D17", side: "b", icon: "🛡️", moves: ["d4","d5","c4","c6","Nf3","Nf6","Nc3","dxc4","a4","Bf5"] },
    { name: "Slav: Czech", eco: "D18", side: "b", icon: "🛡️", moves: ["d4","d5","c4","c6","Nf3","Nf6","Nc3","dxc4","a4","Bf5","e3","e6"] },
    { name: "Slav: Schlechter", eco: "D11", side: "b", icon: "🛡️", moves: ["d4","d5","c4","c6","Nf3","Nf6","e3","g6"] },
    { name: "QGA: Central", eco: "D20", side: "w", icon: "⚔️", moves: ["d4","d5","c4","dxc4","e4","e5","Nf3"] },
    { name: "QGA: Classical", eco: "D27", side: "w", icon: "⚔️", moves: ["d4","d5","c4","dxc4","Nf3","Nf6","e3","e6","Bxc4","c5","O-O"] },
    { name: "QGD: Tarrasch Defence", eco: "D32", side: "b", icon: "⚔️", moves: ["d4","d5","c4","e6","Nc3","c5","cxd5","exd5"] },
    { name: "QGD: Semi-Tarrasch", eco: "D41", side: "b", icon: "🛡️", moves: ["d4","d5","c4","e6","Nc3","Nf6","Nf3","c5","cxd5","Nxd5"] },
    { name: "QGD: Exchange Carlsbad", eco: "D35", side: "w", icon: "⚔️", moves: ["d4","d5","c4","e6","Nc3","Nf6","cxd5","exd5","Bg5","c6","e3"] },
    { name: "QGD: Ragozin Defence", eco: "D38", side: "b", icon: "⚔️", moves: ["d4","d5","c4","e6","Nc3","Nf6","Nf3","Bb4","Bg5"] },
    { name: "QGD: Vienna Variation", eco: "D37", side: "b", icon: "⚔️", moves: ["d4","d5","c4","e6","Nc3","Nf6","Nf3","dxc4"] },
    { name: "QGD: Tartakower", eco: "D58", side: "b", icon: "🛡️", moves: ["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7","e3","O-O","Nf3","h6","Bh4","b6"] },
    { name: "QGD: Lasker Defence", eco: "D56", side: "b", icon: "🛡️", moves: ["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7","e3","O-O","Nf3","h6","Bh4","Ne4"] },
    { name: "QGD: Orthodox", eco: "D63", side: "b", icon: "🧱", moves: ["d4","d5","c4","e6","Nc3","Nf6","Bg5","Be7","e3","O-O","Nf3","Nbd7"] },
    { name: "QGD: Cambridge Springs", eco: "D52", side: "b", icon: "🪤", moves: ["d4","d5","c4","e6","Nc3","Nf6","Bg5","Nbd7","e3","c6","Nf3","Qa5"] },
    { name: "Semi-Slav: Meran", eco: "D47", side: "b", icon: "⚔️", moves: ["d4","d5","c4","e6","Nc3","Nf6","Nf3","c6","e3","Nbd7","Bd3","dxc4","Bxc4","b5"] },
    { name: "Semi-Slav: Anti-Moscow", eco: "D44", side: "w", icon: "🔥", moves: ["d4","d5","c4","e6","Nc3","Nf6","Nf3","c6","Bg5","dxc4","e4","b5","e5","h6"] },
    { name: "Semi-Slav: Botvinnik", eco: "D44", side: "w", icon: "🔥", moves: ["d4","d5","c4","e6","Nc3","Nf6","Nf3","c6","Bg5","dxc4","e4","b5","e5","h6","Bh4","g5"] },
    { name: "Semi-Slav: Noteboom", eco: "D31", side: "b", icon: "⚔️", moves: ["d4","d5","c4","e6","Nc3","c6","Nf3","dxc4","a4","Bb4"] },

    // ── D70–E99: Grünfeld, Catalan, Queen's/Bogo/Nimzo/King's Indian ──
    { name: "Grünfeld: Exchange", eco: "D85", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","Nc3","d5","cxd5","Nxd5","e4","Nxc3","bxc3","Bg7"] },
    { name: "Grünfeld: Russian System", eco: "D97", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","Nc3","d5","Nf3","Bg7","Qb3","dxc4","Qxc4","O-O"] },
    { name: "Grünfeld: Fianchetto", eco: "D70", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","g3","d5","Bg2","Bg7","Nf3","O-O"] },
    { name: "Grünfeld: Brinckmann", eco: "D82", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","Nc3","d5","Bf4","Bg7","e3","O-O"] },
    { name: "Catalan: Open", eco: "E04", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","e6","g3","d5","Bg2","dxc4","Nf3"] },
    { name: "Catalan: Closed", eco: "E06", side: "w", icon: "🧱", moves: ["d4","Nf6","c4","e6","g3","d5","Bg2","Be7","Nf3","O-O","O-O"] },
    { name: "Bogo-Indian Defence", eco: "E11", side: "b", icon: "🛡️", moves: ["d4","Nf6","c4","e6","Nf3","Bb4+","Bd2","Qe7"] },
    { name: "Queen's Indian: Petrosian", eco: "E12", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","e6","Nf3","b6","a3","Bb7","Nc3"] },
    { name: "Queen's Indian: Fianchetto", eco: "E15", side: "b", icon: "🛡️", moves: ["d4","Nf6","c4","e6","Nf3","b6","g3","Ba6","b3"] },
    { name: "Nimzo-Indian: Rubinstein", eco: "E46", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","e6","Nc3","Bb4","e3","O-O","Ne2"] },
    { name: "Nimzo-Indian: Classical", eco: "E32", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","e6","Nc3","Bb4","Qc2","O-O","a3"] },
    { name: "Nimzo-Indian: Sämisch", eco: "E24", side: "w", icon: "🔥", moves: ["d4","Nf6","c4","e6","Nc3","Bb4","a3","Bxc3+","bxc3","c5","e3"] },
    { name: "Nimzo-Indian: Leningrad", eco: "E30", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","e6","Nc3","Bb4","Bg5","h6","Bh4","c5"] },
    { name: "Nimzo-Indian: Kasparov", eco: "E21", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","e6","Nc3","Bb4","Nf3","b6","Bg5"] },
    { name: "Nimzo-Indian: Fischer", eco: "E43", side: "b", icon: "🛡️", moves: ["d4","Nf6","c4","e6","Nc3","Bb4","e3","b6","Ne2","Ba6"] },
    { name: "Nimzo-Indian: Hübner", eco: "E41", side: "b", icon: "🧱", moves: ["d4","Nf6","c4","e6","Nc3","Bb4","e3","c5","Bd3","Nc6","Nf3","Bxc3+"] },
    { name: "King's Indian: Mar del Plata", eco: "E97", side: "b", icon: "🔥", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Nf3","O-O","Be2","e5","O-O","Nc6"] },
    { name: "King's Indian: Sämisch", eco: "E81", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","f3","O-O","Be3"] },
    { name: "King's Indian: Four Pawns", eco: "E76", side: "w", icon: "🔥", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","f4","O-O","Nf3"] },
    { name: "King's Indian: Fianchetto", eco: "E62", side: "w", icon: "🧱", moves: ["d4","Nf6","c4","g6","Nf3","Bg7","g3","O-O","Bg2","d6","O-O"] },
    { name: "King's Indian: Averbakh", eco: "E73", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Be2","O-O","Bg5"] },
    { name: "King's Indian: Petrosian", eco: "E92", side: "w", icon: "🧱", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Nf3","O-O","Be2","e5","d5"] },
    { name: "King's Indian: Makogonov", eco: "E71", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","h3","O-O","Be3"] },
    { name: "King's Indian: Exchange", eco: "E92", side: "w", icon: "⚔️", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Nf3","O-O","Be2","e5","dxe5","dxe5"] },
    { name: "Modern Defence: Averbakh", eco: "A42", side: "w", icon: "⚔️", moves: ["d4","g6","c4","Bg7","e4","d6","Nc3","Nf6","Be2","O-O","Bg5"] }
  ];

  // Auto-build playable interactive Opening Lessons for every ECO-tagged opening with >= 4 plies!
  function buildExtraOpeningLessons(helpers) {
    const { createStartState, generateLegalMoves, applyMoveFast, existingIds } = helpers;
    const out = [];
    const seen = new Set(existingIds || []);

    function slug(s) {
      return "op_" + String(s).toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_|_$/g, "").slice(0, 42);
    }

    function matchSan(st, legal, san) {
      const target = san.replace(/[+#!?]/g, "");
      if (target === "O-O") return legal.find(m => m.castle === "K" || m.isCastleK || (m.fr === 7 && m.fc === 4 && m.tr === 7 && m.tc === 6) || (m.fr === 0 && m.fc === 4 && m.tr === 0 && m.tc === 6));
      if (target === "O-O-O") return legal.find(m => m.castle === "Q" || m.isCastleQ || (m.fr === 7 && m.fc === 4 && m.tr === 7 && m.tc === 2) || (m.fr === 0 && m.fc === 4 && m.tr === 0 && m.tc === 2));
      return legal.find(m => helpers.moveToSan(st, m, legal).replace(/[+#!?]/g, "") === target);
    }

    for (const op of EXTRA_BOOK_LINES) {
      if (!op.moves || op.moves.length < 4) continue;
      const id = slug(`${op.eco}_${op.name}`);
      if (seen.has(id)) continue;
      seen.add(id);

      let st = createStartState();
      const playerSide = op.side || "w";
      const steps = [];
      let ok = true;

      for (let i = 0; i < op.moves.length; i++) {
        const san = op.moves[i];
        const leg = generateLegalMoves(st);
        const mv = matchSan(st, leg, san);
        if (!mv) { ok = false; break; }
        const files = "abcdefgh";
        const uci = files[mv.fc] + (8 - mv.fr) + files[mv.tc] + (8 - mv.tr) + (mv.promo ? mv.promo.toLowerCase() : "");
        const moveNum = st.fullmove + (st.turn === "w" ? ". " : "… ");
        const isAuto = st.turn !== playerSide;
        steps.push({
          uci,
          auto: isAuto,
          paper: isAuto
            ? `${op.name} (${op.eco}) continues with <b>${moveNum}${san}</b>.`
            : `Play <b>${moveNum}${san}</b> — key move in the <b>${op.name}</b>.`,
          shrimp: isAuto
            ? `Purrr… opponent plays <b>${moveNum}${san}</b>.`
            : `Meow! Drop <b>${moveNum}${san}</b> on the board!`,
          levy: isAuto
            ? `They play <b>${moveNum}${san}</b>.`
            : `BOOM! Play <b>${moveNum}${san}</b>!`,
          maggy: isAuto
            ? `Theory: <b>${moveNum}${san}</b>.`
            : `Best theory here: <b>${moveNum}${san}</b>.`
        });
        st = applyMoveFast(st, mv);
      }

      if (!ok || !steps.length) continue;
      out.push({
        id,
        cat: "Opening",
        icon: op.icon || "♟️",
        title: `${op.name}`,
        bio: `ECO ${op.eco} · ${op.moves.slice(0, 6).join(" ")}${op.moves.length > 6 ? "…" : ""}`,
        flip: playerSide === "b",
        eco: op.eco,
        steps
      });
    }
    return out;
  }

  window.PaperChessOpenings = {
    EXTRA_BOOK_LINES,
    buildExtraOpeningLessons
  };
})();
