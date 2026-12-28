(() => {
  "use strict";
  const PAPERCHESS_ORIGIN = "https://paperchess.onrender.com";
  const BTN_ID = "pc-ext-review-pill";

  function isFinishedOrGamePage() {
    const u = location.href;
    if (/^https:\/\/(www\.)?chess\.com\/game\//.test(u)) return "chesscom";
    if (/^https:\/\/lichess\.org\/[a-zA-Z0-9]{8,12}/.test(u)) return "lichess";
    return null;
  }

  function injectButton() {
    const site = isFinishedOrGamePage();
    if (!site) {
      document.getElementById(BTN_ID)?.remove();
      return;
    }
    if (document.getElementById(BTN_ID)) return;

    const btn = document.createElement("button");
    btn.id = BTN_ID;
    btn.type = "button";
    btn.innerHTML = `<span style="color:#81b64c;font-size:14px;">♛</span> <span>Analyse in PaperChess</span>`;
    btn.title = "Open this game in PaperChess (Stockfish 19 Lite NNUE · $0.00 forever)";
    Object.assign(btn.style, {
      position: "fixed",
      right: "18px",
      bottom: "18px",
      zIndex: "99999",
      display: "inline-flex",
      alignItems: "center",
      gap: "7px",
      padding: "10px 14px",
      borderRadius: "11px",
      border: "1px solid rgba(129, 182, 76, 0.55)",
      background: "#181512",
      color: "#f3f0ec",
      fontFamily: "system-ui, -apple-system, sans-serif",
      fontSize: "12.5px",
      fontWeight: "800",
      cursor: "pointer",
      boxShadow: "0 10px 26px rgba(0, 0, 0, 0.48)",
      transition: "transform 0.12s ease, border-color 0.12s ease"
    });
    btn.addEventListener("mouseenter", () => {
      btn.style.transform = "translateY(-2px)";
      btn.style.borderColor = "#81b64c";
    });
    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "none";
      btn.style.borderColor = "rgba(129, 182, 76, 0.55)";
    });
    btn.addEventListener("click", async () => {
      if (site === "lichess") {
        const m = location.href.match(/^https:\/\/lichess\.org\/([a-zA-Z0-9]{8})/);
        if (m) {
          try {
            const res = await fetch(`https://lichess.org/game/export/${m[1]}?tags=true&clocks=false&evals=false&opening=true`);
            if (res.ok) {
              const pgn = await res.text();
              window.open(`${PAPERCHESS_ORIGIN}/analyse#ext_pgn=${encodeURIComponent(pgn)}`, "_blank", "noopener");
              return;
            }
          } catch {}
        }
      }
      window.open(`${PAPERCHESS_ORIGIN}/analyse#ext_url=${encodeURIComponent(location.href)}`, "_blank", "noopener");
    });

    document.body.appendChild(btn);
  }

  injectButton();
  // Watch SPA navigation on Chess.com & Lichess
  let lastUrl = location.href;
  new MutationObserver(() => {
    if (location.href !== lastUrl) {
      lastUrl = location.href;
      injectButton();
    }
  }).observe(document.body, { childList: true, subtree: true });
})();
