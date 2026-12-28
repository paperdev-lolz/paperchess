(() => {
  "use strict";
  const PAPERCHESS_ORIGIN = "https://paperchess.onrender.com";
  const WRAP_ID = "pc-ext-dock";

  function detectSite() {
    const u = location.href;
    if (/^https:\/\/(www\.)?chess\.com\/game\//.test(u)) return "chesscom";
    if (/^https:\/\/lichess\.org\/[a-zA-Z0-9]{8,12}/.test(u)) return "lichess";
    return null;
  }

  function findChessComGameId() {
    const m = location.href.match(/\/game\/(?:live|daily)\/(\d+)/);
    return m ? m[1] : null;
  }

  function findChessComOpponent() {
    // Grab player usernames visible on the board top/bottom strips
    const els = Array.from(document.querySelectorAll('[data-test-element="user-tagline-username"], .user-username-component'));
    const names = els.map(e => (e.textContent || "").trim()).filter(Boolean);
    if (names.length >= 2) return names[0]; // top player is usually the opponent
    return names[0] || null;
  }

  async function fetchChessComPgn() {
    const gameId = findChessComGameId();
    const user = findChessComOpponent();
    // 1. Try public Chess.com monthly archive API (zero auth, works on finished games!)
    if (user && gameId) {
      try {
        const archRes = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(user.toLowerCase())}/games/archives`);
        if (archRes.ok) {
          const { archives = [] } = await archRes.json();
          if (archives.length) {
            const gRes = await fetch(archives[archives.length - 1]);
            if (gRes.ok) {
              const { games = [] } = await gRes.json();
              const hit = games.find(g => String(g.url || "").includes(gameId) && g.pgn);
              if (hit?.pgn) return hit.pgn;
            }
          }
        }
      } catch {}
    }
    // 2. Fallback: scrape SAN moves directly from the DOM move list!
    const nodes = Array.from(document.querySelectorAll("wc-simple-move-list .node, .move-list-wrapper .move .node"));
    if (nodes.length >= 2) {
      const sans = nodes.map(n => (n.textContent || "").replace(/\s+/g, "").trim()).filter(Boolean);
      let mv = "";
      for (let i = 0; i < sans.length; i += 2) {
        mv += `${i / 2 + 1}. ${sans[i]}${sans[i + 1] ? " " + sans[i + 1] : ""} `;
      }
      return `[Event "Chess.com Game"]\n[Site "${location.href}"]\n\n${mv.trim()} *`;
    }
    return null;
  }

  async function loadOpponentForm(container, username) {
    if (!username || !container) return;
    try {
      const res = await fetch(`https://api.chess.com/pub/player/${encodeURIComponent(username.toLowerCase())}/stats`);
      if (!res.ok) return;
      const st = await res.json();
      const rapid = st.chess_rapid?.last?.rating;
      const blitz = st.chess_blitz?.last?.rating;
      const bullet = st.chess_bullet?.last?.rating;
      const parts = [];
      if (rapid) parts.push(`R ${rapid}`);
      if (blitz) parts.push(`B ${blitz}`);
      if (bullet) parts.push(`⚡ ${bullet}`);
      if (parts.length) {
        container.textContent = `${username}: ${parts.join(" · ")}`;
        container.style.display = "block";
      }
    } catch {}
  }

  function injectDock() {
    const site = detectSite();
    if (!site) {
      document.getElementById(WRAP_ID)?.remove();
      return;
    }
    if (document.getElementById(WRAP_ID)) return;

    const wrap = document.createElement("div");
    wrap.id = WRAP_ID;
    Object.assign(wrap.style, {
      position: "fixed",
      right: "16px",
      bottom: "16px",
      zIndex: "99999",
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: "6px",
      fontFamily: "system-ui, -apple-system, sans-serif"
    });

    const formEl = document.createElement("div");
    Object.assign(formEl.style, {
      display: "none",
      padding: "5px 10px",
      borderRadius: "8px",
      background: "rgba(24, 21, 18, 0.94)",
      border: "1px solid rgba(129, 182, 76, 0.35)",
      color: "#d6f3b5",
      fontSize: "11px",
      fontWeight: "700",
      boxShadow: "0 6px 16px rgba(0,0,0,0.4)"
    });
    wrap.appendChild(formEl);

    const row = document.createElement("div");
    Object.assign(row.style, { display: "flex", gap: "6px", alignItems: "center" });

    const btn = document.createElement("button");
    btn.type = "button";
    btn.innerHTML = `<span style="color:#81b64c;font-size:14px;">♛</span> <span>Analyse in PaperChess</span>`;
    btn.title = "Open this game in PaperChess (Stockfish 19 Lite NNUE · $0.00 forever)";
    Object.assign(btn.style, {
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      padding: "10px 14px",
      borderRadius: "11px",
      border: "1px solid rgba(129, 182, 76, 0.55)",
      background: "#181512",
      color: "#f3f0ec",
      fontSize: "12.5px",
      fontWeight: "800",
      cursor: "pointer",
      boxShadow: "0 10px 26px rgba(0, 0, 0, 0.48)"
    });

    const closeBtn = document.createElement("button");
    closeBtn.type = "button";
    closeBtn.textContent = "×";
    closeBtn.title = "Hide";
    Object.assign(closeBtn.style, {
      width: "26px",
      height: "26px",
      borderRadius: "8px",
      border: "1px solid rgba(255,255,255,0.16)",
      background: "#181512",
      color: "#9c958c",
      fontSize: "14px",
      fontWeight: "800",
      cursor: "pointer"
    });
    closeBtn.addEventListener("click", () => wrap.remove());

    btn.addEventListener("click", async () => {
      const label = btn.querySelector("span:last-child");
      if (label) label.textContent = "Loading PGN…";
      try {
        if (site === "lichess") {
          const m = location.href.match(/^https:\/\/lichess\.org\/([a-zA-Z0-9]{8})/);
          if (m) {
            const res = await fetch(`https://lichess.org/game/export/${m[1]}?tags=true&clocks=false&evals=false&opening=true`);
            if (res.ok) {
              const pgn = await res.text();
              window.open(`${PAPERCHESS_ORIGIN}/analyse#ext_pgn=${encodeURIComponent(pgn)}`, "_blank", "noopener");
              return;
            }
          }
        } else if (site === "chesscom") {
          const pgn = await fetchChessComPgn();
          if (pgn) {
            window.open(`${PAPERCHESS_ORIGIN}/analyse#ext_pgn=${encodeURIComponent(pgn)}`, "_blank", "noopener");
            return;
          }
        }
        window.open(`${PAPERCHESS_ORIGIN}/analyse`, "_blank", "noopener");
      } finally {
        if (label) label.textContent = "Analyse in PaperChess";
      }
    });

    row.appendChild(btn);
    row.appendChild(closeBtn);
    wrap.appendChild(row);
    document.body.appendChild(wrap);

    if (site === "chesscom") {
      setTimeout(() => loadOpponentForm(formEl, findChessComOpponent()), 1200);
    }
  }

  injectDock();
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      document.getElementById(WRAP_ID)?.remove();
      injectDock();
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
