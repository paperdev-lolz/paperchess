const PAPERCHESS_ORIGIN = "https://paperchess.onrender.com";

const statusEl = document.getElementById("status");
const setStatus = msg => { if (statusEl) statusEl.textContent = msg; };

document.querySelectorAll("[data-url]").forEach(btn => {
  btn.addEventListener("click", () => {
    chrome.tabs.create({ url: PAPERCHESS_ORIGIN + btn.dataset.url });
  });
});

document.getElementById("btnAnalyseTab")?.addEventListener("click", async () => {
  setStatus("Checking current tab…");
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    const url = tab?.url || "";
    const isLichess = /^https:\/\/lichess\.org\/[a-zA-Z0-9]{8,12}/.test(url);
    const isChessCom = /^https:\/\/(www\.)?chess\.com\/game\//.test(url);

    if (isLichess) {
      const m = url.match(/^https:\/\/lichess\.org\/([a-zA-Z0-9]{8})/);
      if (m) {
        setStatus("Fetching Lichess PGN…");
        const pgnUrl = `https://lichess.org/game/export/${m[1]}?tags=true&clocks=false&evals=false&opening=true`;
        try {
          const res = await fetch(pgnUrl);
          if (res.ok) {
            const pgn = await res.text();
            const encoded = encodeURIComponent(pgn);
            chrome.tabs.create({ url: `${PAPERCHESS_ORIGIN}/analyse#ext_pgn=${encoded}` });
            return;
          }
        } catch {}
      }
    }

    if (isChessCom && tab?.id) {
      setStatus("Opening in PaperChess…");
      chrome.tabs.create({ url: `${PAPERCHESS_ORIGIN}/analyse#ext_url=${encodeURIComponent(url)}` });
      return;
    }

    chrome.tabs.create({ url: `${PAPERCHESS_ORIGIN}/analyse` });
  } catch {
    chrome.tabs.create({ url: `${PAPERCHESS_ORIGIN}/analyse` });
  }
});
