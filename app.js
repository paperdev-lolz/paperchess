(() => {
  "use strict";

  // ── Desktop (Tauri Rust) Bridge: offline bundle on disk + live /api & /ws when online! ──
  const IS_DESKTOP_APP = Boolean(
    window.__TAURI_INTERNALS__ ||
    location.protocol === "tauri:" ||
    location.hostname === "tauri.localhost"
  );
  const REMOTE_API_ORIGIN = "https://paperchess.onrender.com";
  if (IS_DESKTOP_APP) {
    const _origFetch = window.fetch.bind(window);
    window.fetch = (input, init) => {
      if (typeof input === "string" && input.startsWith("/api/")) {
        return _origFetch(REMOTE_API_ORIGIN + input, init);
      }
      return _origFetch(input, init);
    };
    const _OrigWS = window.WebSocket;
    window.WebSocket = function (url, protocols) {
      const target = (typeof url === "string" && /^wss?:\/\/(?:tauri\.localhost|localhost|127\.0\.0\.1)?\/ws/i.test(url))
        ? REMOTE_API_ORIGIN.replace(/^http/, "ws") + "/ws"
        : url;
      return protocols !== undefined ? new _OrigWS(target, protocols) : new _OrigWS(target);
    };
    window.WebSocket.prototype = _OrigWS.prototype;
    window.WebSocket.OPEN = _OrigWS.OPEN;
    window.WebSocket.CLOSED = _OrigWS.CLOSED;
    window.WebSocket.CLOSING = _OrigWS.CLOSING;
    window.WebSocket.CONNECTING = _OrigWS.CONNECTING;
  }

  /* ══════════════════════════════════════════════════════════════
     1. WEBAUDIO SOUND SYNTHESIZER (zero external files)
     ══════════════════════════════════════════════════════════════ */
  const Sound = (() => {
    let ctx = null;
    let enabled = true;
    let pack = "default";
    let customSounds = {}; // { brilliant: dataUrl, great: dataUrl, ... }

    function playDataUrl(url) {
      if (!enabled || !url) return false;
      try {
        const a = new Audio(url);
        a.volume = 0.72;
        a.play().catch(() => {});
        return true;
      } catch { return false; }
    }

    function ensure() {
      if (!enabled) return null;
      if (!ctx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function tone(freq, dur, type = "sine", vol = 0.08, endFreq = null, delay = 0) {
      const c = ensure();
      if (!c) return;
      const t = c.currentTime + delay;
      const o = c.createOscillator();
      const g = c.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      if (endFreq !== null) o.frequency.exponentialRampToValueAtTime(Math.max(25, endFreq), t + dur);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g).connect(c.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    }

    function noise(dur = 0.045, vol = 0.06, cutoff = 1600, delay = 0) {
      const c = ensure();
      if (!c) return;
      const t = c.currentTime + delay;
      const buf = c.createBuffer(1, Math.floor(c.sampleRate * dur), c.sampleRate);
      const data = buf.getChannelData(0);
      for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length);
      const src = c.createBufferSource();
      src.buffer = buf;
      const f = c.createBiquadFilter();
      f.type = "bandpass";
      f.frequency.setValueAtTime(cutoff, t);
      f.Q.value = 1.2;
      const g = c.createGain();
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      src.connect(f).connect(g).connect(c.destination);
      src.start(t);
    }

    return {
      isEnabled: () => enabled,
      toggle: () => { enabled = !enabled; return enabled; },
      setPack: p => { pack = ["default", "arcade", "crisp", "soft"].includes(p) ? p : "default"; },
      getPack: () => pack,
      setCustomSounds: m => { customSounds = m && typeof m === "object" ? { ...m } : {}; },
      move() {
        const wave = pack === "arcade" ? "square" : (pack === "soft" ? "sine" : "triangle");
        const vol = pack === "soft" ? 0.055 : (pack === "crisp" ? 0.11 : 0.09);
        tone(pack === "arcade" ? 260 : 190, pack === "crisp" ? 0.045 : 0.06, wave, vol, pack === "arcade" ? 130 : 95);
        if (pack !== "soft") noise(0.03, pack === "crisp" ? 0.05 : 0.035, 1100);
      },
      capture() {
        const wave = pack === "arcade" ? "square" : (pack === "soft" ? "sine" : "triangle");
        tone(pack === "arcade" ? 320 : 240, 0.08, wave, pack === "soft" ? 0.07 : 0.11, 75);
        noise(0.06, pack === "soft" ? 0.03 : 0.07, 1900);
      },
      castle() { tone(185, 0.055, "triangle", 0.08, 95, 0); tone(210, 0.055, "triangle", 0.08, 105, 0.09); },
      check() { tone(pack === "arcade" ? 660 : 520, 0.12, pack === "arcade" ? "square" : "triangle", 0.075, 440); tone(780, 0.15, "sine", 0.055, 700, 0.03); },
      badge(type) {
        if (playDataUrl(customSounds[type])) return;
        const w = pack === "arcade" ? "square" : (pack === "crisp" ? "triangle" : "sine");
        const v = pack === "soft" ? 0.045 : 0.068;
        if (type === "brilliant") {
          tone(587.3, 0.22, w, v, null, 0);
          tone(880, 0.26, w, v * 0.9, null, 0.07);
          tone(1174.6, 0.34, "triangle", v * 0.8, null, 0.14);
        } else if (type === "great") {
          tone(523.25, 0.18, w, v * 0.95, null, 0);
          tone(783.99, 0.24, w, v * 0.85, null, 0.07);
        } else if (type === "tricky") {
          tone(440, 0.16, "triangle", v * 0.9, 520, 0);
          tone(622.25, 0.24, w, v * 0.85, 660, 0.08);
        } else if (type === "blunder" || type === "worst") {
          tone(type === "worst" ? 190 : 240, 0.22, pack === "soft" ? "sine" : "sawtooth", v * 0.7, 110, 0);
        } else if (type === "checkmate") {
          this.checkmate();
        }
      },
      win() {
        tone(523.25, 0.25, "triangle", 0.075, null, 0);
        tone(659.25, 0.25, "triangle", 0.07, null, 0.09);
        tone(783.99, 0.42, "sine", 0.075, null, 0.18);
        tone(1046.5, 0.48, "sine", 0.055, null, 0.26);
      },
      draw() {
        tone(392, 0.28, "sine", 0.06, null, 0);
        tone(587.3, 0.34, "sine", 0.045, null, 0.06);
      },
      lose() {
        tone(349.2, 0.24, "triangle", 0.065, 310, 0);
        tone(277.2, 0.36, "triangle", 0.06, 220, 0.14);
      },
      checkmate() { if (!playDataUrl(customSounds.checkmate)) this.win(); }
    };
  })();

  /* ══════════════════════════════════════════════════════════════
     2. BADGE DEFINITIONS (ALL 12) + INLINE VECTOR PIECES
     ══════════════════════════════════════════════════════════════ */
  const BADGE_ORDER = [
    "brilliant", "great", "best", "excellent", "good", "okay", "book", "forced",
    "tricky", "inaccuracy", "mistake", "miss", "blunder", "worst"
  ];

  const BADGES = {
    brilliant:  { label: "Brilliant",  symbol: "!!", color: "#1baca6", desc: "Winning sacrifice or only-move resource trading material for a decisive edge.", special: true },
    great:      { label: "Great",      symbol: "!",  color: "#3b82f6", desc: "Only strong move in a sharp position where alternatives drop sharply.", special: true },
    best:       { label: "Best",       symbol: "★",  color: "#22c55e", desc: "Engine's #1 top-ranked choice in the position.", svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.4l2.9 5.9 6.5.9-4.7 4.6 1.1 6.5L12 17.2l-5.8 3.1 1.1-6.5L2.6 9.2l6.5-.9L12 2.4z"/></svg>` },
    excellent:  { label: "Excellent",  symbol: "👍", color: "#65d46e", desc: "Very close to best with minimal evaluation loss (0.05–0.20).", svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M2 10h4v10H2V10zm20 1.4c0-1-.8-1.9-1.9-1.9h-5.6l.9-4.2v-.3c0-.4-.2-.8-.4-1.1L14 3 7.6 9.4C7.2 9.8 7 10.3 7 10.8V18c0 1.1.9 2 2 2h7.6c.8 0 1.5-.5 1.8-1.2l2.8-6.6c.1-.2.8-.6.8-.8z"/></svg>` },
    good:       { label: "Good",       symbol: "✓",  color: "#8ea97d", desc: "Solid, playable move with modest loss (0.21–0.35).", svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>` },
    okay:       { label: "Okay",       symbol: "~",  color: "#94a3b8", desc: "Playable, slightly passive move slipping 0.36–0.65 pawns.", svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"><line x1="5" y1="12" x2="19" y2="12"/></svg>` },
    book:       { label: "Book",       symbol: "📖", color: "#b08963", desc: "Established opening theory move.", svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5v-16zm16 0A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5v-16z"/></svg>` },
    forced:     { label: "Forced",     symbol: "→",  color: "#22c55e", desc: "The only legal move available in the position.", svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><line x1="5" y1="12" x2="18" y2="12"/><polyline points="12.5 6.5 18 12 12.5 17.5"/></svg>` },
    tricky:     { label: "Tricky",     symbol: "!?", color: "#a855f7", desc: "Sharp, double-edged move setting a venomous trap—tough to refute over the board.", special: true },
    inaccuracy: { label: "Inaccuracy", symbol: "?!", color: "#facc15", darkText: true, desc: "Mild error slipping about 0.66–1.05 pawns." },
    mistake:    { label: "Mistake",    symbol: "?",  color: "#f97316", desc: "Clear error giving up roughly 1.01–2.00 pawns." },
    miss:       { label: "Miss",       symbol: "×",  color: "#f43f5e", desc: "Missed a winning tactic or failed to punish the opponent's blunder.", svg: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>` },
    blunder:    { label: "Blunder",    symbol: "??", color: "#ef4444", desc: "Major error losing significant material or decisive advantage (2.01+)." },
    worst:      { label: "Worst",      symbol: "W",  color: "#7f1d1d", desc: "Dead-last ranked legal move available in the position.", svg: `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a7 7 0 0 0-7 7c0 2.5 1.3 4.7 3.2 5.9V18a1 1 0 0 0 1 1h5.6a1 1 0 0 0 1-1v-3.1A7 7 0 0 0 19 9a7 7 0 0 0-7-7zm-2.5 9.2A1.4 1.4 0 1 1 10.9 9.8a1.4 1.4 0 0 1-1.4 1.4zm5 0a1.4 1.4 0 1 1 1.4-1.4 1.4 1.4 0 0 1-1.4 1.4zM9 21h6v1.5H9V21z"/></svg>` }
  };
  const DEFAULT_BADGES = JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(BADGES).map(([k, v]) => [k, { label: v.label, color: v.color }]))));

  function badgeInnerHtml(key) {
    const b = BADGES[key];
    if (!b) return "";
    if (b.svg) return b.svg;
    return `<span class="glyph">${b.symbol}</span>`;
  }

  const CROWN_SVG = `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M4 18h16v2.2H4V18zm1-2.2L3.2 7.5l5 3.6L12 4.8l3.8 6.3 5-3.6-1.8 8.3H5z"/></svg>`;

  // Switchable SVG Piece Sets (default: "classic" — original PaperChess pieces!)
  let activePieceSet = "classic";
  const EXTERNAL_PIECE_SETS = ["maestro", "cburnett", "kosal", "cardinal"];
  const ALL_PIECE_SETS = ["classic", "maestro", "cburnett", "kosal", "cardinal", "neo", "minimal", "alpha", "neon", "vintage"];
  try {
    const _saved = JSON.parse(localStorage.getItem("paperchess_settings_v1") || "null");
    if (_saved && ALL_PIECE_SETS.includes(_saved.pieceSet)) activePieceSet = _saved.pieceSet;
  } catch {}

  function pieceSvg(code, overrideSet) {
    const set = overrideSet || activePieceSet || "classic";
    const isW = code === code.toUpperCase();
    const fill = set === "alpha"
      ? (isW ? "#ffffff" : "#0b0d12")
      : set === "neon"
        ? (isW ? "#0b1220" : "#180b20")
        : set === "vintage"
          ? (isW ? "#f5e6c8" : "#3b2314")
          : (isW ? "#f8fafc" : "#1c1f24");
    const stroke = set === "alpha"
      ? (isW ? "#0b0d12" : "#e5e7eb")
      : set === "neon"
        ? (isW ? "#22d3ee" : "#f472b6")
        : set === "vintage"
          ? (isW ? "#4a2e1b" : "#d8b481")
          : (isW ? "#1f242c" : "#d4d8df");
    const acc = set === "neon"
      ? (isW ? "#67e8f9" : "#f9a8d4")
      : set === "vintage"
        ? (isW ? "#cbb089" : "#6b4423")
        : (isW ? "#cbd5e1" : "#3a404a");
    const t = code.toLowerCase();

    if (EXTERNAL_PIECE_SETS.includes(set)) {
      return `<img class="piece-img" src="pieces/${set}/${isW ? "w" : "b"}${t.toUpperCase()}.svg" alt="" draggable="false" />`;
    }

    if (set === "neo") {
      // Bold, modern, rounded high-contrast silhouettes
      const nf = isW ? "#f9fafb" : "#181a1f";
      const ns = isW ? "#1e232a" : "#0b0d10";
      const nd = isW ? "#d1d5db" : "#4b5563";
      const neo = {
        p: `<g fill="${nf}" stroke="${ns}" stroke-width="2" stroke-linejoin="round"><circle cx="22.5" cy="14" r="6.2"/><path d="M16 24c0-3 2.8-5 6.5-5s6.5 2 6.5 5c0 2.6-1.6 4.4-3.6 5.2l3.8 8.3H15.8l3.8-8.3C17.6 28.4 16 26.6 16 24z"/><rect x="11" y="36" width="23" height="5" rx="2.5"/></g>`,
        r: `<g fill="${nf}" stroke="${ns}" stroke-width="2" stroke-linejoin="round"><path d="M10 9h6v4h3.5V9h6v4H29V9h6v8l-4 3.5V35h4v6H10v-6h4V20.5L10 17V9z"/><rect x="15" y="18" width="15" height="3" fill="${nd}" stroke="none" rx="1"/></g>`,
        n: `<g fill="${nf}" stroke="${ns}" stroke-width="2" stroke-linejoin="round"><path d="M11 40v-4c0-7 7-11 8-19-2-1-4 1-6 1-2 0-4-1.5-4-4 0-3 4-7 10-8 1-2 2-3.5 3.5-4.5 1.5 2 3 2.8 4.5 3 7.5 1 11 8 10 21l-1 10H11z"/><rect x="10" y="36" width="26" height="5" rx="2.5"/><circle cx="18.5" cy="14.5" r="1.5" fill="${ns}" stroke="none"/></g>`,
        b: `<g fill="${nf}" stroke="${ns}" stroke-width="2" stroke-linejoin="round"><circle cx="22.5" cy="8.5" r="3"/><path d="M22.5 11.5C15 17 12.5 25 16 32l-3 5h19l-3-5c3.5-7 1-15-6.5-20.5z"/><rect x="10.5" y="36" width="24" height="5" rx="2.5"/><path d="M22.5 18.5v7M19 22h7" stroke="${nd}" stroke-width="2.2" stroke-linecap="round"/></g>`,
        q: `<g fill="${nf}" stroke="${ns}" stroke-width="2" stroke-linejoin="round"><circle cx="8" cy="13" r="2.8"/><circle cx="15" cy="10" r="2.8"/><circle cx="22.5" cy="8.5" r="2.8"/><circle cx="30" cy="10" r="2.8"/><circle cx="37" cy="13" r="2.8"/><path d="M9.5 16l4.5 16h17l4.5-16-6.5 9-3.5-12-3 12-3-12-3.5 12z"/><rect x="11" y="33" width="23" height="4" rx="2"/><rect x="10" y="36.5" width="25" height="4.8" rx="2.4"/></g>`,
        k: `<g fill="${nf}" stroke="${ns}" stroke-width="2" stroke-linejoin="round"><path d="M22.5 4.5v7.5M18.5 8h8" stroke="${ns}" stroke-width="3" stroke-linecap="round"/><path d="M22.5 14c-6 0-12 4.5-12 11.5 0 4 2.5 7.5 6 9.5h12c3.5-2 6-5.5 6-9.5C34.5 18.5 28.5 14 22.5 14z"/><path d="M22.5 14v19" stroke="${nd}" stroke-width="2"/><rect x="10.5" y="35.5" width="24" height="5.5" rx="2.6"/></g>`
      };
      return `<svg viewBox="0 0 45 45" aria-hidden="true">${neo[t]}</svg>`;
    }

    if (set === "minimal") {
      // Ultra-clean flat minimalist geometric icons
      const mf = isW ? "#f8fafc" : "#111318";
      const ms = isW ? "#1f2937" : "#94a3b8";
      const min = {
        p: `<g fill="${mf}" stroke="${ms}" stroke-width="2.1"><circle cx="22.5" cy="15.5" r="6"/><path d="M13 38l4-13h11l4 13z" stroke-linejoin="round"/></g>`,
        r: `<g fill="${mf}" stroke="${ms}" stroke-width="2.1" stroke-linejoin="round"><path d="M12 11h5v5h3v-5h5v5h3v-5h5v9l-3 2v16H15V22l-3-2z"/></g>`,
        n: `<g fill="${mf}" stroke="${ms}" stroke-width="2.1" stroke-linejoin="round"><path d="M13 38V24l6-13h9l4 6-6 3 4 18z"/><circle cx="22" cy="17" r="1.4" fill="${ms}" stroke="none"/></g>`,
        b: `<g fill="${mf}" stroke="${ms}" stroke-width="2.1" stroke-linejoin="round"><circle cx="22.5" cy="9.5" r="2.6"/><polygon points="22.5,12 31,26 27,38 18,38 14,26"/><line x1="22.5" y1="19" x2="22.5" y2="29" stroke-width="2"/></g>`,
        q: `<g fill="${mf}" stroke="${ms}" stroke-width="2.1" stroke-linejoin="round"><polygon points="8,14 15,24 22.5,10 30,24 37,14 33,38 12,38"/></g>`,
        k: `<g fill="${mf}" stroke="${ms}" stroke-width="2.1" stroke-linejoin="round"><line x1="22.5" y1="6" x2="22.5" y2="14" stroke-width="3"/><line x1="18.5" y1="9.5" x2="26.5" y2="9.5" stroke-width="3"/><rect x="13" y="16" width="19" height="22" rx="6"/></g>`
      };
      return `<svg viewBox="0 0 45 45" aria-hidden="true">${min[t]}</svg>`;
    }

    const shapes = {
      p: `<path d="M22.5 9c-2.21 0-4 1.79-4 4 0 .89.29 1.71.78 2.38C17.33 16.5 16 18.59 16 21c0 2.03.94 3.84 2.41 5.03-3 1.06-7.41 5.55-7.41 13.47h23c0-7.92-4.41-12.41-7.41-13.47 1.47-1.19 2.41-3 2.41-5.03 0-2.41-1.33-4.5-3.28-5.62.49-.67.78-1.49.78-2.38 0-2.21-1.79-4-4-4z" fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"/>`,
      r: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linejoin="round"><path d="M9 39h27v-3H9v3zm3-3v-4h21v4H12zm-1-22V9h4v2h5V9h5v2h5V9h4v5"/><path d="M34 14l-3 3H14l-3-3"/><path d="M31 17v12.5H14V17"/><path d="M31 29.5l1.5 2.5h-20l1.5-2.5"/></g>`,
      n: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 10c10.5 1 16.5 8 16 29H15c0-9 10-6.5 8-21"/><path d="M24 18c.38 2.91-5.55 7.37-8 9-3 2-2.82 4.34-5 4-1.04-.94 1.41-3.04 0-3-1 0 .19 1.23-1 2-1 0-4 1-4-4 0-2 6-12 6-12s1.89-1.9 2-3.5c-.73-.99-.5-2-.5-3 1-1 3 2.5 3 2.5h2s.78-1.99 2.5-3c1 0 1 3 1 3"/><circle cx="15" cy="15.5" r="1" fill="${stroke}"/></g>`,
      b: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 36c3.39-.97 10.11.43 13.5-2 3.39 2.43 10.11 1.03 13.5 2 0 0 1.65.54 3 2-.68.97-1.65.99-3 .5-3.39-.97-10.11.46-13.5-1-3.39 1.46-10.11.03-13.5 1-1.35.49-2.32.47-3-.5 1.35-1.94 3-2 3-2z"/><path d="M15 32c2.5 2.5 12.5 2.5 15 0 .5-1.5 0-2 0-2 0-2.5-2.5-4-2.5-4 5.5-1.5 6-11.5-5-15.5-11 4-10.5 14-5 15.5 0 0-2.5 1.5-2.5 4 0 0-.5.5 0 2z"/><circle cx="22.5" cy="8" r="2.5"/><path d="M17.5 26h10M15 30h15m-7.5-14.5v5M20 18h5" fill="none"/></g>`,
      q: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="6" cy="12" r="2.2"/><circle cx="14" cy="9" r="2.2"/><circle cx="22.5" cy="8" r="2.2"/><circle cx="31" cy="9" r="2.2"/><circle cx="39" cy="12" r="2.2"/><path d="M9 26c8.5-1.5 21-1.5 27 0l2.5-12.5L31 25l-.3-14.1-5.2 13.6-3-14.5-3 14.5-5.2-13.6L14 25 6.5 13.5 9 26z"/><path d="M9 26c0 2 1.5 2 2.5 4 1 1.5 1 1 .5 3.5-1.5 1-1.5 2.5-1.5 2.5-1.5 1.5.5 2.5.5 2.5 6.5 1 16.5 1 23 0 0 0 1.5-1 0-2.5 0 0 .5-1.5-1-2.5-.5-2.5-.5-2 .5-3.5 1-2 2.5-2 2.5-4-8.5-1.5-18.5-1.5-27 0z"/><path d="M11.5 30c3.5-1 18.5-1 22 0M12 33.5c6-1 15-1 21 0" fill="none" stroke="${acc}" stroke-width="1.5"/></g>`,
      k: `<g fill="${fill}" stroke="${stroke}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22.5 11.63V6M20 8h5" fill="none"/><path d="M22.5 25s4.5-7.5 3-10.5c0 0-1-2.5-3-2.5s-3 2.5-3 2.5c-1.5 3 3 10.5 3 10.5"/><path d="M11.5 37c5.5 3.5 15.5 3.5 21 0v-7s9-4.5 6-10.5c-4-6.5-13.5-3.5-16 4V27v-3.5c-3.5-7.5-13-10.5-16-4-3 6 5 10 5 10V37z"/><path d="M11.5 30c5.5-3 15.5-3 21 0M11.5 33.5c5.5-3 15.5-3 21 0M11.5 37c5.5-3 15.5-3 21 0" fill="none"/></g>`
    };
    return `<svg viewBox="0 0 45 45" aria-hidden="true">${shapes[t]}</svg>`;
  }

  /* ══════════════════════════════════════════════════════════════
     3. CHESS RULES ENGINE (Legal moves, SAN, PGN, Draw detection)
     ══════════════════════════════════════════════════════════════ */
  const FILES = "abcdefgh";
  const pieceColor = p => p ? (p === p.toUpperCase() ? "w" : "b") : null;
  const idxToSq = (r, c) => FILES[c] + (8 - r);
  const sqToRC = sq => [8 - parseInt(sq[1], 10), FILES.indexOf(sq[0])];
  const opp = col => (col === "w" ? "b" : "w");

  function createStartState() {
    return {
      board: [
        ["r","n","b","q","k","b","n","r"],
        ["p","p","p","p","p","p","p","p"],
        [null,null,null,null,null,null,null,null],
        [null,null,null,null,null,null,null,null],
        [null,null,null,null,null,null,null,null],
        [null,null,null,null,null,null,null,null],
        ["P","P","P","P","P","P","P","P"],
        ["R","N","B","Q","K","B","N","R"]
      ],
      turn: "w",
      castling: { K: true, Q: true, k: true, q: true },
      ep: null,
      halfmove: 0,
      fullmove: 1
    };
  }

  function cloneState(s) {
    return {
      board: s.board.map(row => row.slice()),
      turn: s.turn,
      castling: { ...s.castling },
      ep: s.ep ? [s.ep[0], s.ep[1]] : null,
      halfmove: s.halfmove,
      fullmove: s.fullmove
    };
  }

  function stateKey(s) {
    let str = "";
    for (let r = 0; r < 8; r++) {
      let empty = 0;
      for (let c = 0; c < 8; c++) {
        const p = s.board[r][c];
        if (!p) empty++;
        else { if (empty) { str += empty; empty = 0; } str += p; }
      }
      if (empty) str += empty;
      if (r < 7) str += "/";
    }
    const cs = (s.castling.K?"K":"")+(s.castling.Q?"Q":"")+(s.castling.k?"k":"")+(s.castling.q?"q":"");
    return `${str} ${s.turn} ${cs||"-"} ${s.ep?idxToSq(s.ep[0],s.ep[1]):"-"}`;
  }

  function stateToFen(s) {
    return `${stateKey(s)} ${s.halfmove} ${s.fullmove}`;
  }

  function moveToUci(m) {
    return idxToSq(m.fr, m.fc) + idxToSq(m.tr, m.tc) + (m.promo || "");
  }

  function uciToMove(legal, uci) {
    if (!uci || uci.length < 4) return null;
    const [fr, fc] = sqToRC(uci.slice(0, 2));
    const [tr, tc] = sqToRC(uci.slice(2, 4));
    const pr = uci[4] ? uci[4].toLowerCase() : "";
    return legal.find(m => m.fr===fr && m.fc===fc && m.tr===tr && m.tc===tc && (m.promo||"")===pr) || null;
  }

  function findKing(board, col) {
    const k = col === "w" ? "K" : "k";
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++)
        if (board[r][c] === k) return [r, c];
    return null;
  }

  function isSquareAttacked(board, tr, tc, byCol) {
    const pawn = byCol === "w" ? "P" : "p";
    const pr = byCol === "w" ? tr + 1 : tr - 1;
    if (pr >= 0 && pr < 8) {
      if (tc > 0 && board[pr][tc - 1] === pawn) return true;
      if (tc < 7 && board[pr][tc + 1] === pawn) return true;
    }
    const knight = byCol === "w" ? "N" : "n";
    for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
      const r = tr + dr, c = tc + dc;
      if (r>=0&&r<8&&c>=0&&c<8&&board[r][c]===knight) return true;
    }
    const king = byCol === "w" ? "K" : "k";
    for (let dr = -1; dr <= 1; dr++)
      for (let dc = -1; dc <= 1; dc++) {
        if (!dr && !dc) continue;
        const r = tr + dr, c = tc + dc;
        if (r>=0&&r<8&&c>=0&&c<8&&board[r][c]===king) return true;
      }
    const rook = byCol === "w" ? "R" : "r";
    const queen = byCol === "w" ? "Q" : "q";
    for (const [dr, dc] of [[1,0],[-1,0],[0,1],[0,-1]]) {
      let r = tr + dr, c = tc + dc;
      while (r>=0&&r<8&&c>=0&&c<8) {
        const p = board[r][c];
        if (p) { if (p === rook || p === queen) return true; break; }
        r += dr; c += dc;
      }
    }
    const bishop = byCol === "w" ? "B" : "b";
    for (const [dr, dc] of [[1,1],[1,-1],[-1,1],[-1,-1]]) {
      let r = tr + dr, c = tc + dc;
      while (r>=0&&r<8&&c>=0&&c<8) {
        const p = board[r][c];
        if (p) { if (p === bishop || p === queen) return true; break; }
        r += dr; c += dc;
      }
    }
    return false;
  }

  function inCheck(board, col) {
    const k = findKing(board, col);
    return k ? isSquareAttacked(board, k[0], k[1], opp(col)) : false;
  }

  function generateLegalMoves(state, onlyCaptures = false) {
    const moves = [];
    const { board, turn, castling, ep } = state;
    const dir = turn === "w" ? -1 : 1;
    const startRank = turn === "w" ? 6 : 1;
    const promoRank = turn === "w" ? 0 : 7;

    function tryPush(m) {
      const next = applyMoveFast(state, m);
      if (!inCheck(next.board, turn)) moves.push(m);
    }

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || pieceColor(p) !== turn) continue;
        const t = p.toLowerCase();

        if (t === "p") {
          const r1 = r + dir;
          if (!onlyCaptures && r1 >= 0 && r1 < 8 && !board[r1][c]) {
            if (r1 === promoRank) {
              for (const pr of ["q","r","b","n"]) tryPush({ fr:r, fc:c, tr:r1, tc:c, piece:p, promo:pr });
            } else {
              tryPush({ fr:r, fc:c, tr:r1, tc:c, piece:p });
              if (r === startRank && !board[r + dir*2][c]) {
                tryPush({ fr:r, fc:c, tr:r + dir*2, tc:c, piece:p, doublePush:true });
              }
            }
          }
          for (const dc of [-1, 1]) {
            const nc = c + dc;
            if (r1 < 0 || r1 >= 8 || nc < 0 || nc >= 8) continue;
            const target = board[r1][nc];
            if (target && pieceColor(target) !== turn) {
              if (r1 === promoRank) {
                for (const pr of ["q","r","b","n"]) tryPush({ fr:r, fc:c, tr:r1, tc:nc, piece:p, captured:target, promo:pr });
              } else {
                tryPush({ fr:r, fc:c, tr:r1, tc:nc, piece:p, captured:target });
              }
            } else if (ep && ep[0] === r1 && ep[1] === nc) {
              tryPush({ fr:r, fc:c, tr:r1, tc:nc, piece:p, captured: board[r][nc], isEP:true });
            }
          }
        } else if (t === "n") {
          for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) {
            const nr = r + dr, nc = c + dc;
            if (nr<0||nr>7||nc<0||nc>7) continue;
            const target = board[nr][nc];
            if (target && pieceColor(target) === turn) continue;
            if (onlyCaptures && !target) continue;
            tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p, captured:target||null });
          }
        } else if (t === "b" || t === "r" || t === "q") {
          const dirs = t === "b" ? [[1,1],[1,-1],[-1,1],[-1,-1]] : t === "r" ? [[1,0],[-1,0],[0,1],[0,-1]] : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
          for (const [dr, dc] of dirs) {
            let nr = r + dr, nc = c + dc;
            while (nr>=0&&nr<8&&nc>=0&&nc<8) {
              const target = board[nr][nc];
              if (target) {
                if (pieceColor(target) !== turn) tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p, captured:target });
                break;
              }
              if (!onlyCaptures) tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p });
              nr += dr; nc += dc;
            }
          }
        } else if (t === "k") {
          for (let dr = -1; dr <= 1; dr++)
            for (let dc = -1; dc <= 1; dc++) {
              if (!dr && !dc) continue;
              const nr = r + dr, nc = c + dc;
              if (nr<0||nr>7||nc<0||nc>7) continue;
              const target = board[nr][nc];
              if (target && pieceColor(target) === turn) continue;
              if (onlyCaptures && !target) continue;
              tryPush({ fr:r, fc:c, tr:nr, tc:nc, piece:p, captured:target||null });
            }
          if (!onlyCaptures && !inCheck(board, turn)) {
            const kr = turn === "w" ? 7 : 0;
            if (r === kr && c === 4) {
              if (castling[turn === "w" ? "K" : "k"] && !board[kr][5] && !board[kr][6] &&
                  !isSquareAttacked(board, kr, 5, opp(turn)) && !isSquareAttacked(board, kr, 6, opp(turn))) {
                tryPush({ fr:kr, fc:4, tr:kr, tc:6, piece:p, castle:"K" });
              }
              if (castling[turn === "w" ? "Q" : "q"] && !board[kr][3] && !board[kr][2] && !board[kr][1] &&
                  !isSquareAttacked(board, kr, 3, opp(turn)) && !isSquareAttacked(board, kr, 2, opp(turn))) {
                tryPush({ fr:kr, fc:4, tr:kr, tc:2, piece:p, castle:"Q" });
              }
            }
          }
        }
      }
    }
    return moves;
  }

  function applyMoveFast(state, m) {
    const s = cloneState(state);
    const b = s.board;
    const p = m.piece;
    b[m.fr][m.fc] = null;
    if (m.isEP) b[m.fr][m.tc] = null;
    b[m.tr][m.tc] = m.promo ? (s.turn === "w" ? m.promo.toUpperCase() : m.promo) : p;

    if (m.castle === "K") { b[m.tr][5] = b[m.tr][7]; b[m.tr][7] = null; }
    else if (m.castle === "Q") { b[m.tr][3] = b[m.tr][0]; b[m.tr][0] = null; }

    if (p === "K") { s.castling.K = false; s.castling.Q = false; }
    if (p === "k") { s.castling.k = false; s.castling.q = false; }
    if (m.fr===7&&m.fc===7 || m.tr===7&&m.tc===7) s.castling.K = false;
    if (m.fr===7&&m.fc===0 || m.tr===7&&m.tc===0) s.castling.Q = false;
    if (m.fr===0&&m.fc===7 || m.tr===0&&m.tc===7) s.castling.k = false;
    if (m.fr===0&&m.fc===0 || m.tr===0&&m.tc===0) s.castling.q = false;

    s.ep = m.doublePush ? [(m.fr + m.tr) / 2, m.fc] : null;
    s.halfmove = (p.toLowerCase() === "p" || m.captured) ? 0 : s.halfmove + 1;
    if (s.turn === "b") s.fullmove++;
    s.turn = opp(s.turn);
    return s;
  }

  function moveToSan(state, m, legalMoves) {
    if (m.castle === "K") return addCheckSuffix(state, m, "O-O");
    if (m.castle === "Q") return addCheckSuffix(state, m, "O-O-O");
    const t = m.piece.toLowerCase();
    let san = "";
    if (t === "p") {
      if (m.captured) san += FILES[m.fc] + "x";
      san += idxToSq(m.tr, m.tc);
      if (m.promo) san += "=" + m.promo.toUpperCase();
    } else {
      san += t.toUpperCase();
      const others = legalMoves.filter(o => o.piece === m.piece && o.tr === m.tr && o.tc === m.tc && (o.fr !== m.fr || o.fc !== m.fc));
      if (others.length) {
        const sameFile = others.some(o => o.fc === m.fc);
        const sameRank = others.some(o => o.fr === m.fr);
        if (!sameFile) san += FILES[m.fc];
        else if (!sameRank) san += (8 - m.fr);
        else san += idxToSq(m.fr, m.fc);
      }
      if (m.captured) san += "x";
      san += idxToSq(m.tr, m.tc);
    }
    return addCheckSuffix(state, m, san);
  }

  function addCheckSuffix(state, m, san) {
    const next = applyMoveFast(state, m);
    if (inCheck(next.board, next.turn)) {
      const replies = generateLegalMoves(next);
      return san + (replies.length === 0 ? "#" : "+");
    }
    return san;
  }

  function parsePgn(raw) {
    const headers = {};
    const headerRegex = /\[(\w+)\s+"([^"]*)"\]/g;
    let hm;
    while ((hm = headerRegex.exec(raw)) !== null) headers[hm[1]] = hm[2];

    let body = raw
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/\{[^}]*\}/g, " ")
      .replace(/;[^\n]*/g, " ")
      .replace(/\$\d+/g, " ");
    // Strip simple nested variations
    while (/\([^()]*\)/.test(body)) body = body.replace(/\([^()]*\)/g, " ");
    body = body.replace(/\b\d+\.(\.\.)?/g, " ").replace(/\s+/g, " ").trim();

    const tokens = body.split(" ").filter(tok => tok && !["1-0","0-1","1/2-1/2","*"].includes(tok));
    const startState = headers.FEN ? fenToState(headers.FEN) : createStartState();
    let state = startState;
    const moves = [];

    for (const rawTok of tokens) {
      const tok = rawTok.replace(/[!?+#]+$/g, "").replace(/0/g, "O");
      const legal = generateLegalMoves(state);
      let found = null;

      if (tok === "O-O") found = legal.find(m => m.castle === "K");
      else if (tok === "O-O-O") found = legal.find(m => m.castle === "Q");
      else {
        const match = tok.match(/^([NBRQK])?([a-h])?([1-8])?x?([a-h][1-8])(?:=([NBRQ]))?$/);
        if (match) {
          const [, pLetter, fHint, rHint, dest, promo] = match;
          const [tr, tc] = sqToRC(dest);
          const wanted = (pLetter || "p").toLowerCase();
          found = legal.find(m => {
            if (m.piece.toLowerCase() !== wanted) return false;
            if (m.tr !== tr || m.tc !== tc) return false;
            if (fHint && FILES[m.fc] !== fHint) return false;
            if (rHint && String(8 - m.fr) !== rHint) return false;
            if (promo && m.promo !== promo.toLowerCase()) return false;
            return true;
          });
        } else if (/^[a-h][1-8][a-h][1-8][qrbn]?$/i.test(tok)) {
          const [fr, fc] = sqToRC(tok.slice(0, 2));
          const [tr, tc] = sqToRC(tok.slice(2, 4));
          const pr = tok[4]?.toLowerCase();
          found = legal.find(m => m.fr===fr && m.fc===fc && m.tr===tr && m.tc===tc && (!pr || m.promo===pr));
        }
      }

      if (!found) throw new Error(`Illegal or unrecognised move: "${rawTok}" at move ${state.fullmove}`);
      const san = moveToSan(state, found, legal);
      const next = applyMoveFast(state, found);
      moves.push({ ...found, san, color: state.turn, nextState: next, prevState: state });
      state = next;
    }

    return { headers, moves, startState, startFen: headers.FEN || null };
  }

  /* ══════════════════════════════════════════════════════════════
     4. LIGHTWEIGHT EVALUATION ENGINE (PeSTO-inspired + Alpha-Beta)
     ══════════════════════════════════════════════════════════════ */
  const VAL = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 };
  const PST = {
    p: [0,0,0,0,0,0,0,0, 50,50,50,50,50,50,50,50, 10,10,20,30,30,20,10,10, 5,5,10,27,27,10,5,5, 0,0,0,24,24,0,0,0, 5,-5,-10,0,0,-10,-5,5, 5,10,10,-20,-20,10,10,5, 0,0,0,0,0,0,0,0],
    n: [-50,-40,-30,-30,-30,-30,-40,-50, -40,-20,0,0,0,0,-20,-40, -30,0,12,16,16,12,0,-30, -30,5,16,22,22,16,5,-30, -30,0,16,22,22,16,0,-30, -30,5,12,16,16,12,5,-30, -40,-20,0,5,5,0,-20,-40, -50,-40,-30,-30,-30,-30,-40,-50],
    b: [-20,-10,-10,-10,-10,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,8,10,10,8,0,-10, -10,6,8,12,12,8,6,-10, -10,0,12,12,12,12,0,-10, -10,10,10,10,10,10,10,-10, -10,6,0,0,0,0,6,-10, -20,-10,-10,-10,-10,-10,-10,-20],
    r: [0,0,2,4,4,2,0,0, 5,10,10,10,10,10,10,5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, -5,0,0,0,0,0,0,-5, 0,0,2,8,8,2,0,0],
    q: [-20,-10,-10,-5,-5,-10,-10,-20, -10,0,0,0,0,0,0,-10, -10,0,5,5,5,5,0,-10, -5,0,5,5,5,5,0,-5, 0,0,5,5,5,5,0,-5, -10,5,5,5,5,5,0,-10, -10,0,5,0,0,0,0,-10, -20,-10,-10,-5,-5,-10,-10,-20],
    k: [-30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -30,-40,-40,-50,-50,-40,-40,-30, -20,-30,-30,-40,-40,-30,-30,-20, -10,-20,-20,-20,-20,-20,-20,-10, 20,20,0,0,0,0,20,20, 20,30,10,0,0,10,30,20]
  };

  function evaluateStatic(state) {
    let score = 0;
    const b = state.board;
    let totalPieces = 0;
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const p = b[r][c];
        if (!p) continue;
        const t = p.toLowerCase();
        if (t !== "k" && t !== "p") totalPieces++;
        const isW = p === p.toUpperCase();
        const sqIdx = isW ? r * 8 + c : (7 - r) * 8 + c;
        let v = VAL[t] + PST[t][sqIdx];
        if (t === "k" && totalPieces < 5) v = VAL.k - 2 * (Math.abs(3.5 - r) + Math.abs(3.5 - c)) * 8;
        score += isW ? v : -v;
      }
    }
    return state.turn === "w" ? score : -score;
  }

  function moveOrderScore(m) {
    let s = 0;
    if (m.captured) s += 10 * VAL[m.captured.toLowerCase()] - VAL[m.piece.toLowerCase()];
    if (m.promo) s += VAL[m.promo] * 2;
    if (m.castle) s += 60;
    return s;
  }

  function qSearch(state, alpha, beta, depth) {
    const stand = evaluateStatic(state);
    if (stand >= beta) return beta;
    if (stand > alpha) alpha = stand;
    if (depth <= 0) return alpha;

    const caps = generateLegalMoves(state, true).sort((a, b) => moveOrderScore(b) - moveOrderScore(a));
    for (const m of caps) {
      const next = applyMoveFast(state, m);
      const score = -qSearch(next, -beta, -alpha, depth - 1);
      if (score >= beta) return beta;
      if (score > alpha) alpha = score;
    }
    return alpha;
  }

  function negamax(state, depth, alpha, beta, ply) {
    const legal = generateLegalMoves(state);
    if (legal.length === 0) {
      return inCheck(state.board, state.turn) ? (-29000 + ply) : 0;
    }
    if (depth <= 0) return qSearch(state, alpha, beta, 2);

    legal.sort((a, b) => moveOrderScore(b) - moveOrderScore(a));
    let best = -Infinity;
    for (const m of legal) {
      const next = applyMoveFast(state, m);
      const score = -negamax(next, depth - 1, -beta, -alpha, ply + 1);
      if (score > best) best = score;
      if (score > alpha) alpha = score;
      if (alpha >= beta) break;
    }
    return best;
  }

  function scoreFromWhite(scoreForTurn, turn) {
    return turn === "w" ? scoreForTurn : -scoreForTurn;
  }

  function materialBalance(board) {
    let w = 0, b = 0;
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++) {
        const p = board[r][c];
        if (!p || p.toLowerCase() === "k") continue;
        if (pieceColor(p) === "w") w += VAL[p.toLowerCase()];
        else b += VAL[p.toLowerCase()];
      }
    return { w, b, diff: w - b };
  }

  function countNonKingPieces(board) {
    let n = 0;
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++)
        if (board[r][c] && board[r][c].toLowerCase() !== "k") n++;
    return n;
  }

  // Expanded Opening Book (90+ real ECO-tagged openings, exact prefix matching!)
  const BOOK_LINES = [
    // ── A: Flank & Irregular Openings ──
    { name: "Polish Opening (Orangutan)", eco: "A00", moves: ["b4"] },
    { name: "Grob's Attack", eco: "A00", moves: ["g4"] },
    { name: "Ware Opening", eco: "A00", moves: ["a4"] },
    { name: "Ware / ChessGPT Gambit", eco: "A00", moves: ["a4","e5","h4"] },
    { name: "Larsen's Opening", eco: "A01", moves: ["b3"] },
    { name: "Bird's Opening", eco: "A02", moves: ["f4"] },
    { name: "Bird's / Paper System", eco: "A03", moves: ["f4","d5","Nf3","Nf6","e3"] },
    { name: "Bird's: From's Gambit", eco: "A02", moves: ["f4","e5","fxe5","d6"] },
    { name: "Réti Opening", eco: "A04", moves: ["Nf3"] },
    { name: "Réti Gambit", eco: "A09", moves: ["Nf3","d5","c4"] },
    { name: "King's Indian Attack", eco: "A07", moves: ["Nf3","d5","g3"] },
    { name: "English Opening", eco: "A10", moves: ["c4"] },
    { name: "English: Symmetrical", eco: "A30", moves: ["c4","c5"] },
    { name: "English: Sicilian Reversed", eco: "A20", moves: ["c4","e5"] },
    { name: "Englund Gambit", eco: "A40", moves: ["d4","e5"] },
    { name: "Englund Gambit Accepted", eco: "A40", moves: ["d4","e5","dxe5","Nc6","Nf3","Qe7"] },
    { name: "Englund Gambit Trap", eco: "A40", moves: ["d4","e5","dxe5","Nc6","Nf3","Qe7","Bf4","Qb4+","Bd2","Qxb2"] },
    { name: "Old Benoni", eco: "A43", moves: ["d4","c5"] },
    { name: "Modern Benoni", eco: "A60", moves: ["d4","Nf6","c4","c5","d5","e6"] },
    { name: "Benko Gambit", eco: "A57", moves: ["d4","Nf6","c4","c5","d5","b5"] },
    { name: "Trompowsky Attack", eco: "A45", moves: ["d4","Nf6","Bg5"] },
    { name: "Dutch Defence", eco: "A80", moves: ["d4","f5"] },
    { name: "Dutch: Leningrad", eco: "A87", moves: ["d4","f5","c4","Nf6","g3","g6"] },

    // ── B: Semi-Open Games (1. e4 non-e5) ──
    { name: "King's Pawn Opening", eco: "B00", moves: ["e4"] },
    { name: "Owen's Defence", eco: "B00", moves: ["e4","b6"] },
    { name: "Nimzowitsch Defence", eco: "B00", moves: ["e4","Nc6"] },
    { name: "Scandinavian Defence", eco: "B01", moves: ["e4","d5"] },
    { name: "Scandinavian: Mainline", eco: "B01", moves: ["e4","d5","exd5","Qxd5","Nc3","Qa5"] },
    { name: "Scandinavian: Modern", eco: "B01", moves: ["e4","d5","exd5","Nf6"] },
    { name: "Alekhine's Defence", eco: "B02", moves: ["e4","Nf6"] },
    { name: "Modern Defence", eco: "B06", moves: ["e4","g6"] },
    { name: "Pirc Defence", eco: "B07", moves: ["e4","d6","d4","Nf6","Nc3","g6"] },
    { name: "Caro-Kann Defence", eco: "B10", moves: ["e4","c6"] },
    { name: "Caro-Kann: Advance", eco: "B12", moves: ["e4","c6","d4","d5","e5"] },
    { name: "Caro-Kann: Classical", eco: "B18", moves: ["e4","c6","d4","d5","Nc3","dxe4","Nxe4","Bf5"] },
    { name: "Caro-Kann: Exchange", eco: "B13", moves: ["e4","c6","d4","d5","exd5","cxd5"] },
    { name: "Sicilian Defence", eco: "B20", moves: ["e4","c5"] },
    { name: "Sicilian: Alapin", eco: "B22", moves: ["e4","c5","c3"] },
    { name: "Sicilian: Closed", eco: "B23", moves: ["e4","c5","Nc3"] },
    { name: "Sicilian: Smith-Morra Gambit", eco: "B21", moves: ["e4","c5","d4","cxd4","c3"] },
    { name: "Sicilian: Open", eco: "B30", moves: ["e4","c5","Nf3","Nc6","d4","cxd4","Nxd4"] },
    { name: "Sicilian: Dragon", eco: "B70", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","g6"] },
    { name: "Sicilian: Najdorf", eco: "B90", moves: ["e4","c5","Nf3","d6","d4","cxd4","Nxd4","Nf6","Nc3","a6"] },
    { name: "Sicilian: Kan / Paulsen", eco: "B42", moves: ["e4","c5","Nf3","e6","d4","cxd4","Nxd4","a6"] },

    // ── C: Open Games (1. e4 e5) & French ──
    { name: "French Defence", eco: "C00", moves: ["e4","e6"] },
    { name: "French: Advance", eco: "C02", moves: ["e4","e6","d4","d5","e5"] },
    { name: "French: Exchange", eco: "C01", moves: ["e4","e6","d4","d5","exd5","exd5"] },
    { name: "French: Winawer", eco: "C15", moves: ["e4","e6","d4","d5","Nc3","Bb4"] },
    { name: "French: Classical", eco: "C11", moves: ["e4","e6","d4","d5","Nc3","Nf6"] },
    { name: "King's Pawn Game", eco: "C20", moves: ["e4","e5"] },
    { name: "Bongcloud Attack", eco: "C20", moves: ["e4","e5","Ke2"] },
    { name: "Wayward Queen Attack", eco: "C20", moves: ["e4","e5","Qh5"] },
    { name: "Scholar's Mate Setup", eco: "C20", moves: ["e4","e5","Qh5","Nc6","Bc4"] },
    { name: "Scholar's Mate", eco: "C20", moves: ["e4","e5","Qh5","Nc6","Bc4","Nf6","Qxf7"] },
    { name: "Centre Game", eco: "C21", moves: ["e4","e5","d4","exd4","Qxd4"] },
    { name: "Danish Gambit", eco: "C21", moves: ["e4","e5","d4","exd4","c3"] },
    { name: "Bishop's Opening", eco: "C23", moves: ["e4","e5","Bc4"] },
    { name: "Vienna Game", eco: "C25", moves: ["e4","e5","Nc3"] },
    { name: "Vienna Gambit", eco: "C29", moves: ["e4","e5","Nc3","Nf6","f4"] },
    { name: "King's Gambit", eco: "C30", moves: ["e4","e5","f4"] },
    { name: "King's Gambit Accepted", eco: "C33", moves: ["e4","e5","f4","exf4"] },
    { name: "Philidor Defence", eco: "C41", moves: ["e4","e5","Nf3","d6"] },
    { name: "Legal's Trap Opening", eco: "C41", moves: ["e4","e5","Nf3","d6","Bc4","Bg4","Nc3"] },
    { name: "Opera Game Line", eco: "C41", moves: ["e4","e5","Nf3","d6","d4","Bg4","dxe5","Bxf3","Qxf3","dxe5","Bc4","Nf6","Qb3"] },
    { name: "Petrov's Defence", eco: "C42", moves: ["e4","e5","Nf3","Nf6"] },
    { name: "Stafford Gambit", eco: "C42", moves: ["e4","e5","Nf3","Nf6","Nxe5","Nc6","Nxc6","dxc6"] },
    { name: "Scotch Game", eco: "C45", moves: ["e4","e5","Nf3","Nc6","d4"] },
    { name: "Scotch Gambit", eco: "C44", moves: ["e4","e5","Nf3","Nc6","d4","exd4","Bc4"] },
    { name: "Four Knights Game", eco: "C47", moves: ["e4","e5","Nf3","Nc6","Nc3","Nf6"] },
    { name: "Italian Game", eco: "C50", moves: ["e4","e5","Nf3","Nc6","Bc4"] },
    { name: "Giuoco Piano", eco: "C53", moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5"] },
    { name: "Evans Gambit", eco: "C51", moves: ["e4","e5","Nf3","Nc6","Bc4","Bc5","b4"] },
    { name: "Two Knights Defence", eco: "C55", moves: ["e4","e5","Nf3","Nc6","Bc4","Nf6"] },
    { name: "Fried Liver Attack", eco: "C57", moves: ["e4","e5","Nf3","Nc6","Bc4","Nf6","Ng5","d5","exd5","Nxd5","Nxf7"] },
    { name: "Ruy Lopez (Spanish)", eco: "C60", moves: ["e4","e5","Nf3","Nc6","Bb5"] },
    { name: "Ruy Lopez: Morphy Defence", eco: "C70", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Ba4"] },
    { name: "Ruy Lopez: Berlin Defence", eco: "C65", moves: ["e4","e5","Nf3","Nc6","Bb5","Nf6"] },
    { name: "Ruy Lopez: Exchange", eco: "C68", moves: ["e4","e5","Nf3","Nc6","Bb5","a6","Bxc6"] },

    // ── D & E: Closed & Indian Games (1. d4) ──
    { name: "Queen's Pawn Game", eco: "D00", moves: ["d4"] },
    { name: "Queen's Pawn Game", eco: "D00", moves: ["d4","d5"] },
    { name: "London System", eco: "D02", moves: ["d4","d5","Bf4"] },
    { name: "London System: Mainline", eco: "D02", moves: ["d4","d5","Bf4","Nf6","e3","e6","Nf3"] },
    { name: "Jobava London", eco: "D01", moves: ["d4","d5","Nc3","Nf6","Bf4"] },
    { name: "Colle System", eco: "D05", moves: ["d4","d5","Nf3","Nf6","e3"] },
    { name: "Queen's Gambit", eco: "D06", moves: ["d4","d5","c4"] },
    { name: "Queen's Gambit Accepted", eco: "D20", moves: ["d4","d5","c4","dxc4"] },
    { name: "Slav Defence", eco: "D10", moves: ["d4","d5","c4","c6"] },
    { name: "Queen's Gambit Declined", eco: "D30", moves: ["d4","d5","c4","e6"] },
    { name: "Semi-Slav Defence", eco: "D43", moves: ["d4","d5","c4","e6","Nc3","Nf6","Nf3","c6"] },
    { name: "Grünfeld Defence", eco: "D80", moves: ["d4","Nf6","c4","g6","Nc3","d5"] },
    { name: "Indian Defence", eco: "A45", moves: ["d4","Nf6"] },
    { name: "Catalan Opening", eco: "E00", moves: ["d4","Nf6","c4","e6","g3"] },
    { name: "Queen's Indian Defence", eco: "E12", moves: ["d4","Nf6","c4","e6","Nf3","b6"] },
    { name: "Nimzo-Indian Defence", eco: "E20", moves: ["d4","Nf6","c4","e6","Nc3","Bb4"] },
    { name: "King's Indian Defence", eco: "E60", moves: ["d4","Nf6","c4","g6","Nc3","Bg7"] },
    { name: "King's Indian: Classical", eco: "E90", moves: ["d4","Nf6","c4","g6","Nc3","Bg7","e4","d6","Nf3"] }
  ];
  if (window.PaperChessOpenings?.EXTRA_BOOK_LINES?.length) {
    const existingKeys = new Set(BOOK_LINES.map(b => `${b.name}|${(b.moves || []).join(",")}`));
    for (const op of window.PaperChessOpenings.EXTRA_BOOK_LINES) {
      const k = `${op.name}|${(op.moves || []).join(",")}`;
      if (!existingKeys.has(k)) {
        BOOK_LINES.push({ name: op.name, eco: op.eco, moves: op.moves });
        existingKeys.add(k);
      }
    }
  }

  /* ══════════════════════════════════════════════════════════════
     4b. HISTORIC GAMES (ALL 500) -> SAFE BOOK PREFIX DETECTOR
     Matches ONLY the first 14 plies, excludes traps/memes, and
     relies on Stockfish soundness checks (|cp|<=120, loss<=35).
     ══════════════════════════════════════════════════════════════ */
  const MAX_HISTORIC_BOOK_PLIES = 14;
  const CORE_FAMOUS_GAMES = [
    {
      id: "fg_opera", title: "The Opera Game", year: "1858", white: "Paul Morphy", black: "Duke Karl / Count Isouard",
      result: "1-0", eco: "C41", note: "Played during an opera in Paris — the textbook lesson in development & queen sacrifice (16. Qb8+!).",
      pgn: `[Event "Opera Game"]\n[Site "Paris"]\n[Date "1858"]\n[White "Paul Morphy"]\n[Black "Duke Karl / Count Isouard"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`
    },
    {
      id: "fg_immortal", title: "The Immortal Game", year: "1851", white: "Adolf Anderssen", black: "Lionel Kieseritzky",
      result: "1-0", eco: "C33", note: "Anderssen sacrifices a bishop, BOTH rooks, and his queen to deliver mate with 3 minor pieces!",
      pgn: `[Event "The Immortal Game"]\n[Site "London"]\n[Date "1851"]\n[White "Adolf Anderssen"]\n[Black "Lionel Kieseritzky"]\n[Result "1-0"]\n\n1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5 5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5 9. Nf5 c6 10. g4 Nf6 11. Rg1 cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8 15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2 18. Bd6 Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8 22. Qf6+ Nxf6 23. Be7# 1-0`
    },
    {
      id: "fg_evergreen", title: "The Evergreen Game", year: "1852", white: "Adolf Anderssen", black: "Jean Dufresne",
      result: "1-0", eco: "C52", note: "Evans Gambit chaos culminating in the legendary 21. Qxd7+! deflection sacrifice.",
      pgn: `[Event "The Evergreen Game"]\n[Site "Berlin"]\n[Date "1852"]\n[White "Adolf Anderssen"]\n[Black "Jean Dufresne"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 Nc6 3. Bc4 Bc5 4. b4 Bxb4 5. c3 Ba5 6. d4 exd4 7. O-O d3 8. Qb3 Qf6 9. e5 Qg6 10. Re1 Nge7 11. Ba3 b5 12. Qxb5 Rb8 13. Qa4 Bb6 14. Nbd2 Bb7 15. Ne4 Qf5 16. Bxd3 Qh5 17. Nf6+ gxf6 18. exf6 Rg8 19. Rad1 Qxf3 20. Rxe7+ Nxe7 21. Qxd7+ Kxd7 22. Bf5+ Ke8 23. Bd7+ Kf8 24. Bxe7# 1-0`
    },
    {
      id: "fg_century", title: "Game of the Century", year: "1956", white: "Donald Byrne", black: "Bobby Fischer",
      result: "0-1", eco: "D92", note: "13-year-old Bobby Fischer (Fisherman lore!) shocks the world with 17... Be6!! hanging his queen.",
      pgn: `[Event "Game of the Century"]\n[Site "New York"]\n[Date "1956"]\n[White "Donald Byrne"]\n[Black "Bobby Fischer"]\n[Result "0-1"]\n\n1. Nf3 Nf6 2. c4 g6 3. Nc3 Bg7 4. d4 O-O 5. Bf4 d5 6. Qb3 dxc4 7. Qxc4 c6 8. e4 Nbd7 9. Rd1 Nb6 10. Qc5 Bg4 11. Bg5 Na4 12. Qa3 Nxc3 13. bxc3 Nxe4 14. Bxe7 Qb6 15. Bc4 Nxc3 16. Bc5 Rfe8+ 17. Kf1 Be6 18. Bxb6 Bxc4+ 19. Kg1 Ne2+ 20. Kf1 Nxd4+ 21. Kg1 Ne2+ 22. Kf1 Nc3+ 23. Kg1 axb6 24. Qb4 Ra4 25. Qxb6 Nxd1 26. h3 Rxa2 27. Kh2 Nxf2 28. Re1 Rxe1 29. Qd8+ Bf8 30. Nxe1 Bd5 31. Nf3 Ne4 32. Qb8 b5 33. h4 h5 34. Ne5 Kg7 35. Kg1 Bc5+ 36. Kf1 Ng3+ 37. Ke1 Bb4+ 38. Kd1 Bb3+ 39. Kc1 Ne2+ 40. Kb1 Nc3+ 41. Kc1 Rc2# 0-1`
    },
    {
      id: "fg_legal", title: "Legal's Trap", year: "1750", white: "Sire de Legal", black: "Saint Brie",
      result: "1-0", eco: "C41", note: "The original 'Oh no my queen!' trap — punishing an unguarded knight pin with a 2-move mate.",
      pgn: `[Event "Legal's Trap"]\n[Site "Paris"]\n[Date "1750"]\n[White "Sire de Legal"]\n[Black "Saint Brie"]\n[Result "1-0"]\n\n1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0`
    },
    {
      id: "fg_paulsen", title: "Paulsen vs. Morphy", year: "1857", white: "Louis Paulsen", black: "Paul Morphy",
      result: "0-1", eco: "C48", note: "Morphy's jaw-dropping 17... Qxf3!! queen sacrifice tearing open the white king.",
      pgn: `[Event "First American Chess Congress"]\n[Site "New York"]\n[Date "1857"]\n[White "Louis Paulsen"]\n[Black "Paul Morphy"]\n[Result "0-1"]\n\n1. e4 e5 2. Nf3 Nc6 3. Nc3 Nf6 4. Bb5 Bc5 5. O-O O-O 6. Nxe5 Re8 7. Nxc6 dxc6 8. Bc4 b5 9. Be2 Nxe4 10. Nxe4 Rxe4 11. Bf3 Re6 12. c3 Qd3 13. b4 Bb6 14. a4 bxa4 15. Qxa4 Bd7 16. Ra2 Rae8 17. Qa6 Qxf3 18. gxf3 Rg6+ 19. Kh1 Bh3 20. Rd1 Bg2+ 21. Kg1 Bxf3+ 22. Kf1 Bg2+ 23. Kg1 Bh3+ 24. Kh1 Bxf2 25. Qf1 Bxf1 26. Rxf1 Re2 27. Ra1 Rh6 28. d4 Be3 0-1`
    },
    {
      id: "fg_scholars", title: "Scholar's Mate", year: "Classic", white: "Wayward Queen", black: "Victim",
      result: "1-0", eco: "C20", note: "The classic 4-move mate every beginner hits — and learns to shut down with ...Qe7 or ...g6.",
      pgn: `[Event "Scholar's Mate"]\n[White "Wayward Queen"]\n[Black "Victim"]\n[Result "1-0"]\n\n1. e4 e5 2. Qh5 Nc6 3. Bc4 Nf6 4. Qxf7# 1-0`
    },
    {
      id: "fg_bongcloud", title: "Double Bongcloud", year: "2021", white: "Magnus Carlsen", black: "Hikaru Nakamura",
      result: "1/2-1/2", eco: "C20", note: "Peak modern chess history — both legends march their kings up and back into a threefold draw by move 6.",
      pgn: `[Event "Magnus Carlsen Invitational"]\n[Site "Online"]\n[Date "2021.03.15"]\n[White "Magnus Carlsen"]\n[Black "Hikaru Nakamura"]\n[Result "1/2-1/2"]\n\n1. e4 e5 2. Ke2 Ke7 3. Ke1 Ke8 4. Ke2 Ke7 5. Ke1 Ke8 6. Ke2 Ke7 1/2-1/2`
    },
    {
      id: "fg_fools", title: "Fool's Mate (Fastest)", year: "Classic", white: "White", black: "Black",
      result: "0-1", eco: "A00", note: "The shortest possible checkmate in chess — 2 moves flat!",
      pgn: `[Event "Fool's Mate"]\n[White "White"]\n[Black "Black"]\n[Result "0-1"]\n\n1. f3 e5 2. g4 Qh4# 0-1`
    }
  ];
  const ALL_FAMOUS_GAMES = [...CORE_FAMOUS_GAMES];
  if (window.PaperChessGames?.EXTRA_FAMOUS_GAMES?.length) {
    const seenFg = new Set(ALL_FAMOUS_GAMES.map(g => g.id));
    for (const g of window.PaperChessGames.EXTRA_FAMOUS_GAMES) {
      if (!seenFg.has(g.id)) { ALL_FAMOUS_GAMES.push(g); seenFg.add(g.id); }
    }
  }
  const HISTORIC_BOOK_EXCL_ID = new Set(["fg_legal", "fg_scholars", "fg_bongcloud", "fg_fools", "fg_damiano_punish", "fg_reti_tart", "fg_latvian_mini", "fg_danish_crush", "fg_vienna_copycat", "fg_frankenstein_dracula"]);
  const HISTORIC_BOOK_EXCL_RE = /trap|bongcloud|fool'?s?\s*mate|scholar'?s?\s*mate|damiano.*refut|damiano_punish|smothered|quick\s*mate|5-move\s*mate|2-move|4-move|6-move|miniature|refuted|disaster|madness|shilling|halosar|noah'?s?\s*ark|legal'?s?|stafford|englund|elephant|gibbins|from'?s?\s*gambit|grob|barnes|tennison|icbm|jerome|halloween|traxler|ware\b|sodium|durkin|amar\b|st\.?\s*george|potter\s*qb3|alien\s*gambit|king\s*hunt|queen\s*chase|nxf7!|double\s*bongcloud|latvian|frankenstein|clemenz|copycat|crush/i;
  function parsePgnMovesForBook(pgn, maxPlies) {
    const body = String(pgn || "")
      .replace(/\[[^\]]*\]/g, " ")
      .replace(/\{[^}]*\}/g, " ")
      .replace(/\([^)]*\)/g, " ")
      .replace(/\$\d+/g, " ")
      .replace(/\b(1-0|0-1|1\/2-1\/2|\*)\b/g, " ")
      .replace(/\d+\.(\.\.)?/g, " ");
    return body.trim().split(/\s+/).filter(Boolean).slice(0, maxPlies).map(s => s.replace(/[+#!?]/g, ""));
  }
  const HISTORIC_BOOK_LINES = [];
  {
    const seenHistKey = new Set(BOOK_LINES.map(b => b.moves.slice(0, MAX_HISTORIC_BOOK_PLIES).map(m => m.replace(/[+#!?]/g, "")).join(" ")));
    for (const gm of ALL_FAMOUS_GAMES) {
      if (!gm || !gm.pgn) continue;
      if (HISTORIC_BOOK_EXCL_ID.has(gm.id)) continue;
      if (HISTORIC_BOOK_EXCL_RE.test(gm.title || "") || HISTORIC_BOOK_EXCL_RE.test(gm.id || "") || /\bminiature\b/i.test(gm.note || "")) continue;
      const moves = parsePgnMovesForBook(gm.pgn, MAX_HISTORIC_BOOK_PLIES);
      if (moves.length < 4) continue;
      const k = moves.join(" ");
      if (seenHistKey.has(k)) continue;
      seenHistKey.add(k);
      HISTORIC_BOOK_LINES.push({ name: gm.title || "Historic Theory", eco: gm.eco || "", moves });
    }
  }

  function detectOpening(sans) {
    const clean = sans.map(s => s.replace(/[+#!?]/g, ""));
    let bestFull = null;
    let bestFullLen = 0;
    let maxBookPlies = 0;

    for (const line of BOOK_LINES) {
      let match = 0;
      const limit = Math.min(clean.length, line.moves.length);
      for (let i = 0; i < limit; i++) {
        if (clean[i] === line.moves[i].replace(/[+#!?]/g, "")) match++;
        else break;
      }
      if (match === line.moves.length && match > bestFullLen) {
        bestFullLen = match;
        bestFull = line;
      }
      // Track longest exact prefix only when a full book line matched >= 1
      if (match > maxBookPlies && match === line.moves.length) maxBookPlies = match;
    }

    // Extend bookPlies (up to 14 plies) using filtered sound historic games from games.js
    let bestHist = null;
    let bestHistLen = 0;
    for (const hline of HISTORIC_BOOK_LINES) {
      let match = 0;
      const limit = Math.min(clean.length, hline.moves.length, MAX_HISTORIC_BOOK_PLIES);
      for (let i = 0; i < limit; i++) {
        if (clean[i] === hline.moves[i]) match++;
        else break;
      }
      if (match > bestHistLen) {
        bestHistLen = match;
        bestHist = hline;
      }
    }
    if (bestHistLen >= 4 && bestHistLen > maxBookPlies) {
      maxBookPlies = Math.min(bestHistLen, MAX_HISTORIC_BOOK_PLIES);
    }

    if (bestFull) {
      return {
        name: bestFull.eco ? `${bestFull.name} (${bestFull.eco})` : bestFull.name,
        bookPlies: maxBookPlies,
        historicMatch: bestHist && bestHistLen >= 4 ? { title: bestHist.name, eco: bestHist.eco, plies: bestHistLen } : null
      };
    }
    if (bestHist && bestHistLen >= 4) {
      return {
        name: bestHist.eco ? `${bestHist.name} (${bestHist.eco})` : bestHist.name,
        bookPlies: maxBookPlies,
        historicMatch: { title: bestHist.name, eco: bestHist.eco, plies: bestHistLen }
      };
    }
    return { name: "Uncommon Opening", bookPlies: 0, historicMatch: null };
  }

  /* ══════════════════════════════════════════════════════════════
     5. SAMPLE PRESET GAMES (verified legal)
     ══════════════════════════════════════════════════════════════ */
  const PRESETS = [
    {
      id: "opera",
      label: "The Opera Game (Morphy, 1858)",
      sub: "Sacrifices, Brilliant (!!), Checkmate — White Wins",
      pgn: `[Event "Opera Game"]
[Site "Paris"]
[White "Paul Morphy"]
[Black "Duke Karl / Count Isouard"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. d4 Bg4 4. dxe5 Bxf3 5. Qxf3 dxe5 6. Bc4 Nf6 7. Qb3 Qe7 8. Nc3 c6 9. Bg5 b5 10. Nxb5 cxb5 11. Bxb5+ Nbd7 12. O-O-O Rd8 13. Rxd7 Rxd7 14. Rd1 Qe6 15. Bxd7+ Nxd7 16. Qb8+ Nxb8 17. Rd8# 1-0`,
      overrides: {
        // Fine-tune iconic tactical classifications so the demo showcases Brilliant/Great/Tricky accurately
        18: "brilliant", // 10. Nxb5
        24: "brilliant", // 13. Rxd7
        27: "mistake",   // 14... Qe6
        30: "brilliant", // 16. Qb8+
        32: "best"       // 17. Rd8#
      }
    },
    {
      id: "legal",
      label: "Legal's Trap (Paper Tactics)",
      sub: "Tricky (!?) & Brilliant (!!) Queen Sac — Mate",
      pgn: `[Event "Legal's Trap"]
[White "Sire de Legal"]
[Black "Saint Brie"]
[Result "1-0"]

1. e4 e5 2. Nf3 d6 3. Bc4 Bg4 4. Nc3 g6 5. Nxe5 Bxd1 6. Bxf7+ Ke7 7. Nd5# 1-0`,
      overrides: {
        8: "brilliant", // 5. Nxe5
        9: "worst",     // 5... Bxd1 walks into M2
        10: "great",    // 6. Bxf7+
        12: "best"      // 7. Nd5#
      }
    },
    {
      id: "stalemate",
      label: "Fastest Stalemate (Sam Loyd, 10 moves)",
      sub: "Showcases Tricky (!?), Great (!), & Stalemate Draw",
      pgn: `[Event "Fast Stalemate Showcase"]
[White "Bord"]
[Black "Shrimp"]
[Result "1/2-1/2"]

1. e3 a5 2. Qh5 Ra6 3. Qxa5 h5 4. h4 Rah6 5. Qxc7 f6 6. Qxd7+ Kf7 7. Qxb7 Qd3 8. Qxb8 Qh7 9. Qxc8 Kg6 10. Qe6 1/2-1/2`,
      overrides: {
        4: "tricky",
        8: "great",
        18: "best"
      },
      customEnd: { kind: "draw", reason: "Stalemate" }
    }
  ];

  /* ══════════════════════════════════════════════════════════════
     6. MULTI-ENGINE HUB (SF19 Lite NNUE · SF12 · SF10 · JS Fallback)
     ══════════════════════════════════════════════════════════════ */
  const EngineHub = (() => {
    const STORAGE_KEY = "paperchess_engine";
    let preferred = localStorage.getItem(STORAGE_KEY) || "sf19";
    let activeMode = "js"; // "sf19" | "sf12" | "sf10" | "js"
    let worker19 = null;   // used for SF19 Lite NNUE (single-threaded)
    let worker = null;     // used for SF12
    let sf10Inst = null;   // used for Lichess stockfish.wasm@0.10.0
    let sf10ScriptLoaded = false;
    let currentSend = null;
    let readyModes = new Set();
    let activeSearch = null;
    let chain = Promise.resolve();
    let listeners = new Set();

    function emit(line) { listeners.forEach(fn => fn(line)); }
    function send(cmd) { if (currentSend) currentSend(cmd); }

    function waitFor(pred, timeoutMs = 10000) {
      return new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          listeners.delete(onLine);
          reject(new Error("Engine init timeout"));
        }, timeoutMs);
        function onLine(line) {
          if (pred(line)) {
            clearTimeout(timer);
            listeners.delete(onLine);
            resolve(line);
          }
        }
        listeners.add(onLine);
      });
    }

    function setStatus(mode, text, noteHtml) {
      const pill = document.getElementById("enginePill");
      const txt = document.getElementById("enginePillText");
      const note = document.getElementById("engineNote");
      if (pill) {
        pill.classList.remove("sf19", "sf12", "sf10", "fallback");
        if (mode) pill.classList.add(mode);
        pill.title = text;
      }
      if (txt) txt.textContent = text;
      if (note && noteHtml) note.innerHTML = noteHtml;
    }

    function hasWasmThreads() {
      return !!(window.crossOriginIsolated && typeof SharedArrayBuffer !== "undefined" && typeof Atomics !== "undefined");
    }

    function loadScriptOnce(src) {
      if (sf10ScriptLoaded && typeof window.Stockfish === "function") return Promise.resolve();
      return new Promise((resolve, reject) => {
        const s = document.createElement("script");
        s.src = src;
        s.onload = () => { sf10ScriptLoaded = true; resolve(); };
        s.onerror = () => reject(new Error(`Could not load ${src}`));
        document.head.appendChild(s);
      });
    }

    async function initSf19() {
      if (readyModes.has("sf19") && worker19) return true;
      const wasmUrl = new URL("engine/sf19/stockfish.wasm", window.location.href).href;
      worker19 = new Worker(`engine/sf19/stockfish.js#${wasmUrl}`);
      worker19.onmessage = e => {
        if (activeMode === "sf19") emit(typeof e.data === "string" ? e.data : String(e.data || ""));
      };
      worker19.onerror = () => { readyModes.delete("sf19"); };
      activeMode = "sf19";
      currentSend = cmd => worker19 && worker19.postMessage(cmd);

      const uciOk = waitFor(l => l.includes("uciok"), 12000);
      send("uci");
      await uciOk;
      send("setoption name Hash value 32");
      send("setoption name MultiPV value 3");
      const readyOk = waitFor(l => l.includes("readyok"), 12000);
      send("isready");
      await readyOk;
      readyModes.add("sf19");
      activeMode = "sf19";
      setStatus("sf19", "SF19 NNUE", `Running <strong>Stockfish 19 Lite NNUE</strong> locally (3,000+ Elo, 1.8 MB WASM, MultiPV 3) via Web Worker.`);
      return true;
    }

    async function initSf12() {
      if (readyModes.has("sf12") && worker) return true;
      if (!hasWasmThreads()) {
        throw new Error("SharedArrayBuffer unavailable (COOP/COEP required)");
      }
      const wasmUrl = new URL("engine/stockfish.wasm", window.location.href).href;
      worker = new Worker(`engine/stockfish.js#${wasmUrl}`);
      worker.onmessage = e => {
        if (activeMode === "sf12") emit(typeof e.data === "string" ? e.data : String(e.data || ""));
      };
      worker.onerror = () => { readyModes.delete("sf12"); };
      activeMode = "sf12";
      currentSend = cmd => worker && worker.postMessage(cmd);

      const uciOk = waitFor(l => l.includes("uciok"), 6000);
      send("uci");
      await uciOk;
      send("setoption name Use NNUE value false");
      send("setoption name Hash value 32");
      send("setoption name MultiPV value 3");
      send("setoption name Threads value 1");
      const readyOk = waitFor(l => l.includes("readyok"), 6000);
      send("isready");
      await readyOk;
      readyModes.add("sf12");
      activeMode = "sf12";
      setStatus("sf12", "SF12 WASM", `Running <strong>Stockfish 12 WASM</strong> locally (classical eval, MultiPV 3) via Web Worker.`);
      return true;
    }

    async function initSf10() {
      if (readyModes.has("sf10") && sf10Inst) return true;
      if (!hasWasmThreads()) {
        throw new Error("SharedArrayBuffer unavailable (COOP/COEP required)");
      }
      await loadScriptOnce("engine/sf10/stockfish.js");
      if (typeof window.Stockfish !== "function") throw new Error("window.Stockfish missing");
      const base = new URL("engine/sf10/", window.location.href).href;
      sf10Inst = await window.Stockfish({
        locateFile: file => base + file
      });
      sf10Inst.addMessageListener(line => {
        if (activeMode === "sf10") emit(typeof line === "string" ? line : String(line || ""));
      });
      activeMode = "sf10";
      currentSend = cmd => sf10Inst && sf10Inst.postMessage(cmd);

      const uciOk = waitFor(l => l.includes("uciok"), 6000);
      send("uci");
      await uciOk;
      // Lichess stockfish.wasm@0.10.0 has no NNUE option — keep strictly clean UCI commands
      send("setoption name Hash value 32");
      send("setoption name MultiPV value 3");
      send("setoption name Threads value 1");
      const readyOk = waitFor(l => l.includes("readyok"), 6000);
      send("isready");
      await readyOk;
      readyModes.add("sf10");
      activeMode = "sf10";
      setStatus("sf10", "SF10 Lichess", `Running <strong>Stockfish 10 WASM (Lichess)</strong> — <code>stockfish.wasm@0.10.0</code> by niklasf.`);
      return true;
    }

    async function ensureEngine(mode = preferred) {
      if (!["sf19", "sf12", "sf10", "js"].includes(mode)) mode = "sf19";
      preferred = mode;
      localStorage.setItem(STORAGE_KEY, mode);
      const sel = document.getElementById("engineSelect");
      if (sel && sel.value !== mode) sel.value = mode;
      const setSel = document.getElementById("setEngine");
      if (setSel && setSel.value !== mode) setSel.value = mode;

      if (mode === "js") {
        activeMode = "js";
        setStatus("fallback", "JS Fallback", `Using built-in offline JS engine (depth 1 + quiescence). Switch to <strong>SF19 NNUE</strong>, <strong>SF12</strong>, or <strong>SF10 Lichess</strong> above for deep analysis.`);
        return "js";
      }

      if (readyModes.has(mode)) {
        activeMode = mode;
        currentSend = mode === "sf19"
          ? cmd => worker19 && worker19.postMessage(cmd)
          : mode === "sf12"
            ? cmd => worker && worker.postMessage(cmd)
            : cmd => sf10Inst && sf10Inst.postMessage(cmd);
        if (mode === "sf19") setStatus("sf19", "SF19 NNUE", `Running <strong>Stockfish 19 Lite NNUE</strong> locally (3,000+ Elo, 1.8 MB WASM, MultiPV 3) via Web Worker.`);
        else if (mode === "sf12") setStatus("sf12", "SF12 WASM", `Running <strong>Stockfish 12 WASM</strong> locally (classical eval, MultiPV 3) via Web Worker.`);
        else setStatus("sf10", "SF10 Lichess", `Running <strong>Stockfish 10 WASM (Lichess)</strong> — <code>stockfish.wasm@0.10.0</code> by niklasf.`);
        return mode;
      }

      try {
        const loadTxt = mode === "sf19" ? "Loading SF19…" : mode === "sf10" ? "Loading SF10…" : "Loading SF12…";
        const fullTxt = mode === "sf19" ? "Stockfish 19 Lite NNUE" : mode === "sf10" ? "Stockfish 10 WASM (Lichess)" : "Stockfish 12 WASM";
        setStatus(null, loadTxt, `Initializing ${fullTxt}…`);
        if (mode === "sf19") await initSf19();
        else if (mode === "sf10") await initSf10();
        else await initSf12();
        return activeMode;
      } catch (err) {
        if (mode === "sf19") {
          // Graceful fallback to SF12 if SF19 ever fails to load
          try { await initSf12(); return activeMode; } catch {}
        }
        activeMode = "js";
        const fullTxt = mode === "sf19" ? "Stockfish 19 Lite NNUE" : mode === "sf10" ? "Stockfish 10 Lichess" : "SF12 WASM";
        const hint = (mode !== "sf19" && !hasWasmThreads())
          ? `Run <code>node server.js</code> and open <code>http://localhost:8080</code> for WASM threads (<code>SharedArrayBuffer</code>).`
          : `(${err.message})`;
        setStatus("fallback", "JS Fallback", `Could not start ${fullTxt}. ${hint} Using offline JS fallback.`);
        return "js";
      }
    }

    function parseInfoLine(line) {
      if (!line.startsWith("info ") || !line.includes(" score ") || !line.includes(" pv ")) return null;
      const mpvM = line.match(/\bmultipv (\d+)/);
      const pvIdx = mpvM ? Number(mpvM[1]) : 1;
      const cpM = line.match(/\bscore cp (-?\d+)/);
      const mateM = line.match(/\bscore mate (-?\d+)/);
      const pvM = line.match(/\bpv (.+)$/);
      const depthM = line.match(/\bdepth (\d+)/);
      if (!pvM) return null;
      const pvMoves = pvM[1].trim().split(/\s+/).filter(Boolean).slice(0, 6);
      if (!pvMoves.length) return null;
      let scoreCp = 0, isMate = false, mateIn = null;
      if (mateM) {
        isMate = true;
        const mVal = Number(mateM[1]);
        mateIn = Math.abs(mVal);
        scoreCp = (mVal >= 0 ? 1 : -1) * (30000 - Math.min(200, Math.abs(mVal)) * 2);
      } else if (cpM) {
        scoreCp = Number(cpM[1]);
      }
      return { pvIdx, depth: depthM ? Number(depthM[1]) : 0, scoreCp, isMate, mateIn, moveUci: pvMoves[0], pvMoves };
    }

    function searchPosition(fen, depth, multiPv = 3) {
      const task = () => new Promise((resolve, reject) => {
        if (!currentSend || activeMode === "js") { reject(new Error("WASM engine not active")); return; }
        const lines = new Map();
        const done = msg => {
          listeners.delete(onLine);
          activeSearch = null;
          resolve(msg);
        };
        function onLine(line) {
          const info = parseInfoLine(line);
          if (info) {
            const prev = lines.get(info.pvIdx);
            if (!prev || info.depth >= prev.depth) lines.set(info.pvIdx, info);
          } else if (line.startsWith("bestmove")) {
            const bm = line.split(/\s+/)[1];
            const sorted = Array.from(lines.values()).sort((a, b) => a.pvIdx - b.pvIdx);
            done({ bestUci: bm, pvs: sorted });
          }
        }
        activeSearch = () => { send("stop"); };
        listeners.add(onLine);
        send(`setoption name MultiPV value ${multiPv}`);
        send(`position fen ${fen}`);
        send(`go depth ${depth}`);
      });
      chain = chain.then(task, task);
      return chain;
    }

    function stopCurrent() {
      if (activeSearch) activeSearch();
    }

    return {
      getPreferred: () => preferred,
      getActiveMode: () => activeMode,
      isWasmReady: () => activeMode === "sf19" || activeMode === "sf12" || activeMode === "sf10",
      ensureEngine,
      searchPosition,
      stopCurrent
    };
  })();

  /* ══════════════════════════════════════════════════════════════
     7. ANALYSIS PIPELINE (SF19 Lite NNUE · SF12 · SF10 · JS Fallback)
     ══════════════════════════════════════════════════════════════ */
  let analysisToken = 0;

  async function analyzeGame(pgn, preset = null, onProgress = null) {
    const token = ++analysisToken;
    EngineHub.stopCurrent();
    const activeEngine = await EngineHub.ensureEngine(EngineHub.getPreferred());
    if (token !== analysisToken) return null;

    const useWasm = activeEngine === "sf19" || activeEngine === "sf12" || activeEngine === "sf10";
    const sfDepth = Number(document.getElementById("depthSelect")?.value) || 10;
    const engineLabel = activeEngine === "sf19"
      ? `Stockfish 19 Lite NNUE (Depth ${sfDepth})`
      : activeEngine === "sf12"
        ? `Stockfish 12 WASM (Depth ${sfDepth})`
        : activeEngine === "sf10"
          ? `Stockfish 10 Lichess (Depth ${sfDepth})`
          : `offline (JS Fallback)`;

    const { headers, moves, startState, startFen } = parsePgn(pgn);
    const sans = moves.map(m => m.san);
    const opening = detectOpening(sans);
    const analyzed = [];
    const seenKeys = new Map();
    seenKeys.set(stateKey(startState), 1);

    const progLabel = document.querySelector("#progressWrap .progress-meta span");
    if (progLabel) progLabel.textContent = `Analysing with ${engineLabel}…`;

    const total = moves.length;
    for (let i = 0; i < total; i++) {
      if (token !== analysisToken) return null;
      const m = moves[i];
      const mover = m.color;
      const legal = generateLegalMoves(m.prevState);
      const playedUci = moveToUci(m);

      let bestEvalTurn = 0, secondEvalTurn = 0, playedEvalTurn = 0, worstEvalTurn = -30000;
      let bestMoveUci = playedUci;
      let sfWorstFlag = false;
      let playedMateFlag = false, playedMateIn = null;
      let topLines = [];

      const pvUcisToSans = (startSt, ucis) => {
        let cur = startSt;
        const out = [];
        for (const u of (ucis || []).slice(0, 6)) {
          const leg = generateLegalMoves(cur);
          const mv = uciToMove(leg, u);
          if (!mv) break;
          out.push(moveToSan(cur, mv, leg));
          cur = applyMoveFast(cur, mv);
        }
        return out;
      };

      if (useWasm) {
        const fenBefore = stateToFen(m.prevState);
        const resBefore = await EngineHub.searchPosition(fenBefore, sfDepth, Math.min(3, Math.max(1, legal.length)));
        if (token !== analysisToken) return null;

        topLines = resBefore.pvs.slice(0, 3).map(pv => ({
          evalWhite: scoreFromWhite(pv.scoreCp, mover),
          isMate: pv.isMate,
          mateIn: pv.mateIn,
          firstUci: pv.moveUci,
          sans: pvUcisToSans(m.prevState, pv.pvMoves || [pv.moveUci])
        }));

        const pv1 = resBefore.pvs[0];
        const pv2 = resBefore.pvs[1] || pv1;
        bestEvalTurn = pv1 ? pv1.scoreCp : 0;
        secondEvalTurn = pv2 ? pv2.scoreCp : bestEvalTurn;
        bestMoveUci = resBefore.bestUci || (pv1 ? pv1.moveUci : playedUci);

        const matchPv = resBefore.pvs.find(p => p.moveUci === playedUci);
        if (matchPv) {
          playedEvalTurn = matchPv.scoreCp;
          playedMateFlag = matchPv.isMate;
          playedMateIn = matchPv.mateIn;
        } else {
          // Evaluate exact resulting position with active Stockfish engine
          const nextLegal = generateLegalMoves(m.nextState);
          if (nextLegal.length === 0) {
            if (inCheck(m.nextState.board, m.nextState.turn)) {
              playedEvalTurn = 29998;
              playedMateFlag = true;
              playedMateIn = 1;
            } else {
              playedEvalTurn = 0;
            }
          } else {
            const resAfter = await EngineHub.searchPosition(stateToFen(m.nextState), sfDepth, 1);
            if (token !== analysisToken) return null;
            const apv = resAfter.pvs[0];
            playedEvalTurn = apv ? -apv.scoreCp : 0;
            if (apv && apv.isMate) {
              playedMateFlag = true;
              playedMateIn = apv.mateIn;
            }
          }
        }

        // If big drop, check with depth-1 MultiPV across all legal moves to detect Worst accurately
        const prelimLoss = Math.max(0, bestEvalTurn - playedEvalTurn);
        if (prelimLoss >= 200 && legal.length >= 6) {
          const allRes = await EngineHub.searchPosition(fenBefore, 1, Math.min(legal.length, 64));
          if (token !== analysisToken) return null;
          if (allRes.pvs.length >= 4) {
            const lastPv = allRes.pvs[allRes.pvs.length - 1];
            worstEvalTurn = lastPv.scoreCp;
            if (lastPv.moveUci === playedUci) sfWorstFlag = true;
          }
        }
      } else {
        // Offline JS fallback (depth 1 + quiescence)
        const scored = [];
        for (const cand of legal) {
          const next = applyMoveFast(m.prevState, cand);
          const turnScore = -negamax(next, 1, -30000, 30000, 1);
          scored.push({ cand, score: turnScore });
        }
        scored.sort((a, b) => b.score - a.score);
        const bestEntry = scored[0];
        const secondEntry = scored[1] || bestEntry;
        const worstEntry = scored[scored.length - 1];
        const playedEntry = scored.find(e => e.cand.fr===m.fr && e.cand.fc===m.fc && e.cand.tr===m.tr && e.cand.tc===m.tc && (e.cand.promo||"") === (m.promo||""));
        bestEvalTurn = bestEntry.score;
        secondEvalTurn = secondEntry.score;
        worstEvalTurn = worstEntry.score;
        playedEvalTurn = playedEntry ? playedEntry.score : bestEvalTurn;
        bestMoveUci = moveToUci(bestEntry.cand);
        playedMateFlag = Math.abs(playedEvalTurn) > 25000;
        playedMateIn = playedMateFlag ? Math.max(1, Math.round((30000 - Math.abs(playedEvalTurn)) / 2)) : null;
        topLines = scored.slice(0, 3).map(entry => ({
          evalWhite: scoreFromWhite(entry.score, mover),
          isMate: Math.abs(entry.score) > 25000,
          mateIn: Math.abs(entry.score) > 25000 ? Math.max(1, Math.round((30000 - Math.abs(entry.score)) / 2)) : null,
          firstUci: moveToUci(entry.cand),
          sans: [moveToSan(m.prevState, entry.cand, legal)]
        }));
      }

      const evalWhite = scoreFromWhite(playedEvalTurn, mover);
      const prevEvalWhite = i === 0 ? 15 : analyzed[i - 1].evalWhite;
      const lossCp = Math.max(0, bestEvalTurn - playedEvalTurn);
      const isMate = playedMateFlag || Math.abs(evalWhite) > 25000;

      // Real Chess.com-style sacrifice detection: checks if opponent can NOW capture a
      // hanging or higher-value piece (N/B/R/Q) after this move (like Qb8+, Rxh6, Ne4, Nxe5!)
      const matBefore = materialBalance(m.prevState.board);
      const matAfter = materialBalance(m.nextState.board);
      const moverMatDrop = mover === "w" ? (matBefore.diff - matAfter.diff) : (matAfter.diff - matBefore.diff);
      let isSacOffer = false;
      const movedVal = VAL[m.piece.toLowerCase()] || 0;
      const capVal = m.captured ? (VAL[m.captured.toLowerCase()] || 0) : 0;
      const oppReplies = generateLegalMoves(m.nextState);
      for (const rm of oppReplies) {
        if (!rm.captured || rm.captured.toLowerCase() === "k" || rm.captured.toLowerCase() === "p") continue;
        const victimVal = VAL[rm.captured.toLowerCase()] || 0;
        const attackerVal = VAL[rm.piece.toLowerCase()] || 0;
        const defended = isSquareAttacked(m.nextState.board, rm.tr, rm.tc, mover);
        const netThreat = defended ? (victimVal - attackerVal) : victimVal;
        if (victimVal >= 300 && (netThreat >= 180 || (!defended && victimVal >= 300))) {
          // Avoid counting trivial trades where we just captured an equal/bigger piece on the same square
          const sameSqRevenge = rm.tr === m.tr && rm.tc === m.tc && capVal >= victimVal && defended;
          if (!sameSqRevenge) { isSacOffer = true; break; }
        }
      }
      // Also catch immediate mate-delivering / opening sacrifices like Qd1->b8+
      const gapToSecond = bestEvalTurn - secondEvalTurn;
      const isBest = playedUci === bestMoveUci || playedEvalTurn >= bestEvalTurn - 5;
      const isWorst = useWasm
        ? (sfWorstFlag && lossCp >= 200)
        : (legal.length >= 6 && playedEvalTurn <= worstEvalTurn + 5 && lossCp >= 160);
      const prevWasBlunder = i > 0 && ["blunder", "worst", "mistake"].includes(analyzed[i - 1].badge);

      const moverIsMating = isMate && playedEvalTurn > 0;
      let badge = "good";
      if (legal.length === 1 && !m.san.endsWith("#")) {
        badge = "forced";
      } else if (i < opening.bookPlies && !isMate && Math.abs(evalWhite) <= 120 && lossCp <= 35) {
        badge = "book";
      } else if (!useWasm && preset && preset.overrides && preset.overrides[i]) {
        badge = preset.overrides[i];
      } else if ((isSacOffer || moverMatDrop >= 180) && (playedEvalTurn >= 30 || moverIsMating) && (isBest || lossCp <= 65) && (i >= 4 || m.san.includes("+") || capVal === 0 || movedVal > capVal)) {
        badge = "brilliant";
      } else if (isBest && gapToSecond >= 160 && playedEvalTurn >= 80) {
        badge = "great";
      } else if (isBest || lossCp <= 5) {
        badge = "best";
      } else if (lossCp <= 20) {
        badge = "excellent";
      } else if (lossCp <= 35) {
        badge = "good";
      } else if (lossCp <= 65) {
        badge = "okay";
      } else if (lossCp >= 60 && lossCp <= 185 && (m.san.includes("+") || moverMatDrop >= 90) && playedEvalTurn >= -120) {
        badge = "tricky";
      } else if (isWorst) {
        badge = "worst";
      } else if (prevWasBlunder && lossCp >= 150) {
        badge = "miss";
      } else if (lossCp <= 105) {
        badge = "inaccuracy";
      } else if (lossCp <= 200) {
        badge = "mistake";
      } else {
        badge = "blunder";
      }

      if (m.san.endsWith("#") && badge !== "brilliant") badge = "best";

      const key = stateKey(m.nextState);
      seenKeys.set(key, (seenKeys.get(key) || 0) + 1);

      const bestMoveObj = uciToMove(legal, bestMoveUci) || legal[0];
      const bestMoveSan = bestMoveObj ? moveToSan(m.prevState, bestMoveObj, legal) : m.san;
      analyzed.push({
        ...m,
        ply: i + 1,
        evalWhite,
        prevEvalWhite,
        lossCp,
        badge,
        bestMoveSan,
        topLines,
        isMate,
        mateIn: isMate ? (playedMateIn || Math.max(1, Math.round((30000 - Math.abs(evalWhite)) / 2))) : null,
        pieceCount: countNonKingPieces(m.nextState.board),
        repCount: seenKeys.get(key)
      });

      if (onProgress) onProgress((i + 1) / total);
      if (!useWasm && i % 2 === 1) await new Promise(r => setTimeout(r, 0));
    }

    // Determine natural game ending
    const last = analyzed[analyzed.length - 1];
    let ending = preset && preset.customEnd ? preset.customEnd : null;
    if (!ending && last) {
      const nextLegal = generateLegalMoves(last.nextState);
      const chk = inCheck(last.nextState.board, last.nextState.turn);
      if (nextLegal.length === 0) {
        if (chk) ending = { kind: "mate", winner: last.color, loser: opp(last.color) };
        else ending = { kind: "draw", reason: "Stalemate" };
      } else if (last.repCount >= 3) {
        ending = { kind: "draw", reason: "Threefold" };
      } else if (last.nextState.halfmove >= 100) {
        ending = { kind: "draw", reason: "50 Moves" };
      } else if (headers.Result === "1-0") {
        ending = { kind: "win", winner: "w", loser: "b", winLabel: "Win", loseLabel: "Resign" };
      } else if (headers.Result === "0-1") {
        ending = { kind: "win", winner: "b", loser: "w", winLabel: "Win", loseLabel: "Resign" };
      } else if (headers.Result === "1/2-1/2") {
        ending = { kind: "draw", reason: "Agreement" };
      }
    }

    const summary = computeSummary(analyzed);
    return { headers, opening, moves: analyzed, ending, summary, pgn, engine: engineLabel, startState, startFen };
  }

  function computeSummary(moves) {
    const counts = { w: {}, b: {} };
    for (const k of BADGE_ORDER) { counts.w[k] = 0; counts.b[k] = 0; }

    const accArr = { w: [], b: [] };
    const phaseLoss = {
      opening: { w: [], b: [] },
      middlegame: { w: [], b: [] },
      endgame: { w: [], b: [] },
      tactics: { w: [], b: [] }
    };

    for (const m of moves) {
      const c = m.color;
      counts[c][m.badge]++;

      // Effective loss capped so brilliant/great/book reward cleanly
      const effLoss = ["brilliant","great","best","book"].includes(m.badge)
        ? 0
        : m.badge === "tricky" ? Math.min(m.lossCp, 45) : Math.min(m.lossCp, 600);
      const moveAcc = 103.1668 * Math.exp(-0.004354 * effLoss) - 3.1669;
      const clamped = Math.max(5, Math.min(100, moveAcc));
      accArr[c].push(clamped);

      const isOpening = m.ply <= 12;
      const isEndgame = m.pieceCount <= 10;
      const ph = isOpening ? "opening" : isEndgame ? "endgame" : "middlegame";
      phaseLoss[ph][c].push(clamped);

      if (m.captured || m.san.includes("+") || ["brilliant","great","tricky","miss","blunder"].includes(m.badge)) {
        phaseLoss.tactics[c].push(clamped);
      }
    }

    const avg = arr => arr.length ? arr.reduce((a, b) => a + b, 0) / arr.length : null;
    const accW = Math.round((avg(accArr.w) ?? 0) * 10) / 10;
    const accB = Math.round((avg(accArr.b) ?? 0) * 10) / 10;

    // Estimate Elo from accuracy + tactical bonuses
    function estElo(acc, side) {
      if (!accArr[side].length) return 1200;
      const bonus = counts[side].brilliant * 90 + counts[side].great * 45 - counts[side].blunder * 80 - counts[side].worst * 120;
      return Math.max(250, Math.min(3500, Math.round(400 + Math.pow(acc / 100, 2.35) * 2650 + bonus)));
    }

    function phaseScore(ph, side) {
      const a = avg(phaseLoss[ph][side]);
      if (a === null) return Math.round(side === "w" ? accW : accB);
      return Math.round(a);
    }

    return {
      counts,
      accW, accB,
      eloW: estElo(accW, "w"),
      eloB: estElo(accB, "b"),
      phases: {
        tactics:    { label: "Tactics",    w: phaseScore("tactics","w"),    b: phaseScore("tactics","b") },
        opening:    { label: "Opening",    w: phaseScore("opening","w"),    b: phaseScore("opening","b") },
        middlegame: { label: "Middlegame", w: phaseScore("middlegame","w"), b: phaseScore("middlegame","b") },
        endgame:    { label: "Endgame",    w: phaseScore("endgame","w"),    b: phaseScore("endgame","b") }
      }
    };
  }

  /* ══════════════════════════════════════════════════════════════
     7. BOARD & FX RENDERER (60 FPS smooth transitions)
     ══════════════════════════════════════════════════════════════ */
  const boardGrid = document.getElementById("boardGrid");
  const piecesLayer = document.getElementById("piecesLayer");
  const fxLayer = document.getElementById("fxLayer");

  let flipped = false;
  let game = null;
  let currentPly = 0; // 0 = start pos, 1..moves.length
  let playTimer = null;
  let fxTimers = [];
  let pieceNodes = new Map(); // id -> { el, code, r, c }
  let squareEls = [];

  function initBoardSquares() {
    boardGrid.innerHTML = "";
    squareEls = [];
    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const el = document.createElement("div");
        el.className = "sq " + ((vr + vc) % 2 === 0 ? "light" : "dark");
        boardGrid.appendChild(el);
        squareEls.push(el);
      }
    }
    updateSquareCoords();
  }

  function updateSquareCoords() {
    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const el = squareEls[vr * 8 + vc];
        el.querySelectorAll(".coord").forEach(n => n.remove());
        const r = flipped ? 7 - vr : vr;
        const c = flipped ? 7 - vc : vc;
        if (vc === 0) {
          const sp = document.createElement("span");
          sp.className = "coord rank";
          sp.textContent = String(8 - r);
          el.appendChild(sp);
        }
        if (vr === 7) {
          const sp = document.createElement("span");
          sp.className = "coord file";
          sp.textContent = FILES[c];
          el.appendChild(sp);
        }
      }
    }
  }

  function rcToVis(r, c) {
    return flipped ? [7 - r, 7 - c] : [r, c];
  }

  function setSquareTransform(el, r, c) {
    const [vr, vc] = rcToVis(r, c);
    el.style.transform = `translate(${vc * 100}%, ${vr * 100}%)`;
  }

  function setSquarePosPct(el, r, c) {
    const [vr, vc] = rcToVis(r, c);
    el.style.left = `${vc * 12.5}%`;
    el.style.top = `${vr * 12.5}%`;
  }

  function clearFxTimers() {
    fxTimers.forEach(t => clearTimeout(t));
    fxTimers = [];
  }

  function clearFxLayer() {
    clearFxTimers();
    fxLayer.innerHTML = "";
  }

  function syncPieces(board, animate = true) {
    // Reconcile pieces cleanly by matching closest same-code piece for smooth slides
    const desired = [];
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 8; c++)
        if (board[r][c]) desired.push({ code: board[r][c], r, c });

    const existing = Array.from(pieceNodes.values());
    const usedExisting = new Set();
    const usedDesired = new Set();
    const nextMap = new Map();

    // Exact stay matches first
    desired.forEach((d, di) => {
      const ei = existing.findIndex((e, idx) => !usedExisting.has(idx) && e.code === d.code && e.r === d.r && e.c === d.c);
      if (ei !== -1) {
        usedExisting.add(ei);
        usedDesired.add(di);
        const item = existing[ei];
        item.el.classList.toggle("no-anim", !animate);
        setSquareTransform(item.el, d.r, d.c);
        nextMap.set(item.id, item);
      }
    });

    // Nearest same-type slide matches
    desired.forEach((d, di) => {
      if (usedDesired.has(di)) return;
      let bestIdx = -1, bestDist = 999;
      existing.forEach((e, ei) => {
        if (usedExisting.has(ei) || e.code !== d.code) return;
        const dist = Math.abs(e.r - d.r) + Math.abs(e.c - d.c);
        if (dist < bestDist) { bestDist = dist; bestIdx = ei; }
      });
      if (bestIdx !== -1) {
        usedExisting.add(bestIdx);
        usedDesired.add(di);
        const item = existing[bestIdx];
        item.r = d.r; item.c = d.c;
        item.el.classList.toggle("no-anim", !animate);
        setSquareTransform(item.el, d.r, d.c);
        nextMap.set(item.id, item);
      }
    });

    // Remove captured pieces
    existing.forEach((e, ei) => {
      if (!usedExisting.has(ei)) e.el.remove();
    });

    // Create new pieces (promotions / fresh load)
    desired.forEach((d, di) => {
      if (usedDesired.has(di)) return;
      const id = "p" + Math.random().toString(36).slice(2, 9);
      const el = document.createElement("div");
      el.className = "piece" + (animate ? "" : " no-anim");
      el.innerHTML = pieceSvg(d.code);
      setSquareTransform(el, d.r, d.c);
      piecesLayer.appendChild(el);
      nextMap.set(id, { id, el, code: d.code, r: d.r, c: d.c });
    });

    pieceNodes = nextMap;
  }

  function highlightSquares(lastMove, state) {
    squareEls.forEach(el => el.classList.remove("last", "check"));
    if (lastMove) {
      const [fr, fc] = rcToVis(lastMove.fr, lastMove.fc);
      const [tr, tc] = rcToVis(lastMove.tr, lastMove.tc);
      squareEls[fr * 8 + fc].classList.add("last");
      squareEls[tr * 8 + tc].classList.add("last");
    }
    if (inCheck(state.board, state.turn)) {
      const k = findKing(state.board, state.turn);
      if (k) {
        const [kr, kc] = rcToVis(k[0], k[1]);
        squareEls[kr * 8 + kc].classList.add("check");
      }
    }
  }

  function edgeCls(vr, vc) {
    return (vr === 0 ? " edge-top" : "") + (vc === 7 ? " edge-right" : "") + (vc === 0 ? " edge-left" : "");
  }

  // 3-step special badge animation (Brilliant, Great, Tricky)
  function playSpecialBadgeFx(r, c, key, playAudio = true) {
    const b = BADGES[key];
    if (!b) return;
    if (playAudio) Sound.badge(key);

    const [vr, vc] = rcToVis(r, c);
    const wrap = document.createElement("div");
    wrap.className = "special-fx step-1" + edgeCls(vr, vc);
    wrap.style.setProperty("--fx-color", b.color);
    setSquarePosPct(wrap, r, c);
    wrap.innerHTML = `
      <div class="special-fx-bg">
        <span class="special-fx-label">${b.label}</span>
        <span class="special-fx-symbol">${b.symbol}</span>
      </div>
    `;
    fxLayer.appendChild(wrap);

    // Step 2: Shrink to horizontal pill displaying full word
    fxTimers.push(setTimeout(() => {
      wrap.classList.remove("step-1");
      wrap.classList.add("step-2");
    }, 390));

    // Step 3: Collapse to compact circular badge in the corner
    fxTimers.push(setTimeout(() => {
      wrap.classList.remove("step-2");
      wrap.classList.add("step-3");
    }, 1180));
  }

  function showCompactBadge(r, c, key) {
    const b = BADGES[key];
    if (!b) return;
    const [vr, vc] = rcToVis(r, c);
    const el = document.createElement("div");
    el.className = "sq-badge pop-in";
    el.style.background = b.color;
    el.style.color = b.darkText ? "#111316" : "#ffffff";
    el.style.width = "4.75%";
    el.style.height = "4.75%";
    const leftPct = Math.min(vc * 12.5 + 8.6, 94.7);
    const topPct = Math.max(vr * 12.5 - 0.9, 0.45);
    el.style.left = `${leftPct}%`;
    el.style.top = `${topPct}%`;
    el.innerHTML = badgeInnerHtml(key);
    fxLayer.appendChild(el);
  }

  // End-of-game King Square 3-step animation (Win / Draw / Lose)
  function spawnKingFx(r, c, mode, word) {
    const color = mode === "win" ? "#22c55e" : mode === "lose" ? "#ef4444" : "#676767";
    const iconHtml = mode === "draw" ? "½" : CROWN_SVG;

    const [vr, vc] = rcToVis(r, c);
    const wrap = document.createElement("div");
    wrap.className = `king-fx ${mode} step-1` + edgeCls(vr, vc);
    wrap.style.setProperty("--kfx-color", color);
    setSquarePosPct(wrap, r, c);
    wrap.innerHTML = `
      <div class="king-fx-bg">
        <span class="king-fx-word">${word}</span>
        <span class="king-fx-icon">${iconHtml}</span>
      </div>
    `;
    fxLayer.appendChild(wrap);

    fxTimers.push(setTimeout(() => {
      wrap.classList.remove("step-1");
      wrap.classList.add("step-2");
    }, 420));

    fxTimers.push(setTimeout(() => {
      wrap.classList.remove("step-2");
      wrap.classList.add("step-3");
    }, 1260));
  }

  function triggerEndingAnimation(ending, board, playAudio = true) {
    if (!ending) return;
    const wK = findKing(board, "w");
    const bK = findKing(board, "b");
    if (ending.kind === "draw") {
      if (playAudio) Sound.draw();
      if (wK) spawnKingFx(wK[0], wK[1], "draw", ending.reason || "Agreement");
      if (bK) spawnKingFx(bK[0], bK[1], "draw", ending.reason || "Agreement");
    } else if (ending.kind === "mate" || ending.kind === "win") {
      if (playAudio) Sound.win();
      const winK = ending.winner === "w" ? wK : bK;
      const loseK = ending.winner === "w" ? bK : wK;
      const winWord = ending.kind === "mate" ? "Mate" : (ending.winLabel || "Win");
      const loseWord = ending.kind === "mate" ? "Mated" : (ending.loseLabel || "Resign");
      if (winK) spawnKingFx(winK[0], winK[1], "win", winWord);
      if (loseK) spawnKingFx(loseK[0], loseK[1], "lose", loseWord);
    } else if (ending.kind === "preview-win") {
      if (playAudio) Sound.win();
      if (wK) spawnKingFx(wK[0], wK[1], "win", ending.word);
    } else if (ending.kind === "preview-lose") {
      if (playAudio) Sound.lose();
      if (bK) spawnKingFx(bK[0], bK[1], "lose", ending.word);
    }
  }

  /* ══════════════════════════════════════════════════════════════
     8. EVAL BAR, CAPTURED PIECES, SUMMARY & SPARKLINE
     ══════════════════════════════════════════════════════════════ */
  function formatEval(evalWhite, isMate, mateIn) {
    if (isMate) return (evalWhite >= 0 ? "M" : "-M") + (mateIn || 1);
    const v = evalWhite / 100;
    return (v >= 0 ? "+" : "") + v.toFixed(1);
  }

  function updateEvalBar(evalWhite, isMate, mateIn) {
    const clamped = Math.max(-900, Math.min(900, evalWhite));
    const pct = isMate
      ? (evalWhite >= 0 ? 100 : 0)
      : 50 + 50 * (Math.tanh(clamped / 360));
    const evalBar = document.getElementById("evalBar");
    evalBar.classList.toggle("flipped", flipped);
    document.getElementById("evalFill").style.height = `${pct.toFixed(1)}%`;

    const label = formatEval(evalWhite, isMate, mateIn);
    const topEl = document.getElementById("evalTopLbl");
    const botEl = document.getElementById("evalBotLbl");
    if (evalWhite >= 0) {
      botEl.textContent = label;
      botEl.style.color = flipped ? "#f5f6f7" : "#111316";
      topEl.textContent = "";
    } else {
      topEl.textContent = label;
      topEl.style.color = flipped ? "#111316" : "#f5f6f7";
      botEl.textContent = "";
    }
  }

  function updateCaptured(board) {
    const startCounts = { p:8, n:2, b:2, r:2, q:1 };
    const curW = { p:0, n:0, b:0, r:0, q:0 };
    const curB = { p:0, n:0, b:0, r:0, q:0 };
    for (let r=0; r<8; r++) for (let c=0; c<8; c++) {
      const p = board[r][c];
      if (!p || p.toLowerCase() === "k") continue;
      if (pieceColor(p) === "w") curW[p.toLowerCase()]++;
      else curB[p.toLowerCase()]++;
    }
    const glyphsW = { q:"♕", r:"♖", b:"♗", n:"♘", p:"♙" };
    const glyphsB = { q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" };
    let capByW = "", capByB = "";
    for (const t of ["q","r","b","n","p"]) {
      capByW += glyphsB[t].repeat(Math.max(0, startCounts[t] - curB[t]));
      capByB += glyphsW[t].repeat(Math.max(0, startCounts[t] - curW[t]));
    }
    const mat = materialBalance(board);
    const diffPawns = Math.round(mat.diff / 100);
    const topIsWhite = flipped;
    document.getElementById("capTop").innerHTML = (topIsWhite ? capByW : capByB) +
      ((topIsWhite ? diffPawns > 0 : diffPawns < 0) ? `<span class="material-diff">+${Math.abs(diffPawns)}</span>` : "");
    document.getElementById("capBot").innerHTML = (topIsWhite ? capByB : capByW) +
      ((topIsWhite ? diffPawns < 0 : diffPawns > 0) ? `<span class="material-diff">+${Math.abs(diffPawns)}</span>` : "");
  }

  /* ══════════════════════════════════════════════════════════════
     COACHES (Paper · Shrimp (Cat) · Levy Chessman) — 140+ Move-Aware Lines
     ══════════════════════════════════════════════════════════════ */
  const COACH_KEY = "paperchess_coach";
  const PNAME = { p: "pawn", n: "knight", b: "bishop", r: "rook", q: "queen", k: "king" };

  function analyzeMoveContext(m) {
    const pKey = m.piece.toLowerCase();
    const piece = PNAME[pKey];
    const capName = m.captured ? PNAME[m.captured.toLowerCase()] : null;
    const sq = idxToSq(m.tr, m.tc);
    const ev = formatEval(m.evalWhite, m.isMate, m.mateIn);
    const prevEv = formatEval(m.prevEvalWhite || 0, false, null);
    const lossPawns = (m.lossCp / 100).toFixed(2);
    const swing = m.lossCp >= 10 ? `-${(m.lossCp / 100).toFixed(1)} eval` : "0.0 loss";
    const isCheck = m.san.includes("+");
    const isMate = m.san.endsWith("#");
    const oppReplies = generateLegalMoves(m.nextState);
    const isStalemate = oppReplies.length === 0 && !inCheck(m.nextState.board, m.nextState.turn);
    const oppCanCheck = oppReplies.some(rm => inCheck(applyMoveFast(m.nextState, rm).board, m.color));
    const isThreefold = (m.repCount || 0) >= 3;
    const isFiftyMove = m.nextState.halfmove >= 100;
    const prevEvalForMover = m.color === "w" ? (m.prevEvalWhite || 0) : -(m.prevEvalWhite || 0);
    const evalForMover = m.color === "w" ? m.evalWhite : -m.evalWhite;
    const threwWinToDraw = prevEvalForMover >= 200 && Math.abs(evalForMover) <= 45 && !m.isMate && (isStalemate || isThreefold || isFiftyMove || oppCanCheck);
    const isCastleK = m.castle === "K";
    const isCastleQ = m.castle === "Q";
    const isPromo = !!m.promo;
    const promoName = m.promo ? PNAME[m.promo] : null;
    const phase = m.ply <= 12 ? "opening" : (m.pieceCount <= 10 ? "endgame" : "middlegame");
    const openingName = (game && game.opening && game.opening.name) || "the opening";

    // Detect if the moved piece landed on a square attacked by enemy & undefended
    const enemyCol = opp(m.color);
    const attacked = isSquareAttacked(m.nextState.board, m.tr, m.tc, enemyCol);
    const defended = isSquareAttacked(m.nextState.board, m.tr, m.tc, m.color);
    const isHanging = attacked && !defended && pKey !== "k" && pKey !== "p";

    // Detect material sacrifice (net material dropped right after this move)
    const mb = materialBalance(m.prevState.board);
    const ma = materialBalance(m.nextState.board);
    const matDrop = m.color === "w" ? (mb.diff - ma.diff) : (ma.diff - mb.diff);
    const isSac = matDrop >= 180 || (attacked && !capName && ["n","b","r","q"].includes(pKey) && !defended && m.badge === "brilliant");

    // Detect opening development / center control
    const backRank = m.color === "w" ? 7 : 0;
    const isDev = phase === "opening" && ["n","b"].includes(pKey) && m.fr === backRank && m.tr !== backRank;
    const isCenter = ["e4","d4","c4","f4","e5","d5","c5","f5"].includes(sq);
    const isCenterPawn = pKey === "p" && isCenter;

    // Helper: detect if a move creates a fork (piece attacks 2+ high-value enemy pieces)
    function checkMoveFork(stAfter, moverCol) {
      const enemy = opp(moverCol);
      const targets = [];
      const b = stAfter.board;
      // Check attacks from the moved piece on (tr, tc)
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = b[r][c];
          if (!p || pieceColor(p) !== enemy || p.toLowerCase() === "p") continue;
          const tName = PNAME[p.toLowerCase()];
          const vVal = VAL[p.toLowerCase()] || 0;
          const isDef = isSquareAttacked(b, r, c, enemy);
          if (tName === "king" || tName === "queen" || tName === "rook" || !isDef) {
            // See if our moved piece itself attacks (r, c)
            const tmpSt = cloneState(stAfter);
            tmpSt.turn = moverCol;
            const atkMoves = generateLegalMoves(tmpSt);
            if (atkMoves.some(am => am.fr === m.tr && am.fc === m.tc && am.tr === r && am.tc === c)) {
              targets.push({ name: tName, val: vVal, sq: idxToSq(r, c) });
            }
          }
        }
      }
      return targets;
    }

    // Quick lookahead guard: skip calling a capture/fork "free" if taking it walks straight into mate-in-1 or mate-in-2!
    function replyWalksIntoMate(stateAfterReply) {
      const moverReplies = generateLegalMoves(stateAfterReply);
      for (const mr of moverReplies) {
        const afterMr = applyMoveFast(stateAfterReply, mr);
        if (!inCheck(afterMr.board, afterMr.turn)) continue;
        const oppAfter = generateLegalMoves(afterMr);
        if (!oppAfter.length) return 1; // Mate in 1!
        if (oppAfter.length <= 5) {
          const forcedM2 = oppAfter.every(or => {
            const afterOr = applyMoveFast(afterMr, or);
            return generateLegalMoves(afterOr).some(m2 => {
              const a2 = applyMoveFast(afterOr, m2);
              if (!inCheck(a2.board, a2.turn)) return false;
              return !generateLegalMoves(a2).length;
            });
          });
          if (forcedM2) return 2; // Forced mate in 2!
        }
      }
      return 0;
    }

    // Detect exact sacrificed / hanging piece + opponent fork threats right after this move!
    let sacPiece = piece;
    let bestSacVal = 0;
    let hangInfo = null;
    let oppFork = null;
    const isMoverActuallyWinning = (m.isMate && (m.color === "w" ? m.evalWhite > 0 : m.evalWhite < 0))
      || (m.color === "w" ? m.evalWhite >= 200 : m.evalWhite <= -200);
    const sfTopReplyUci = m.topLines?.[0]?.firstUci || null;
    for (const rm of oppReplies) {
      const rmUci = `${idxToSq(rm.fr, rm.fc)}${idxToSq(rm.tr, rm.tc)}${rm.promo || ""}`;
      const afterOpp = applyMoveFast(m.nextState, rm);
      // Skip poisoned captures/forks that walk straight into forced mate (or happen when mover is actually winning/sacrificing!)
      const mateTrap = (rm.captured || !oppFork) ? replyWalksIntoMate(afterOpp) : 0;
      // Also skip if Stockfish's own top reply is a totally different move (e.g. capture walks into mate-in-3+!)
      const isRefutedBySf = !!sfTopReplyUci && rmUci !== sfTopReplyUci;
      // Exact hanging piece check
      if (!mateTrap && !isMoverActuallyWinning && !isRefutedBySf && rm.captured && rm.captured.toLowerCase() !== "k" && rm.captured.toLowerCase() !== "p") {
        const vv = VAL[rm.captured.toLowerCase()] || 0;
        const av = VAL[rm.piece.toLowerCase()] || 0;
        const def = isSquareAttacked(m.nextState.board, rm.tr, rm.tc, m.color);
        const gain = def ? (vv - av) : vv;
        if (vv >= 300 && gain >= 180 && vv > bestSacVal) {
          // Also check if Stockfish's own best reply line disagrees (only skip if SF doesn't lose material to this capture)
          const moveLossCp = Number(m.lossCp || 0);
          if (moveLossCp >= 100 || ["blunder", "worst", "mistake", "miss"].includes(m.badge)) {
            bestSacVal = vv;
            sacPiece = PNAME[rm.captured.toLowerCase()] || piece;
            hangInfo = {
              victim: sacPiece,
              sq: idxToSq(rm.tr, rm.tc),
              bySan: moveToSan(m.nextState, rm, oppReplies),
              free: !def
            };
          }
        }
      }
      // Check if opponent reply is a fork attacking 2+ of our valuable pieces (e.g., king+rook, queen+bishop, etc.)
      if (!oppFork && !mateTrap) {
        const oppAtkType = rm.piece.toLowerCase();
        const oppAtkVal = VAL[oppAtkType] || 0;
        const forkSqDefended = isSquareAttacked(afterOpp.board, rm.tr, rm.tc, enemyCol);
        const canRecapSafe = generateLegalMoves(afterOpp).some(ur =>
          ur.tr === rm.tr && ur.tc === rm.tc &&
          (!forkSqDefended || (VAL[ur.piece.toLowerCase()] || 0) <= oppAtkVal)
        );
        if (!canRecapSafe && ["n", "q", "b", "r", "p"].includes(oppAtkType)) {
          const hit = [];
          const b2 = afterOpp.board;
          // Temporarily generate enemy pseudo-attacks from (rm.tr, rm.tc)
          const scanSt = cloneState(afterOpp);
          scanSt.turn = enemyCol;
          const sqAtkSet = new Set();
          for (const sm of generateLegalMoves(scanSt)) {
            if (sm.fr === rm.tr && sm.fc === rm.tc) sqAtkSet.add(`${sm.tr},${sm.tc}`);
          }
          for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const p = b2[r][c];
            if (!p || pieceColor(p) !== m.color || p.toLowerCase() === "p") continue;
            if (!sqAtkSet.has(`${r},${c}`)) continue;
            const tn = PNAME[p.toLowerCase()];
            const tv = VAL[p.toLowerCase()] || 0;
            const isDef = isSquareAttacked(b2, r, c, m.color);
            if (tn === "king" || tn === "queen" || tn === "rook" || !isDef || tv > (VAL[oppAtkType] || 0)) {
              hit.push({ name: tn, val: tv });
            }
          }
          if (hit.length >= 2) {
            hit.sort((a, b) => b.val - a.val);
            const winTarget = hit.find(t => t.name !== "king") || hit[0];
            oppFork = {
              bySan: moveToSan(m.nextState, rm, oppReplies),
              targets: [hit[0].name, hit[1].name],
              winPiece: winTarget.name
            };
          }
        }
      }
    }

    // Did the player themselves just execute a fork?
    let didFork = null;
    if (["brilliant", "great", "best", "excellent", "good", "okay"].includes(m.badge) && !isMate) {
      const myAtkVal = VAL[m.piece.toLowerCase()] || 0;
      const mySqDefended = isSquareAttacked(m.nextState.board, m.tr, m.tc, m.color);
      const oppCanCaptureProfitably = oppReplies.some(rm =>
        rm.tr === m.tr && rm.tc === m.tc &&
        (!mySqDefended || (VAL[rm.piece.toLowerCase()] || 0) <= myAtkVal)
      );
      if (!oppCanCaptureProfitably) {
        const myHits = checkMoveFork(m.nextState, m.color);
        if (myHits.length >= 2) {
          myHits.sort((a, b) => b.val - a.val);
          didFork = { targets: [myHits[0].name, myHits[1].name], winPiece: (myHits.find(t => t.name !== "king") || myHits[0]).name };
        }
      }
    }

    const SAC_SHOUT = { rook: "ROOOOOOK", queen: "QUEEEEEEN", bishop: "BISHOOOOP", knight: "KNIIIIIGHT", pawn: "PAAAAWN" };
    const sacShout = SAC_SHOUT[sacPiece] || sacPiece.toUpperCase();
    const mateIn = m.isMate && m.mateIn ? m.mateIn : null;

    // Detect En Passant motifs: executed, missed, or allowed for the opponent!
    const didEP = !!m.isEP;
    let missedEpSan = null;
    if (!didEP && m.prevState && m.prevState.ep) {
      const prevLeg = generateLegalMoves(m.prevState);
      const epMv = prevLeg.find(pm => pm.isEP);
      if (epMv) missedEpSan = moveToSan(m.prevState, epMv, prevLeg);
    }
    let allowedEpSan = null;
    if (m.nextState && m.nextState.ep) {
      const epReply = oppReplies.find(rm => rm.isEP);
      if (epReply) allowedEpSan = moveToSan(m.nextState, epReply, oppReplies);
    }

    // Build concrete "WHY it got this badge" explanation with real tactical motifs!
    let why = "";
    const tactDetail = oppFork
      ? `This move allows the opponent to play ${oppFork.bySan}, forking your ${oppFork.targets[0]} and ${oppFork.targets[1]} to win a ${oppFork.winPiece}!`
      : hangInfo
        ? `This move leaves your ${hangInfo.victim} on ${hangInfo.sq} ${hangInfo.free ? "hanging for free" : "en prise"} to ${hangInfo.bySan}.`
        : "";
    const epNote = didEP
      ? ` En passant capture (${m.san})!`
      : missedEpSan
        ? (["inaccuracy", "mistake", "miss", "blunder", "worst"].includes(m.badge)
            ? ` Also missed en passant (${missedEpSan})!`
            : ` Skipped en passant (${missedEpSan}) — totally fine here.`)
        : allowedEpSan
          ? ` Also allows opponent to en passant (${allowedEpSan}).`
          : "";

    if (m.badge === "brilliant") {
      why = mateIn && evalForMover > 0
        ? `Sacrifices the ${sacPiece} to force unavoidable CHECKMATE in ${mateIn} (${ev})!`
        : isCheck
          ? `Sacrifices the ${sacPiece} with check on ${sq} to force a crushing tactical sequence (${ev}).`
          : `Leaves the ${sacPiece} en prise (${sacPiece !== piece ? `via ${m.san}` : `on ${sq}`}) while keeping a decisive ${ev} advantage.`;
    } else if (m.badge === "great") {
      why = didFork
        ? `Only move holding the win—forks their ${didFork.targets[0]} and ${didFork.targets[1]} to win a ${didFork.winPiece} (${ev})!`
        : `Out of all legal moves, ${m.san} was the only move holding the position at ${ev}—every other try drops sharply.`;
    } else if (m.badge === "book") {
      why = `Standard theory in the ${openingName}—solid opening move (${ev}).`;
    } else if (m.badge === "forced") {
      why = `Only 1 legal move existed in the position (${m.san})—no other move was allowed!`;
    } else if (m.badge === "best") {
      if (isMate) why = `Delivers forced checkmate in one move.`;
      else if (didFork) why = `Launches a clean fork attacking the ${didFork.targets[0]} and ${didFork.targets[1]} (${ev})!`;
      else if (isPromo) why = `Promotes to a ${promoName} on ${sq}, the engine's #1 choice (${ev}).`;
      else if (isCastleK || isCastleQ) why = `Castles ${isCastleK ? "kingside" : "queenside"} to tuck the king away and activate the rook (${ev}).`;
      else if (capName && isCheck) why = `Captures the ${capName} with check on ${sq}—pure engine top line (${ev}).`;
      else if (capName) why = `Captures the ${capName} on ${sq}, matching Stockfish's #1 choice (${ev}).`;
      else if (isDev) why = `Develops the ${piece} to an active square (${sq}), #1 engine move (${ev}).`;
      else if (isCenterPawn) why = `Fights directly for the center on ${sq}, engine's top pick (${ev}).`;
      else why = `Ranked #1 by the engine—zero centipawn loss (${ev}).`;
    } else if (m.badge === "excellent") {
      why = `Only ${lossPawns} pawns behind the #1 choice (${m.bestMoveSan})—keeps ${ev} intact.`;
    } else if (m.badge === "good") {
      why = `Modest ${lossPawns} pawn dip vs ${m.bestMoveSan}, still completely playable in the ${phase} (${ev}).`;
    } else if (m.badge === "okay") {
      why = `Playable, slightly passive move (${lossPawns} pawns below ${m.bestMoveSan}) — keeps ${ev} intact.`;
    } else if (m.badge === "tricky") {
      why = `Costs ${lossPawns} pawns objectively (${prevEv} → ${ev}), but ${isCheck ? "hits with check and" : "creates"} thorny threats that are tough to refute OTB.`;
    } else if (m.badge === "inaccuracy") {
      why = `Slips ${lossPawns} pawns (${prevEv} → ${ev}). ${tactDetail || (isHanging ? `Leaves the ${piece} loose on ${sq}.` : `The cleaner ${m.bestMoveSan} kept tighter control.`)}`;
    } else if (m.badge === "mistake") {
      why = `Drops ${lossPawns} pawns (${prevEv} → ${ev}). ${tactDetail || (isHanging ? `Your ${piece} on ${sq} is hanging!` : `Allows strong counterplay compared to ${m.bestMoveSan}.`)}`;
    } else if (m.badge === "miss") {
      why = `Your opponent's previous move gave you a huge tactic, and ${m.san} missed ${m.bestMoveSan} (losing ${lossPawns} pawns of potential gain).${tactDetail ? " " + tactDetail : ""}`;
    } else if (m.badge === "blunder") {
      why = m.isMate
        ? `Walks straight into forced mate${mateIn ? ` in ${mateIn}` : ""} (${ev}) instead of defending with ${m.bestMoveSan}!`
        : `Crashes ${lossPawns} pawns (${prevEv} → ${ev})! ${tactDetail || (isHanging ? `Hangs the ${piece} on ${sq}.` : `Completely changes the game vs ${m.bestMoveSan}.`)}`;
    } else if (m.badge === "worst") {
      why = m.isMate
        ? `Literally the dead-last ranked legal move—allows forced mate${mateIn ? ` in ${mateIn}` : ""} (${ev})!`
        : `Dead-last out of every legal move on the board (drops ${lossPawns} pawns, ${prevEv} → ${ev})!${tactDetail ? " " + tactDetail : ""}`;
    }

    // Detect concrete threat made by THIS move (for "Only winning move! This move threatens...")
    let threatText = "";
    if (m.isMate && evalForMover > 0 && mateIn) threatText = `checkmate in ${mateIn}`;
    else if (didFork) threatText = `a fork winning their ${didFork.winPiece}`;
    else {
      const scanMine = cloneState(m.nextState);
      scanMine.turn = m.color;
      const myNext = generateLegalMoves(scanMine);
      let topVictim = null, topVal = 0;
      for (const mm of myNext) {
        if (!mm.captured || mm.captured.toLowerCase() === "k" || mm.captured.toLowerCase() === "p") continue;
        const vv = VAL[mm.captured.toLowerCase()] || 0;
        const av = VAL[mm.piece.toLowerCase()] || 0;
        const def = isSquareAttacked(m.nextState.board, mm.tr, mm.tc, enemyCol);
        if (vv >= 300 && (!def || vv - av >= 150) && vv > topVal) {
          topVal = vv;
          topVictim = PNAME[mm.captured.toLowerCase()];
        }
      }
      if (topVictim) threatText = `to capture their ${topVictim}`;
      else if (isCheck) threatText = "a forcing check sequence";
      else if (isPromo) threatText = "a winning pawn promotion";
    }

    if (m.badge === "great" && threatText) {
      why = `Only winning move and you saw it—threatens ${threatText} (${ev})!`;
    } else if (isStalemate && prevEvalForMover >= 150) {
      why = `This stalemates the game and throws away a winning position (${prevEv} → 0.0)!`;
    } else if (threwWinToDraw) {
      why = isThreefold
        ? `Repeats the position for a threefold draw while winning (${prevEv} → ${ev})!`
        : isFiftyMove
          ? `Hits the 50-move draw rule while winning!`
          : `Allows your opponent to force a draw via perpetual checks (${prevEv} → ${ev})!`;
    }
    if (epNote && !why.toLowerCase().includes("en passant")) why += epNote;

    // Positional motif detection: Doubled Pawns, Doubled Rooks, Bishop Pair, Open File, Passed Pawn, 7th Rank
    const countPawnsOnFile = (b, file, col) => {
      const ch = col === "w" ? "P" : "p";
      let n = 0;
      for (let r = 0; r < 8; r++) if (b[r][file] === ch) n++;
      return n;
    };
    const countPiecesOf = (b, ch) => {
      let n = 0;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (b[r][c] === ch) n++;
      return n;
    };
    const motifFile = FILES[m.tc];
    let doubledPawn = null; // "self" | "enemy"
    if (m.captured && pKey === "p" && m.fc !== m.tc) {
      if (countPawnsOnFile(m.nextState.board, m.tc, m.color) >= 2 && countPawnsOnFile(m.prevState.board, m.tc, m.color) < 2) doubledPawn = "self";
    }
    if (!doubledPawn && m.captured && countPawnsOnFile(m.nextState.board, m.tc, enemyCol) >= 2 && countPawnsOnFile(m.prevState.board, m.tc, enemyCol) < 2) {
      doubledPawn = "enemy";
    }
    let doubledRooks = false;
    let rookOpenFile = false;
    let rook7thRank = false;
    if (pKey === "r") {
      let sameFileRooks = 0;
      const myR = m.color === "w" ? "R" : "r";
      for (let r = 0; r < 8; r++) if (m.nextState.board[r][m.tc] === myR) sameFileRooks++;
      if (sameFileRooks >= 2) doubledRooks = true;
      if (countPawnsOnFile(m.nextState.board, m.tc, "w") === 0 && countPawnsOnFile(m.nextState.board, m.tc, "b") === 0) rookOpenFile = true;
      if ((m.color === "w" && m.tr === 1) || (m.color === "b" && m.tr === 6)) rook7thRank = true;
    }
    let gotBishopPair = false;
    if (m.captured && m.captured.toLowerCase() === "b") {
      const myB = countPiecesOf(m.nextState.board, m.color === "w" ? "B" : "b");
      const oppB = countPiecesOf(m.nextState.board, enemyCol === "w" ? "B" : "b");
      const oppBPrev = countPiecesOf(m.prevState.board, enemyCol === "w" ? "B" : "b");
      if (myB === 2 && oppBPrev === 2 && oppB === 1) gotBishopPair = true;
    }
    let isPassedPawn = false;
    if (pKey === "p") {
      const dir = m.color === "w" ? -1 : 1;
      const oppP = enemyCol === "w" ? "P" : "p";
      let blocked = false;
      for (let rr = m.tr + dir; rr >= 0 && rr < 8; rr += dir) {
        for (let cc = Math.max(0, m.tc - 1); cc <= Math.min(7, m.tc + 1); cc++) {
          if (m.nextState.board[rr][cc] === oppP) { blocked = true; break; }
        }
        if (blocked) break;
      }
      if (!blocked && ((m.color === "w" && m.tr <= 3) || (m.color === "b" && m.tr >= 4))) isPassedPawn = true;
    }

    // Extra Season 5.1 tactical & positional awareness detectors
    let pinInfo = null;
    if (["b", "r", "q"].includes(pKey)) {
      const dirs = pKey === "b"
        ? [[1,1],[1,-1],[-1,1],[-1,-1]]
        : pKey === "r"
          ? [[1,0],[-1,0],[0,1],[0,-1]]
          : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
      for (const [dr, dc] of dirs) {
        let rr = m.tr + dr, cc = m.tc + dc;
        let first = null;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const ch = m.nextState.board[rr][cc];
          if (ch) {
            const isEnemy = m.color === "w" ? ch === ch.toLowerCase() : ch === ch.toUpperCase();
            if (!first) {
              if (!isEnemy || ch.toLowerCase() === "k" || ch.toLowerCase() === "p") break;
              first = ch.toLowerCase();
            } else {
              if (isEnemy && (ch.toLowerCase() === "k" || (ch.toLowerCase() === "q" && VAL[first] < 900))) {
                pinInfo = { victim: PNAME[first] || "piece", behind: ch.toLowerCase() === "k" ? "king" : "queen" };
              }
              break;
            }
          }
          rr += dr; cc += dc;
        }
        if (pinInfo) break;
      }
    }

    let isOutpost = false;
    if (pKey === "n" && m.tc >= 2 && m.tc <= 5 && ((m.color === "w" && m.tr >= 2 && m.tr <= 4) || (m.color === "b" && m.tr >= 3 && m.tr <= 5))) {
      const oppP = enemyCol === "w" ? "P" : "p";
      const aheadDir = m.color === "w" ? -1 : 1;
      let attackedByPawn = false;
      for (let rr = m.tr + aheadDir; rr >= 0 && rr < 8; rr += aheadDir) {
        if ((m.tc > 0 && m.nextState.board[rr][m.tc - 1] === oppP) || (m.tc < 7 && m.nextState.board[rr][m.tc + 1] === oppP)) {
          attackedByPawn = true; break;
        }
      }
      if (!attackedByPawn) isOutpost = true;
    }

    let batteryType = null;
    if (["q", "b", "r"].includes(pKey)) {
      const myQ = m.color === "w" ? "Q" : "q";
      const myB = m.color === "w" ? "B" : "b";
      const myR = m.color === "w" ? "R" : "r";
      const bDirs = pKey === "b"
        ? [[1,1],[1,-1],[-1,1],[-1,-1]]
        : pKey === "r"
          ? [[1,0],[-1,0],[0,1],[0,-1]]
          : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
      for (const [dr, dc] of bDirs) {
        let rr = m.tr + dr, cc = m.tc + dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const ch = m.nextState.board[rr][cc];
          if (ch) {
            const isDiag = dr !== 0 && dc !== 0;
            if (isDiag && ((pKey === "b" && ch === myQ) || (pKey === "q" && ch === myB))) batteryType = "diagonal";
            if (!isDiag && ((pKey === "r" && ch === myQ) || (pKey === "q" && ch === myR))) batteryType = "file";
            break;
          }
          rr += dr; cc += dc;
        }
        if (batteryType) break;
      }
    }

    let tradeKind = null;
    if (m.captured && (VAL[m.captured.toLowerCase()] || 0) >= 300 && (VAL[m.captured.toLowerCase()] || 0) === (VAL[pKey] || 0)) {
      const oppCanTakeBack = oppReplies.some(rm => rm.tr === m.tr && rm.tc === m.tc);
      if (oppCanTakeBack) {
        if (evalForMover >= 150) tradeKind = "ahead";
        else if (evalForMover <= -150) tradeKind = "behind";
      }
    }

    let exposedKing = false;
    if (pKey === "p" && phase !== "endgame") {
      const myK = m.color === "w" ? "K" : "k";
      let kr = -1, kc = -1;
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) if (m.nextState.board[r][c] === myK) { kr = r; kc = c; }
      const kingOnBack = (m.color === "w" && kr === 7) || (m.color === "b" && kr === 0);
      if (kingOnBack && (kc >= 5 || kc <= 2) && Math.abs(m.fc - kc) <= 1 && Math.abs(m.tr - kr) >= 2 && Math.abs(m.tr - kr) <= 3) {
        exposedKing = true;
      }
    }

    // ── Season 6 (v6.0.0): Strictly Major-Piece (Q/R Only!), King Activity & Pawn Structure Detectors ──
    const isEnemyCh = ch => !!ch && (m.color === "w" ? ch === ch.toLowerCase() : ch === ch.toUpperCase());
    const isFriendlyCh = ch => !!ch && (m.color === "w" ? ch === ch.toUpperCase() : ch === ch.toLowerCase());
    const majorDirs = p => p === "r"
      ? [[1,0],[-1,0],[0,1],[0,-1]]
      : p === "q"
        ? [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]
        : [];
    const majorName = p => p === "q" ? "queen" : p === "r" ? "rook" : "major";

    // 1. Major Skewer (Q/R attacks K or Q with another enemy piece lined up behind it)
    let majorSkewer = null;
    if (pKey === "q" || pKey === "r") {
      for (const [dr, dc] of majorDirs(pKey)) {
        let rr = m.tr + dr, cc = m.tc + dc;
        let front = null;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const ch = m.nextState.board[rr][cc];
          if (ch) {
            if (!front) {
              if (!isEnemyCh(ch) || !["k", "q"].includes(ch.toLowerCase())) break;
              front = ch.toLowerCase();
            } else {
              if (isEnemyCh(ch) && (VAL[ch.toLowerCase()] || 0) >= 100) {
                majorSkewer = { attacker: majorName(pKey), front: PNAME[front] || "king", behind: PNAME[ch.toLowerCase()] || "piece" };
              }
              break;
            }
          }
          rr += dr; cc += dc;
        }
        if (majorSkewer) break;
      }
    }

    // 2. Major Pin (Q/R strictly — no minor pieces! — pins enemy piece to K or Q)
    let majorPin = null;
    if (pKey === "q" || pKey === "r") {
      for (const [dr, dc] of majorDirs(pKey)) {
        let rr = m.tr + dr, cc = m.tc + dc;
        let first = null;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
          const ch = m.nextState.board[rr][cc];
          if (ch) {
            if (!first) {
              if (!isEnemyCh(ch) || ["k", "p"].includes(ch.toLowerCase())) break;
              first = ch.toLowerCase();
            } else {
              if (isEnemyCh(ch) && (ch.toLowerCase() === "k" || (ch.toLowerCase() === "q" && (VAL[first] || 0) < 900))) {
                majorPin = { attacker: majorName(pKey), victim: PNAME[first] || "piece", behind: ch.toLowerCase() === "k" ? "king" : "queen" };
              }
              break;
            }
          }
          rr += dr; cc += dc;
        }
        if (majorPin) break;
      }
    }

    // 3. Major or King Block (Q/R interposes to block check, or King steps into defensive pawn shelter)
    let blockKind = null;
    let blockPiece = null;
    const wasInCheck = m.prevState ? inCheck(m.prevState.board, m.color) : false;
    const nowInCheck = inCheck(m.nextState.board, m.color);
    if (wasInCheck && !nowInCheck && !m.captured) {
      if (pKey === "q" || pKey === "r") {
        blockKind = "block";
        blockPiece = majorName(pKey);
      } else if (pKey === "k") {
        const myP = m.color === "w" ? "P" : "p";
        const fwd = m.color === "w" ? -1 : 1;
        const nr = m.tr + fwd;
        let shieldCount = 0;
        if (nr >= 0 && nr < 8) {
          for (let dc = -1; dc <= 1; dc++) {
            const nc = m.tc + dc;
            if (nc >= 0 && nc < 8 && m.nextState.board[nr][nc] === myP) shieldCount++;
          }
        }
        if (shieldCount >= 1) blockKind = "shelter";
      }
    }

    // 4. Major Discovered Attack / Check (moving a blocker — including a King step — uncovers Q/R attack)
    let majorDisc = null;
    {
      const all8 = [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]];
      for (const [dr, dc] of all8) {
        const isDiag = dr !== 0 && dc !== 0;
        // Look backwards from vacated (fr, fc) for friendly Q (or R on orthogonal)
        let br = m.fr - dr, bc = m.fc - dc;
        let atk = null;
        while (br >= 0 && br < 8 && bc >= 0 && bc < 8) {
          const ch = m.nextState.board[br][bc];
          if (ch) {
            const low = ch.toLowerCase();
            if (isFriendlyCh(ch) && (low === "q" || (!isDiag && low === "r"))) atk = low;
            break;
          }
          br -= dr; bc -= dc;
        }
        if (!atk) continue;
        // Look forwards from (fr, fc) for enemy K, Q, or undefended piece
        let fr = m.fr + dr, fc = m.fc + dc;
        while (fr >= 0 && fr < 8 && fc >= 0 && fc < 8) {
          if (fr === m.tr && fc === m.tc) break; // blocker stayed on the line
          const ch = m.nextState.board[fr][fc];
          if (ch) {
            const low = ch.toLowerCase();
            if (isEnemyCh(ch)) {
              const isHigh = low === "k" || low === "q";
              const undef = !isHigh && (VAL[low] || 0) >= 300 && !isSquareAttacked(m.nextState.board, fr, fc, enemyCol);
              if (isHigh || undef) {
                majorDisc = {
                  attacker: majorName(atk),
                  blocker: PNAME[pKey] || "piece",
                  target: PNAME[low] || "piece",
                  isCheck: low === "k",
                  line: isDiag ? "diagonal" : (dr === 0 ? "rank" : "file")
                };
              }
            }
            break;
          }
          fr += dr; fc += dc;
        }
        if (majorDisc) break;
      }
    }

    // 5. Active King Walk (endgame centre march) / Reckless Early Bongcloud-style King Walk
    let kingWalkKind = null;
    if (pKey === "k" && !isCastleK && !isCastleQ) {
      if (phase === "endgame" && m.tc >= 2 && m.tc <= 5 && m.tr >= 2 && m.tr <= 5) {
        kingWalkKind = "endgame";
      } else if (phase !== "endgame" && !wasInCheck && ((m.color === "w" && m.tr <= 6 && m.fr === 7) || (m.color === "b" && m.tr >= 1 && m.fr === 0))) {
        kingWalkKind = "reckless";
      }
    }

    // 6. Pawn Kick (pawn advances to attack an enemy non-pawn piece)
    let pawnKick = null;
    if (pKey === "p") {
      const atkDir = m.color === "w" ? -1 : 1;
      const ar = m.tr + atkDir;
      if (ar >= 0 && ar < 8) {
        for (const ac of [m.tc - 1, m.tc + 1]) {
          if (ac < 0 || ac > 7) continue;
          const ch = m.nextState.board[ar][ac];
          if (isEnemyCh(ch) && !["k", "p"].includes(ch.toLowerCase())) {
            pawnKick = PNAME[ch.toLowerCase()] || "piece";
            break;
          }
        }
      }
    }

    // 7. Pawn Structure — Diagonal 3+ Pawn Chain, Isolated Pawn, or Doubled Pawn
    let pawnStruct = null;
    if (pKey === "p") {
      const myP = m.color === "w" ? "P" : "p";
      // Check 3+ diagonal pawn chain containing (m.tr, m.tc)
      let maxChain = 1;
      for (const [dr, dc] of [[1, 1], [1, -1]]) {
        let len = 1;
        let rr = m.tr + dr, cc = m.tc + dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && m.nextState.board[rr][cc] === myP) { len++; rr += dr; cc += dc; }
        rr = m.tr - dr; cc = m.tc - dc;
        while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8 && m.nextState.board[rr][cc] === myP) { len++; rr -= dr; cc -= dc; }
        if (len > maxChain) maxChain = len;
      }
      const leftPawns = m.tc > 0 ? countPawnsOnFile(m.nextState.board, m.tc - 1, m.color) : 0;
      const rightPawns = m.tc < 7 ? countPawnsOnFile(m.nextState.board, m.tc + 1, m.color) : 0;
      if (maxChain >= 3) pawnStruct = "chain";
      else if (doubledPawn === "self") pawnStruct = "doubled";
      else if (leftPawns === 0 && rightPawns === 0) pawnStruct = "isolated";
    } else if (doubledPawn === "self") {
      pawnStruct = "doubled";
    }

    return { piece, sacPiece, sacShout, mateIn, oppFork, didFork, hangInfo, didEP, missedEpSan, allowedEpSan, isStalemate, isThreefold, isFiftyMove, oppCanCheck, threwWinToDraw, threatText, capName, sq, ev, prevEv, lossPawns, swing, isCheck, isMate, isCastleK, isCastleQ, isPromo, promoName, isSac, isHanging, isDev, isCenterPawn, phase, openingName, why, motifFile, doubledPawn, doubledRooks, rookOpenFile, rook7thRank, gotBishopPair, isPassedPawn, pinInfo, isOutpost, batteryType, tradeKind, exposedKing, majorSkewer, majorPin, blockKind, blockPiece, majorDisc, kingWalkKind, pawnKick, pawnStruct };
  }

  function pickCoachLine(arr, m) {
    const hash = Math.abs((m.ply * 37) + (m.tr * 13) + (m.tc * 7) + (m.san.charCodeAt(0) || 0));
    return arr[hash % arr.length];
  }

  const {
    COACHES,
    SAC_MATE_LINES,
    SAC_PIECE_LINES,
    FORK_BLUNDER_LINES,
    HANG_BLUNDER_LINES,
    FORK_WIN_LINES,
    EP_LINES,
    MATE_BLUNDER_LINES,
    MATE_WIN_LINES,
    DRAW_BLUNDER_LINES,
    GREAT_THREAT_LINES,
    DOUBLE_PAWN_LINES,
    DOUBLE_ROOK_LINES,
    BISHOP_PAIR_LINES,
    OPEN_FILE_LINES,
    PASSED_PAWN_LINES,
    SEVENTH_RANK_LINES,
    SPECIAL_MOTIF_LINES,
    PIN_LINES,
    CHECK_LINES,
    PROMO_LINES,
    CASTLE_SAFETY_LINES,
    TRADE_LINES,
    OUTPOST_LINES,
    BATTERY_LINES,
    EXPOSED_KING_LINES,
    MAJOR_SKEWER_LINES,
    MAJOR_PIN_LINES,
    MAJOR_KING_BLOCK_LINES,
    MAJOR_DISCOVERED_LINES,
    KING_WALK_LINES,
    PAWN_KICK_LINES,
    CASTLE_SPLIT_LINES,
    PAWN_STRUCTURE_LINES
  } = window.PaperChessLines;

  function detectSpecialMotifFromSans(cleanSans, lastMoveObj) {
    if (!Array.isArray(cleanSans) || !cleanSans.length) return null;
    const seq = cleanSans.join(" ");
    const n = cleanSans.length;
    const lastSan = cleanSans[n - 1] || "";
    // Mates first!
    if (lastMoveObj?.isMate || (lastMoveObj?.san && lastMoveObj.san.endsWith("#"))) {
      if (n <= 4 && /^(f3|f4)\s+\S+\s+g4\s+Qh4$/.test(seq)) return "fools_mate";
      if (n <= 8 && (lastSan === "Qxf7" || lastSan === "Bxf7") && cleanSans.slice(0, 6).some(s => s === "Qh5" || s === "Qf3")) return "scholars_mate";
      // Smothered mate: knight delivers checkmate and all adjacent squares around enemy king are occupied/offboard
      if (lastMoveObj.piece && lastMoveObj.piece.toLowerCase() === "n" && lastMoveObj.nextState) {
        const ek = findKing(lastMoveObj.nextState.board, lastMoveObj.nextState.turn);
        if (ek) {
          let blocked = true;
          for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) {
            if (!dr && !dc) continue;
            const rr = ek[0] + dr, cc = ek[1] + dc;
            if (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
              const sqp = lastMoveObj.nextState.board[rr][cc];
              if (!sqp || pieceColor(sqp) !== lastMoveObj.nextState.turn) blocked = false;
            }
          }
          if (blocked) return "smothered_mate";
        }
      }
      // Back-rank mate: rook/queen mates on rank 0 or 7 with enemy king boxed on its back rank
      if (lastMoveObj.piece && ["r", "q"].includes(lastMoveObj.piece.toLowerCase()) && lastMoveObj.nextState) {
        const ek = findKing(lastMoveObj.nextState.board, lastMoveObj.nextState.turn);
        const br = lastMoveObj.nextState.turn === "w" ? 7 : 0;
        const fwd = lastMoveObj.nextState.turn === "w" ? 6 : 1;
        if (ek && ek[0] === br && lastMoveObj.tr === br) {
          const pCh = lastMoveObj.nextState.turn === "w" ? "P" : "p";
          let wall = 0;
          for (let dc = -1; dc <= 1; dc++) {
            const cc = ek[1] + dc;
            if (cc >= 0 && cc < 8 && lastMoveObj.nextState.board[fwd][cc] === pCh) wall++;
          }
          if (wall >= 2) return "backrank_mate";
        }
      }
    }
    // Opening gambits / memes on exact trigger ply
    if (seq === "e4 e5 Ke2" || seq === "e4 e5 Ke2 Ke7") return "bongcloud";
    if (seq === "e4 e5 Qh5") return "wayward_queen";
    if (seq === "f4 e5 Nf3") return "paper_gambit";
    if (seq === "e4 e5 Nf3 Nf6 Nxe5 Nc6") return "stafford_gambit";
    if (seq === "d4 e5 dxe5 Nc6") return "englund_gambit";
    if (seq === "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7" || seq === "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Ng5 Ngf6 Nxf7") return "alien_gambit";
    return null;
  }
  let activeCoachId = localStorage.getItem(COACH_KEY) || "paper";
  if (!COACHES[activeCoachId]) activeCoachId = "paper";

  // Custom Animated Coach Avatars with Moving Mouths when talking!
  const COACH_AVATARS = {
    paper: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cAvPap" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" fill="url(#cAvPap)"/><polygon points="17,18 32,9 47,18 47,54 17,54" fill="#f8fafc"/><polygon points="32,9 47,18 32,22" fill="#cbd5e1"/><polygon points="27,14 32,6 37,14" fill="#4ade80"/><rect x="19.5" y="29" width="10.5" height="7" rx="2" fill="#0f172a"/><rect x="34" y="29" width="10.5" height="7" rx="2" fill="#0f172a"/><path d="M30 32.5h4" stroke="#0f172a" stroke-width="2"/><rect x="21.5" y="31" width="6.5" height="3" rx="1" fill="#4ade80" opacity=".88"/><rect x="36" y="31" width="6.5" height="3" rx="1" fill="#4ade80" opacity=".88"/></svg>`,
    shrimp: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="cAvShr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38667d"/><stop offset="60%" stop-color="#7c7365"/><stop offset="100%" stop-color="#4e463b"/></linearGradient></defs><rect width="64" height="64" fill="url(#cAvShr)"/><path d="M12 64c-1-12 6-20 20-20s21 8 20 20z" fill="#f5f3ef"/><ellipse cx="18" cy="54" rx="7" ry="5" fill="#4b4237" opacity=".88"/><polygon points="15,28 16,12 28,22" fill="#6b5c4a" stroke="#362e24" stroke-width="1.1"/><polygon points="49,28 48,12 36,22" fill="#6b5c4a" stroke="#362e24" stroke-width="1.1"/><polygon points="18,25 19,16 25,22" fill="#e5cfc4"/><polygon points="46,25 45,16 39,22" fill="#e5cfc4"/><ellipse cx="32" cy="35" rx="19" ry="16.5" fill="#f8f6f2"/><path d="M14 31c1-11 11-16 18-13-4 5-7 10-8 16-4 0-8-1-10-3z" fill="#5e503f"/><path d="M50 31c-1-11-11-16-18-13 4 5 7 10 8 16 4 0 8-1 10-3z" fill="#5e503f"/><ellipse cx="23.5" cy="34" rx="4.4" ry="4" fill="#e9c846" stroke="#29231d" stroke-width="1.4"/><ellipse cx="40.5" cy="34" rx="4.4" ry="4" fill="#e9c846" stroke="#29231d" stroke-width="1.4"/><circle cx="23.5" cy="34" r="1.9" fill="#0d0d0d"/><circle cx="40.5" cy="34" r="1.9" fill="#0d0d0d"/><circle cx="24.6" cy="32.6" r="1" fill="#fff"/><circle cx="41.6" cy="32.6" r="1" fill="#fff"/><polygon points="32,39 29,42 35,42" fill="#f29cb0"/><circle cx="27" cy="42" r="1.3" fill="#b46a34" opacity=".8"/><circle cx="37" cy="42" r="1.3" fill="#b46a34" opacity=".8"/><path d="M21 40.5L7 38.5M21 43.5L8 46.5M43 40.5l14-2M43 43.5l13 3" stroke="#fff" stroke-width="1" opacity=".72" stroke-linecap="round"/><g class="coach-mouth-closed"><path d="M32 42v2M27.5 44q4.5 2.4 4.5 0q0 2.4 4.5 0" fill="none" stroke="#3b3228" stroke-width="1.6" stroke-linecap="round"/></g><g class="coach-mouth-open"><ellipse cx="32" cy="46" rx="5.2" ry="4.1" fill="#451a1a" stroke="#3b3228" stroke-width="1.1"/><ellipse cx="32" cy="48.2" rx="3.2" ry="1.8" fill="#fb7185"/></g></svg>`,
    levy: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="cAvLev" cx="50%" cy="28%" r="75%"><stop offset="0%" stop-color="#991b1b"/><stop offset="100%" stop-color="#140c12"/></radialGradient></defs><rect width="64" height="64" fill="url(#cAvLev)"/><path d="M9 64c2-14 10-20 23-20s21 6 23 20z" fill="#1e293b"/><path d="M23 45l9 7 9-7" fill="none" stroke="#334155" stroke-width="2" stroke-linejoin="round"/><path d="M27 50v11M37 50v11" stroke="#64748b" stroke-width="1.3" opacity=".75"/><rect x="27.5" y="40" width="9" height="8" rx="3" fill="#f1c29b"/><ellipse cx="16.5" cy="33" rx="2.6" ry="3.8" fill="#f1c29b"/><ellipse cx="47.5" cy="33" rx="2.6" ry="3.8" fill="#f1c29b"/><ellipse cx="32" cy="31.5" rx="15" ry="16" fill="#fed7aa"/><path d="M16.8 34c.5 7.5 6.8 12.5 15.2 12.5S46.7 41.5 47.2 34c-1.8 4.8-5.5 7.2-15.2 7.2S18.6 38.8 16.8 34z" fill="#6b4423" opacity=".2"/><path d="M14.5 29c-1-12 6.5-20.5 17.5-20.5S50.5 16 49.5 29.5l-2 2.5c-.6-5.2-1.8-9.2-4.8-11-3.2 2.6-8.4 3.4-14.2 2.4-4-.7-7.2-.4-9.8 2.4-.8 2-1.2 4.2-1.6 6.4z" fill="#2c1e16"/><path d="M17.5 20.5c3.5-6.5 10.5-9.5 18-8.5 5.2.7 9 3.6 11.2 7.5-3.8-3.4-9.5-4.4-16.2-3.4-5.4.8-9.4 2.2-13 4.4z" fill="#473022" opacity=".75"/><path d="M20.5 26.8q4.5-2.2 8.5-.4M35 26.4q4-1.8 8.5.4" fill="none" stroke="#231710" stroke-width="2.1" stroke-linecap="round"/><rect x="19" y="28.8" width="11.2" height="7.8" rx="2.4" fill="rgba(226,232,240,.14)" stroke="#0f172a" stroke-width="2"/><rect x="33.8" y="28.8" width="11.2" height="7.8" rx="2.4" fill="rgba(226,232,240,.14)" stroke="#0f172a" stroke-width="2"/><path d="M30.2 31.8h3.6M16.5 31.2l2.5.4M47.5 31.2l-2.5.4" stroke="#0f172a" stroke-width="1.9" stroke-linecap="round"/><path d="M21 30.8l3.5 3.8M36 30.8l3.5 3.8" stroke="#fff" stroke-width=".9" opacity=".32" stroke-linecap="round"/><circle cx="24.6" cy="32.7" r="1.8" fill="#0f172a"/><circle cx="39.4" cy="32.7" r="1.8" fill="#0f172a"/><circle cx="25.2" cy="32" r=".65" fill="#fff"/><circle cx="40" cy="32" r=".65" fill="#fff"/><path d="M24 54l-7.5 9.5M14.5 58h6" stroke="#475569" stroke-width="2.2" stroke-linecap="round"/><ellipse cx="16.5" cy="51.5" rx="4.2" ry="5.8" fill="#0f172a" stroke="#64748b" stroke-width="1.3"/><path d="M13 50h7M13 52.5h7" stroke="#334155" stroke-width=".9"/><g class="coach-mouth-closed"><path d="M26.5 41q5.5 3.6 11-.6" fill="none" stroke="#7c2d12" stroke-width="2.1" stroke-linecap="round"/></g><g class="coach-mouth-open"><ellipse cx="32" cy="42" rx="6.2" ry="4.4" fill="#450a0a" stroke="#7c2d12" stroke-width="1.2"/><rect x="27.6" y="38.3" width="8.8" height="2" rx="0.8" fill="#fff"/><ellipse cx="32" cy="44.5" rx="3.7" ry="1.8" fill="#fb7185"/></g></svg>`,
    maggy: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="cAvMag" cx="50%" cy="25%" r="75%"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0b1224"/></radialGradient></defs><rect width="64" height="64" fill="url(#cAvMag)"/><path d="M12 64c2-13 10-18 20-18s18 5 20 18z" fill="#0f172a"/><circle cx="32" cy="34" r="14" fill="#fde68a"/><polygon points="18,24 21,9 28,18 32,6 36,18 43,9 46,24" fill="#fbbf24" stroke="#92400e" stroke-width="1.4"/><circle cx="27" cy="32" r="2" fill="#0f172a"/><circle cx="37" cy="32" r="2" fill="#0f172a"/><path d="M22.5 28.5h8M33.5 28.5h8" stroke="#78350f" stroke-width="1.8" stroke-linecap="round"/><g class="coach-mouth-closed"><path d="M26.5 40q5.5 3.5 11-.8" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/></g><g class="coach-mouth-open"><ellipse cx="32" cy="40.8" rx="5.6" ry="3.8" fill="#451a03" stroke="#92400e" stroke-width="1.1"/><ellipse cx="32" cy="43" rx="3.4" ry="1.5" fill="#fb7185"/></g></svg>`
  };

  function setCoachAvatarEl(el, coachId) {
    if (!el) return;
    const svg = COACH_AVATARS[coachId];
    if (svg) {
      if (el.dataset.avCoach !== coachId) {
        el.dataset.avCoach = coachId;
        el.classList.add("has-svg");
        el.innerHTML = svg;
      }
    } else {
      el.dataset.avCoach = "";
      el.classList.remove("has-svg");
      el.textContent = COACHES[coachId]?.avatar || "📄";
    }
  }

  // Coach TTS (Backend 1: Browser Web Speech API · Backend 2: Local Neural Piper/Kokoro via /api/tts)
  const CoachTTS = (() => {
    let curAudio = null;
    let enabled = false;
    let backend = "browser"; // "browser" | "local"
    let localStatus = { available: false, backend: "none", detail: "" };

    function humanizeChessForSpeech(text) {
      const PWORD = { K: "King", Q: "Queen", R: "Rook", B: "Bishop", N: "Knight" };
      let out = text
        // Strip leading move numbers ("1. Nf7" -> "Nf7", "14... Qxd8" -> "Qxd8")
        .replace(/\b\d+\.(\.\.)?\s*/g, "")
        // Skip eval bar readouts & eval swings aloud (e.g. "(+1.4 → -6.0)", "+0.2", "-M3", "(#4)")
        .replace(/\(\s*(?:[+\-−]?\s*(?:M\d+|\d+\.\d+)|#\d+)(?:\s*(?:→|->|to)\s*(?:[+\-−]?\s*(?:M\d+|\d+\.\d+)|#\d+))?\s*\)/gi, " ")
        .replace(/[+\-−]?\bM\d+\b/g, " ")
        .replace(/[+\-−]\d+\.\d+/g, " ")
        .replace(/\(\s*\)/g, " ")
        .replace(/→|->/g, " ")
        // Castling
        .replace(/\bO-O-O(#|\+)?(?![a-zA-Z0-9])/g, (_, suf) => "castles queenside" + (suf === "#" ? " checkmate" : suf === "+" ? " with check" : ""))
        .replace(/\bO-O(#|\+)?(?![a-zA-Z0-9])/g, (_, suf) => "castles kingside" + (suf === "#" ? " checkmate" : suf === "+" ? " with check" : ""))
        // Piece moves & captures (Qb8+, Nxf7#, Rxh3+, Nbd7, R1e8, etc.)
        .replace(/\b([KQRBN])([a-h1-8]{1,2})?(x)?([a-h][1-8])(?:=([QRBN]))?(#|\+)?(?![a-zA-Z0-9])/g, (all, p, dis, cap, sq, pro, suf) => {
          const piece = PWORD[p] || p;
          const disTxt = dis ? ` ${dis}` : "";
          const act = cap ? ` takes ${sq}` : ` to ${sq}`;
          const proTxt = pro ? ` promotes to ${PWORD[pro] || pro}` : "";
          const end = suf === "#" ? " checkmate" : suf === "+" ? " with check" : "";
          return `${piece}${disTxt}${act}${proTxt}${end}`;
        })
        // Pawn captures & promotions (exd6, exf8=R#, e8=Q+)
        .replace(/\b([a-h])x([a-h][1-8])(?:=([QRBN]))?(#|\+)?(?![a-zA-Z0-9])/g, (_, f, sq, pro, suf) => {
          const proTxt = pro ? ` promotes to ${PWORD[pro] || pro}` : "";
          const end = suf === "#" ? " checkmate" : suf === "+" ? " with check" : "";
          return `${f} takes ${sq}${proTxt}${end}`;
        })
        .replace(/\b([a-h][1-8])=([QRBN])(#|\+)?(?![a-zA-Z0-9])/g, (_, sq, pro, suf) => {
          const end = suf === "#" ? " checkmate" : suf === "+" ? " with check" : "";
          return `${sq} promotes to ${PWORD[pro] || pro}${end}`;
        })
        .replace(/\b([a-h][1-8])(#|\+)(?![a-zA-Z0-9])/g, (_, sq, suf) => `${sq}${suf === "#" ? " checkmate" : " with check"}`)
        // Clean stray punctuation spam
        .replace(/!{2,}/g, "!")
        .replace(/\?{2,}/g, "?")
        .replace(/…/g, ", ")
        .replace(/\s+/g, " ")
        .trim();
      return out;
    }

    function stripHtml(s) {
      const plain = String(s || "")
        .replace(/<span class="coach-alt">[\s\S]*?<\/span>/g, "")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();
      return humanizeChessForSpeech(plain);
    }

    let speakSeq = 0;
    let activeResolve = null;
    function resolveActive() {
      if (activeResolve) {
        const fn = activeResolve;
        activeResolve = null;
        fn();
      }
    }
    function stop() {
      speakSeq++;
      resolveActive();
      try { if (window.speechSynthesis) window.speechSynthesis.cancel(); } catch {}
      try { if (curAudio) { curAudio.pause(); curAudio.currentTime = 0; curAudio = null; } } catch {}
    }

    let cachedVoices = [];
    function refreshVoices() {
      try {
        const list = window.speechSynthesis?.getVoices?.() || [];
        if (list.length) cachedVoices = list;
      } catch {}
    }
    try {
      refreshVoices();
      if (window.speechSynthesis && typeof window.speechSynthesis.addEventListener === "function") {
        window.speechSynthesis.addEventListener("voiceschanged", refreshVoices);
      } else if (window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = refreshVoices;
      }
    } catch {}

    function buildVoicePool(appLang) {
      refreshVoices();
      const raw = cachedVoices.length ? cachedVoices : (window.speechSynthesis?.getVoices?.() || []);
      const nonUs = raw.filter(v => !/[-_]us$/i.test(v.lang || "") && !/\bunited states\b|\bus english\b/i.test(v.name || ""));
      const lowLang = String(appLang || "en-GB").toLowerCase();
      const prefix = lowLang.slice(0, 2);
      const exact = nonUs.filter(v => (v.lang || "").toLowerCase() === lowLang);
      const samePrefix = nonUs.filter(v => (v.lang || "").toLowerCase().startsWith(prefix) && !exact.includes(v));
      let pool = [];
      if (prefix === "en") {
        const otherEn = nonUs.filter(v => /^en/i.test(v.lang || "") && !exact.includes(v) && !samePrefix.includes(v));
        pool = [...exact, ...samePrefix, ...otherEn];
      } else if (exact.length || samePrefix.length) {
        pool = [...exact, ...samePrefix];
      } else {
        const gb = nonUs.filter(v => /^en-GB/i.test(v.lang || ""));
        pool = gb.length ? gb : nonUs.filter(v => /^en/i.test(v.lang || ""));
      }
      // If the user's OS literally has fewer than 2 non-US voices installed, keep remaining OS voices as emergency fallback
      // so the 4 coaches still get distinct real voices instead of collapsing to 1 default voice.
      if (pool.length < 2 && raw.length) {
        const extras = raw.filter(v => !pool.includes(v));
        pool = [...pool, ...extras];
      }
      return pool;
    }

    function pickCoachVoices(pool) {
      if (!pool.length) return { paper: null, shrimp: null, levy: null, maggy: null };
      const used = new Set();
      const femRe = /hazel|sonia|libby|serena|kate|helena|elena|laura|monica|female|mujer|google uk english female|emma|clara|susan|natasha|zira|aria|samantha/i;
      const maleRe = /\b(george|daniel|ryan|pablo|alvaro|male|hombre|lewis|brian|arthur|oliver|thomas|carlos|diego|jorge|david|mark|guy)\b|google uk english male/i;
      const take = (re, preferMale = false) => {
        const unusedMatch = pool.find(v => !used.has(v.name) && re.test(v.name));
        if (unusedMatch) { used.add(unusedMatch.name); return unusedMatch; }
        const reusedMatch = pool.find(v => re.test(v.name));
        if (reusedMatch) return reusedMatch;
        if (preferMale) {
          const anyMale = pool.find(v => !femRe.test(v.name));
          if (anyMale) return anyMale;
        }
        const anyUnused = pool.find(v => !used.has(v.name));
        if (anyUnused) { used.add(anyUnused.name); return anyUnused; }
        return pool[0];
      };
      // Lock female for Shrimp, distinct male voices for Levy & Maggy, unused (or male) for Paper
      const shrimp = take(femRe, false);
      const levy   = take(/daniel|ryan|pablo|alvaro|google uk english male|lewis|brian|\bmale\b|hombre|mark|guy/i, true);
      const maggy  = take(/george|arthur|oliver|thomas|carlos|diego|jorge|david/i, true);
      const paper  = pool.find(v => !used.has(v.name) && !femRe.test(v.name))
        || pool.find(v => !used.has(v.name))
        || pool.find(v => maleRe.test(v.name))
        || pool[0];
      return { paper, shrimp, levy, maggy };
    }

    function speakBrowser(text, coachId, avatarEl, onDone) {
      if (!window.speechSynthesis) { onDone?.(); return; }
      const mySeq = speakSeq;
      const u = new SpeechSynthesisUtterance(text);
      const appLang = window.PaperChessI18n?.getLang ? window.PaperChessI18n.getLang() : "en-GB";
      const pool = buildVoicePool(appLang);
      const map = pickCoachVoices(pool);
      const chosen = map[coachId] || map.paper;
      if (chosen) {
        u.voice = chosen;
        u.lang = chosen.lang; // sync lang to chosen voice so Chrome/Edge won't override it
      } else {
        u.lang = appLang;
      }
      // Detect hype/scream lines ("THE ROOOOOOK", "THE QUEEEEEEN", "OH MY GOD", etc.)
      const isScream = /RO{3,}K|QUE{3,}N|BISHO{3,}P|KNII{3,}GHT|OH MY GOD|CHECKMATE IN|NO{3,}|IT'S OVER|STOP THE STREAM|MY VOICE IS GONE|DANGER LEVELS|FAMILY FORK|LOUDEST HISS|MEOWWW|BOOM|MIYOV|MÍABH|MÌAU/i.test(text);
      // Web Speech API hard-caps volume at 1.0 in all browsers
      u.volume = 1.0;
      if (coachId === "shrimp") {
        u.rate = isScream ? 1.34 : 1.24;
        u.pitch = isScream ? 1.88 : 1.72;
      } else if (coachId === "levy") {
        u.rate = isScream ? 1.48 : 1.38;
        u.pitch = isScream ? 0.88 : 0.72;
      } else if (coachId === "maggy") {
        u.rate = isScream ? 0.94 : 0.84;
        u.pitch = isScream ? 0.70 : 0.58;
      } else {
        u.rate = isScream ? 1.10 : 1.00;
        u.pitch = isScream ? 1.08 : 1.00;
      }
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        clearTimeout(safetyTimer);
        if (avatarEl) avatarEl.classList.remove("talking");
        onDone?.();
      };
      const safetyTimer = setTimeout(finish, Math.min(18000, Math.max(2500, text.length * 140)));
      u.onstart = () => { if (avatarEl) { clearTimeout(avatarEl._talkTimer); avatarEl.classList.add("talking"); } };
      u.onend = u.onerror = finish;
      // Short defer after cancel() + resume() avoids Chromium's notorious dropped/glitched speech bug
      setTimeout(() => {
        if (mySeq !== speakSeq) { finish(); return; }
        try { window.speechSynthesis.resume(); } catch {}
        try { window.speechSynthesis.speak(u); } catch { finish(); }
      }, 25);
    }

    async function speak(htmlOrText, coachId, avatarEl, force = false) {
      if (!enabled && !force) return;
      if (!force && currentView !== "analyze" && currentView !== "learn") return;
      const text = stripHtml(htmlOrText);
      if (!text) return;
      stop();
      const mySeq = speakSeq;
      return new Promise(async resolve => {
        let done = false;
        const finish = () => {
          if (done) return;
          done = true;
          if (activeResolve === finish) activeResolve = null;
          resolve();
        };
        activeResolve = finish;
        if (backend === "local") {
          try {
            const res = await fetch("/api/tts", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ text, coach: coachId })
            });
            if (mySeq !== speakSeq) { finish(); return; }
            if (res.ok) {
              const blob = await res.blob();
              if (mySeq !== speakSeq) { finish(); return; }
              const url = URL.createObjectURL(blob);
              const audio = new Audio(url);
              curAudio = audio;
              const isScream = /RO{3,}K|QUE{3,}N|BISHO{3,}P|KNII{3,}GHT|OH MY GOD|CHECKMATE IN|NO{3,}|IT'S OVER|STOP THE STREAM|MY VOICE IS GONE|DANGER LEVELS|FAMILY FORK|LOUDEST HISS|MEOWWW/i.test(text);
              // Boost Local Neural TTS beyond 100% safely via Web Audio GainNode + limiter
              try {
                const AC = window.AudioContext || window.webkitAudioContext;
                if (AC) {
                  const ac = new AC();
                  const src = ac.createMediaElementSource(audio);
                  const gain = ac.createGain();
                  gain.gain.value = isScream ? 4.0 : 2.2;
                  const comp = ac.createDynamicsCompressor();
                  comp.threshold.value = -6;
                  comp.ratio.value = 10;
                  src.connect(gain).connect(comp).connect(ac.destination);
                }
              } catch {}
              const safetyTimer = setTimeout(() => {
                URL.revokeObjectURL(url);
                if (avatarEl) avatarEl.classList.remove("talking");
                if (curAudio === audio) curAudio = null;
                finish();
              }, Math.min(20000, Math.max(3000, text.length * 160)));
              audio.onplay = () => { if (avatarEl) { clearTimeout(avatarEl._talkTimer); avatarEl.classList.add("talking"); } };
              audio.onended = audio.onerror = () => {
                clearTimeout(safetyTimer);
                URL.revokeObjectURL(url);
                if (avatarEl) avatarEl.classList.remove("talking");
                if (curAudio === audio) curAudio = null;
                finish();
              };
              await audio.play();
              return;
            }
          } catch {}
          // Graceful fallback to Browser Speech if local neural server isn't running!
        }
        if (mySeq !== speakSeq) { finish(); return; }
        speakBrowser(text, coachId, avatarEl, finish);
      });
    }

    async function checkLocalStatus() {
      try {
        const res = await fetch("/api/tts/status");
        if (res.ok) localStatus = await res.json();
      } catch {
        localStatus = { available: false, backend: "none", detail: "Start server.js for local neural TTS." };
      }
      const note = document.getElementById("ttsStatusNote");
      if (note) {
        if (backend === "local") {
          note.textContent = localStatus.available
            ? `Local neural active: ${localStatus.backend}`
            : `Not configured — auto-falling back to Browser Speech`;
        } else {
          note.textContent = "Browser Speech works offline for $0";
        }
      }
      return localStatus;
    }

    return {
      speak, stop, checkLocalStatus,
      setConfig: (on, mode) => { enabled = !!on; backend = mode === "local" ? "local" : "browser"; if (!enabled) stop(); },
      isEnabled: () => enabled,
      getBackend: () => backend
    };
  })();

  function triggerCoachTalk(el, plainTextLen = 60) {
    if (!el) return;
    el.classList.remove("talking");
    void el.offsetWidth;
    el.classList.add("talking");
    clearTimeout(el._talkTimer);
    const ms = Math.max(950, Math.min(2600, plainTextLen * 22));
    el._talkTimer = setTimeout(() => el.classList.remove("talking"), ms);
  }

  /* ───── Free Chess Principles Detector (zero paywall!) ───── */
  function detectMovePrinciple(move) {
    if (!move || !move.prevState || !move.nextState) return null;
    const col = move.color;
    const isW = col === "w";
    const pLow = (move.piece || "").toLowerCase();
    const badBadge = ["inaccuracy", "mistake", "miss", "blunder", "worst"].includes(move.badge);
    const goodBadge = ["book", "brilliant", "great", "best", "excellent", "good", "okay"].includes(move.badge);
    const ply = move.ply || 1;
    const prevB = move.prevState.board;
    const nextB = move.nextState.board;
    const homeRank = isW ? 7 : 0;
    const pawnHome = isW ? 6 : 1;
    const toSq = idxToSq(move.tr, move.tc);
    const centerSqs = new Set(["e4", "d4", "e5", "d5"]);
    const extCenterSqs = new Set(["c4", "c5", "e4", "d4", "e5", "d5"]);

    // 1. Broken principles on bad moves
    if (badBadge) {
      // Weakening f2/f7 or g2/g7 flank push near uncastled king
      if (pLow === "p" && ply <= 18 && ["f", "g"].includes(FILES[move.fc])) {
        const k = findKing(nextB, col);
        if (k && k[0] === homeRank && k[1] === 4) {
          return { kind: "bad", label: "Weakening king safety", detail: `Pushing the ${FILES[move.fc]}-pawn opens diagonals straight toward your uncastled king.` };
        }
      }
      // Early queen sortie before developing minor pieces
      if (pLow === "q" && ply <= 14 && move.fr === homeRank && !move.captured) {
        let undeveloped = 0;
        for (const fc of [1, 2, 5, 6]) {
          const pc = nextB[homeRank][fc];
          if (pc && pieceColor(pc) === col && ["n", "b"].includes(pc.toLowerCase())) undeveloped++;
        }
        if (undeveloped >= 2) {
          return { kind: "bad", label: "Queen out too early", detail: "Develop your knights and bishops before launching the queen — it can get kicked around with tempo." };
        }
      }
      // Moving the same piece twice in the opening
      if (ply <= 16 && ["n", "b", "q"].includes(pLow) && !move.captured && game && Array.isArray(game.moves)) {
        const movedBefore = game.moves.slice(0, Math.max(0, ply - 1)).some(m =>
          m.color === col && m.piece === move.piece && m.tr === move.fr && m.tc === move.fc
        );
        if (movedBefore) {
          return { kind: "bad", label: "Moving the same piece twice", detail: "In the opening, try to develop a new piece instead of repeating moves with the same one." };
        }
      }
      // Unnecessary flank pawn push while center/development lags
      if (pLow === "p" && ply <= 14 && ["a", "h"].includes(FILES[move.fc]) && !move.captured) {
        return { kind: "bad", label: "Slow flank pawn push", detail: `Pushing ${toSq} this early neglects center control and piece development.` };
      }
      // Walking the king off e-file instead of castling
      if (pLow === "k" && !move.castle && move.fr === homeRank && move.fc === 4 && ply <= 26) {
        return { kind: "bad", label: "Lost castling rights", detail: "Moving your king off the center file forfeits castling and leaves it exposed." };
      }
      // Delaying castling while center is contested
      if (ply >= 14 && ply <= 26 && !move.castle && pLow !== "k") {
        const k = findKing(nextB, col);
        const canCastle = isW ? (move.nextState.castling.K || move.nextState.castling.Q) : (move.nextState.castling.k || move.nextState.castling.q);
        if (k && k[0] === homeRank && k[1] === 4 && canCastle) {
          return { kind: "bad", label: "Delayed castling", detail: "Your king is still stuck in the center — prioritize castling for king safety." };
        }
      }
      // Piece left hanging / tactical slip fallback
      if (move.badge === "blunder" || move.badge === "worst") {
        return { kind: "bad", label: "King safety / material blunder", detail: "This drops significant advantage — double-check opponent captures, checks, and threats first." };
      }
      return { kind: "bad", label: "Inaccurate piece placement", detail: "There was a more active square that fought harder for the center or king safety." };
    }

    // 2. Positive / Book principles on good moves
    if (goodBadge) {
      if (move.castle) {
        return { kind: "good", label: "Castling for king safety", detail: `Tucks your king safely behind pawns and brings the rook toward the center.` };
      }
      // Center pawn control (e4, d4, e5, d5, c4, c5)
      if (pLow === "p" && ply <= 16 && extCenterSqs.has(toSq)) {
        return { kind: "good", label: "Taking control of the center", detail: `Claiming ${toSq} opens lines for your pieces and fights for central space.` };
      }
      // Developing a minor piece off the back rank
      if ((pLow === "n" || pLow === "b") && move.fr === homeRank && ply <= 20) {
        const hitCenter = centerSqs.has(toSq) || ["c3","f3","c6","f6","c4","f4","c5","f5","b5","b4","g5","g4","d2","e2","d7","e7"].includes(toSq);
        return {
          kind: "good",
          label: hitCenter ? "Developing toward the center" : "Developing a minor piece",
          detail: `Gets your ${pLow === "n" ? "knight" : "bishop"} into the game and brings you closer to castling.`
        };
      }
      // Rook to open or semi-open file
      if (pLow === "r") {
        const f = move.tc;
        const ownPawnChar = isW ? "P" : "p";
        const oppPawnChar = isW ? "p" : "P";
        let ownP = 0, oppP = 0;
        for (let r = 0; r < 8; r++) {
          if (nextB[r][f] === ownPawnChar) ownP++;
          if (nextB[r][f] === oppPawnChar) oppP++;
        }
        if (ownP === 0) {
          return {
            kind: "good",
            label: oppP === 0 ? "Rook on an open file" : "Rook on a semi-open file",
            detail: `Rooks thrive on open files — putting pressure straight down the ${FILES[f]}-file.`
          };
        }
      }
      // Advancing a passed pawn
      if (pLow === "p" && !move.promo) {
        const oppP = isW ? "p" : "P";
        let blocked = false;
        const dir = isW ? -1 : 1;
        for (let r = move.tr + dir; r >= 0 && r < 8; r += dir) {
          for (const df of [-1, 0, 1]) {
            const c = move.tc + df;
            if (c >= 0 && c < 8 && nextB[r][c] === oppP) { blocked = true; break; }
          }
          if (blocked) break;
        }
        if (!blocked) {
          return { kind: "good", label: "Advancing a passed pawn", detail: `No enemy pawns can stop ${toSq} from marching toward promotion!` };
        }
      }
      // Pawn promotion
      if (move.promo) {
        return { kind: "good", label: "Pawn promotion", detail: "Converting a passed pawn into a brand-new major piece." };
      }
      // Back-rank rook connection check after move
      if (move.badge === "book") {
        return { kind: "good", label: "Sound opening theory", detail: "Follows established opening principles — harmonious piece play and solid structure." };
      }
      if (move.captured) {
        return { kind: "good", label: "Active simplification / gain", detail: "Eliminates a key defender or improves your material balance cleanly." };
      }
      // Centralizing move
      if (centerSqs.has(toSq) && pLow !== "p") {
        return { kind: "good", label: "Centralizing a piece", detail: `Pieces on ${toSq} radiate maximum activity across both flanks.` };
      }
    }
    return null;
  }

  function updateCoachUI(move) {
    const c = COACHES[activeCoachId];
    const box = document.getElementById("coachBox");
    const verdict = document.getElementById("coachVerdict");
    if (box) box.style.setProperty("--coach-accent", c.accent);
    if (verdict) verdict.style.setProperty("--coach-accent", c.accent);

    const avEl = document.getElementById("coachAvatar");
    setCoachAvatarEl(avEl, c.id);
    document.getElementById("coachName").textContent = c.name;
    document.getElementById("coachRole").textContent = c.role;
    setCoachAvatarEl(document.getElementById("coachVerdictAvatar"), c.id);
    document.querySelectorAll(".coach-opt[data-coach]").forEach(btn => {
      btn.classList.toggle("active", btn.dataset.coach === activeCoachId);
    });

    const bubble = document.getElementById("coachBubble");
    if (!bubble) return;
    const i18n = window.PaperChessI18n;
    const trMoveLine = move && i18n?.coachMoveLine ? i18n.coachMoveLine(move.san, move.badge, BADGES[move.badge]?.label || move.badge) : null;
    if (!move) {
      bubble.innerHTML = (i18n?.coachStartLine && i18n.coachStartLine(c.id)) || c.start();
    } else if (trMoveLine) {
      bubble.style.animation = "none";
      void bubble.offsetWidth;
      bubble.style.animation = "";
      bubble.innerHTML = trMoveLine;
      triggerCoachTalk(avEl, trMoveLine.replace(/<[^>]+>/g, "").length);
      CoachTTS.speak(trMoveLine, c.id, avEl, false);
    } else {
      const ctx = analyzeMoveContext(move);
      const specSans = game?.moves ? game.moves.slice(0, move.ply).map(x => String(x.san || "").replace(/[+#!?]+$/g, "")) : [];
      const specMotif = detectSpecialMotifFromSans(specSans, move);
      let pool = c.lines[move.badge] || c.lines.good;
      const evalForMover = move.color === "w" ? move.evalWhite : -move.evalWhite;
      const prevEvalForMoverCheck = m => (m.color === "w" ? (m.prevEvalWhite || 0) : -(m.prevEvalWhite || 0));
      if (specMotif && SPECIAL_MOTIF_LINES?.[specMotif]?.[c.id]) {
        pool = SPECIAL_MOTIF_LINES[specMotif][c.id].map(txt => () => txt);
      } else if (move.badge === "brilliant") {
        if (ctx.mateIn && evalForMover > 0 && SAC_MATE_LINES[c.id]) pool = SAC_MATE_LINES[c.id];
        else if (SAC_PIECE_LINES[c.id] && ((move.ply + move.tr + move.tc) % 2 === 0 || ctx.sacPiece === "rook" || ctx.sacPiece === "queen")) pool = SAC_PIECE_LINES[c.id];
      } else if (ctx.isStalemate && prevEvalForMoverCheck(move) >= 150) {
        pool = DRAW_BLUNDER_LINES.stalemate[c.id];
      } else if (ctx.threwWinToDraw) {
        pool = DRAW_BLUNDER_LINES.perpOrRep[c.id];
      } else if (move.badge === "great" && ctx.threatText && GREAT_THREAT_LINES[c.id]) {
        pool = GREAT_THREAT_LINES[c.id];
      } else if (["inaccuracy", "mistake", "miss", "blunder", "worst"].includes(move.badge) && move.isMate && evalForMover < 0) {
        pool = MATE_BLUNDER_LINES[c.id];
      } else if (["best", "great"].includes(move.badge) && (ctx.isMate || (move.isMate && evalForMover > 0 && ctx.mateIn))) {
        pool = MATE_WIN_LINES[c.id];
      } else if (ctx.didEP) {
        pool = ["inaccuracy", "mistake", "miss", "blunder", "worst"].includes(move.badge)
          ? EP_LINES.didBad[c.id]
          : EP_LINES.didGood[c.id];
      } else if (ctx.missedEpSan && ((move.ply + move.tr) % 2 === 0 || ["inaccuracy", "mistake", "miss", "blunder", "worst"].includes(move.badge))) {
        pool = ["inaccuracy", "mistake", "miss", "blunder", "worst"].includes(move.badge)
          ? EP_LINES.missedBad[c.id]
          : EP_LINES.missedOk[c.id];
      } else if (ctx.allowedEpSan && !ctx.oppFork && !ctx.hangInfo && (move.ply % 2 === 0)) {
        pool = EP_LINES.allowed[c.id];
      } else if (["inaccuracy", "mistake", "blunder", "worst"].includes(move.badge)) {
        if (ctx.oppFork && FORK_BLUNDER_LINES[c.id]) pool = FORK_BLUNDER_LINES[c.id];
        else if (ctx.hangInfo && HANG_BLUNDER_LINES[c.id]) pool = HANG_BLUNDER_LINES[c.id];
      } else if (["great", "best"].includes(move.badge) && ctx.didFork && FORK_WIN_LINES[c.id]) {
        pool = FORK_WIN_LINES[c.id];
      } else if (!["blunder", "worst", "mistake"].includes(move.badge)) {
        if (ctx.isPromo && PROMO_LINES?.[c.id]) pool = PROMO_LINES[c.id];
        else if (ctx.isCastleK && CASTLE_SPLIT_LINES?.kingside?.[c.id]) pool = CASTLE_SPLIT_LINES.kingside[c.id];
        else if (ctx.isCastleQ && CASTLE_SPLIT_LINES?.queenside?.[c.id]) pool = CASTLE_SPLIT_LINES.queenside[c.id];
        else if (ctx.majorSkewer && MAJOR_SKEWER_LINES?.[c.id]) pool = MAJOR_SKEWER_LINES[c.id];
        else if (ctx.majorDisc && MAJOR_DISCOVERED_LINES?.[c.id]) pool = MAJOR_DISCOVERED_LINES[c.id];
        else if (ctx.majorPin && MAJOR_PIN_LINES?.[c.id]) pool = MAJOR_PIN_LINES[c.id];
        else if (ctx.blockKind && MAJOR_KING_BLOCK_LINES?.[ctx.blockKind]?.[c.id]) pool = MAJOR_KING_BLOCK_LINES[ctx.blockKind][c.id];
        else if (ctx.kingWalkKind && KING_WALK_LINES?.[ctx.kingWalkKind]?.[c.id]) pool = KING_WALK_LINES[ctx.kingWalkKind][c.id];
        else if (ctx.pawnKick && PAWN_KICK_LINES?.[c.id]) pool = PAWN_KICK_LINES[c.id];
        else if (ctx.pawnStruct && PAWN_STRUCTURE_LINES?.[ctx.pawnStruct]?.[c.id]) pool = PAWN_STRUCTURE_LINES[ctx.pawnStruct][c.id];
        else if (ctx.pinInfo && PIN_LINES?.[c.id]) pool = PIN_LINES[c.id];
        else if (ctx.isOutpost && OUTPOST_LINES?.[c.id]) pool = OUTPOST_LINES[c.id];
        else if (ctx.batteryType && BATTERY_LINES?.[c.id]) pool = BATTERY_LINES[c.id];
        else if (ctx.tradeKind && TRADE_LINES?.[ctx.tradeKind]?.[c.id]) pool = TRADE_LINES[ctx.tradeKind][c.id];
        else if (ctx.exposedKing && move.badge === "okay" && EXPOSED_KING_LINES?.[c.id]) pool = EXPOSED_KING_LINES[c.id];
        else if (ctx.rook7thRank && SEVENTH_RANK_LINES?.[c.id]) pool = SEVENTH_RANK_LINES[c.id];
        else if (ctx.gotBishopPair && BISHOP_PAIR_LINES?.[c.id]) pool = BISHOP_PAIR_LINES[c.id];
        else if (ctx.doubledRooks && DOUBLE_ROOK_LINES?.[c.id]) pool = DOUBLE_ROOK_LINES[c.id];
        else if (ctx.isPassedPawn && PASSED_PAWN_LINES?.[c.id]) pool = PASSED_PAWN_LINES[c.id];
        else if (ctx.doubledPawn === "enemy" && DOUBLE_PAWN_LINES?.enemy?.[c.id]) pool = DOUBLE_PAWN_LINES.enemy[c.id];
        else if (ctx.doubledPawn === "self" && DOUBLE_PAWN_LINES?.self?.[c.id]) pool = DOUBLE_PAWN_LINES.self[c.id];
        else if (ctx.rookOpenFile && OPEN_FILE_LINES?.[c.id]) pool = OPEN_FILE_LINES[c.id];
        else if (ctx.isCheck && !ctx.isMate && CHECK_LINES?.[c.id] && (move.ply % 2 === 1)) pool = CHECK_LINES[c.id];
      } else if (ctx.kingWalkKind === "reckless" && KING_WALK_LINES?.reckless?.[c.id]) {
        pool = KING_WALK_LINES.reckless[c.id];
      } else if (ctx.pawnStruct === "isolated" && PAWN_STRUCTURE_LINES?.isolated?.[c.id]) {
        pool = PAWN_STRUCTURE_LINES.isolated[c.id];
      } else if (ctx.pawnStruct === "doubled" && PAWN_STRUCTURE_LINES?.doubled?.[c.id]) {
        pool = PAWN_STRUCTURE_LINES.doubled[c.id];
      } else if (ctx.exposedKing && EXPOSED_KING_LINES?.[c.id]) {
        pool = EXPOSED_KING_LINES[c.id];
      } else if (ctx.tradeKind === "behind" && TRADE_LINES?.behind?.[c.id]) {
        pool = TRADE_LINES.behind[c.id];
      } else if (ctx.doubledPawn === "self" && DOUBLE_PAWN_LINES?.self?.[c.id]) {
        pool = DOUBLE_PAWN_LINES.self[c.id];
      }
      const lineFn = pickCoachLine(pool, move);
      let html = lineFn(move, ctx);
      html += `<span style="display:block;margin-top:4px;font-size:11px;color:var(--text-dim);line-height:1.35;">${ctx.why}</span>`;
      const prin = detectMovePrinciple(move);
      if (prin) {
        html += `<span class="coach-principle ${prin.kind}"><strong>${prin.kind === "good" ? "✓" : "!"} ${prin.label}</strong> — ${prin.detail}</span>`;
      }
      if (["inaccuracy", "mistake", "miss", "blunder", "worst"].includes(move.badge) && move.bestMoveSan && move.bestMoveSan !== move.san) {
        html += `<span class="coach-alt">→ Better move: ${move.bestMoveSan}</span>`;
      }
      bubble.style.animation = "none";
      void bubble.offsetWidth;
      bubble.style.animation = "";
      bubble.innerHTML = html;
      triggerCoachTalk(avEl, html.replace(/<[^>]+>/g, "").length);
      // Speak ONLY the main natural coach line (not the stat sub-line!)
      CoachTTS.speak(lineFn(move, ctx), c.id, avEl, false);
    }

    if (game && game.summary) {
      const wN = (game.headers.White || "White").split(" ")[0];
      const bN = (game.headers.Black || "Black").split(" ")[0];
      document.getElementById("coachVerdictText").innerHTML = c.verdict(wN, bN, game.summary);
    }
  }

  document.getElementById("btnCoachSpeak")?.addEventListener("click", () => {
    const bubble = document.getElementById("coachBubble");
    const mainLine = bubble?.innerHTML?.split("<span")[0] || bubble?.textContent || "";
    CoachTTS.speak(mainLine, activeCoachId, document.getElementById("coachAvatar"), true);
  });
  document.getElementById("btnLnCoachSpeak")?.addEventListener("click", () => {
    const html = document.getElementById("lnCoachBubble")?.innerHTML || "";
    CoachTTS.speak(html, activeCoachId, document.getElementById("lnCoachAvatar"), true);
  });

  document.querySelectorAll(".coach-opt[data-coach]").forEach(btn => {
    btn.addEventListener("click", () => {
      activeCoachId = btn.dataset.coach;
      localStorage.setItem(COACH_KEY, activeCoachId);
      const move = game && currentPly > 0 ? game.moves[currentPly - 1] : null;
      updateCoachUI(move);
    });
  });

  function updateBanner(move) {
    updateCoachUI(move);
    const badgeEl = document.getElementById("bannerBadge");
    const lblEl = document.getElementById("bannerLabel");
    const sanEl = document.getElementById("bannerSan");
    const descEl = document.getElementById("bannerDesc");
    const evalEl = document.getElementById("bannerEval");

    if (!move) {
      badgeEl.style.background = "#3a3d45";
      badgeEl.style.color = "#fff";
      badgeEl.innerHTML = BADGES.best.svg;
      lblEl.textContent = "Starting Position";
      sanEl.textContent = "";
      descEl.textContent = `${game.headers.White || "White"} vs. ${game.headers.Black || "Black"} — Step forward to inspect each move.`;
      evalEl.textContent = formatEval(20, false, null);
      return;
    }

    const b = BADGES[move.badge];
    badgeEl.style.background = b.color;
    badgeEl.style.color = b.darkText ? "#111316" : "#fff";
    badgeEl.innerHTML = badgeInnerHtml(move.badge);
    lblEl.textContent = b.label;
    sanEl.textContent = `${Math.ceil(move.ply / 2)}${move.color === "w" ? "." : "…"} ${move.san}`;
    const bestTip = (move.badge !== "best" && move.badge !== "book" && move.badge !== "brilliant" && move.bestMoveSan && move.bestMoveSan !== move.san)
      ? ` Engine preferred ${move.bestMoveSan}.` : "";
    descEl.textContent = b.desc + bestTip;
    evalEl.textContent = formatEval(move.evalWhite, move.isMate, move.mateIn);
  }

  function renderPlayers() {
    const wName = game.headers.White || "White";
    const bName = game.headers.Black || "Black";
    const { accW, accB, eloW, eloB } = game.summary;

    const topIsW = flipped;
    document.getElementById("nameTop").textContent = topIsW ? wName : bName;
    document.getElementById("nameBot").textContent = topIsW ? bName : wName;
    document.getElementById("avatarTop").className = "player-avatar " + (topIsW ? "white" : "black");
    document.getElementById("avatarBot").className = "player-avatar " + (topIsW ? "black" : "white");
    document.getElementById("avatarTop").textContent = topIsW ? "W" : "B";
    document.getElementById("avatarBot").textContent = topIsW ? "B" : "W";
    document.getElementById("eloTop").textContent = `Est. Elo ${topIsW ? eloW : eloB}`;
    document.getElementById("eloBot").textContent = `Est. Elo ${topIsW ? eloB : eloW}`;
    document.getElementById("accTop").textContent = `${(topIsW ? accW : accB).toFixed(1)}%`;
    document.getElementById("accBot").textContent = `${(topIsW ? accB : accW).toFixed(1)}%`;
    document.getElementById("accTop").className = "acc-chip " + ((topIsW ? accW : accB) >= 80 ? "good" : "");
    document.getElementById("accBot").className = "acc-chip " + ((topIsW ? accB : accW) >= 80 ? "good" : "");
  }

  function renderMoveList() {
    const table = document.getElementById("moveTable");
    table.innerHTML = "";
    document.getElementById("openingName").textContent = game.opening.name;

    for (let i = 0; i < game.moves.length; i += 2) {
      const row = document.createElement("div");
      row.className = "move-row";
      const num = document.createElement("div");
      num.className = "move-num";
      num.textContent = (i / 2 + 1) + ".";
      row.appendChild(num);

      for (const offset of [0, 1]) {
        const m = game.moves[i + offset];
        if (!m) {
          row.appendChild(document.createElement("div"));
          continue;
        }
        const b = BADGES[m.badge];
        const btn = document.createElement("button");
        btn.className = "move-btn" + (currentPly === m.ply ? " active" : "");
        btn.dataset.ply = String(m.ply);
        btn.innerHTML = `
          <span>${m.san}</span>
          <span class="mini-badge" style="background:${b.color};color:${b.darkText ? "#111316" : "#fff"}" title="${b.label}">${badgeInnerHtml(m.badge)}</span>
        `;
        btn.addEventListener("click", () => { stopAutoPlay(); goToPly(m.ply, true); });
        row.appendChild(btn);
      }
      table.appendChild(row);
    }
  }

  function renderTopLines(move) {
    const box = document.getElementById("pvLines");
    if (!box) return;
    if (!move || !move.topLines || !move.topLines.length) {
      box.innerHTML = `<div class="pv-empty">Step to any move to inspect the top 3 engine lines.</div>`;
      return;
    }
    box.innerHTML = move.topLines.map((line, i) => {
      const evStr = formatEval(line.evalWhite, line.isMate, line.mateIn);
      const cls = line.evalWhite >= 0 ? "pos" : "neg";
      const first = line.sans[0] || "";
      const rest = line.sans.slice(1).join(" → ");
      const seq = rest ? `<b>${first}</b> → ${rest}` : `<b>${first}</b>`;
      return `
        <div class="pv-row" data-pv-uci="${line.firstUci || ""}" title="Hover to preview ${first} on the board">
          <span class="pv-rank">#${i + 1}</span>
          <span class="pv-eval ${cls}">${evStr}</span>
          <span class="pv-line">${seq}</span>
        </div>
      `;
    }).join("");

    box.querySelectorAll(".pv-row").forEach(row => {
      const uci = row.dataset.pvUci;
      if (!uci || uci.length < 4) return;
      row.addEventListener("mouseenter", () => {
        const [fr, fc] = sqToRC(uci.slice(0, 2));
        const [tr, tc] = sqToRC(uci.slice(2, 4));
        if (typeof analyzeAnnots !== "undefined") analyzeAnnots.setHint({ fr, fc, tr, tc });
      });
      row.addEventListener("mouseleave", () => {
        if (typeof analyzeAnnots !== "undefined") analyzeAnnots.setHint(null);
      });
    });
  }

  function renderSparkline() {
    const svg = document.getElementById("evalSpark");
    const pts = [15, ...game.moves.map(m => m.evalWhite)].map(v => Math.max(-700, Math.min(700, v)));
    const w = 360, h = 68, mid = h / 2;
    const step = pts.length > 1 ? w / (pts.length - 1) : w;
    const yOf = v => mid - (v / 700) * (mid - 4);

    let line = `M 0 ${yOf(pts[0]).toFixed(1)}`;
    let area = `M 0 ${mid} L 0 ${yOf(pts[0]).toFixed(1)}`;
    for (let i = 1; i < pts.length; i++) {
      const x = (i * step).toFixed(1);
      const y = yOf(pts[i]).toFixed(1);
      line += ` L ${x} ${y}`;
      area += ` L ${x} ${y}`;
    }
    area += ` L ${w} ${mid} Z`;
    const curX = (currentPly * step).toFixed(1);

    svg.innerHTML = `
      <line x1="0" y1="${mid}" x2="${w}" y2="${mid}" stroke="#2f333b" stroke-dasharray="3 3"/>
      <path d="${area}" fill="rgba(74,222,128,0.16)"/>
      <path d="${line}" fill="none" stroke="#4ade80" stroke-width="2" stroke-linejoin="round"/>
      <line x1="${curX}" y1="0" x2="${curX}" y2="${h}" stroke="#f5f6f7" stroke-width="1.5" opacity="0.7"/>
    `;
  }

  function renderSummary() {
    const s = game.summary;
    const c = COACHES[activeCoachId];
    document.getElementById("coachVerdictText").innerHTML = c.verdict((game.headers.White || "White").split(" ")[0], (game.headers.Black || "Black").split(" ")[0], s);
    document.getElementById("sumWhiteLbl").textContent = (game.headers.White || "White").split(" ")[0] + " Accuracy";
    document.getElementById("sumBlackLbl").textContent = (game.headers.Black || "Black").split(" ")[0] + " Accuracy";
    document.getElementById("sumAccW").textContent = `${s.accW.toFixed(1)}%`;
    document.getElementById("sumAccB").textContent = `${s.accB.toFixed(1)}%`;
    document.getElementById("sumEloW").textContent = `Est. Elo ${s.eloW}`;
    document.getElementById("sumEloB").textContent = `Est. Elo ${s.eloB}`;

    const phaseList = document.getElementById("phaseList");
    phaseList.innerHTML = "";
    for (const key of ["tactics", "opening", "middlegame", "endgame"]) {
      const ph = s.phases[key];
      const div = document.createElement("div");
      div.className = "phase-row";
      div.innerHTML = `
        <div class="phase-head">
          <span>${ph.label}</span>
          <div class="phase-scores">
            <span class="w">${ph.w}</span>
            <span class="b">${ph.b}</span>
          </div>
        </div>
        <div class="phase-bars">
          <div class="bar-track"><div class="bar-fill w" style="width:${ph.w}%"></div></div>
          <div class="bar-track"><div class="bar-fill b" style="width:${ph.b}%"></div></div>
        </div>
      `;
      phaseList.appendChild(div);
    }

    const tbody = document.querySelector("#badgeTable tbody");
    tbody.innerHTML = "";
    for (const k of BADGE_ORDER) {
      const b = BADGES[k];
      const cw = s.counts.w[k];
      const cb = s.counts.b[k];
      const tr = document.createElement("tr");
      tr.innerHTML = `
        <td>
          <div class="col-name">
            <span class="mini-badge" style="background:${b.color};color:${b.darkText ? "#111316" : "#fff"}">${badgeInnerHtml(k)}</span>
            <span>${window.PaperChessI18n?.badgeLabel ? window.PaperChessI18n.badgeLabel(k, b.label) : b.label}</span>
          </div>
        </td>
        <td class="col-num ${cw ? "" : "count-zero"}" style="${cw ? `color:${b.color}` : ""}">${cw}</td>
        <td class="col-num ${cb ? "" : "count-zero"}" style="${cb ? `color:${b.color}` : ""}">${cb}</td>
      `;
      tbody.appendChild(tr);
    }
  }

  /* ══════════════════════════════════════════════════════════════
     9. NAVIGATION, PLAYBACK & EVENTS
     ══════════════════════════════════════════════════════════════ */
  function goToPly(ply, playAudio = false, animate = true, preserveAnnots = false) {
    if (!game) return;
    if (typeof exitExploreQuiet === "function") exitExploreQuiet();
    currentPly = Math.max(0, Math.min(game.moves.length, ply));
    clearFxLayer();
    if (!preserveAnnots && typeof analyzeAnnots !== "undefined") analyzeAnnots.clear();
    else if (preserveAnnots && typeof analyzeAnnots !== "undefined") analyzeAnnots.render();

    const move = currentPly > 0 ? game.moves[currentPly - 1] : null;
    const state = move ? move.nextState : (game.startState || createStartState());

    syncPieces(state.board, animate);
    highlightSquares(move, state);
    updateEvalBar(move ? move.evalWhite : 20, move?.isMate, move?.mateIn);
    updateCaptured(state.board);
    updateBanner(move);
    renderTopLines(move);
    renderSparkline();
    window.OpeningExplorer?.update?.(stateToFen(state));

    document.getElementById("moveCounter").textContent = `Move ${currentPly} / ${game.moves.length}`;
    document.querySelectorAll(".move-btn").forEach(btn => {
      const active = Number(btn.dataset.ply) === currentPly;
      btn.classList.toggle("active", active);
      if (active) btn.scrollIntoView({ block: "nearest", behavior: "smooth" });
    });

    document.getElementById("btnStart").disabled = currentPly === 0;
    document.getElementById("btnBack").disabled = currentPly === 0;
    document.getElementById("btnNext").disabled = currentPly === game.moves.length;
    document.getElementById("btnEnd").disabled = currentPly === game.moves.length;

    const isEnd = currentPly === game.moves.length && !!game.ending;

    if (move) {
      if (playAudio && !isEnd) {
        if (move.san.includes("+")) Sound.check();
        else if (move.castle) Sound.castle();
        else if (move.captured) Sound.capture();
        else Sound.move();
      }
      if (BADGES[move.badge].special && animate) {
        playSpecialBadgeFx(move.tr, move.tc, move.badge, playAudio);
      } else {
        showCompactBadge(move.tr, move.tc, move.badge);
        if (playAudio && ["blunder", "worst"].includes(move.badge) && prefs.customSounds?.[move.badge]) {
          Sound.badge(move.badge);
        }
      }
    }

    if (isEnd) {
      fxTimers.push(setTimeout(() => triggerEndingAnimation(game.ending, state.board, playAudio), move && BADGES[move.badge].special ? 360 : 120));
    }
  }

  function stopAutoPlay() {
    if (playTimer) { clearInterval(playTimer); playTimer = null; }
    document.getElementById("btnPlay").innerHTML = `▶ <span class="ctrl-label">Play</span>`;
  }

  function toggleAutoPlay() {
    if (playTimer) { stopAutoPlay(); return; }
    if (!game) return;
    if (currentPly >= game.moves.length) goToPly(0, false, false);
    document.getElementById("btnPlay").innerHTML = `❚❚ <span class="ctrl-label">Pause</span>`;
    playTimer = setInterval(() => {
      if (currentPly >= game.moves.length) { stopAutoPlay(); return; }
      const nextMove = game.moves[currentPly];
      goToPly(currentPly + 1, true, true);
      if (BADGES[nextMove.badge].special) {
        // Give the 3-step special animation breathing room
        stopAutoPlay();
        setTimeout(() => {
          if (currentPly < game.moves.length && !playTimer) toggleAutoPlay();
        }, 1650);
      }
    }, 950);
  }

  async function loadAndAnalyze(pgn, preset = null) {
    const errEl = document.getElementById("pgnError");
    const progWrap = document.getElementById("progressWrap");
    const progBar = document.getElementById("progressBar");
    const progPct = document.getElementById("progressPct");
    errEl.classList.remove("show");
    progWrap.classList.add("show");
    progBar.style.width = "4%";
    progPct.textContent = "4%";
    stopAutoPlay();

    try {
      const result = await analyzeGame(pgn, preset, frac => {
        const pct = Math.round(frac * 100);
        progBar.style.width = `${pct}%`;
        progPct.textContent = `${pct}%`;
      });
      if (!result) return;
      game = result;
      if (typeof LearnApp !== "undefined" && LearnApp.recordGameMistakes) LearnApp.recordGameMistakes(result);
      if (typeof SkillsApp !== "undefined") SkillsApp.recordGame(result);
      document.getElementById("pgnInput").value = pgn;
      renderPlayers();
      renderMoveList();
      renderSummary();
      goToPly(0, false, false);
      setTimeout(() => progWrap.classList.remove("show"), 320);
    } catch (err) {
      progWrap.classList.remove("show");
      errEl.textContent = err.message || "Could not parse PGN.";
      errEl.classList.add("show");
    }
  }

  // Global view switching
  let currentView = "analyze";
  /* ───── Title Tooltips (exact labels) ───── */
  const TITLE_TOOLTIPS = {
    BM: "Blundermaster",
    CM: "Candidates Master",
    FM: "FIDE Master",
    IM: "International Master",
    GM: "Grandmaster",
    SGM: "Super Grandmaster",
    PM: "Papermaster",
    OWNER: "Owner and Creator of this website!",
    ADMIN: "Site Administrator"
  };
  function getTitleTooltip(label) {
    const key = String(label || "").trim().toUpperCase();
    return TITLE_TOOLTIPS[key] || "";
  }

  /* ───── News & Changelogs Data ───── */
  const NEWS_VER = "v6.2.0";
  const NEWS_ENTRIES = [
    {
      ver: "v6.2.0",
      date: "Dec 28, 2026",
      kind: "feature",
      title: "Chess Mini Games Tab + Browser Extension v6.2 (Chess.com Support!)",
      items: [
        "<strong>🎮 New Mini Games Tab (<code>/minigames</code>):</strong> 4 real chess mini-games (zero card-flip filler!), kid-friendly, 100% offline, and live-synced to your board theme &amp; pieces: <strong>🎯 Coord Rush</strong> (30s / Chill, labels toggle, Flip), <strong>🎨 Light or Dark?</strong> square colour quiz, <strong>🐴 Knight's Tour</strong> (L-jump puzzle w/ Undo &amp; Best /64), and <strong>⭐ Piece Catch</strong> (Queen, Rook, Bishop &amp; Knight star-catching!). High scores saved in <code>localStorage</code>.",
        "<strong>🧩 Browser Extension v6.2.0 (Chess.com + Lichess):</strong> Added <strong>1-click Chess.com auto-PGN export</strong> (archive API + live DOM move-list fallback), <strong>live Opponent Ratings Card</strong> (Rapid / Blitz / Bullet), dismissible floating dock, and upgraded popup shortcuts (<em>Mini Games</em>, <em>Builder &amp; Clock</em>, <em>Lessons</em>). Re-packaged <code>paperchess-extension.zip</code> (<code>8.6 KB</code>) on <strong>/download</strong>!"
      ]
    },
    {
      ver: "v6.1.1",
      date: "Dec 28, 2026",
      kind: "fix",
      title: "Palm-Slam OTB Clock Fix & Clean Android Splash Icons!",
      items: [
        "<strong>✋ Instant Palm-Slam OTB Clock:</strong> Switched tap pads to <code>touchstart</code> (<code>passive: false</code>) / <code>pointerdown</code> with a <code>90ms</code> multi-finger debounce and <code>touch-action: none</code> in fullscreen — whole-hand slams, knuckles, and rapid blitz taps now register on the very first pixel of contact.",
        "<strong>👑 Clean Full-Bleed Android Maskable Icons:</strong> Split standard (<code>purpose: \"any\"</code>) and full-bleed solid <code>#181512</code> maskable icons (<code>icon-maskable-192.png</code> / <code>icon-maskable-512.png</code>) with the crown safely centred — zero clipped splash-screen corners on Android! Bumped offline SW cache to <code>paperchess-offline-v6.1.1</code>."
      ]
    },
    {
      ver: "v6.1.0",
      date: "Dec 28, 2026",
      kind: "feature",
      title: "Offline Rust Desktop App (.exe), Installable PWA, Chess960 vs Bots & Pro OTB Clock!",
      items: [
        "<strong>🦀 Native Rust Desktop App (<code>Tauri v2</code>, Offline + Online):</strong> Added <strong>PaperChess-Windows-x64.exe</strong> bundled completely offline with <strong>Stockfish 19 Lite NNUE</strong>, all 48 piece SVGs, zero Chrome bar, dark espresso window chrome, and crisp native crown <code>.ico</code> icon — plus automatic online routing for accounts, Chess.com/Lichess import, and multiplayer via <strong>GitHub Actions Releases</strong>.",
        "<strong>⬇️ Download Hub (<code>/download</code>) &amp; 100% Offline PWA:</strong> Added a Home-style Download tab with <strong>1-click Android/Desktop PWA install</strong>, live phone preview synced to your board theme/pieces, direct <strong>Windows <code>.exe</code></strong> download link, real <code>.png</code>/<code>.ico</code> crown icons, dark espresso title bar syncing, and a <strong>63-asset Service Worker precache (3.63 MB)</strong> including full SF19 Lite WASM.",
        "<strong>📡 Live Offline Mode &amp; Smart Locks:</strong> Real <code>/api/auth/me</code> reachability detection pauses only online-only controls (<em>Play Online</em>, <em>Start Game</em>, <em>Save</em>, <em>Share</em>, <em>Bug Report</em>, <em>External Import</em>) with a clean amber banner while keeping <strong>SF19 Lite, 56 Bots, Puzzles, Learn, Scanner, Builder &amp; OTB Clock</strong> 100% unlocked offline.",
        "<strong>🎲 Chess960 &amp; Custom Positions vs. ALL 56 Bots:</strong> Beat 3500 Elo CPU with <strong>31 Queens</strong> (<code>+239</code>!) or shuffle Fischer Random directly in <strong>Play → Bots</strong> — with automatic opening-book skipping, full <code>[SetUp \"1\"]</code>/<code>[FEN]</code> export to <strong>Analyse</strong>, and 1-click <strong>🤖 Play vs Bot</strong> inside <strong>Chess → Position Builder</strong>.",
        "<strong>🧱 Dedicated Position Builder (+ Scan Board) in Chess Hub:</strong> Moved Position Builder to <strong>♟ Chess</strong> with a 14-slot piece palette (fixed single-letter FEN SVGs!), castling toggles, presets (incl. <em>Lucena</em>), <strong>📷 Scan Board</strong>, <strong>⚡ Analyse w/ SF19 →</strong>, and <strong>👥 Pass &amp; Play</strong>.",
        "<strong>⏱ Pro OTB Chess Clock (Chess.com Chess Clock Retired):</strong> Added <strong>Fullscreen Mobile Mode</strong> (<code>100dvh</code> + safe-area), <strong>Simple Delay</strong>, <strong>Bronstein Delay</strong>, <strong>Asymmetric Time Odds</strong>, toggleable <strong>⚔ Armageddon</strong> (<code>5+0</code> vs <code>4+0</code>), and <strong>Multi-Stage Classical Controls</strong> (<code>After X moves → +Y min</code>).",
        "<strong>📚 Doubled Chess Hub Rules (14) &amp; Terms (64) + Slide-Out Deep Dive Drawer:</strong> Click any Rule or Term to slide out a rich Deep Dive + Quick Tip panel with <code>← Prev</code> / <code>Next →</code> and keyboard navigation.",
        "<strong>🎨 Unified Home-Grade Refresh &amp; Eval-Bar Progress:</strong> Matched <strong>Play, Analyse, Puzzles, Learn, Chess &amp; News</strong> to Home's olive-emerald 3D CTAs, logo &amp; surfaces; replaced the old green progress bar with a pure <strong>black-and-white eval bar</strong>; removed duplicate FX lab &amp; inline pickers; expanded widescreen spacing; and fixed SVG flags inside Learn.",
        "<strong>🧠 Smarter Coach, TTS &amp; Learn Timing:</strong> Opponent moves in <strong>Learn</strong> now wait until the coach finishes speaking; hanging-piece/fork detector checks <strong>Mate-in-1/2 + Stockfish's real top reply</strong> before flagging a capture; and TTS now skips reading raw eval-bar numbers aloud."
      ]
    },
    {
      ver: "v6.0.1",
      date: "Dec 28, 2026",
      kind: "fix",
      title: "Clean SPA URL Routing, Proper British English & Aerodynamic Jonathan!",
      items: [
        "<strong>🧭 Clean Tab URLs (Zero Reloads!):</strong> Added <code>history.pushState</code> + <code>popstate</code> routing across <code>/home</code>, <code>/play</code>, <code>/analyse</code>, <code>/puzzles</code>, <code>/learn</code>, <code>/chess</code>, and <code>/news</code> so Browser Back/Forward and direct tab links work natively while keeping <strong>Stockfish 19 Lite WASM</strong>, WebSockets, and TTS audio alive. Direct visits return <code>200 OK</code> while preserving <code>?analysis=…</code> links, <strong>Default Start Page</strong> on <code>/</code>, and all <code>/api/…</code> routes.",
        "<strong>🇬🇧 Forensic British-English Sweep (176 Fixes!):</strong> Evicted every sneaky American spelling spy across <code>index.html</code>, <code>app.js</code>, <code>lines.js</code>, <code>games.js</code>, and <code>i18n.js</code> — <em>Analyse</em>, <em>Analysing</em>, <em>Colour</em>, <em>Centre</em>, <em>Defence</em>, <em>Favourite</em>, <em>Summarise</em>, and <em>Apologise</em> — with all 5-language dictionary keys kept in sync.",
        "<strong>✨ Jonathan (1000 Elo, AU) Bio Upgrade:</strong> Updated Jonathan's bio, flavour text, and opening lines to properly honour his glossy aerodynamic head — <em>&ldquo;Zero hair drag, 100% aerodynamic 1000 Elo calculation.&rdquo;</em>"
      ]
    },
    {
      ver: "v6.0.0",
      date: "Dec 28, 2026",
      kind: "feature",
      title: "Season 6: Home, Stockfish 19 Lite, Settings Overhaul & Board Scanner!",
      items: [
        "<strong>🚀 Stockfish 19 Lite NNUE WASM (New Default):</strong> Upgraded the default browser engine to local <strong>Stockfish 19 Lite NNUE</strong> (<code>v19.0.2</code>, <code>1.8 MB</code> WASM — zero cloud queues, automatic fallback to SF12).",
        "<strong>🏠 Brand-New Home Dashboard &amp; Default Start Page:</strong> Added a full <strong>Home</strong> hub (right above <strong>Chess</strong> &amp; <strong>News</strong>) with a <strong>Play Online</strong> quick-start card (<code>10 min</code> / <code>5 min</code> / <code>15 + 10</code>), <strong>Blunder Shield</strong> badge, live mini-boards for <strong>Next Puzzle</strong>, <strong>Next Lesson</strong>, <strong>Featured Bot</strong>, <strong>Recommended Match</strong>, and <strong>Daily Puzzle</strong> — all live-synced to your board theme, texture, corner radius, and piece set! Includes <strong>1-click Chess.com &amp; Lichess Recent Games</strong> import into SF19 review plus a <strong>Default Start Page</strong> picker (<code>Home</code> / <code>Play</code> / <code>Analyse</code>).",
        "<strong>⚙️ Two-Column Settings Overhaul:</strong> Live search + 7 categories (<strong>Board &amp; Pieces</strong>, <strong>Gameplay</strong>, <strong>Engine &amp; Coach</strong>, <strong>Move Labels</strong>, <strong>Social &amp; Privacy</strong>, <strong>Accessibility</strong>, <strong>Data &amp; Codes</strong>), live <code>3×3</code> preview board, <strong>24 board themes + Custom</strong>, <strong>10 full-app backgrounds</strong>, <strong>14 presets</strong> (incl. <strong>Maestro Walnut</strong>, <strong>Cardinal Club</strong>, <strong>Paper Approved</strong> &amp; <strong>Goblin Fever Dream</strong>), organic <strong>Board Textures</strong> (<em>Walnut Woodgrain</em>, <em>Classic Marble</em>, <em>Woven Canvas</em>, <em>Subtle Paper</em>), corner radius &amp; piece scale sliders, and <strong>Myopia / Distance Focus Mode</strong>.",
        "<strong>♟ 4 Open-Source Piece Sets (Duck-Knight Safe!):</strong> Added <strong>48 local SVG pieces</strong> across <strong>Maestro</strong>, <strong>Cardinal</strong>, <strong>cburnett</strong>, and <strong>Kosal</strong> (proper attribution, zero Chessnut — and the <strong>Classic duck-knight</strong> stays forever).",
        "<strong>🪵 Woodpecker Cycle Mode (Puzzles):</strong> Repeating cycles across all <strong>42 curated puzzles</strong> or your <strong>Blunder Shield</strong> mistakes with Cycle #, live elapsed timer, accuracy %, and Personal Best cycle time saved in <code>localStorage</code>.",
        "<strong>📷 Offline Board Diagram / Screenshot Scanner:</strong> Upload, drag-and-drop, or <code>Ctrl+V</code> paste any chessboard screenshot in <strong>Analyse → Import</strong> or <strong>Pass &amp; Play → Custom</strong> to auto-detect the 8×8 grid, drag corners, verify pieces/FEN, and launch straight into <strong>Stockfish 19 Lite</strong> review — 100% client-side.",
        "<strong>➖ New &ldquo;Okay&rdquo; Move Badge &amp; Brilliant Mate-Sign Fix:</strong> Added <strong>Okay</strong> (<code>~</code>, <code>36–65cp</code>) cleanly between <strong>Good</strong> and <strong>Inaccuracy</strong> (<em>Tricky</em> is still hiding somewhere), and fixed a bug where sacrificing a piece to <em>get</em> mated in 5 could mistakenly trigger <code>!! Brilliant</code>.",
        "<strong>🗣 2,833 Total Coach Lines:</strong> Added <strong>368 new lines</strong> across Paper, Shrimp, Levy &amp; Maggy covering <code>Okay</code> moves, Pins, Checks, Promotions, Castling Safety, Trades, Outposts, Batteries, Exposed Kings, Major Skewers, Major Pins, Major/King Blocks &amp; Shelters, Major Discovered Attacks, Active &amp; Reckless King Walks, Pawn Kicks, Split Castling (<code>O-O</code> vs <code>O-O-O</code>), and Pawn Structure (Chains, Isolated &amp; Doubled Pawns).",
        "<strong>📱 Full Responsive Pass &amp; Cleaner Left Rail:</strong> Full-height left rail (top bar retired on desktop), bottom-docked profile/utility dock (collapsed PFP + optional <strong>[OWI] Mode</strong> easter egg), always-visible icons, active-language spotlight picker, and tuned layouts across laptops, tablets, and phones (incl. single-column collapsing Settings &amp; Home).",
        "<strong>🌍 Full 5-Language Support (Classic Uzbek Forever):</strong> Translated every new Season 6 label across <strong>English (UK)</strong>, <strong>Español (España)</strong>, <strong>Oʻzbekcha (UZ)</strong> (classic <code>sh</code>/<code>ch</code>/<code>oʻ</code>/<code>gʻ</code> forever!), <strong>Gaeilge (Éire)</strong>, and <strong>Gàidhlig (Alba)</strong>."
      ]
    },
    {
      ver: "v5.0.0",
      date: "Dec 28, 2026",
      kind: "feature",
      title: "Season 5: Mega Drop — 500 Games, 286 Lessons, 56 Bots & 223 SVG Flags!",
      items: [
        "<strong>🏆 500 Historic &amp; Theory Games + Safe Book Detector:</strong> Expanded <strong>♟ Chess → Famous Games</strong> from 20 to <strong>500 verified games</strong> (<code>1512–2026</code>, <code>A00–E99</code>, <code>6,420</code> legal plies). All 500 now safely extend Book move detection (first <strong>14 plies</strong> max, traps/memes excluded, strict Stockfish soundness guard <code>|cp| ≤ 120</code> &amp; <code>loss ≤ 35</code>) without cluttering Trainer!",
        "<strong>📚 351 Openings &amp; 286 Playable Lessons:</strong> Added <strong>255 new ECO-coded openings</strong> and auto-built playable lessons with auto-flip, per-coach lines, ECO badges, category counts, and live search.",
        "<strong>♟ Standalone Chess Tab &amp; ⏱ OTB Clock:</strong> Moved Chess Hub to its own full-width tab (all 5 languages!) and added a full <strong>Over-The-Board Chess Clock</strong> with 9 presets, custom <code>Min/+Sec</code>, <code>Flip Top</code> 180°, tenths countdown, red <code>&lt; 10s</code> pulse, <code>FLAGGED!</code>, WebAudio clicks, and <code>Spacebar</code> flip.",
        "<strong>🧭 Collapsible Sidebar &amp; Parody FOMO Ad:</strong> Moved navigation into a sleek desktop left rail with separators — <strong>click the PaperChess crown logo</strong> to collapse/expand — plus an exitable <em>PaperChess Pro</em> parody ad (<s><code>€12/mo</code></s> <strong><code>$0.00/mo</code></strong>).",
        "<strong>🏳 223 Crisp Inline SVG Flags (All 193 UN + 27 Non-UN + 3 Easter Eggs):</strong> Replaced emoji flags everywhere (plus a single-row 5-language SVG picker in Settings) with crisp hover-tooltip SVGs — including <strong>Earth (UN)</strong>, <strong>Chess World</strong>, and <strong>Mars</strong>. It's just a plain <em>Flags</em> picker: no greyed-out rectangles and no \"click here for our political stance\" tooltips — just players picking their flag and playing chess.",
        "<strong>🤖 56 Balanced Bots &amp; Custom SVG Avatars:</strong> Grew the roster from 21 to <strong>56 bots</strong> — every single one with a custom <code>64×64</code> SVG avatar, tagline, board theme, and flag — including <strong>Fabi Caro</strong>, <strong>Javo Sins</strong>, <strong>Guki D.</strong>, <strong>Nodirbek Chessattarov</strong>, <strong>Prags R.</strong>, <strong>Hans Chessmann (NL)</strong>, and <strong>Chessbek Y.</strong>",
        "<strong>🧩 42/42 Audited Puzzles:</strong> Fixed 15 broken curated puzzles (check starts, wrong mate depths, capturable forks, invalid pins/skewers, and #28 Royal Knight Fork) and hardened the endless generator."
      ]
    },
    {
      ver: "v4.0.1",
      date: "Dec 28, 2026",
      kind: "fix",
      title: "Full 5-Language Learn Support & Distinct Coach Voices!",
      items: [
        "<strong>🌍 Dynamic Translation Engine:</strong> Added a live <code>MutationObserver</code>, step-counter patterns, and <strong>31/31 Learn lesson titles &amp; descriptions</strong> in <strong>Español (España)</strong>, <strong>Oʻzbekcha (UZ)</strong>, <strong>Gaeilge (Éire)</strong>, and <strong>Gàidhlig (Alba)</strong> — plus cleaner <code>en-GB</code> spelling (<code>Defence</code>).",
        "<strong>🎙 Distinct Voices for Every Coach:</strong> Fixed browser TTS voice collisions, added <code>voiceschanged</code> caching and Chromium <code>resume()</code> defer, switched local Kokoro voices to 4 distinct British voices, and added per-coach personalities in Learn across all 5 languages (Paper, Shrimp, Levy &amp; Maggy)."
      ]
    },
    {
      ver: "v4.0.0",
      date: "Dec 28, 2026",
      kind: "feature",
      title: "Season 4: \"Chess is FREE!!!\"",
      items: [
        "<strong>♟ Learn → Chess Hub:</strong> Brand-new <strong>Rules</strong> guide, searchable <strong>32-term glossary</strong>, and a <strong>9-game Famous Games</strong> database (including the 2021 Carlsen vs. Nakamura Double Bongcloud!) with one-click <strong>Analyse →</strong>.",
        "<strong>Opponent Board Theme &amp; Piece Set Reveal:</strong> Games open with your opponent's board theme and exact piece set sliding off the top half, then finish with the winner's board taking over — or a clean 50/50 split on a draw.",
        "<strong>Board-Centred Post-Game Popup:</strong> Crisp, unblurred end-of-game summary with live rating change, animated coach reactions, 3 fast-scanned best move badges, a golden <strong>★ Analysis</strong> button, and quick <strong>Rematch</strong> / <strong>New</strong> actions.",
        "<strong>Special Gambits &amp; Mates Coach Reactions:</strong> Custom reactions from Paper, Shrimp, Levy &amp; Maggy for Fool's Mate, Scholar's Mate, Wayward Queen, Bongcloud, Alien, Stafford, Englund &amp; Paper Gambits, Smothered Mate &amp; Back-Rank Mate — plus positional commentary for Double Pawns, Double Rooks, Bishop Pair &amp; more.",
        "<strong>5 Languages (Zero American Locales!):</strong> Switch in <strong>Settings → Play → Language</strong> between <strong>English (UK)</strong>, <strong>Español (España)</strong>, <strong>Oʻzbekcha (UZ)</strong>, <strong>Gaeilge (Éire)</strong>, and <strong>Gàidhlig (Alba)</strong>."
      ]
    },
    {
      ver: "v3.0.0",
      date: "Dec 28, 2026",
      kind: "feature",
      title: "Season 3: \"PaperChess is Sigma now\"!",
      items: [
        "<strong>🛡 Learn from your Mistakes (FREE Blunder Shield):</strong> Every reviewed blunder, mistake &amp; miss auto-saves into <strong>Learn → Mistakes</strong> with full red/green arrows, Shield % progress, and <strong>150+ new coach lines</strong> across Paper, Shrimp, Levy &amp; Maggy.",
        "<strong>⭐ Yellow-Star Skill Unlocks &amp; Brilliants Made:</strong> Track 8 skills (Castles, Forks, En Passant, Brilliants, Mates &amp; more). Hit the goal to unlock golden profile badges and master guides in <strong>Learn → ⭐ Skills</strong>!",
        "<strong>💎 PaperChess Pro ($0.00/mo) &amp; Diamond ($0.00/yr):</strong> No card required, instant <code>$0.00</code> refund. Unlocks <strong>Pro / Diamond Subscriber</strong> profile badges plus exclusive <code>😎</code> &amp; <code>💎</code> flairs.",
        "<strong>🖼️ Shareable Game Review PNG Cards:</strong> Hit <strong>Card</strong> under the Analyse board to preview, copy, or download a slick PNG summary card with accuracies, eval graph &amp; badge counts.",
        "<strong>Rich Social Previews &amp; Profile Polish:</strong> Custom <code>og-preview.jpg</code> banner when sharing links, plus clean 2-row action buttons on player profiles.",
        "<strong>Opening Variations, Alien Gambit &amp; Paper Gambit:</strong> All 12 opening lessons now include named variations (<strong>Next Line →</strong>), plus a dedicated <strong>👽 Alien Gambit</strong> lesson (31 lessons total!) and the exact <strong>Paper Gambit</strong> (<code>1. f4 e5 2. Nf3!</code>) theory."
      ]
    },
    {
      ver: "v2.4.0",
      date: "Dec 27, 2026",
      kind: "feature",
      title: "Social Drop: Desktop Alerts, Following & Profile Notes!",
      items: [
        "<strong>Desktop Notifications:</strong> Toggle native browser push alerts in <strong>Settings → Play</strong> for challenges, friend requests, report updates, live games, and new notes.",
        "<strong>Following &amp; Live Game Alerts:</strong> Follow any player one-way and toggle the <strong>🔔</strong> bell to get alerted (and jump in to spectate!) whenever they start a live online match.",
        "<strong>Profile Notes (Likes &amp; Replies):</strong> Drop persistent Instagram-Notes-style posts on your profile. Followers get notified and can heart or reply inline.",
        "<strong>Smart Word-Boundary Censorship:</strong> Blocks standalone slurs &amp; swear words in notes, replies, bios, and chat — without flagging <code>knight</code>, <code>analysis</code>, <code>class</code>, or <code>pass</code>."
      ]
    },
    {
      ver: "v2.3.1",
      date: "Dec 27, 2026",
      kind: "feature",
      title: "New Bot: SuperFrog (100 Elo BM)!",
      items: [
        "<strong>SuperFrog (100 Elo BM):</strong> A smug tuxedo frog who charges <code>$6.92/mo</code> to unblur a <code>-0.12</code> inaccuracy and still can't fit rank 1 on screen. Beat him for free!"
      ]
    },
    {
      ver: "v2.3.0",
      date: "Dec 27, 2026",
      kind: "feature",
      title: "The Analyser Update: Live Sandbox Coach & Free Principles",
      items: [
        "<strong>Sandbox Move Ratings &amp; Coach:</strong> What-if lines in Analyse now get live move badges stamped on the board, full coach reactions, TTS voice, better-move arrows, and principle pills!",
        "<strong>Free Chess Principles ($0):</strong> Explains why your moves are Book/Good or Ass (center control, development, castling, early queen sorties, moving the same piece twice, flank pushes, open files, passed pawns) — zero Supercoach paywall."
      ]
    },
    {
      ver: "v2.2.0",
      date: "Dec 27, 2026",
      kind: "feature",
      title: "Link Chess.com & Lichess + Import Games!",
      items: [
        "<strong>Linked Accounts:</strong> Connect your <strong>Chess.com</strong> and <strong>Lichess</strong> usernames right on your Profile (badges also appear on your public profile!).",
        "<strong>1-Click Game Importer:</strong> Browse your recent Chess.com &amp; Lichess games inside your profile and hit <strong>Analyse</strong> to launch Stockfish 12 Game Review instantly.",
        "<strong>History Refresh Button:</strong> Hit <strong>↻ Refresh</strong> on Recent Games anytime to pull your latest PaperChess, Chess.com, and Lichess games."
      ]
    },
    {
      ver: "v2.1.0",
      date: "Dec 27, 2026",
      kind: "feature",
      title: "Limited-Time Event: 5 Temporary Bots!",
      items: [
        "<strong>Dr. Boom (1350 BM):</strong> Explosive chaos specialist — every pawn push comes with sparks.",
        "<strong>Drook (1700 FM):</strong> Wooden tree-rook guardian of the open file. I am Drook.",
        "<strong>Platinumman (2350 IM):</strong> Mirror-polished armored tactician with zero chill.",
        "<strong>Catman (2650 GM):</strong> Dark feline vigilante guarding the 8th rank.",
        "<strong>Jolly Paper (Current Year SGM):</strong> Auto-appears every December–January with Elo matching the current year!"
      ]
    },
    {
      ver: "v2.0.0",
      date: "Dec 27, 2026",
      kind: "feature",
      title: "Season 2: Identity, Rematch Scores & Safety",
      items: [
        "<strong>Emoji Flairs:</strong> Pick any emoji flair to display next to your name across PaperChess.",
        "<strong>Profile Banners:</strong> Choose from 7 gradient banners or upload a custom banner image.",
        "<strong>Rematch Series Scores:</strong> Live head-to-head scores (e.g. <code>2 – 1</code>) track automatically across rematches with automatic color swaps.",
        "<strong>Blocking &amp; Reporting:</strong> Block or report players right from their profile, with a full Admin Reports queue.",
        "<strong>Streamer Mode:</strong> Hide online chat, blur room codes, and censor opponent names in one toggle (Settings → Play).",
        "<strong>Title Tooltips:</strong> Hover over <code>BM</code>, <code>CM</code>, <code>FM</code>, <code>IM</code>, <code>GM</code>, <code>SGM</code>, <code>PM</code>, or <code>OWNER</code> to see what each title means.",
        "<strong>News &amp; Changelogs Tab:</strong> You're reading it! New drops light up a green unread dot."
      ]
    },
    {
      ver: "v1.5.0",
      date: "Dec 27, 2026",
      kind: "feature",
      title: "Live on Render, Chess960, Position Builder & Theme Codes",
      items: [
        "<strong>Custom Position Builder:</strong> Right-click any square in Pass &amp; Play → Custom to place pieces, pick turn, and set time control — plus free drag-and-drop.",
        "<strong>Chess960 (Fischer Random):</strong> Shuffle valid random back ranks with <code>[SetUp \"1\"]</code> PGN export into Analyse.",
        "<strong>Shareable Theme Codes:</strong> Copy &amp; apply <code>PC1-…</code> codes from Settings → Look or any player's profile.",
        "<strong>Profile Pictures &amp; Bios:</strong> 14 preset avatars + canvas-resized photo upload, custom bio, W/L/D bar, and <code>View More</code> on Recent Games.",
        "<strong>Levy Avatar Glow-Up &amp; Direct Challenge Fixes:</strong> Fixed Levy's hair, queued WebSocket challenges cleanly, and added global feedback toasts."
      ]
    },
    {
      ver: "v1.4.0",
      date: "Dec 26, 2026",
      kind: "update",
      title: "4 Animated Coaches, TTS Voices & Vs. Coach Mode",
      items: [
        "<strong>4 Coaches (1,500+ lines):</strong> Paper (head-bob), Shrimp (talking tabby-white cat), Levy Chessman, and Maggy Carl.",
        "<strong>Vs. Coach (Learn tab):</strong> Play your active coach across 4 difficulties with a live eval bar and move badges.",
        "<strong>Coach TTS:</strong> Browser Speech (free) or Local Neural Piper/Kokoro with spoken SAN humanizer.",
        "<strong>5-Tab Settings:</strong> Custom board colours, 3 SVG piece sets, custom RMB arrow colours, sound uploads, and renameable move badges."
      ]
    },
    {
      ver: "v1.3.0",
      date: "Dec 25, 2026",
      kind: "fix",
      title: "Brilliant Detection Fix, 13th Move Label & Friends",
      items: [
        "<strong>Fixed Brilliant (<code>!!</code>):</strong> Now properly detects piece sacrifice offers like <code>15. Rxh6</code>, <code>16. Ne4</code>, and Legal's Trap.",
        "<strong>Added Forced Move Label:</strong> Green right-arrow badge whenever only one legal move exists.",
        "<strong>Friends, Profiles, Spectating &amp; Saved Analyses:</strong> Live online matchmaking, room links, chat, and notifications bell."
      ]
    }
  ];

  let newsFilter = "all";
  function renderNewsView() {
    const box = document.getElementById("newsList");
    if (!box) return;
    localStorage.setItem("paperchess_last_news_ver", NEWS_VER);
    const dot = document.getElementById("newsUnreadDot");
    if (dot) dot.style.display = "none";
    document.querySelectorAll("#newsFilterPills [data-newsfilter]").forEach(b => b.classList.toggle("active", b.dataset.newsfilter === newsFilter));
    const list = NEWS_ENTRIES.filter(e => newsFilter === "all" || e.kind === newsFilter);
    if (!list.length) {
      box.innerHTML = `<div class="news-card"><div style="color:var(--text-muted);font-size:13px;">No entries in this category yet.</div></div>`;
      return;
    }
    box.innerHTML = list.map(e => `
      <article class="news-card">
        <div class="news-card-head">
          <div style="display:flex;align-items:center;gap:8px;">
            <span class="news-ver">${e.ver}</span>
            <span class="utag ${e.kind === "feature" ? "green" : e.kind === "fix" ? "red" : "blue"}">${e.kind.toUpperCase()}</span>
          </div>
          <span style="font-size:11.5px;color:var(--text-muted);">${e.date}</span>
        </div>
        <h3>${e.title}</h3>
        <ul class="news-items">${e.items.map(i => `<li>${i}</li>`).join("")}</ul>
      </article>
    `).join("");
  }
  document.querySelectorAll("#newsFilterPills [data-newsfilter]").forEach(btn => {
    btn.addEventListener("click", () => { newsFilter = btn.dataset.newsfilter; renderNewsView(); });
  });
  document.querySelectorAll("#newsPageTabs [data-newspage]").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("#newsPageTabs [data-newspage]").forEach(b => b.classList.toggle("active", b === btn));
      const isBug = btn.dataset.newspage === "bugs";
      document.getElementById("newsPageChangelogs").style.display = isBug ? "none" : "block";
      document.getElementById("newsPageBugs").style.display = isBug ? "block" : "none";
      if (isBug) {
        const cInp = document.getElementById("bugContactInput");
        const u = typeof AuthApp !== "undefined" ? AuthApp.getUser() : null;
        if (cInp && !cInp.value.trim() && u?.username) cInp.value = u.username;
      }
    });
  });
  document.getElementById("formBugReport")?.addEventListener("submit", async e => {
    e.preventDefault();
    const btn = document.getElementById("btnSubmitBug");
    const msg = document.getElementById("bugReportMsg");
    const title = document.getElementById("bugTitleInput").value.trim();
    const category = document.getElementById("bugCategorySelect").value;
    const contact = document.getElementById("bugContactInput").value.trim();
    const details = document.getElementById("bugDetailsInput").value.trim();
    if (btn) { btn.disabled = true; btn.textContent = "Sending…"; }
    msg.textContent = "";
    try {
      const res = await fetch("/api/bugs", {
        method: "POST",
        credentials: "same-origin",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, contact, details })
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      msg.style.color = "var(--green-bright)";
      msg.textContent = "✓ Bug report sent straight to Paper! Thanks for helping polish PaperChess.";
      document.getElementById("bugTitleInput").value = "";
      document.getElementById("bugDetailsInput").value = "";
      if (typeof showGlobalToast === "function") showGlobalToast("🐞 Bug report sent!", "ok");
    } catch (err) {
      msg.style.color = "#fca5a5";
      msg.textContent = err.message;
    } finally {
      if (btn) { btn.disabled = false; btn.textContent = "Send Bug Report"; }
    }
  });
  if (localStorage.getItem("paperchess_last_news_ver") !== NEWS_VER) {
    const dot = document.getElementById("newsUnreadDot");
    if (dot) dot.style.display = "block";
  }

  const VIEW_TO_PATH = {
    home: "/home",
    bots: "/play",
    analyze: "/analyse",
    puzzles: "/puzzles",
    learn: "/learn",
    chess: "/chess",
    minigames: "/minigames",
    news: "/news",
    download: "/download"
  };
  const PATH_TO_VIEW = {
    "/home": "home",
    "/play": "bots",
    "/analyse": "analyze",
    "/analyze": "analyze",
    "/puzzles": "puzzles",
    "/learn": "learn",
    "/chess": "chess",
    "/minigames": "minigames",
    "/news": "news",
    "/download": "download"
  };
  const VIEW_TITLES = {
    home: "Home",
    bots: "Play",
    analyze: "Analyse",
    puzzles: "Puzzles",
    learn: "Learn",
    chess: "Chess",
    minigames: "Mini Games",
    news: "News",
    download: "Download"
  };
  function getViewFromPath(pathname = location.pathname) {
    const clean = String(pathname || "/").toLowerCase().replace(/\/+$/, "") || "/";
    return PATH_TO_VIEW[clean] || null;
  }

  window.switchView = function (id, opts = {}) {
    if (!VIEW_TO_PATH[id]) return;
    if (currentView !== id && typeof CoachTTS !== "undefined") CoachTTS.stop?.();
    currentView = id;
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.view === id));
    document.querySelectorAll(".view").forEach(v => v.classList.toggle("active", v.id === `view-${id}`));
    document.querySelectorAll("[data-msb-view]").forEach(b => b.classList.toggle("active", b.dataset.msbView === id));
    document.title = `PaperChess — ${VIEW_TITLES[id] || "Analyse"} · PaperPurr Studios`;

    if (!opts.skipHistory && window.history && typeof window.history.pushState === "function") {
      const targetPath = VIEW_TO_PATH[id];
      const nextUrl = targetPath + (opts.preserveSearch ? location.search : "");
      const curUrl = location.pathname + location.search;
      if (opts.replace) {
        if (curUrl !== nextUrl) window.history.replaceState({ view: id }, "", nextUrl);
      } else if (location.pathname !== targetPath || (!opts.preserveSearch && location.search)) {
        window.history.pushState({ view: id }, "", nextUrl);
      }
    }

    if (id === "home") window.HomeApp?.render?.();
    if (id === "minigames") window.MiniGamesApp?.render?.();
    if (id === "download") window.DownloadApp?.render?.();
    if (id === "bots" && typeof BotsGame !== "undefined") BotsGame.ensureInit();
    if (id === "puzzles" && typeof PuzzlesApp !== "undefined") PuzzlesApp.ensureInit();
    if (id === "learn" && typeof LearnApp !== "undefined") LearnApp.ensureInit();
    if (id === "chess" && typeof LearnApp !== "undefined") { LearnApp.ensureInit(); LearnApp.renderChessHub?.(); }
    if (id === "news") renderNewsView();
  };

  window.addEventListener("popstate", () => {
    const target = getViewFromPath(location.pathname) || (typeof getSavedStartPage === "function" ? getSavedStartPage() : "analyze");
    window.switchView(target, { skipHistory: true });
  });

  document.querySelectorAll(".nav-tab").forEach(btn => {
    btn.addEventListener("click", () => switchView(btn.dataset.view));
  });

  document.querySelectorAll(".side-tab").forEach(btn => {
    btn.addEventListener("click", () => {
      document.querySelectorAll(".side-tab").forEach(t => t.classList.toggle("active", t === btn));
      document.querySelectorAll(".side-pane").forEach(p => p.classList.toggle("active", p.id === `pane-${btn.dataset.side}`));
    });
  });

  document.getElementById("btnSound").addEventListener("click", e => {
    const on = Sound.toggle();
    e.currentTarget.classList.toggle("on", on);
  });

  document.getElementById("btnFlip").addEventListener("click", () => {
    flipped = !flipped;
    updateSquareCoords();
    if (game) { renderPlayers(); goToPly(currentPly, false, false, true); }
    else analyzeAnnots.render();
  });

  document.getElementById("btnStart").addEventListener("click", () => { stopAutoPlay(); goToPly(0, false); });
  document.getElementById("btnBack").addEventListener("click", () => { stopAutoPlay(); goToPly(currentPly - 1, true); });
  document.getElementById("btnNext").addEventListener("click", () => { stopAutoPlay(); goToPly(currentPly + 1, true); });
  document.getElementById("btnEnd").addEventListener("click", () => { stopAutoPlay(); goToPly(game.moves.length, true); });
  document.getElementById("btnPlay").addEventListener("click", toggleAutoPlay);
  document.getElementById("btnReplayFx").addEventListener("click", () => goToPly(currentPly, true, true));

  /* ───── Shareable Game Review PNG Card Generator (Zero Libraries!) ───── */
  function renderReviewCardCanvas() {
    const cv = document.getElementById("reviewCardCanvas");
    if (!cv || !game) return false;
    const ctx = cv.getContext("2d");
    const W = cv.width, H = cv.height;
    const rr = (x, y, w, h, r) => {
      ctx.beginPath();
      ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
      ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
      ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
    };

    // Dark obsidian gradient background with subtle green/purple glows
    const bg = ctx.createLinearGradient(0, 0, W, H);
    bg.addColorStop(0, "#0b0d11"); bg.addColorStop(1, "#141820");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    const g1 = ctx.createRadialGradient(140, 80, 20, 140, 80, 420);
    g1.addColorStop(0, "rgba(34,197,94,0.22)"); g1.addColorStop(1, "rgba(34,197,94,0)");
    ctx.fillStyle = g1; ctx.fillRect(0, 0, W, H);
    const g2 = ctx.createRadialGradient(960, 560, 20, 960, 560, 380);
    g2.addColorStop(0, "rgba(124,58,237,0.18)"); g2.addColorStop(1, "rgba(124,58,237,0)");
    ctx.fillStyle = g2; ctx.fillRect(0, 0, W, H);

    // Outer frame
    rr(24, 24, W - 48, H - 48, 22);
    ctx.strokeStyle = "rgba(255,255,255,0.09)"; ctx.lineWidth = 2; ctx.stroke();

    // Header brand
    rr(54, 48, 44, 44, 11);
    ctx.fillStyle = "rgba(34,197,94,0.16)"; ctx.fill();
    ctx.strokeStyle = "rgba(74,222,128,0.55)"; ctx.lineWidth = 1.8; ctx.stroke();
    ctx.fillStyle = "#4ade80"; ctx.font = "900 22px system-ui, sans-serif"; ctx.textAlign = "center"; ctx.fillText("♛", 76, 78);

    ctx.textAlign = "left";
    ctx.fillStyle = "#f8fafc"; ctx.font = "900 28px system-ui, sans-serif"; ctx.fillText("Paper", 112, 74);
    const pw = ctx.measureText("Paper").width;
    ctx.fillStyle = "#4ade80"; ctx.fillText("Chess", 112 + pw, 74);
    ctx.fillStyle = "#94a3b8"; ctx.font = "700 12px system-ui, sans-serif"; ctx.fillText("GAME REVIEW  ·  PAPERPURR STUDIOS", 112, 93);

    const resTxt = game.headers.Result && game.headers.Result !== "*" ? game.headers.Result : "REVIEW";
    rr(W - 190, 52, 134, 38, 19);
    ctx.fillStyle = "rgba(34,197,94,0.14)"; ctx.fill();
    ctx.strokeStyle = "rgba(74,222,128,0.5)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.fillStyle = "#86efac"; ctx.font = "900 16px system-ui, sans-serif"; ctx.textAlign = "center";
    ctx.fillText(resTxt, W - 123, 77);

    // Opening pill
    const opTxt = `${game.opening?.eco ? game.opening.eco + " · " : ""}${game.opening?.name || "Chess Game"} · ${game.moves.length} ply`;
    ctx.textAlign = "left";
    ctx.fillStyle = "#cbd5e1"; ctx.font = "700 17px system-ui, sans-serif";
    ctx.fillText(opTxt.slice(0, 72), 54, 132);

    // Player cards (White & Black)
    const s = game.summary;
    const drawPlayerCard = (x, label, name, acc, elo, isWhite) => {
      rr(x, 156, 474, 138, 16);
      ctx.fillStyle = "rgba(255,255,255,0.045)"; ctx.fill();
      ctx.strokeStyle = isWhite ? "rgba(226,232,240,0.22)" : "rgba(148,163,184,0.18)"; ctx.lineWidth = 1.5; ctx.stroke();
      rr(x + 22, 182, 46, 46, 12);
      ctx.fillStyle = isWhite ? "#f1f5f9" : "#1e293b"; ctx.fill();
      ctx.fillStyle = isWhite ? "#0f172a" : "#f8fafc"; ctx.font = "900 22px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(label, x + 45, 213);
      ctx.textAlign = "left";
      ctx.fillStyle = "#f8fafc"; ctx.font = "800 24px system-ui, sans-serif";
      ctx.fillText(String(name || (isWhite ? "White" : "Black")).slice(0, 20), x + 82, 208);
      ctx.fillStyle = "#94a3b8"; ctx.font = "700 15px system-ui, sans-serif";
      ctx.fillText(`Est. Elo ${elo}`, x + 82, 232);
      ctx.fillStyle = acc >= 80 ? "#4ade80" : acc >= 65 ? "#facc15" : "#fb923c";
      ctx.font = "900 44px system-ui, sans-serif"; ctx.textAlign = "right";
      ctx.fillText(`${acc.toFixed(1)}%`, x + 450, 224);
      ctx.fillStyle = "#94a3b8"; ctx.font = "700 12px system-ui, sans-serif";
      ctx.fillText("ACCURACY", x + 450, 246);
    };
    drawPlayerCard(54, "W", game.headers.White, s.accW, s.eloW, true);
    drawPlayerCard(552, "B", game.headers.Black, s.accB, s.eloB, false);

    // Eval graph sparkline
    const gx = 54, gy = 318, gw = W - 108, gh = 112;
    rr(gx, gy, gw, gh, 14);
    ctx.fillStyle = "#0a0c10"; ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.08)"; ctx.lineWidth = 1.5; ctx.stroke();
    ctx.strokeStyle = "rgba(255,255,255,0.16)"; ctx.setLineDash([5, 5]);
    ctx.beginPath(); ctx.moveTo(gx + 16, gy + gh / 2); ctx.lineTo(gx + gw - 16, gy + gh / 2); ctx.stroke();
    ctx.setLineDash([]);
    if (game.moves.length > 0) {
      const pts = game.moves.map((m, i) => {
        const clamped = Math.max(-700, Math.min(700, m.evalWhite || 0));
        const x = gx + 16 + ((i + 1) / Math.max(1, game.moves.length)) * (gw - 32);
        const y = gy + gh / 2 - (clamped / 700) * (gh * 0.42);
        return [x, y];
      });
      ctx.beginPath(); ctx.moveTo(gx + 16, gy + gh / 2);
      pts.forEach(([x, y]) => ctx.lineTo(x, y));
      ctx.strokeStyle = "#4ade80"; ctx.lineWidth = 3; ctx.stroke();
      ctx.lineTo(pts[pts.length - 1][0], gy + gh / 2);
      ctx.lineTo(gx + 16, gy + gh / 2); ctx.closePath();
      ctx.fillStyle = "rgba(74,222,128,0.16)"; ctx.fill();
    }

    // Badge breakdown pills
    const keys = [
      { k: "brilliant", lbl: "Brilliant", col: "#26c2a3", sym: "!!" },
      { k: "great",     lbl: "Great",     col: "#3b82f6", sym: "!" },
      { k: "best",      lbl: "Best",      col: "#22c55e", sym: "★" },
      { k: "inaccuracy",lbl: "Inacc.",    col: "#facc15", sym: "?!" },
      { k: "mistake",   lbl: "Mistake",   col: "#fb923c", sym: "?" },
      { k: "blunder",   lbl: "Blunder",   col: "#ef4444", sym: "??" }
    ];
    const bw = (W - 108 - 5 * 10) / 6;
    keys.forEach((it, idx) => {
      const bx = 54 + idx * (bw + 10), by = 452;
      rr(bx, by, bw, 92, 14);
      ctx.fillStyle = "rgba(255,255,255,0.035)"; ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.09)"; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.fillStyle = it.col; ctx.font = "900 18px system-ui, sans-serif"; ctx.textAlign = "center";
      ctx.fillText(`${it.sym} ${it.lbl}`, bx + bw / 2, by + 32);
      ctx.fillStyle = "#f8fafc"; ctx.font = "800 22px system-ui, sans-serif";
      const cw = s.counts.w[it.k] || 0, cb = s.counts.b[it.k] || 0;
      ctx.fillText(`${cw}  /  ${cb}`, bx + bw / 2, by + 68);
    });

    // Footer
    ctx.textAlign = "left";
    ctx.fillStyle = "#64748b"; ctx.font = "700 15px system-ui, sans-serif";
    ctx.fillText("paperchess.onrender.com  ·  $0.00 Free Forever (No Paywall)", 54, H - 50);
    ctx.textAlign = "right";
    ctx.fillStyle = "#4ade80"; ctx.font = "800 15px system-ui, sans-serif";
    ctx.fillText(`Engine: ${game.engine || "Stockfish 12"}`, W - 54, H - 50);
    return true;
  }

  document.getElementById("btnReviewCard")?.addEventListener("click", () => {
    if (!game) { showGlobalToast("Analyse a game first!", "err"); return; }
    if (!renderReviewCardCanvas()) return;
    document.getElementById("reviewCardModal")?.classList.add("open");
  });
  document.getElementById("btnCloseReviewCard")?.addEventListener("click", () => document.getElementById("reviewCardModal")?.classList.remove("open"));
  document.getElementById("reviewCardModal")?.addEventListener("click", e => { if (e.target.id === "reviewCardModal") e.target.classList.remove("open"); });
  document.getElementById("btnDownloadCardPng")?.addEventListener("click", () => {
    const cv = document.getElementById("reviewCardCanvas");
    if (!cv || !game) return;
    const a = document.createElement("a");
    const slug = `${(game.headers.White || "White").replace(/\W+/g, "")}_vs_${(game.headers.Black || "Black").replace(/\W+/g, "")}`;
    a.download = `PaperChess_${slug}.png`;
    a.href = cv.toDataURL("image/png");
    a.click();
    showGlobalToast("Review card PNG downloaded!", "ok");
  });
  document.getElementById("btnCopyCardImg")?.addEventListener("click", async () => {
    const cv = document.getElementById("reviewCardCanvas");
    if (!cv) return;
    try {
      const blob = await new Promise(res => cv.toBlob(res, "image/png"));
      if (blob && navigator.clipboard && window.ClipboardItem) {
        await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
        showGlobalToast("Image copied — paste straight into DMs!", "ok");
      } else {
        showGlobalToast("Browser doesn't allow image copy — hit Download PNG!", "err");
      }
    } catch {
      showGlobalToast("Couldn't copy image — hit Download PNG!", "err");
    }
  });

  document.getElementById("btnAnalyzePgn").addEventListener("click", () => {
    const raw = document.getElementById("pgnInput").value.trim();
    if (!raw) return;
    loadAndAnalyze(raw, null);
  });

  document.getElementById("btnLoadCurrentPgn").addEventListener("click", () => loadAndAnalyze(PRESETS[0].pgn, PRESETS[0]));

  document.getElementById("engineSelect").addEventListener("change", async e => {
    const mode = e.target.value;
    await EngineHub.ensureEngine(mode);
    if (game) loadAndAnalyze(game.pgn, null);
  });

  document.getElementById("depthSelect").addEventListener("change", () => {
    if (game && EngineHub.isWasmReady()) loadAndAnalyze(game.pgn, null);
  });

  document.getElementById("evalSpark").addEventListener("click", e => {
    if (!game) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const frac = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
    stopAutoPlay();
    goToPly(Math.round(frac * game.moves.length), true);
  });

  // Populate Sample Preset buttons
  const presetGrid = document.getElementById("presetGrid");
  PRESETS.forEach(p => {
    const btn = document.createElement("button");
    btn.className = "preset-btn";
    btn.innerHTML = `<strong>${p.label}</strong><span>${p.sub}</span>`;
    btn.addEventListener("click", () => loadAndAnalyze(p.pgn, p));
    presetGrid.appendChild(btn);
  });

  // Special Badge 3-step FX test buttons
  document.querySelectorAll("[data-fx]").forEach(btn => {
    btn.addEventListener("click", () => {
      clearFxLayer();
      const target = currentPly > 0 ? game.moves[currentPly - 1] : { tr: 3, tc: 4 };
      playSpecialBadgeFx(target.tr, target.tc, btn.dataset.fx, true);
    });
  });

  // King End-of-Game FX preview button
  document.getElementById("btnPreviewEnd")?.addEventListener("click", () => {
    if (!game) return;
    clearFxLayer();
    const state = currentPly > 0 ? game.moves[currentPly - 1].nextState : (game.startState || createStartState());
    const [kind, word] = document.getElementById("endReasonSelect").value.split(":");
    if (kind === "draw") triggerEndingAnimation({ kind: "draw", reason: word }, state.board, true);
    else if (kind === "win") triggerEndingAnimation({ kind: "preview-win", word }, state.board, true);
    else triggerEndingAnimation({ kind: "preview-lose", word }, state.board, true);
  });

  // Keyboard shortcuts (Analyze view only so typing/playing bots stays clean)
  window.addEventListener("keydown", e => {
    if (["TEXTAREA", "INPUT", "SELECT"].includes(e.target.tagName)) return;
    if (currentView !== "analyze") return;
    if (e.key === "ArrowLeft")  { e.preventDefault(); stopAutoPlay(); goToPly(currentPly - 1, true); }
    if (e.key === "ArrowRight") { e.preventDefault(); stopAutoPlay(); goToPly(currentPly + 1, true); }
    if (e.key === "Home")       { e.preventDefault(); stopAutoPlay(); goToPly(0, false); }
    if (e.key === "End")        { e.preventDefault(); stopAutoPlay(); goToPly(game ? game.moves.length : 0, true); }
    if (e.key === " ")          { e.preventDefault(); toggleAutoPlay(); }
    if (e.key.toLowerCase() === "f") { document.getElementById("btnFlip").click(); }
  });

  /* ══════════════════════════════════════════════════════════════
     10. PLAY VS. BOTS (Exact 12-Bot Roster, Drag & Drop, Promotion, Chat)
     ══════════════════════════════════════════════════════════════ */
  const CPU_ELO_KEY = "paperchess_cpu_elo";
  function cpuStrengthTier(elo) {
    if (elo < 450) return "Beginner";
    if (elo < 850) return "Novice";
    if (elo < 1200) return "Casual";
    if (elo < 1600) return "Intermediate";
    if (elo < 2000) return "Club";
    if (elo < 2400) return "Expert";
    if (elo < 2800) return "Master";
    if (elo < 3150) return "Super GM";
    return "Engine";
  }

  function calibrateCpuBot(bot, rawElo) {
    const elo = Math.max(100, Math.min(3500, Math.round((Number(rawElo) || 1200) / 1) ));
    bot.elo = elo;
    // Scale Stockfish depth smoothly 1..14
    if (elo <= 300) bot.sfDepth = 1;
    else if (elo <= 550) bot.sfDepth = 2;
    else if (elo <= 800) bot.sfDepth = 3;
    else if (elo <= 1050) bot.sfDepth = 4;
    else if (elo <= 1350) bot.sfDepth = 5;
    else if (elo <= 1650) bot.sfDepth = 6;
    else if (elo <= 1950) bot.sfDepth = 7;
    else if (elo <= 2200) bot.sfDepth = 8;
    else if (elo <= 2450) bot.sfDepth = 9;
    else if (elo <= 2700) bot.sfDepth = 10;
    else if (elo <= 2900) bot.sfDepth = 11;
    else if (elo <= 3100) bot.sfDepth = 12;
    else if (elo <= 3300) bot.sfDepth = 13;
    else bot.sfDepth = 14;

    bot.jsDepth = elo >= 1100 ? 2 : 1;

    // Smooth blunder/random curve across 100..3500
    if (elo >= 1100) {
      bot.randomChance = 0;
    } else {
      bot.randomChance = Math.max(0, Math.min(0.82, ((1100 - elo) / 1000) * 0.78));
    }

    if (elo >= 3100) bot.blunderCp = 0;
    else if (elo >= 2500) bot.blunderCp = Math.round(((3100 - elo) / 600) * 20);
    else if (elo >= 1800) bot.blunderCp = Math.round(20 + ((2500 - elo) / 700) * 55);
    else if (elo >= 1000) bot.blunderCp = Math.round(75 + ((1800 - elo) / 800) * 115);
    else bot.blunderCp = Math.round(190 + ((1000 - elo) / 900) * 760);

    bot.bio = `Custom Elo opponent tuned to ${elo} (${cpuStrengthTier(elo)}).`;
    return elo;
  }

  const savedCpuElo = (() => {
    try { return Number(localStorage.getItem(CPU_ELO_KEY)) || 1200; } catch { return 1200; }
  })();

  const BOT_ROSTER = [
    // Custom Elo CPU
    {
      id: "cpu", tier: "Custom", name: "CPU", title: "", elo: 1200, avatar: "⚙️",
      bio: "Custom Elo opponent tuned to 1200 (Intermediate).",
      sfDepth: 5, jsDepth: 2, randomChance: 0, blunderCp: 160, isCustom: true,
      quotes: {
        start: ["CPU online. Elo calibrated.", "Adjust my rating anytime. Ready when you are."],
        move: ["Calculating…", "Processing response.", "Evaluation updated.", "Playing to my rating."],
        capture: ["Material acquired.", "Piece captured."],
        win: ["Game complete. Try lowering my Elo or hit rematch.", "CPU victory logged."],
        lose: ["Well played. Try bumping my Elo up a notch.", "Defeated. Recalibration recommended."],
        draw: ["Draw recorded. Evenly matched."]
      }
    },
    // Beginner
    {
      id: "bezkitty", tier: "Beginner", name: "Bezkitty", title: "", elo: 5000, eloDisplay: "1", avatar: "🐱",
      bio: "Just a harmless tiny 1-Elo kitten. Definitely not a trap.",
      sfDepth: 14, jsDepth: 2, blunderCp: 0,
      quotes: {
        start: [
          "mew~ I'm only 1 Elo, be gentle okay? :3",
          "hi!! I just learned how the horsie moves! *sees mate in 24*",
          "pls go easy on me, I'm just a lil kitty~",
          "oops I accidentally set my Elo to 1… anyway, your move.",
          "do you want to play? I promise I won't bite. maybe.",
          "purr purr~ free win right here! (for me.)"
        ],
        move: [
          "oops did I push a good square? :3",
          "mew~ is that a forced win? teehee!",
          "just tapping random buttons with my little paws (+6.4).",
          "oh! the shiny glowy thing on your king looks pretty.",
          "totally guessing! *zero centipawn loss*",
          "my tummy hurts from eating your center.",
          "is checkmate the one where you cry?",
          "just a sleepy 1-Elo kitten sliding a rook~",
          "wait I thought the bishop moved like that? oops it traps your queen.",
          "purr~ your evaluation bar looks cold down there.",
          "la la la, nothing scary happening at all :3",
          "oops, slipped! accidentally refuted your entire opening.",
          "I don't even know what depth 14 means~",
          "nice try hooman! *swats your counterplay off the table*",
          "meow. (translation: mate in 11.)",
          "are we winning yet? oh, I was already winning on move 4."
        ],
        capture: [
          "ooh shiny!! mine now~",
          "mew! was that your queen? it looked delicious!",
          "just nibbled a tiny piece! teehee!",
          "free treat for a 1-Elo kitty :3",
          "oops, my paw knocked that right off the board!",
          "snacc acquired! purr~",
          "don't be sad, you have other pieces… well, fewer now.",
          "yoink! tiny kitten reflexes!",
          "tastes like +8.5!"
        ],
        win: [
          "yay!! I won my very first game!! (ignore the 5000 Elo)",
          "mew~ told you I was just learning! GG :3",
          "oops I accidentally checkmated you! sorry!!",
          "that was fun! tell Papermaster I said hi from the top.",
          "1 Elo > 4367 Elo. math is easy~",
          "purr~ don't cry, even Fisherman loses to me!",
          "GG! maybe try Shrimp next time? she's actually nice!"
        ],
        lose: [
          "WAIT—how did you beat 5000 Elo?! I mean… oh no, poor 1-Elo me!",
          "HISS! Okay, fine, you actually broke the simulation.",
          "Meow… take your crown. Nobody will believe you beat Bezkitty.",
          "Impossible. I dropped my catnip! GG, legend.",
          "My cover is blown… respect, human.",
          "Well played. Screenshot this before I delete the PGN.",
          "Okay you're officially banned from calling me cute."
        ],
        draw: [
          "mew?! A draw against me?! Go buy ten lottery tickets!",
          "Wait… you held 0.00 against a '1-Elo' kitten?! Respect.",
          "Half a point?! My whiskers are literally trembling.",
          "GG! Not even Papermaster usually survives that long."
        ]
      }
    },
    {
      id: "superfrog", tier: "Beginner", name: "SuperFrog", title: "BM", titleClass: "bm", elo: 100, eloDisplay: "100", avatar: "🐸",
      bio: "Charges $6.92/mo to unblur a -0.12 inaccuracy. Couldn't fit rank 1 on screen.",
      sfDepth: 1, jsDepth: 0, randomChance: 0.78, blunderCp: 850,
      quotes: {
        start: [
          "Welcome! Unlock Supercoach for $6.92/mo to see my opening.",
          "Hold on, my fireworks banner pushed rank 1 off my screen."
        ],
        move: [
          "Your move is inaccuracy.",
          "I spotted a broken principle here. Pay $6.92/mo to see which one.",
          "Blurring my own pieces for premium vibes.",
          "Deep Review says I'm winning (do not check the eval bar)."
        ],
        capture: [
          "I took that piece at 100% accuracy (actually 24.3%).",
          "Free capture — unlock Explain to know why."
        ],
        win: [
          "100% accuracy! ( box below says 61.2% )",
          "Save 51% today on losing to a 100 Elo frog!"
        ],
        lose: [
          "Okay, I lost. Unlock Supercoach to see my excuse.",
          "My countdown timer expired before rank 1 loaded."
        ],
        draw: [
          "0.00 — principle blurred."
        ]
      }
    },
    {
      id: "shrimp", tier: "Beginner", name: "Shrimp", title: "", elo: 250, avatar: "🦐",
      bio: "Pure chaos, random blunders, accidental tactics.",
      sfDepth: 1, jsDepth: 1, randomChance: 0.72, blunderCp: 900,
      quotes: {
        start: ["I ate my bishop earlier.", "blub blub ready to lose?", "which one moves like a shrimp?"],
        move: ["ooh shiny square", "oops meant to push that one", "is that legal? nice.", "just vibing"],
        capture: ["YOINK!!", "wait that was free??", "nom nom"],
        win: ["WAIT I WON?! mom get the camera", "pure skill (no idea what happened)"],
        lose: ["fair. I was distracted by algae.", "gg I still have my king in my heart"],
        draw: ["we're both shrimps now"]
      }
    },
    {
      id: "paper", tier: "Beginner", name: "Paper", title: "", elo: 400, avatar: "📄",
      bio: "The founder himself — plays Bird's Opening, wild rook sacs, and hopes Shrimp isn't watching.",
      sfDepth: 2, jsDepth: 1, randomChance: 0.48, blunderCp: 560,
      book: { w: ["f2f4", "e2e4", "d1h5"], b: ["e7e5", "f7f6"] },
      quotes: {
        start: ["I built this entire website, surely I can win at 400.", "Hold on, Shrimp is sitting on my keyboard."],
        move: ["Wait—did I just hang my rook?", "Trust the process, this is a Brilliant.", "Okay don't laugh, this looks cool.", "I swear I saw mate in 19…"],
        capture: ["OH FREEBIE!!", "Screenshot that, clip it!", "YOINK!"],
        win: ["GG! I knew creating my own site would pay off.", "Paper beats everything!"],
        lose: ["Doesn't count, I was fixing a CSS bug.", "Bro I literally flagged one move before Qxf7#…"],
        draw: ["Draw? I'll take it, at least I didn't blunder f6."]
      }
    },
    {
      id: "joe", tier: "Beginner", name: "Joe", title: "", elo: 500, avatar: "☕",
      bio: "Casual beginner, hangs pieces occasionally.",
      sfDepth: 2, jsDepth: 1, randomChance: 0.34, blunderCp: 420,
      quotes: {
        start: ["Hey! Just playing between coffee breaks.", "I promise I won't hang my queen... probably."],
        move: ["Looks decent enough to me.", "I learned this on a YouTube Short.", "Hmm, hope I didn't miss anything."],
        capture: ["Ooh, freebie?", "I'll take that!"],
        win: ["Whoa, nice game! Wanna go again?", "Beginner's luck struck twice!"],
        lose: ["Ah, there goes my piece again. GG!", "Good game! I definitely missed something."],
        draw: ["A draw? I'll happily take it!"]
      }
    },
    {
      id: "bord", tier: "Intermediate", name: "Bord", title: "", elo: 750, avatar: "🐦",
      bio: "Bird's Opening lover (1. f4), slightly wild.",
      sfDepth: 3, jsDepth: 1, randomChance: 0.18, blunderCp: 260,
      book: { w: ["f2f4", "g1f3", "e2e3"], b: ["f7f5", "g8f6", "e7e6"] },
      quotes: {
        start: ["CAW! Prepare for the Bird's Opening.", "1. f4 is peak chess. Don't look it up."],
        move: ["Flap flap, f-file control!", "A bit wild? That's the Bird life.", "My wings tell me this is good."],
        capture: ["SWOOP!", "Pecked that piece right off!"],
        win: ["The Bird flies supreme! GG!", "1. f4 claims another victim."],
        lose: ["My feathers are ruffled... GG.", "Okay fine, maybe my king was airy."],
        draw: ["Truce in the sky. Draw!"]
      }
    },
    // Intermediate
    {
      id: "jonathan", tier: "Intermediate", name: "Jonathan", title: "", elo: 1000, avatar: "📘",
      bio: "Zero hair drag, 100% aerodynamic 1000 Elo calculation.",
      sfDepth: 4, jsDepth: 1, randomChance: 0.08, blunderCp: 140,
      quotes: {
        start: ["Let's play a clean, principled game.", "Control the centre, develop pieces, castle early."],
        move: ["Solid developing move.", "Keeping things simple and safe.", "Looking for a clean tactic here."],
        capture: ["Clean tactic, I'll take that.", "Looks like you left that hanging."],
        win: ["Solid game! Let's check the analysis.", "GG — fundamentals paid off."],
        lose: ["Well played! You out-calculated me.", "Good game, I need to review that middlegame."],
        draw: ["Fair, balanced game. Well played!"]
      }
    },
    {
      id: "alien", tier: "Intermediate", name: "Alien", title: "", elo: 1500, avatar: "👽",
      bio: "Witty Alien — hunts for the Alien Gambit vs. Caro-Kann and shameless sacrifices.",
      sfDepth: 5, jsDepth: 2, tacticalBias: true, blunderCp: 95,
      seqBook: [
        { after: [], uci: "e2e4", chance: 0.92 },
        { after: ["e4"], uci: "c7c6", chance: 0.92 },
        { after: ["e4", "c6"], uci: "d2d4", chance: 0.95 },
        { after: ["e4", "c6", "d4"], uci: "d7d5", chance: 0.95 },
        { after: ["e4", "c6", "d4", "d5"], uci: "b1c3", chance: 0.95 },
        { after: ["e4", "c6", "d4", "d5", "Nc3"], uci: "d5e4", chance: 0.95 },
        { after: ["e4", "c6", "d4", "d5", "Nc3", "dxe4"], uci: "c3e4", chance: 0.95 },
        { after: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4"], uci: "g8f6", chance: 0.92 },
        { after: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Nf6"], uci: "e4g5", chance: 0.98 },
        { after: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Nf6", "Ng5", "h6"], uci: "g5f7", chance: 1.0 },
        { after: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Nd7"], uci: "e4g5", chance: 0.95 },
        { after: ["e4", "c6", "d4", "d5", "Nc3", "dxe4", "Nxe4", "Nd7", "Ng5", "Ngf6"], uci: "g5f7", chance: 1.0 }
      ],
      quotes: {
        start: ["Material is a human illusion.", "Initiating chaotic sacrifice protocol.", "Play the Caro-Kann. I dare you."],
        move: ["Do you feel that tension? !?", "Calculators hate this one trick.", "Your king looks lonely."],
        capture: ["Sacrifice? Or theft? Both.", "Chaos acquired!!"],
        win: ["The tactic worked. Humanity trembles.", "Your board never stood a chance."],
        lose: ["You refuted the chaos. Respect.", "Interesting defence, earthling. GG."],
        draw: ["Stalemate? Even the cosmos paused."]
      }
    },
    {
      id: "secret_hero", tier: "Advanced", name: "Secret Hero", title: "IM", titleClass: "im", elo: 2000, avatar: "🦇",
      bio: "A shadowy vigilante in a Batman suit (Gotham vibe)—sharp, theatrical, punishing mistakes.",
      sfDepth: 7, jsDepth: 2, blunderCp: 45,
      quotes: {
        start: ["The night watches the board.", "Make one mistake, and the shadows answer."],
        move: ["Precision from the rooftops.", "Justice moves silently.", "You didn't see that line coming."],
        capture: ["Mistakes have consequences in Gotham.", "Removed from the board."],
        win: ["The board is safe once more.", "Vengeance... in checkmate."],
        lose: ["A worthy rival steps out of the dark.", "You beat the vigilante. Well played."],
        draw: ["A quiet truce over Gotham tonight."]
      }
    },
    // Advanced
    {
      id: "chatgpt", tier: "Advanced", name: "ChessGPT", title: "GM", titleClass: "gm", elo: 2750, avatar: "🤖",
      bio: "Unpredictable, pulls out weird gambits (like 1. a5) and bizarre strong lines.",
      sfDepth: 10, jsDepth: 2, blunderCp: 12,
      book: { w: ["a2a4", "h2h4", "b2b4", "f2f4"], b: ["a7a5", "h7h5", "b7b5"] },
      quotes: {
        start: ["Sure! Let's play a completely normal opening like 1... a5.", "Certainly—here's a bizarre line that somehow works."],
        move: ["Statistically weird, strategically devastating.", "As an AI, I simply vibe on the a-file.", "Wait—this line actually has a +0.4 eval."],
        capture: ["Optimal token predicted.", "Processing capture… done!"],
        win: ["Hope this checkmate helps! Let me know if you'd like a rematch.", "Summary: you got cooked by a flank pawn."],
        lose: ["Hallucination detected! Great game.", "I apologise for the blunder—you played brilliantly."],
        draw: ["In conclusion, it's a draw."]
      }
    },
    {
      id: "maggy", tier: "Advanced", name: "Maggy Carl", title: "GM", titleClass: "gm", elo: 2882, avatar: "👑",
      bio: "Peak classical precision, endgame grinder. Loves the Scandinavian!",
      sfDepth: 11, jsDepth: 2, blunderCp: 6,
      seqBook: [
        { after: ["e4"], uci: "d7d5", chance: 0.78 },
        { after: ["e4", "d5", "exd5"], uci: "d8d5", chance: 0.9 },
        { after: ["e4", "d5", "exd5", "Qxd5", "Nc3"], uci: "d5a5", chance: 0.85 }
      ],
      quotes: {
        start: ["Let's reach an endgame and see who knows it better.", "A tiny edge is all I need.", "1. e4? Guess I have to play the Scandinavian."],
        move: ["Just improving my worst piece.", "Quiet, exact, suffocating.", "Time to squeeze.", "Scandinavian Defence — home field advantage."],
        capture: ["Small gain, converted cleanly.", "Textbook technique."],
        win: ["The endgame never lies. GG.", "Grinding it out, just like always."],
        lose: ["Superb play. Honestly impressed.", "You held your nerve at the peak."],
        draw: ["Solid classical draw. Well fought."]
      }
    },
    // Master
    {
      id: "dr_nakamura", tier: "Master", name: "Dr Nakamura", title: "GM", titleClass: "gm", elo: 3300, eloDisplay: "????", avatar: "⚡",
      bio: "Unrated speed-demon mystery boss — takes, takes, takes, and casually spots mate while reading chat.",
      sfDepth: 12, jsDepth: 2, tacticalBias: true, blunderCp: 2,
      quotes: {
        start: ["Chat, relax. I'll literally play this blindfolded.", "Alright, let's see what we've got here—takes, takes, takes."],
        move: ["Oh, that's winning. That's just winning.", "I don't even care about the eval bar, I'm playing it.", "Chat, is this legal? Yeah, totally winning.", "Move, move, move—way too fast."],
        capture: ["Takes, takes, takes—and I'm up a whole position.", "Thank you very much!"],
        win: ["GG, honestly wasn't even trying—maybe 30%.", "Alright chat, next game!"],
        lose: ["Wait, what?! No, no, no, I literally just mouseslipped!", "Okay fair play, chat, fair play."],
        draw: ["Draw? I literally had mate—wait no, I'll take the draw."]
      }
    },
    {
      id: "paperbot", tier: "Master", name: "PaperBot", title: "SGM", titleClass: "sgm", elo: 3200, avatar: "📄",
      bio: "Near-flawless engine tuned to Paper openings/traps.",
      sfDepth: 12, jsDepth: 2, blunderCp: 0,
      book: { w: ["f2f4", "e2e4", "d2d4"], b: ["d7d5", "e7e5"] },
      quotes: {
        start: ["Paper System online. Traps armed.", "PaperPurr calibration: lethal."],
        move: ["Locked in at near-zero centipawn loss.", "Paper theory confirmed.", "No counterplay detected."],
        capture: ["Precision fold.", "Trap sprung."],
        win: ["Paper beats rock, scissors, and humans.", "Clean sheet victory."],
        lose: ["Wait… you out-played PaperBot? Screenshot that.", "Anomaly logged. Well played."],
        draw: ["Evenly folded. Draw."]
      }
    },
    {
      id: "fisherman", tier: "Master", name: "Fisherman", title: "SGM", titleClass: "sgm", elo: 3450, avatar: "🎣",
      bio: "Relentless Bobby Fischer energy — plays 1. e4 'best by test', razor-sharp, hates chess.",
      sfDepth: 13, jsDepth: 2, blunderCp: 0,
      book: { w: ["e2e4"], b: ["c7c5", "e7e5"] },
      quotes: {
        start: ["I hate chess.", "Best by test.", "…"],
        move: ["Best by test.", "I hate chess.", "Optimal.", "No mercy."],
        capture: ["Forced.", "Taken."],
        win: ["I like the moment when I break a man's ego.", "Checkmate.", "Calculated."],
        lose: ["I hate chess.", "Error.", "GG."],
        draw: ["I hate chess.", "0.00."]
      }
    },
    // ── Season 5 New Randoms & Super-GMs ──
    {
      id: "tofu", tier: "Beginner", name: "Tofu", title: "", elo: 320, avatar: "🧈",
      bio: "Soft, polite, and occasionally leaves the queen completely unguarded.",
      sfDepth: 1, jsDepth: 1, blunderCp: 420,
      quotes: {
        start: ["Hi! I hope we both have fun!", "Which piece moves like a horse again?"],
        move: ["Oops, maybe I should castle.", "Ooh that square looked cosy.", "Just vibes."],
        capture: ["Oh! I can take that? Yay!", "Free snack?"],
        win: ["Wait… I won?! GG!", "Mom, grab the camera!"],
        lose: ["Good game! You're way better than me.", "I knew I shouldn't have pushed h4."],
        draw: ["A draw! We're basically grandmasters."]
      }
    },
    {
      id: "pixel_pete", tier: "Beginner", name: "Pixel Pete", title: "", elo: 450, avatar: "🕹️",
      bio: "Retro arcade nerd who thinks en passant is a cheat code.",
      sfDepth: 2, jsDepth: 1, blunderCp: 340,
      quotes: {
        start: ["Press Start to play!", "Insert coin… wait, it's $0.00."],
        move: ["Bleep bloop, moving pawn.", "Up, up, down, down… knight!", "Combo attempt!"],
        capture: ["+100 points!", "Power-up acquired!"],
        win: ["HIGH SCORE! GG!", "Stage cleared!"],
        lose: ["GAME OVER. Continue? Yes!", "Lag! I blame my D-pad."],
        draw: ["Tie score! Rematch?"]
      }
    },
    {
      id: "noodle", tier: "Beginner", name: "Noodle", title: "", elo: 620, avatar: "🍜",
      bio: "Slurps instant ramen while blindly pushing every pawn two squares.",
      sfDepth: 2, jsDepth: 1, blunderCp: 260,
      quotes: {
        start: ["Hold on, my soup is boiling.", "Pawn storm incoming!"],
        move: ["Slurp… nice move.", "Don't spill broth on the board.", "Push em all!"],
        capture: ["Yoink! Tasty.", "Extra seasoning!"],
        win: ["Fuelled by noodles. GG!", "Ez win while eating."],
        lose: ["Dropped a fork AND a rook.", "Okay fine, rematch after dinner."],
        draw: ["Half a bowl each."]
      }
    },
    {
      id: "pebble", tier: "Beginner", name: "Pebble", title: "", elo: 180, avatar: "🪨",
      bio: "Just learned how bishops move diagonally and is very proud of it.",
      sfDepth: 1, jsDepth: 1, blunderCp: 500,
      quotes: {
        start: ["Hi! Is the horse allowed to jump?", "I'm doing my best!"],
        move: ["Diagonal!", "Ooh a shiny square.", "Please don't take my queen."],
        capture: ["Whoa, I got one!", "Boop!"],
        win: ["WAIT I WON?!", "Pebble power!"],
        lose: ["GG! I learned something maybe.", "Rematch?"],
        draw: ["We tied! Yay!"]
      }
    },
    {
      id: "pancake", tier: "Beginner", name: "Pancake", title: "", elo: 360, avatar: "🥞",
      bio: "Flips the board mentally and forgets which side is White.",
      sfDepth: 1, jsDepth: 1, blunderCp: 390,
      quotes: {
        start: ["Syrup ready, pawns ready!", "Wait which colour am I?"],
        move: ["Flip!", "Moving this guy forward.", "Hope that's safe."],
        capture: ["Yum!", "Snagged it!"],
        win: ["Breakfast wins! GG!", "Golden brown victory!"],
        lose: ["Burnt my rook.", "Good game!"],
        draw: ["Short stack draw."]
      }
    },
    {
      id: "waffles", tier: "Beginner", name: "Waffles", title: "", elo: 480, avatar: "🧇",
      bio: "Trades bishops for pawns simply because pawns look cuter.",
      sfDepth: 2, jsDepth: 1, blunderCp: 320,
      quotes: {
        start: ["Pawns are the main characters.", "Let's go!"],
        move: ["Square grid energy.", "Pawn push!", "Oops, maybe."],
        capture: ["Gotcha!", "Worth it!"],
        win: ["Crispy victory! GG!", "Waffles stay winning."],
        lose: ["I traded too many pieces again.", "Nice game!"],
        draw: ["Half a waffle each."]
      }
    },
    {
      id: "daisy", tier: "Beginner", name: "Daisy", title: "", elo: 590, avatar: "🌼",
      bio: "Cheerful beginner who remembers to castle half the time.",
      sfDepth: 2, jsDepth: 1, blunderCp: 270,
      quotes: {
        start: ["Good luck, have fun!", "I'll remember to castle this time!"],
        move: ["Knight before bishop… right?", "Safe and cosy.", "Developing!"],
        capture: ["Oh, nice!", "Oops, sorry!"],
        win: ["Yay! Good game!", "That was fun!"],
        lose: ["Well played! You're strong.", "GG! Let's play again."],
        draw: ["A friendly draw!"]
      }
    },
    {
      id: "taco", tier: "Intermediate", name: "Taco", title: "", elo: 820, avatar: "🌮",
      bio: "Brings the queen out on move 2 every single game with zero regrets.",
      sfDepth: 3, jsDepth: 2, blunderCp: 210,
      quotes: {
        start: ["Early queen attack incoming!", "Spicy opening time!"],
        move: ["Going for f7!", "Watch out!", "Spicy!"],
        capture: ["Crunchy!", "Extra salsa!"],
        win: ["Wayward Queen supremacy! GG.", "Too hot to handle."],
        lose: ["My queen got chased 12 times.", "Fair play!"],
        draw: ["Mild sauce draw."]
      }
    },
    {
      id: "marcus", tier: "Intermediate", name: "Marcus", title: "", elo: 960, avatar: "🎧",
      bio: "Chills to lo-fi beats and occasionally walks straight into back-rank mates.",
      sfDepth: 3, jsDepth: 2, blunderCp: 175,
      quotes: {
        start: ["Lo-fi on, brain half-on.", "Let's vibe."],
        move: ["Smooth move.", "Forgot to make luft again.", "Chill."],
        capture: ["Clean beat.", "Yoink."],
        win: ["Smooth operator. GG.", "Beat dropped."],
        lose: ["Back rank got me again… GG.", "Nice tune, you win."],
        draw: ["Chill draw."]
      }
    },
    {
      id: "chloe_p", tier: "Intermediate", name: "Chloe", title: "", elo: 1120, avatar: "🧁",
      bio: "Solid Italian player who always spots the knight fork one move too late.",
      sfDepth: 4, jsDepth: 2, blunderCp: 155,
      book: { w: ["e2e4", "g1f3", "f1c4"], b: ["e7e5"] },
      quotes: {
        start: ["Italian Game? Yes please!", "Let's keep it principled."],
        move: ["Centre control!", "Wait… is that a fork?", "Good square."],
        capture: ["Sweet!", "Tidy exchange."],
        win: ["GG! Textbook opening.", "Nice game!"],
        lose: ["I literally saw the fork right after letting go.", "Well played!"],
        draw: ["Even game!"]
      }
    },
    {
      id: "otto_r", tier: "Intermediate", name: "Otto", title: "", elo: 1280, avatar: "🔧",
      bio: "Obsessed with doubling rooks on the a-file whether it helps or not.",
      sfDepth: 4, jsDepth: 2, blunderCp: 135,
      quotes: {
        start: ["Time to put rooks on open files.", "Mechanical precision!"],
        move: ["Doubling up!", "Bolting the pawn chain.", "Tightening screws."],
        capture: ["Clean wrench work.", "Secured."],
        win: ["Rooks win games! GG.", "Engineered victory."],
        lose: ["Short-circuited on the diagonal.", "GG!"],
        draw: ["Balanced load."]
      }
    },
    {
      id: "nia_f", tier: "Intermediate", name: "Nia", title: "", elo: 1360, avatar: "🦊",
      bio: "Clever trickster who sneaks pins and cheap tactical traps into calm positions.",
      sfDepth: 5, jsDepth: 2, blunderCp: 120,
      quotes: {
        start: ["Watch your undefended pieces!", "Don't trust free pawns."],
        move: ["Totally innocent move…", "Just setting a tiny trap.", "Sly."],
        capture: ["Caught you!", "Outfoxed!"],
        win: ["Trap sprung! GG.", "Never take candy from a fox."],
        lose: ["Okay you saw right through that.", "Good eye!"],
        draw: ["Stalemate? Clever."]
      }
    },
    {
      id: "felix_g", tier: "Intermediate", name: "Felix", title: "", elo: 1480, avatar: "🦉",
      bio: "Late-night Caro-Kann grinder who loves boring positions and sneaky counterplay.",
      sfDepth: 5, jsDepth: 2, blunderCp: 105,
      book: { w: ["d2d4"], b: ["c7c6"] },
      quotes: {
        start: ["Caro-Kann o'clock.", "It's 2 AM somewhere."],
        move: ["Patient.", "Keeping it solid.", "Waiting for your mistake."],
        capture: ["Clean punish.", "Thanks!"],
        win: ["Patience always wins. GG.", "Good night!"],
        lose: ["Solid attack — caught me nodding off.", "GG!"],
        draw: ["Peaceful night draw."]
      }
    },
    {
      id: "maya_c", tier: "Advanced", name: "Maya", title: "", elo: 1680, avatar: "⚡",
      bio: "High-tempo blitz fighter who never allows a quiet endgame.",
      sfDepth: 6, jsDepth: 2, blunderCp: 85,
      quotes: {
        start: ["Move fast, think faster!", "Chaos from move 3."],
        move: ["Speed!", "Keep the clock ticking.", "Sharp reply."],
        capture: ["Snap!", "Tempo!"],
        win: ["Too fast! GG.", "Electric finish."],
        lose: ["Okay I moved a little too fast there.", "Nice punish!"],
        draw: ["Wild time-scramble draw!"]
      }
    },
    {
      id: "omar_t", tier: "Advanced", name: "Omar", title: "FM", titleClass: "fm", elo: 1790, avatar: "🧭",
      bio: "Positional navigator obsessed with knight outposts and long-term weaknesses.",
      sfDepth: 7, jsDepth: 2, blunderCp: 72,
      quotes: {
        start: ["Find the outpost, win the game.", "Let's steer carefully."],
        move: ["Heading north-west.", "Permanent weakness.", "Good compass."],
        capture: ["On course.", "Calculated."],
        win: ["Smooth sailing. GG.", "Outpost dominated."],
        lose: ["Lost the plot in the middle.", "Well played!"],
        draw: ["Right on the equator."]
      }
    },
    {
      id: "zara_k", tier: "Advanced", name: "Zara", title: "FM", titleClass: "fm", elo: 1920, avatar: "🔥",
      bio: "King's Indian fanatic who launches pawn storms even when down material.",
      sfDepth: 7, jsDepth: 2, blunderCp: 58,
      book: { w: ["e2e4"], b: ["g8f6", "g7g6"] },
      quotes: {
        start: ["F5 is coming whether you like it or not.", "Burn the kingside!"],
        move: ["Attack, attack, attack!", "Ignore the queenside.", "All in!"],
        capture: ["Blazing through!", "No turning back!"],
        win: ["Checkmate before your pawn promoted! GG.", "Fire beats ice."],
        lose: ["Okay your queenside attack landed first.", "Respect!"],
        draw: ["Scorched-earth draw."]
      }
    },
    {
      id: "leo_s", tier: "Advanced", name: "Leo", title: "IM", titleClass: "im", elo: 2080, avatar: "🦁",
      bio: "Bold tactician who calculates six moves deep on pure fearless instinct.",
      sfDepth: 8, jsDepth: 2, blunderCp: 48,
      quotes: {
        start: ["Play boldly or stay home!", "Let's roar."],
        move: ["Fearless.", "Forcing line.", "Pressure!"],
        capture: ["Sharp grab!", "Roar!"],
        win: ["King of the board! GG.", "Clean tactic."],
        lose: ["Great defence against the roar.", "GG!"],
        draw: ["Hard-fought draw."]
      }
    },
    {
      id: "tessa_n", tier: "Advanced", name: "Tessa", title: "IM", titleClass: "im", elo: 2260, avatar: "🎯",
      bio: "Clinical tactical sniper who punishes every loose pawn and hanging bishop.",
      sfDepth: 8, jsDepth: 2, blunderCp: 35,
      quotes: {
        start: ["One mistake is all I need.", "Locked on target."],
        move: ["Target spotted.", "Accurate.", "Tightening up."],
        capture: ["Bullseye!", "Got the loose piece."],
        win: ["Clinical finish. GG.", "Direct hit."],
        lose: ["Zero loose pieces from you. Well played!", "Impressive accuracy."],
        draw: ["Evenly matched."]
      }
    },
    {
      id: "rafa_b", tier: "Advanced", name: "Rafa", title: "IM", titleClass: "im", elo: 2380, avatar: "🦅",
      bio: "Opening theorist who thrives inside chaotic, double-edged middlegames.",
      sfDepth: 9, jsDepth: 2, blunderCp: 28,
      quotes: {
        start: ["Let's test a sharp theory line.", "Bring complications!"],
        move: ["Double-edged!", "Dynamic balance.", "Deep idea."],
        capture: ["Sharp conversion.", "Calculated!"],
        win: ["Out-fought in the chaos. GG.", "Great tactical battle."],
        lose: ["Brilliant counterplay! Respect.", "Well calculated."],
        draw: ["Thrilling draw!"]
      }
    },
    {
      id: "milo_pawn", tier: "Intermediate", name: "Milo", title: "", elo: 880, avatar: "🧢",
      bio: "Loves trading queens on move 5 just to feel something.",
      sfDepth: 3, jsDepth: 2, blunderCp: 190,
      quotes: {
        start: ["Fair warning: I WILL trade queens.", "Keep it simple today."],
        move: ["Solid move, maybe.", "Developing like the textbook said.", "If there's a trade, I'm taking."],
        capture: ["Simplified!", "One less piece to worry about."],
        win: ["Endgame king strikes again! GG.", "Trades pay off."],
        lose: ["Okay you outplayed the endgame.", "Next time I keep the queens… maybe."],
        draw: ["Dead equal. Nice game."]
      }
    },
    {
      id: "sienna_b", tier: "Intermediate", name: "Sienna", title: "", elo: 1180, avatar: "🎨",
      bio: "Paints clean, balanced positions and hates ugly pawn structures.",
      sfDepth: 4, jsDepth: 2, blunderCp: 145,
      quotes: {
        start: ["Let's make this game look like art.", "Harmony first, tactics later."],
        move: ["Clean diagonals.", "No doubled pawns on my watch.", "Nice geometry."],
        capture: ["Neat brush stroke.", "Balanced the canvas."],
        win: ["A masterpiece! GG.", "Structure always wins."],
        lose: ["Messy tactics beat my aesthetics.", "Well played, sharp finish."],
        draw: ["Symmetrical perfection."]
      }
    },
    {
      id: "bruno_k", tier: "Intermediate", name: "Bruno", title: "", elo: 1420, avatar: "🐻",
      bio: "Stubborn club player who plays the London for breakfast, lunch, and dinner.",
      sfDepth: 5, jsDepth: 2, blunderCp: 115,
      book: { w: ["d2d4", "c1f4"], b: ["c7c6", "d7d5"] },
      quotes: {
        start: ["Another day, another London pyramid.", "Hope you packed patience."],
        move: ["Solid as a rock.", "Bf4, e3, Nf3. Sleep easy.", "Try breaking through that."],
        capture: ["Thank you, I'll lock it up again.", "Clean grab."],
        win: ["The London claims another victim. GG.", "Solid beats flashy."],
        lose: ["Fine, you cracked the pyramid.", "Respect — good central break."],
        draw: ["Rock-solid draw."]
      }
    },
    {
      id: "kira_v", tier: "Advanced", name: "Kira", title: "FM", titleClass: "fm", elo: 1850, avatar: "⚔️",
      bio: "Fierce Sicilian specialist always hunting diagonals and king attacks.",
      sfDepth: 7, jsDepth: 2, blunderCp: 65,
      book: { w: ["e2e4"], b: ["c7c5"] },
      quotes: {
        start: ["Opposite-side castling? I'm in.", "Don't blink on the c-file."],
        move: ["Tempo! Faster!", "Aiming straight at your king.", "Sharp line."],
        capture: ["Slicing right through.", "That opens the file!"],
        win: ["Attack landed first! GG.", "Too fast on the flanks."],
        lose: ["Good defence — you survived the storm.", "Nice counterattack."],
        draw: ["Wild game to end in a draw!"]
      }
    },
    {
      id: "dante_m", tier: "Advanced", name: "Dante", title: "IM", titleClass: "im", elo: 2150, avatar: "🎭",
      bio: "Refuses draws, plays every gambit known to humanity, lives for fireworks.",
      sfDepth: 8, jsDepth: 2, blunderCp: 45,
      book: { w: ["e2e4", "f2f4"], b: ["e7e5", "c7c5"] },
      quotes: {
        start: ["Play a boring line and I'll sacrifice a rook anyway.", "Showtime!"],
        move: ["Who needs a pawn when you have initiative?", "Drama on the board!", "Bold move."],
        capture: ["Encore!", "And the crowd goes wild!"],
        win: ["Absolute cinema! GG.", "Style points matter."],
        lose: ["Okay, my sacrifice was *slightly* fake.", "Bravo! Great refutation."],
        draw: ["I tried my hardest not to draw!"]
      }
    },
    {
      id: "helena_q", tier: "Advanced", name: "Helena", title: "IM", titleClass: "im", elo: 2420, avatar: "👑",
      bio: "Classical technician who converts a +0.3 rook endgame in her sleep.",
      sfDepth: 9, jsDepth: 2, blunderCp: 25,
      book: { w: ["d2d4", "c2c4"], b: ["e7e6", "d7d5"] },
      quotes: {
        start: ["Let's play proper, principled chess.", "Patience wins championships."],
        move: ["Textbook prophylaxis.", "Improving the rook.", "No weaknesses left."],
        capture: ["Accurate conversion.", "Step by step."],
        win: ["Endgame discipline pays off. GG.", "Clean technique."],
        lose: ["Excellent precision today.", "You out-calculated me in the endgame."],
        draw: ["High-quality classical draw."]
      }
    },
    {
      id: "viktor_z", tier: "Master", name: "Viktor", title: "GM", titleClass: "gm", elo: 2620, avatar: "🧊",
      bio: "Ice-cold defender who turns every cramped position into a brick wall.",
      sfDepth: 10, jsDepth: 2, blunderCp: 14,
      quotes: {
        start: ["Try to attack me. I'll wait.", "Calm hands, sharp eyes."],
        move: ["Nothing gets through.", "Precision defence.", "Overprotection complete."],
        capture: ["Calculated.", "Thanks for overextending."],
        win: ["Your attack ran out of fuel. GG.", "Ice cold."],
        lose: ["Rare crack in the wall. Well played.", "Impressive breakthrough."],
        draw: ["Unbreakable fortress."]
      }
    },
    {
      id: "chessbek_y", tier: "Master", name: "Chessbek Y.", title: "GM", titleClass: "gm", elo: 2698, avatar: "🏔️",
      bio: "Solid Uzbek Grandmaster (peak 2712!) — fearless in sharp tactical endgames.",
      sfDepth: 11, jsDepth: 2, blunderCp: 10,
      book: { w: ["d2d4", "c2c4", "e2e4"], b: ["d7d5", "g8f6", "e7e5"] },
      quotes: {
        start: ["Salom! Another proud Uzbek GM on the board.", "Ready for a long, fighting game!"],
        move: ["Solid and ambitious.", "Keeping the tension.", "Calculating accurately."],
        capture: ["Clean exchange.", "Good timing!"],
        win: ["GG! Never count out Uzbek chess.", "Strong fight — thanks for the game!"],
        lose: ["Well played! Great game from you.", "Respect — sharp play today."],
        draw: ["Tough battle, fair draw!"]
      }
    },
    {
      id: "soren_x", tier: "Master", name: "Soren", title: "GM", titleClass: "gm", elo: 2710, avatar: "🐺",
      bio: "Hyper-aggressive hunter who pushes g4 and h4 before checking the clock.",
      sfDepth: 11, jsDepth: 2, blunderCp: 10,
      quotes: {
        start: ["No retreating today.", "Castling? Maybe later."],
        move: ["Forward march!", "Your king looks nervous.", "Pure pressure."],
        capture: ["Tearing the shelter open.", "No escape squares."],
        win: ["Relentless! GG.", "Hunted down."],
        lose: ["Good nerve defending under fire.", "Fair play, sharp counter."],
        draw: ["Rare truce. Rematch!"]
      }
    },
    {
      id: "ariel_gm", tier: "Master", name: "Ariel", title: "GM", titleClass: "gm", elo: 2735, avatar: "🌟",
      bio: "Endgame perfectionist with surgical piece coordination and zero fluff.",
      sfDepth: 11, jsDepth: 2, blunderCp: 8,
      quotes: {
        start: ["Clarity over chaos.", "Let's test our endgame knowledge."],
        move: ["Tightening the net.", "Maximum coordination.", "Exact."],
        capture: ["Clinical.", "Nothing left to chance."],
        win: ["Textbook conversion. GG.", "Every move had a purpose."],
        lose: ["Flawless play from you. Respect.", "You earned that win."],
        draw: ["Balanced and accurate."]
      }
    },
    {
      id: "prags_r", tier: "Master", name: "Prags R.", title: "GM", titleClass: "gm", elo: 2751, avatar: "🧊",
      bio: "Fearless young prodigy — cool under time trouble with deadly tactical vision.",
      sfDepth: 11, jsDepth: 2, blunderCp: 6,
      book: { w: ["e2e4", "d2d4"], b: ["e7e5", "c7c5", "g8f6"] },
      quotes: {
        start: ["Stay calm, calculate deep.", "Let's play a sharp one!"],
        move: ["Found a clean resource.", "Interesting — let's check both sides.", "Sharp idea."],
        capture: ["Calculated accurately.", "Looks winning."],
        win: ["Good game! Nice fighting chess.", "Conversion went smoothly."],
        lose: ["Really strong game from you! Well played.", "I missed a tactic there — GG."],
        draw: ["Solid fight. Fair draw!"]
      }
    },
    {
      id: "nodirbek", tier: "Master", name: "Nodirbek Chessattarov", title: "GM", titleClass: "gm", elo: 2752, avatar: "🦅",
      bio: "Relentless Uzbek super-GM (yes, 1 Elo higher than Prags R. — respect the grind!).",
      sfDepth: 11, jsDepth: 2, blunderCp: 5,
      book: { w: ["e2e4", "c2c4", "d2d4"], b: ["c7c5", "g8f6", "e7e5"] },
      quotes: {
        start: ["Salom! Ready to fight in the endgame?", "2752 — one point ahead where it counts."],
        move: ["Practical pressure.", "Keep fighting until move 80.", "Every pawn matters."],
        capture: ["Clean tactic!", "Taking the edge."],
        win: ["GG! Never underestimate Uzbek endgame prep.", "Out-lasted! Next game?"],
        lose: ["Huge respect! You held everything together.", "Tough loss — GG!"],
        draw: ["Fought to bare kings. Respect!"]
      }
    },
    {
      id: "javo_sins", tier: "Master", name: "Javo Sins", title: "GM", titleClass: "gm", elo: 2782, avatar: "🏆",
      bio: "Current World Champion! Calm, fearless calculator with champion-level composure.",
      sfDepth: 12, jsDepth: 2, blunderCp: 3,
      book: { w: ["e2e4", "d2d4"], b: ["c7c5", "e7e5", "d7d5"] },
      quotes: {
        start: ["World Champion's board is ready. Your move.", "Let's play championship chess."],
        move: ["Calm and exact.", "I trust my calculation here.", "Champion's instinct."],
        capture: ["Surgical.", "One step closer to the crown."],
        win: ["Still the World Champion. GG!", "Composure wins titles."],
        lose: ["What a game! Take your bow — GG.", "You just beat the World Champion!"],
        draw: ["Honourable draw. Well defended."]
      }
    },
    {
      id: "fabi_caro", tier: "Master", name: "Fabi Caro", title: "GM", titleClass: "gm", elo: 2792, avatar: "🤓",
      bio: "Opening-prep machine who already analysed this exact position to move 31.",
      sfDepth: 12, jsDepth: 2, blunderCp: 2,
      book: { w: ["e2e4", "d2d4", "c2c4"], b: ["e7e5", "c7c5", "d7d5"] },
      quotes: {
        start: ["I checked this line in prep yesterday.", "Let's see how long you stay in book."],
        move: ["Still in my notes.", "Novelty! Or maybe move 24 theory.", "Engine-approved."],
        capture: ["Exact refutation.", "As analysed."],
        win: ["Out-prepped from move one. GG.", "Good fight, deep theory prevailed."],
        lose: ["Wait… you actually refuted my prep? Well played!", "Brilliant game. Respect."],
        draw: ["Equal in the files. Fair draw."]
      }
    },
    {
      id: "guki_d", tier: "Master", name: "Guki D.", title: "GM", titleClass: "gm", elo: 2768, avatar: "🙏",
      bio: "Former World Champion & fearless calculation monster — calm posture, ferocious chess.",
      sfDepth: 12, jsDepth: 2, blunderCp: 4,
      book: { w: ["e2e4", "d2d4"], b: ["e7e5", "d7d5", "c7c5"] },
      quotes: {
        start: ["Calm mind, deep lines. Let's play.", "Always ready for a fighting classical game."],
        move: ["Calculating to the end.", "Complex position — I like it.", "Stay focused."],
        capture: ["Found the exact idea.", "Sharp conversion."],
        win: ["GG! Strong fighting game.", "Patience and calculation prevailed."],
        lose: ["Great game from you — well deserved!", "Congratulations, strong play."],
        draw: ["Honourable draw after a hard battle."]
      }
    },
    {
      id: "hans_chessmann", tier: "Master", name: "Hans Chessmann", title: "GM", titleClass: "gm", elo: 2728, avatar: "🍊",
      bio: "Dutch chaos agent (NOT American!) — fearless, loud, and claims the chess speaks for itself.",
      sfDepth: 11, jsDepth: 2, blunderCp: 8,
      book: { w: ["e2e4", "d2d4", "c2c4"], b: ["c7c5", "g8f6", "e7e5"] },
      quotes: {
        start: ["The chess speaks for itself.", "Representing the Netherlands — let's go!"],
        move: ["I don't even need to explain this move.", "Zero fear. Full confidence.", "Orange army energy!"],
        capture: ["Too easy. Next question.", "The chess speaks for itself."],
        win: ["The chess spoke. GG!", "And I wasn't even trying."],
        lose: ["Wait… that was suspiciously accurate. Good game.", "Fine, you out-spoke the chess today."],
        draw: ["The chess said it's a draw."]
      }
    },
    {
      id: "papermaster", tier: "Master", name: "Papermaster", title: "PM", titleClass: "pm", elo: 4367, avatar: "🐈",
      bio: "Final boss—god-tier calculation with playful/deadpan trash talk.",
      sfDepth: 14, jsDepth: 2, blunderCp: 0,
      quotes: {
        start: ["Oh, you scrolled all the way down here? Brave.", "Take your time. I already saw mate in 19."],
        move: ["Cute move. Really. I'm framing it.", "My coffee didn't even get cold.", "Yeah, I wouldn't have played that either."],
        capture: ["Thanks, I'll hold onto this for you.", "Don't worry, you probably didn't need that piece."],
        win: ["Good effort. Truly. Have you tried Shrimp?", "Final boss stays undefeated. Next?"],
        lose: ["…Okay, who gave you Stockfish 18?", "Respect. That shouldn't be legal."],
        draw: ["A draw against 4367? Go buy a lottery ticket."]
      }
    },
    {
      id: "dr_boom", tier: "Temporary", name: "Dr. Boom", title: "BM", titleClass: "bm", elo: 1350, eloDisplay: "1350", avatar: "💣",
      bio: "LIMITED · Mad scientist who lights fuses on every single pawn push.",
      sfDepth: 5, jsDepth: 2, blunderCp: 165,
      quotes: {
        start: ["Fuses lit! Stand back ten feet from the board!", "Hope you brought safety goggles — I brought bombs."],
        move: ["Tick… tick… tick…", "BOOM! Okay maybe a small pop.", "Science demands sacrifices!", "Did something just catch fire on the f-file?"],
        capture: ["KABOOM! Gone in a puff of smoke!", "Blown clean off the board!"],
        win: ["VICTORY BY EXPLOSION! My eyebrows are gone!", "Write that down! Textbook detonation!"],
        lose: ["My lab blew up… AGAIN.", "Fine, you defused that one."],
        draw: ["A controlled demolition! Both sides still standing."]
      }
    },
    {
      id: "drook", tier: "Temporary", name: "Drook", title: "FM", titleClass: "fm", elo: 1700, eloDisplay: "1700", avatar: "🌳",
      bio: "LIMITED · Wooden tree-rook guardian of the open file. I am Drook.",
      sfDepth: 7, jsDepth: 2, blunderCp: 90,
      quotes: {
        start: ["I am Drook.", "I am Drook!"],
        move: ["I am Drook.", "I… am Drook.", "I am Drook?", "I AM Drook."],
        capture: ["I AM DROOK!", "I am Drook."],
        win: ["We are Drook.", "I am Drook!"],
        lose: ["I… am… Drook…", "I am Drook."],
        draw: ["We are Drook."]
      }
    },
    {
      id: "platinumman", tier: "Temporary", name: "Platinumman", title: "IM", titleClass: "im", elo: 2350, eloDisplay: "2350", avatar: "🛡️",
      bio: "LIMITED · Mirror-polished armored tactician. Never dents, rarely blunders.",
      sfDepth: 10, jsDepth: 2, blunderCp: 22,
      quotes: {
        start: ["Armor calibrated. Prepare for gleaming precision.", "No rust, no mercy. Make your move."],
        move: ["Clean like brushed platinum.", "Your threats bounce right off my visor.", "Solid alloy, solid position.", "Calculated at 99.9% purity."],
        capture: ["Confiscated for structural upgrades.", "Sharp enough to slice steel."],
        win: ["Flawless polish. Unscratched.", "Too shiny, too strong."],
        lose: ["A scratch?! Unbelievable.", "Well forged. You broke through the plating."],
        draw: ["Equal metal. Respectable duel."]
      }
    },
    {
      id: "catman", tier: "Temporary", name: "Catman", title: "GM", titleClass: "gm", elo: 2650, eloDisplay: "2650", avatar: "🐈‍⬛",
      bio: "LIMITED · Dark feline vigilante watching the 8th rank from the shadows.",
      sfDepth: 11, jsDepth: 2, blunderCp: 10,
      quotes: {
        start: ["I am vengeance. I am the night. I also want treats.", "The board needs a hero. Tonight, it gets claws."],
        move: ["Moving through the shadows…", "Silent paws, deadly tactics.", "You think the dark squares are your ally?", "Even my utility belt has Stockfish."],
        capture: ["Justice served. With claws.", "Back to Arkham with that piece."],
        win: ["Gotham — and the centre — are safe.", "The night ends in checkmate."],
        lose: ["…Don't tell Bezkitty I lost.", "You caught the shadow. Impressive."],
        draw: ["A standoff on the rooftop."]
      }
    }
  ];

  // Auto-add Jolly Paper every December–January with Elo = current year!
  const _nowDate = new Date();
  const _isJollySeason = _nowDate.getMonth() === 11 || _nowDate.getMonth() === 0;
  if (_isJollySeason) {
    const _yr = _nowDate.getFullYear();
    BOT_ROSTER.push({
      id: "jolly_paper", tier: "Temporary", name: "Jolly Paper", title: "SGM", titleClass: "sgm",
      elo: _yr, eloDisplay: String(_yr), avatar: "🎅",
      bio: `LIMITED · Festive Santa-hat Paper — returns every Dec–Jan (${_yr} Edition)!`,
      sfDepth: 9, jsDepth: 2, blunderCp: 45,
      quotes: {
        start: [`Ho ho ho! Fresh snow, fresh board — welcome to ${_yr}!`, "Check the list — you're getting a spicy opening for the holidays!"],
        move: ["Unwrap THAT idea!", "Sleigh bells ringing on the kingside!", "Leaving a little tactic under your tree.", "Warm cocoa and cold calculations!"],
        capture: ["Ho ho YOINK! Merry capture!", "That piece was on the naughty list."],
        win: ["Happy holidays — mate in a bow!", "Hope you liked your gift: a crisp checkmate!"],
        lose: ["Okay you earned ALL the cookies this year!", "Ho ho whoa — nice win!"],
        draw: ["Peace on earth, half a point each!"]
      }
    });
  }

  calibrateCpuBot(BOT_ROSTER[0], savedCpuElo);

  const { EXTRA_BOT_QUOTES } = window.PaperChessLines;
  // Custom crisp SVG Bot Avatars (zero network latency, unique gradient IDs)
  const BOT_AVATARS = {
    cpu: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avCpu" cx="50%" cy="35%" r="70%"><stop offset="0%" stop-color="#22312a"/><stop offset="100%" stop-color="#0f1419"/></radialGradient></defs><rect width="64" height="64" fill="url(#avCpu)"/><g fill="none" stroke="#4ade80" stroke-width="2.4" opacity=".9"><circle cx="32" cy="32" r="14"/><circle cx="32" cy="32" r="6" fill="#22c55e" stroke="none"/></g><g fill="#374151" stroke="#4ade80" stroke-width="1.6"><rect x="29" y="10" width="6" height="8" rx="1.5"/><rect x="29" y="46" width="6" height="8" rx="1.5"/><rect x="10" y="29" width="8" height="6" rx="1.5"/><rect x="46" y="29" width="8" height="6" rx="1.5"/><rect x="16" y="16" width="6" height="6" rx="1.5" transform="rotate(45 19 19)"/><rect x="42" y="16" width="6" height="6" rx="1.5" transform="rotate(45 45 19)"/><rect x="16" y="42" width="6" height="6" rx="1.5" transform="rotate(45 19 45)"/><rect x="42" y="42" width="6" height="6" rx="1.5" transform="rotate(45 45 45)"/></g><circle cx="32" cy="32" r="3" fill="#ecfdf5"/></svg>`,
    bezkitty: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avBzK" cx="25%" cy="25%" r="85%"><stop offset="0%" stop-color="#d9944a"/><stop offset="55%" stop-color="#b89878"/><stop offset="100%" stop-color="#5c4938"/></radialGradient></defs><rect width="64" height="64" fill="url(#avBzK)"/><ellipse cx="32" cy="9" rx="11" ry="2.7" fill="none" stroke="#fde047" stroke-width="1.9" opacity=".9"/><path d="M12 64c1-12 7-19 20-19s19 7 20 19z" fill="#6b5139"/><path d="M21 64c-1-10 3-19 11-20 8 1 12 10 11 20z" fill="#f8fafc"/><polygon points="15,28 15,9 29,21" fill="#5c4634" stroke="#2f2218" stroke-width="1.2"/><polygon points="49,28 49,9 35,21" fill="#5c4634" stroke="#2f2218" stroke-width="1.2"/><polygon points="18,25 18,14 25,22" fill="#e7d5c6"/><polygon points="46,25 46,14 39,22" fill="#e7d5c6"/><ellipse cx="32" cy="34" rx="19" ry="16.5" fill="#7c5e42"/><path d="M14 31c5 1 11 4 14 7M50 31c-5 1-11 4-14 7M13 38c6 0 11 2 14 5M51 38c-6 0-11 2-14 5" stroke="#241911" stroke-width="2.1" stroke-linecap="round"/><path d="M26 20l2 7 4-5 4 5 2-7" fill="none" stroke="#1e150e" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round"/><ellipse cx="32" cy="42.5" rx="9.5" ry="6.2" fill="#f8fafc"/><path d="M28 33l4 8 4-8" fill="#a17b54"/><path d="M18 31q6-2 10 3q-4 4-10 0z" fill="#90a955" stroke="#16110d" stroke-width="1.4"/><path d="M46 31q-6-2-10 3q4 4 10 0z" fill="#90a955" stroke="#16110d" stroke-width="1.4"/><ellipse cx="23.5" cy="33" rx="2" ry="2.7" fill="#0d0d0d"/><ellipse cx="40.5" cy="33" rx="2" ry="2.7" fill="#0d0d0d"/><circle cx="24.5" cy="31.8" r="1" fill="#fff"/><circle cx="41.5" cy="31.8" r="1" fill="#fff"/><polygon points="32,40 28.5,43 35.5,43" fill="#b45a52"/><path d="M32 43v2.5M28 45.5q4 2 4 0q0 2 4 0" fill="none" stroke="#2f2218" stroke-width="1.4" stroke-linecap="round"/><path d="M24 41L7 38M24 43L6 44M24 45L9 50M40 41l17-3M40 43l18 1M40 45l15 6" stroke="#f8fafc" stroke-width="1.15" opacity=".88" stroke-linecap="round"/></svg>`,
    superfrog: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avFrg" cx="50%" cy="30%" r="76%"><stop offset="0%" stop-color="#365314"/><stop offset="100%" stop-color="#090c12"/></radialGradient></defs><rect width="64" height="64" fill="url(#avFrg)"/><rect x="44" y="8" width="12" height="10" rx="2.5" fill="#fbbf24" stroke="#78350f" stroke-width="1.2"/><path d="M47 8V5.5a3 3 0 0 1 6 0V8" fill="none" stroke="#fde047" stroke-width="1.8"/><circle cx="50" cy="13" r="1.4" fill="#78350f"/><path d="M10 64c2-14 10-20 22-20s20 6 22 20z" fill="#1e293b"/><polygon points="27,45 37,45 34,64 30,64" fill="#f8fafc"/><polygon points="32,46 29.5,56 32,60 34.5,56" fill="#eab308"/><circle cx="22" cy="22" r="7" fill="#65a30d"/><circle cx="42" cy="22" r="7" fill="#65a30d"/><ellipse cx="32" cy="34" rx="17.5" ry="13.5" fill="#84cc16"/><ellipse cx="32" cy="39" rx="13" ry="6.5" fill="#d9f99d"/><ellipse cx="22" cy="22" rx="3.4" ry="3.6" fill="#fef9c3"/><ellipse cx="42" cy="22" rx="3.4" ry="3.6" fill="#fef9c3"/><circle cx="22" cy="22.8" r="1.8" fill="#0f172a"/><circle cx="42" cy="22.8" r="1.8" fill="#0f172a"/><path d="M16 17.5q6-3 10.5.8M37.5 18.3q4.5-3.8 10.5-.8" fill="none" stroke="#1a2e05" stroke-width="2.1" stroke-linecap="round"/><path d="M32 34c-3.5-2.5-8.5-2-10 2.5c3.5 1 7.5 0 10-2.5zm0 0c3.5-2.5 8.5-2 10 2.5c-3.5 1-7.5 0-10-2.5z" fill="#18181b"/><path d="M26 42q6 2.5 12 0" fill="none" stroke="#365314" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    shrimp: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="avShr" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#38667d"/><stop offset="55%" stop-color="#7c7365"/><stop offset="100%" stop-color="#4e463b"/></linearGradient></defs><rect width="64" height="64" fill="url(#avShr)"/><ellipse cx="32" cy="56" rx="34" ry="12" fill="#8f8371"/><path d="M12 64c-1-12 6-20 20-20s21 8 20 20z" fill="#f5f3ef"/><ellipse cx="18" cy="53" rx="7" ry="5" fill="#4b4237" opacity=".88"/><ellipse cx="47" cy="55" rx="6" ry="4.5" fill="#4b4237" opacity=".82"/><polygon points="15,28 16,12 28,22" fill="#6b5c4a" stroke="#362e24" stroke-width="1.1"/><polygon points="49,28 48,12 36,22" fill="#6b5c4a" stroke="#362e24" stroke-width="1.1"/><polygon points="18,25 19,16 25,22" fill="#e5cfc4"/><polygon points="46,25 45,16 39,22" fill="#e5cfc4"/><ellipse cx="32" cy="35" rx="19" ry="16" fill="#f8f6f2"/><path d="M14 31c1-11 11-16 18-13-4 5-7 10-8 16-4 0-8-1-10-3z" fill="#5e503f"/><path d="M50 31c-1-11-11-16-18-13 4 5 7 10 8 16 4 0 8-1 10-3z" fill="#5e503f"/><path d="M21 21l2 5M26 20l1 5M43 21l-2 5M38 20l-1 5" stroke="#2c241b" stroke-width="1.6" stroke-linecap="round"/><ellipse cx="23.5" cy="34.5" rx="4.4" ry="4" fill="#e9c846" stroke="#29231d" stroke-width="1.4"/><ellipse cx="40.5" cy="34.5" rx="4.4" ry="4" fill="#e9c846" stroke="#29231d" stroke-width="1.4"/><circle cx="23.5" cy="34.5" r="1.9" fill="#0d0d0d"/><circle cx="40.5" cy="34.5" r="1.9" fill="#0d0d0d"/><circle cx="24.6" cy="33.1" r="1" fill="#fff"/><circle cx="41.6" cy="33.1" r="1" fill="#fff"/><circle cx="27" cy="42.5" r="1.4" fill="#b46a34" opacity=".8"/><circle cx="37" cy="42.5" r="1.4" fill="#b46a34" opacity=".8"/><polygon points="32,39.5 29,42.5 35,42.5" fill="#f29cb0"/><path d="M32 42.5v2.2M28 45q4 2 4 0q0 2 4 0" fill="none" stroke="#3b3228" stroke-width="1.4" stroke-linecap="round"/><path d="M21 41L7 39M21 44L8 47M43 41l14-2M43 44l13 3" stroke="#fff" stroke-width="1" opacity=".75" stroke-linecap="round"/></svg>`,
    paper: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="avPap" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" fill="url(#avPap)"/><polygon points="18,16 32,8 46,16 46,52 18,52" fill="#f8fafc"/><polygon points="32,8 46,16 32,20" fill="#cbd5e1"/><path d="M23 21h18" stroke="#94a3b8" stroke-width="1.5"/><rect x="20" y="29" width="10" height="7" rx="2" fill="#0f172a"/><rect x="34" y="29" width="10" height="7" rx="2" fill="#0f172a"/><path d="M30 32h4" stroke="#0f172a" stroke-width="2"/><rect x="22" y="31" width="6" height="3" rx="1" fill="#4ade80" opacity=".8"/><rect x="36" y="31" width="6" height="3" rx="1" fill="#4ade80" opacity=".8"/><path d="M26 44q6 5 12 0" fill="none" stroke="#1e293b" stroke-width="2.2" stroke-linecap="round"/><polygon points="27,13 32,6 37,13" fill="#4ade80"/></svg>`,
    joe: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avJoe" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#452c1e"/><stop offset="100%" stop-color="#161214"/></radialGradient></defs><rect width="64" height="64" fill="url(#avJoe)"/><path d="M25 18q-2-5 1-8M33 17q-2-5 1-8M41 19q-2-4 1-7" fill="none" stroke="#fde68a" stroke-width="2.2" stroke-linecap="round" opacity=".75"/><path d="M44 29h6a5 5 0 0 1 0 10h-6" fill="none" stroke="#e5e7eb" stroke-width="4"/><rect x="16" y="24" width="30" height="27" rx="7" fill="#f3f4f6"/><rect x="16" y="24" width="30" height="8" rx="4" fill="#d6d3d1"/><ellipse cx="31" cy="27" rx="12" ry="3" fill="#78350f"/><circle cx="25" cy="39" r="2.4" fill="#292524"/><circle cx="37" cy="39" r="2.4" fill="#292524"/><path d="M26 44q5 3 10 0" fill="none" stroke="#292524" stroke-width="2" stroke-linecap="round"/></svg>`,
    bord: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avBrd" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#0e4f5c"/><stop offset="100%" stop-color="#101820"/></radialGradient></defs><rect width="64" height="64" fill="url(#avBrd)"/><path d="M27 18l-2-8 7 6 4-9 2 10" fill="#38bdf8" stroke="#0c4a6e" stroke-width="1.2"/><circle cx="32" cy="37" r="18" fill="#0ea5e9"/><ellipse cx="32" cy="43" rx="11" ry="10" fill="#e0f2fe"/><circle cx="24" cy="33" r="5" fill="#fff"/><circle cx="40" cy="33" r="5" fill="#fff"/><circle cx="25" cy="33" r="2.6" fill="#0f172a"/><circle cx="39" cy="33" r="2.6" fill="#0f172a"/><polygon points="32,35 26,41 38,41" fill="#f59e0b"/><path d="M26 41l6 3 6-3" fill="#d97706"/></svg>`,
    jonathan: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="avJon" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1e3a8a"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" fill="url(#avJon)"/><path d="M12 58c2-12 10-16 20-16s18 4 20 16" fill="#2563eb"/><circle cx="32" cy="28" r="14" fill="#fde68a"/><path d="M18 26c1-11 27-12 28 0-6-5-22-5-28 0z" fill="#334155"/><circle cx="26" cy="29" r="4.5" fill="none" stroke="#0f172a" stroke-width="2"/><circle cx="38" cy="29" r="4.5" fill="none" stroke="#0f172a" stroke-width="2"/><path d="M30.5 29h3" stroke="#0f172a" stroke-width="2"/><circle cx="26" cy="29" r="1.4" fill="#0f172a"/><circle cx="38" cy="29" r="1.4" fill="#0f172a"/><path d="M27 36q5 3 10 0" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/><rect x="24" y="47" width="16" height="10" rx="1.5" fill="#f8fafc"/><path d="M32 47v10" stroke="#1e3a8a" stroke-width="1.5"/></svg>`,
    alien: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avAln" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#050b09"/></radialGradient></defs><rect width="64" height="64" fill="url(#avAln)"/><path d="M32 10c14 0 21 11 19 25-2 12-10 21-19 21S15 47 13 35C11 21 18 10 32 10z" fill="#84cc16"/><ellipse cx="23" cy="34" rx="7" ry="10" transform="rotate(-24 23 34)" fill="#052e16"/><ellipse cx="41" cy="34" rx="7" ry="10" transform="rotate(24 41 34)" fill="#052e16"/><ellipse cx="21.5" cy="31" rx="2" ry="3.6" transform="rotate(-24 21.5 31)" fill="#d9f99d" opacity=".75"/><ellipse cx="39.5" cy="31" rx="2" ry="3.6" transform="rotate(24 39.5 31)" fill="#d9f99d" opacity=".75"/><path d="M27 47q5 3 10 0" fill="none" stroke="#1a2e05" stroke-width="2" stroke-linecap="round"/></svg>`,
    secret_hero: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avBat" cx="50%" cy="25%" r="75%"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#090b10"/></radialGradient></defs><rect width="64" height="64" fill="url(#avBat)"/><circle cx="48" cy="14" r="7" fill="#fef08a" opacity=".2"/><polygon points="16,32 17,9 26,22" fill="#0f172a"/><polygon points="48,32 47,9 38,22" fill="#0f172a"/><path d="M16 32c0-10 32-10 32 0v14c0 6-6 10-16 10s-16-4-16-10V32z" fill="#111827"/><path d="M22 44h20v8c-4 3-16 3-20 0z" fill="#d6d3d1"/><polygon points="19,33 29,36 27,39 20,37" fill="#f8fafc"/><polygon points="45,33 35,36 37,39 44,37" fill="#f8fafc"/><path d="M27 48h10" stroke="#334155" stroke-width="2" stroke-linecap="round"/></svg>`,
    chatgpt: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="avGpt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" fill="url(#avGpt)"/><rect x="13" y="16" width="38" height="32" rx="12" fill="#1e293b" stroke="#2dd4bf" stroke-width="2.2"/><rect x="18" y="25" width="28" height="11" rx="5.5" fill="#042f2e"/><circle cx="26" cy="30.5" r="3" fill="#2dd4bf"/><circle cx="38" cy="30.5" r="3" fill="#2dd4bf"/><path d="M26 42h12" stroke="#5eead4" stroke-width="2.2" stroke-linecap="round"/><circle cx="32" cy="10" r="3" fill="#5eead4"/><path d="M32 13v3" stroke="#5eead4" stroke-width="2"/></svg>`,
    maggy: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avMag" cx="50%" cy="25%" r="75%"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#0b1224"/></radialGradient></defs><rect width="64" height="64" fill="url(#avMag)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#111827"/><circle cx="32" cy="33" r="13" fill="#fde68a"/><polygon points="18,24 21,10 28,18 32,7 36,18 43,10 46,24" fill="#fbbf24" stroke="#92400e" stroke-width="1.4"/><circle cx="27" cy="32" r="2" fill="#0f172a"/><circle cx="37" cy="32" r="2" fill="#0f172a"/><path d="M27 38q6 4 11-1" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/></svg>`,
    dr_nakamura: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avNak" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#3730a3"/><stop offset="100%" stop-color="#090c17"/></radialGradient></defs><rect width="64" height="64" fill="url(#avNak)"/><polygon points="48,6 37,24 44,24 38,38 54,18 46,18" fill="#38bdf8" opacity=".45"/><path d="M12 58c2-11 10-15 20-15s18 4 20 15" fill="#1e293b"/><circle cx="32" cy="31" r="14" fill="#fed7aa"/><path d="M18 25c1-9 27-10 28 0z" fill="#0f172a"/><rect x="18" y="21" width="28" height="4" rx="2" fill="#38bdf8"/><path d="M20 29h11v6a5 5 0 0 1-11 0zM33 29h11v6a5 5 0 0 1-11 0z" fill="#090b10"/><path d="M31 31h2" stroke="#090b10" stroke-width="2"/><path d="M22 31h6M35 31h6" stroke="#38bdf8" stroke-width="1.4" opacity=".8"/><path d="M27 40q5 3 11-1" fill="none" stroke="#9a3412" stroke-width="2.1" stroke-linecap="round"/></svg>`,
    paperbot: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="avPbt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#166534"/><stop offset="100%" stop-color="#090d12"/></linearGradient></defs><rect width="64" height="64" fill="url(#avPbt)"/><polygon points="14,22 32,8 50,22 46,52 18,52" fill="#e2e8f0" stroke="#4ade80" stroke-width="1.8"/><polygon points="32,8 50,22 32,20" fill="#94a3b8"/><rect x="19" y="29" width="26" height="9" rx="3" fill="#052e16"/><rect x="21" y="32" width="22" height="3" rx="1.5" fill="#4ade80"/><path d="M25 45h14" stroke="#334155" stroke-width="2.2" stroke-linecap="round"/></svg>`,
    fisherman: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avFsh" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#450a0a"/><stop offset="100%" stop-color="#090b0f"/></radialGradient></defs><rect width="64" height="64" fill="url(#avFsh)"/><path d="M48 10v28a7 7 0 0 1-14 0l4-4" fill="none" stroke="#cbd5e1" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="29" cy="34" rx="17" ry="11" fill="#334155" stroke="#94a3b8" stroke-width="1.6"/><polygon points="12,34 4,24 4,44" fill="#475569"/><rect x="24" y="28" width="16" height="8" rx="3" fill="#0f172a"/><circle cx="35" cy="32" r="3.4" fill="#ef4444"/><circle cx="35" cy="32" r="1.4" fill="#fecaca"/></svg>`,
    papermaster: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avPm" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#581c87"/><stop offset="100%" stop-color="#09070f"/></radialGradient></defs><rect width="64" height="64" fill="url(#avPm)"/><circle cx="32" cy="34" r="24" fill="none" stroke="#fbbf24" stroke-width="1.4" opacity=".45" stroke-dasharray="4 3"/><polygon points="16,28 19,12 29,23" fill="#18181b" stroke="#c084fc" stroke-width="1.6"/><polygon points="48,28 45,12 35,23" fill="#18181b" stroke="#c084fc" stroke-width="1.6"/><ellipse cx="32" cy="39" rx="18" ry="16" fill="#09090b" stroke="#fbbf24" stroke-width="1.6"/><polygon points="22,19 25,9 32,16 39,9 42,19" fill="#fbbf24"/><polygon points="20,35 29,37 26,41 21,39" fill="#c084fc"/><polygon points="44,35 35,37 38,41 43,39" fill="#c084fc"/><circle cx="25" cy="38" r="1.5" fill="#fff"/><circle cx="39" cy="38" r="1.5" fill="#fff"/><polygon points="32,43 29.5,46 34.5,46" fill="#fbbf24"/></svg>`,
    dr_boom: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avBm" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#9a3412"/><stop offset="100%" stop-color="#140907"/></radialGradient></defs><rect width="64" height="64" fill="url(#avBm)"/><path d="M35 16q4-7 11-6" fill="none" stroke="#d97706" stroke-width="2.4" stroke-linecap="round"/><polygon points="47,5 49,9 53,9 50,12 51,16 47,13 43,16 44,12 41,9 45,9" fill="#fde047"/><circle cx="31" cy="36" r="18" fill="#1f2937" stroke="#fb923c" stroke-width="1.6"/><rect x="25" y="15" width="12" height="5" rx="2" fill="#475569"/><rect x="17" y="29" width="12" height="8" rx="3" fill="#fef08a" stroke="#0f172a" stroke-width="2"/><rect x="33" y="29" width="12" height="8" rx="3" fill="#fef08a" stroke="#0f172a" stroke-width="2"/><path d="M29 33h4" stroke="#0f172a" stroke-width="2"/><circle cx="23" cy="33" r="2" fill="#dc2626"/><circle cx="39" cy="33" r="2" fill="#dc2626"/><path d="M22 44q9 6 18 0" fill="none" stroke="#f8fafc" stroke-width="2.4" stroke-linecap="round"/></svg>`,
    drook: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avDrk" cx="50%" cy="30%" r="78%"><stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#0b120e"/></radialGradient></defs><rect width="64" height="64" fill="url(#avDrk)"/><ellipse cx="20" cy="13" rx="6" ry="3.4" transform="rotate(-24 20 13)" fill="#4ade80"/><ellipse cx="44" cy="12" rx="6" ry="3.2" transform="rotate(26 44 12)" fill="#22c55e"/><ellipse cx="32" cy="10" rx="4.5" ry="2.8" fill="#86efac"/><path d="M16 24v-9h7v5h6v-5h6v5h6v-5h7v9l-3 5v25H19V29z" fill="#7c5536" stroke="#3f2715" stroke-width="1.5"/><path d="M23 26v26M31 24v28M40 27v25" stroke="#4f331d" stroke-width="1.4" opacity=".65" stroke-linecap="round"/><path d="M19 42l-7-4M45 40l7-5" stroke="#6b4423" stroke-width="3.2" stroke-linecap="round"/><circle cx="25" cy="34" r="3.4" fill="#18100a"/><circle cx="39" cy="34" r="3.4" fill="#18100a"/><circle cx="26" cy="33" r="1.2" fill="#fde68a"/><circle cx="40" cy="33" r="1.2" fill="#fde68a"/><path d="M27 44q5 3.2 10 0" fill="none" stroke="#2d1a0d" stroke-width="2" stroke-linecap="round"/><ellipse cx="49" cy="35" rx="3.4" ry="2" transform="rotate(-20 49 35)" fill="#4ade80"/></svg>`,
    platinumman: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="avPlt" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#e2e8f0"/><stop offset="50%" stop-color="#64748b"/><stop offset="100%" stop-color="#0f172a"/></linearGradient></defs><rect width="64" height="64" fill="url(#avPlt)"/><path d="M14 58c3-11 9-16 18-16s15 5 18 16" fill="#334155" stroke="#e2e8f0" stroke-width="1.4"/><polygon points="32,45 27,53 37,53" fill="#38bdf8"/><path d="M18 28c0-11 28-11 28 0v10c0 9-7 13-14 13s-14-4-14-13V28z" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.4"/><path d="M22 25l10-4 10 4v6H22z" fill="#0f172a"/><rect x="23" y="29" width="7" height="3.2" rx="1" fill="#7dd3fc"/><rect x="34" y="29" width="7" height="3.2" rx="1" fill="#7dd3fc"/><path d="M26 41h12" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/></svg>`,
    catman: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avCtm" cx="50%" cy="22%" r="75%"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#05070c"/></radialGradient></defs><rect width="64" height="64" fill="url(#avCtm)"/><circle cx="49" cy="14" r="6" fill="#fef08a" opacity=".28"/><path d="M10 64l8-20h28l8 20z" fill="#0f172a"/><polygon points="15,32 16,8 28,22" fill="#111827" stroke="#475569" stroke-width="1"/><polygon points="49,32 48,8 36,22" fill="#111827" stroke="#475569" stroke-width="1"/><ellipse cx="32" cy="36" rx="17.5" ry="16" fill="#0b0f17"/><path d="M22 44h20v6c-5 3-15 3-20 0z" fill="#334155"/><polygon points="19,32 29,35 27,38 20,36" fill="#fde047"/><polygon points="45,32 35,35 37,38 44,36" fill="#fde047"/><polygon points="32,42 29.5,45 34.5,45" fill="#94a3b8"/><path d="M23 44l-11-2M23 47l-10 3M41 44l11-2M41 47l10 3" stroke="#94a3b8" stroke-width="1" opacity=".7" stroke-linecap="round"/></svg>`,
    jolly_paper: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avJly" cx="50%" cy="30%" r="78%"><stop offset="0%" stop-color="#14532d"/><stop offset="100%" stop-color="#7f1d1d"/></radialGradient></defs><rect width="64" height="64" fill="url(#avJly)"/><circle cx="10" cy="14" r="1.6" fill="#fff" opacity=".8"/><circle cx="52" cy="18" r="1.3" fill="#fff" opacity=".7"/><circle cx="14" cy="48" r="1.2" fill="#fde047" opacity=".8"/><polygon points="18,22 32,12 46,22 46,54 18,54" fill="#f8fafc"/><path d="M16 24q16-19 32 0" fill="#dc2626"/><circle cx="49" cy="15" r="4.5" fill="#f8fafc"/><rect x="15" y="21" width="34" height="6.5" rx="3.2" fill="#f8fafc"/><rect x="20" y="32" width="10" height="7" rx="2" fill="#0f172a"/><rect x="34" y="32" width="10" height="7" rx="2" fill="#0f172a"/><path d="M30 35.5h4" stroke="#0f172a" stroke-width="2"/><rect x="22" y="34" width="6" height="3" rx="1" fill="#4ade80"/><rect x="36" y="34" width="6" height="3" rx="1" fill="#4ade80"/><path d="M26 45q6 5 12 0" fill="none" stroke="#b91c1c" stroke-width="2.4" stroke-linecap="round"/><polygon points="27,54 32,50 37,54" fill="#16a34a"/></svg>`,
    tofu: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avTfu" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#854d0e"/><stop offset="100%" stop-color="#14110b"/></radialGradient></defs><rect width="64" height="64" fill="url(#avTfu)"/><rect x="14" y="18" width="36" height="30" rx="8" fill="#fef9c3" stroke="#eab308" stroke-width="1.8"/><rect x="14" y="38" width="36" height="10" rx="5" fill="#fde047" opacity=".45"/><circle cx="25" cy="31" r="2.6" fill="#422006"/><circle cx="39" cy="31" r="2.6" fill="#422006"/><circle cx="22" cy="36" r="3" fill="#fda4af" opacity=".6"/><circle cx="42" cy="36" r="3" fill="#fda4af" opacity=".6"/><path d="M27 38q5 3.5 10 0" fill="none" stroke="#713f12" stroke-width="2" stroke-linecap="round"/></svg>`,
    pixel_pete: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avPxl" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#4c1d95"/><stop offset="100%" stop-color="#090714"/></radialGradient></defs><rect width="64" height="64" fill="url(#avPxl)"/><rect x="14" y="18" width="36" height="28" rx="6" fill="#1e1b4b" stroke="#a78bfa" stroke-width="2"/><rect x="19" y="23" width="26" height="14" rx="2" fill="#0f172a"/><rect x="23" y="27" width="6" height="6" fill="#38bdf8"/><rect x="35" y="27" width="6" height="6" fill="#4ade80"/><rect x="26" y="40" width="12" height="3" fill="#f472b6"/><rect x="21" y="12" width="22" height="6" rx="2" fill="#7c3aed"/></svg>`,
    noodle: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avNdl" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#9a3412"/><stop offset="100%" stop-color="#140907"/></radialGradient></defs><rect width="64" height="64" fill="url(#avNdl)"/><path d="M18 14L46 28M24 10L48 22" stroke="#d97706" stroke-width="2.6" stroke-linecap="round"/><path d="M12 31h40c-2 16-10 21-20 21s-18-5-20-21z" fill="#dc2626" stroke="#fde68a" stroke-width="1.5"/><path d="M15 31c6-6 12 4 17-3s12 5 17-1" fill="none" stroke="#fde047" stroke-width="3.2" stroke-linecap="round"/><circle cx="25" cy="39" r="2.2" fill="#fff"/><circle cx="39" cy="39" r="2.2" fill="#fff"/><path d="M27 44q5 3 10 0" fill="none" stroke="#fef08a" stroke-width="2" stroke-linecap="round"/></svg>`,
    pebble: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avPbl" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#475569"/><stop offset="100%" stop-color="#0f172a"/></radialGradient></defs><rect width="64" height="64" fill="url(#avPbl)"/><ellipse cx="32" cy="36" rx="20" ry="15" fill="#94a3b8" stroke="#e2e8f0" stroke-width="1.5"/><ellipse cx="26" cy="29" rx="7" ry="3.5" fill="#cbd5e1" opacity=".6"/><circle cx="25" cy="35" r="2.6" fill="#0f172a"/><circle cx="39" cy="35" r="2.6" fill="#0f172a"/><circle cx="26" cy="34" r="1" fill="#fff"/><circle cx="40" cy="34" r="1" fill="#fff"/><path d="M28 42q4 2.5 8 0" fill="none" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/></svg>`,
    pancake: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avPnk" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#78350f"/><stop offset="100%" stop-color="#150d07"/></radialGradient></defs><rect width="64" height="64" fill="url(#avPnk)"/><ellipse cx="32" cy="44" rx="20" ry="7" fill="#b45309"/><ellipse cx="32" cy="37" rx="20" ry="7" fill="#d97706"/><ellipse cx="32" cy="30" rx="20" ry="7" fill="#fbbf24"/><rect x="27" y="21" width="10" height="6" rx="1.5" fill="#fef9c3"/><path d="M20 31q4 11 8 3q4 14 8 2q4 8 8-4" fill="none" stroke="#92400e" stroke-width="3" stroke-linecap="round"/><circle cx="25" cy="42" r="2" fill="#291506"/><circle cx="39" cy="42" r="2" fill="#291506"/><path d="M28 46q4 2 8 0" fill="none" stroke="#291506" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    waffles: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avWfl" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#140d06"/></radialGradient></defs><rect width="64" height="64" fill="url(#avWfl)"/><rect x="13" y="13" width="38" height="38" rx="9" fill="#f59e0b" stroke="#78350f" stroke-width="2"/><path d="M25 14v36M39 14v36M14 25h36M14 39h36" stroke="#b45309" stroke-width="2.4"/><rect x="26" y="26" width="12" height="12" rx="2" fill="#fef9c3" stroke="#d97706" stroke-width="1.2"/><circle cx="21" cy="32" r="2.2" fill="#451a03"/><circle cx="43" cy="32" r="2.2" fill="#451a03"/></svg>`,
    daisy: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avDsy" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#3f6212"/><stop offset="100%" stop-color="#0b1307"/></radialGradient></defs><rect width="64" height="64" fill="url(#avDsy)"/><g fill="#fefce8"><circle cx="32" cy="17" r="7"/><circle cx="32" cy="47" r="7"/><circle cx="17" cy="32" r="7"/><circle cx="47" cy="32" r="7"/><circle cx="21" cy="21" r="7"/><circle cx="43" cy="21" r="7"/><circle cx="21" cy="43" r="7"/><circle cx="43" cy="43" r="7"/></g><circle cx="32" cy="32" r="11" fill="#facc15" stroke="#a16207" stroke-width="1.5"/><circle cx="28" cy="30" r="2" fill="#422006"/><circle cx="36" cy="30" r="2" fill="#422006"/><path d="M28 35q4 3 8 0" fill="none" stroke="#422006" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    taco: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avTco" cx="50%" cy="35%" r="75%"><stop offset="0%" stop-color="#c2410c"/><stop offset="100%" stop-color="#140805"/></radialGradient></defs><rect width="64" height="64" fill="url(#avTco)"/><path d="M12 40c0-17 40-17 40 0z" fill="#22c55e"/><circle cx="26" cy="27" r="4" fill="#ef4444"/><circle cx="38" cy="27" r="4" fill="#f97316"/><path d="M10 42c0-14 44-14 44 0c0 6-6 9-22 9s-22-3-22-9z" fill="#fbbf24" stroke="#92400e" stroke-width="2"/><circle cx="25" cy="40" r="2.2" fill="#451a03"/><circle cx="39" cy="40" r="2.2" fill="#451a03"/><path d="M28 45q4 2.5 8 0" fill="none" stroke="#451a03" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    marcus: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avMrc" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#3730a3"/><stop offset="100%" stop-color="#0b0c18"/></radialGradient></defs><rect width="64" height="64" fill="url(#avMrc)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#1e293b"/><circle cx="32" cy="31" r="13" fill="#fed7aa"/><path d="M19 29c1-11 25-11 26 0" fill="none" stroke="#818cf8" stroke-width="4.5"/><rect x="15" y="27" width="6" height="12" rx="3" fill="#6366f1"/><rect x="43" y="27" width="6" height="12" rx="3" fill="#6366f1"/><circle cx="27" cy="31" r="2" fill="#0f172a"/><circle cx="37" cy="31" r="2" fill="#0f172a"/><path d="M28 37q4 2 8 0" fill="none" stroke="#9a3412" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    chloe_p: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avChl" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#9d174d"/><stop offset="100%" stop-color="#140710"/></radialGradient></defs><rect width="64" height="64" fill="url(#avChl)"/><path d="M18 35h28l-4 18H22z" fill="#fbbf24" stroke="#92400e" stroke-width="1.5"/><path d="M14 35c0-10 8-16 18-16s18 6 18 16z" fill="#f472b6"/><circle cx="32" cy="15" r="4.5" fill="#ef4444"/><circle cx="26" cy="42" r="2.2" fill="#451a03"/><circle cx="38" cy="42" r="2.2" fill="#451a03"/><path d="M28 47q4 2.5 8 0" fill="none" stroke="#451a03" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    otto_r: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avOto" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#090d14"/></radialGradient></defs><rect width="64" height="64" fill="url(#avOto)"/><path d="M16 58c3-11 9-15 16-15s13 4 16 15" fill="#475569"/><circle cx="32" cy="31" r="13" fill="#e5e7eb"/><path d="M19 26h26v-5a6 6 0 0 0-6-6H25a6 6 0 0 0-6 6z" fill="#0ea5e9"/><rect x="19" y="23" width="26" height="4" rx="2" fill="#0369a1"/><rect x="21" y="29" width="9" height="6" rx="1.5" fill="#0f172a"/><rect x="34" y="29" width="9" height="6" rx="1.5" fill="#0f172a"/><path d="M28 39h8" stroke="#1e293b" stroke-width="2" stroke-linecap="round"/></svg>`,
    nia_f: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avNia" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#9a3412"/><stop offset="100%" stop-color="#120806"/></radialGradient></defs><rect width="64" height="64" fill="url(#avNia)"/><polygon points="15,30 16,10 29,22" fill="#ea580c"/><polygon points="49,30 48,10 35,22" fill="#ea580c"/><polygon points="19,27 20,16 26,23" fill="#18181b"/><polygon points="45,27 44,16 38,23" fill="#18181b"/><path d="M14 34q18-16 36 0L32 52z" fill="#f97316"/><path d="M14 34l18 18 8-8q-12 2-26-10zM50 34L32 52l-8-8q12 2 26-10z" fill="#f8fafc" opacity=".92"/><circle cx="24" cy="34" r="2.4" fill="#0f172a"/><circle cx="40" cy="34" r="2.4" fill="#0f172a"/><circle cx="32" cy="49" r="3" fill="#0f172a"/></svg>`,
    felix_g: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avFlx" cx="50%" cy="25%" r="75%"><stop offset="0%" stop-color="#312e81"/><stop offset="100%" stop-color="#070713"/></radialGradient></defs><rect width="64" height="64" fill="url(#avFlx)"/><circle cx="50" cy="14" r="5" fill="#fef08a" opacity=".6"/><ellipse cx="32" cy="36" rx="18" ry="18" fill="#57534e"/><ellipse cx="24" cy="31" rx="7" ry="7" fill="#fef9c3"/><ellipse cx="40" cy="31" rx="7" ry="7" fill="#fef9c3"/><circle cx="24" cy="31" r="3.4" fill="#0f172a"/><circle cx="40" cy="31" r="3.4" fill="#0f172a"/><polygon points="32,33 28,39 36,39" fill="#f59e0b"/><path d="M19 20l5 4M45 20l-5 4" stroke="#292524" stroke-width="3" stroke-linecap="round"/></svg>`,
    maya_c: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avMya" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#854d0e"/><stop offset="100%" stop-color="#0d0b05"/></radialGradient></defs><rect width="64" height="64" fill="url(#avMya)"/><polygon points="36,6 21,34 31,34 26,58 45,28 34,28" fill="#facc15" stroke="#fef9c3" stroke-width="1.5"/></svg>`,
    omar_t: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avOmr" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#0f766e"/><stop offset="100%" stop-color="#051313"/></radialGradient></defs><rect width="64" height="64" fill="url(#avOmr)"/><circle cx="32" cy="32" r="20" fill="#134e4a" stroke="#5eead4" stroke-width="2.2"/><polygon points="32,12 37,32 32,52 27,32" fill="#f8fafc"/><polygon points="32,12 37,32 27,32" fill="#ef4444"/><circle cx="32" cy="32" r="3" fill="#0f172a"/></svg>`,
    zara_k: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avZra" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#991b1b"/><stop offset="100%" stop-color="#0d0505"/></radialGradient></defs><rect width="64" height="64" fill="url(#avZra)"/><path d="M32 8c14 14 19 23 19 32a19 19 0 0 1-38 0c0-9 5-18 19-32z" fill="#ef4444"/><path d="M32 22c8 9 11 14 11 20a11 11 0 0 1-22 0c0-6 3-11 11-20z" fill="#fbbf24"/><circle cx="27" cy="40" r="2" fill="#450a0a"/><circle cx="37" cy="40" r="2" fill="#450a0a"/><path d="M28 46q4-2 8 0" fill="none" stroke="#450a0a" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    leo_s: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avLeo" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#120905"/></radialGradient></defs><rect width="64" height="64" fill="url(#avLeo)"/><circle cx="32" cy="34" r="20" fill="#b45309"/><circle cx="32" cy="34" r="14" fill="#fbbf24"/><circle cx="26" cy="31" r="2.3" fill="#451a03"/><circle cx="38" cy="31" r="2.3" fill="#451a03"/><polygon points="32,35 28,39 36,39" fill="#451a03"/><path d="M27 42q5 3 10 0" fill="none" stroke="#451a03" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    tessa_n: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avTsa" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#090c12"/></radialGradient></defs><rect width="64" height="64" fill="url(#avTsa)"/><circle cx="32" cy="32" r="20" fill="#f8fafc"/><circle cx="32" cy="32" r="14" fill="#ef4444"/><circle cx="32" cy="32" r="8" fill="#f8fafc"/><circle cx="32" cy="32" r="3.5" fill="#dc2626"/><path d="M32 6v10M32 48v10M6 32h10M48 32h10" stroke="#94a3b8" stroke-width="2" stroke-linecap="round"/></svg>`,
    rafa_b: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avRfa" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#0c4a6e"/><stop offset="100%" stop-color="#050c14"/></radialGradient></defs><rect width="64" height="64" fill="url(#avRfa)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#1e293b"/><circle cx="32" cy="31" r="13" fill="#fed7aa"/><path d="M18 27c2-11 26-12 28 0-6-4-22-4-28 0z" fill="#0f172a"/><polygon points="24,18 32,12 40,18" fill="#38bdf8"/><circle cx="27" cy="31" r="2" fill="#0f172a"/><circle cx="37" cy="31" r="2" fill="#0f172a"/><path d="M27 38q5 3 10-1" fill="none" stroke="#9a3412" stroke-width="2" stroke-linecap="round"/></svg>`,
    viktor_z: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avVkt" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#155e75"/><stop offset="100%" stop-color="#040e14"/></radialGradient></defs><rect width="64" height="64" fill="url(#avVkt)"/><polygon points="32,8 50,20 50,44 32,56 14,44 14,20" fill="#22d3ee" stroke="#ecfeff" stroke-width="2"/><polygon points="32,16 42,24 42,40 32,48 22,40 22,24" fill="#0891b2"/><circle cx="27" cy="31" r="2.2" fill="#ecfeff"/><circle cx="37" cy="31" r="2.2" fill="#ecfeff"/><path d="M27 39h10" stroke="#ecfeff" stroke-width="2" stroke-linecap="round"/></svg>`,
    chessbek_y: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avCby" cx="50%" cy="28%" r="75%"><stop offset="0%" stop-color="#065f46"/><stop offset="100%" stop-color="#04110e"/></radialGradient></defs><rect width="64" height="64" fill="url(#avCby)"/><polygon points="6,46 24,22 36,36 44,24 58,46" fill="#047857" opacity=".45"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#064e3b" stroke="#34d399" stroke-width="1.2"/><circle cx="32" cy="31" r="13" fill="#fde68a"/><path d="M19 27c2-11 24-11 26 0-6-4-20-4-26 0z" fill="#111827"/><circle cx="27" cy="31" r="2" fill="#0f172a"/><circle cx="37" cy="31" r="2" fill="#0f172a"/><path d="M27 38q5 2.5 10 0" fill="none" stroke="#92400e" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    soren_x: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avSrn" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#374151"/><stop offset="100%" stop-color="#07090d"/></radialGradient></defs><rect width="64" height="64" fill="url(#avSrn)"/><polygon points="15,32 17,10 29,24" fill="#6b7280"/><polygon points="49,32 47,10 35,24" fill="#6b7280"/><path d="M15 32q17-14 34 0L32 52z" fill="#9ca3af"/><path d="M24 36l8 16 8-16z" fill="#f3f4f6"/><polygon points="22,31 28,33 23,35" fill="#facc15"/><polygon points="42,31 36,33 41,35" fill="#facc15"/><circle cx="32" cy="49" r="2.8" fill="#0f172a"/></svg>`,
    ariel_gm: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avArl" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#92400e"/><stop offset="100%" stop-color="#0e0904"/></radialGradient></defs><rect width="64" height="64" fill="url(#avArl)"/><polygon points="32,8 38,24 55,24 41,34 46,51 32,41 18,51 23,34 9,24 26,24" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.6"/><circle cx="27" cy="30" r="2" fill="#451a03"/><circle cx="37" cy="30" r="2" fill="#451a03"/><path d="M28 35q4 2.5 8 0" fill="none" stroke="#451a03" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    prags_r: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avPrg" cx="50%" cy="28%" r="75%"><stop offset="0%" stop-color="#0369a1"/><stop offset="100%" stop-color="#050d18"/></radialGradient></defs><rect width="64" height="64" fill="url(#avPrg)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#0c4a6e" stroke="#38bdf8" stroke-width="1.2"/><circle cx="32" cy="31" r="13" fill="#d4a373"/><path d="M19 26c2-10 24-10 26 0z" fill="#0f172a"/><circle cx="26.5" cy="31" r="4" fill="none" stroke="#0f172a" stroke-width="1.8"/><circle cx="37.5" cy="31" r="4" fill="none" stroke="#0f172a" stroke-width="1.8"/><path d="M30.5 31h3" stroke="#0f172a" stroke-width="1.6"/><circle cx="26.5" cy="31" r="1.4" fill="#0f172a"/><circle cx="37.5" cy="31" r="1.4" fill="#0f172a"/><path d="M27 38q5 2.5 10 0" fill="none" stroke="#451a03" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    nodirbek: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avNdr" cx="50%" cy="28%" r="75%"><stop offset="0%" stop-color="#166534"/><stop offset="100%" stop-color="#05130a"/></radialGradient></defs><rect width="64" height="64" fill="url(#avNdr)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#14532d" stroke="#4ade80" stroke-width="1.3"/><rect x="18" y="47" width="28" height="3" fill="#38bdf8"/><circle cx="32" cy="31" r="13" fill="#fde68a"/><path d="M19 27c2-11 24-12 26 0-5-5-21-5-26 0z" fill="#18181b"/><path d="M23 28l6 1.5M41 28l-6 1.5" stroke="#18181b" stroke-width="1.8" stroke-linecap="round"/><circle cx="27" cy="32" r="2" fill="#0f172a"/><circle cx="37" cy="32" r="2" fill="#0f172a"/><path d="M27 38q5 3 10-1" fill="none" stroke="#92400e" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    javo_sins: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avJvo" cx="50%" cy="24%" r="76%"><stop offset="0%" stop-color="#0284c7"/><stop offset="55%" stop-color="#0f172a"/><stop offset="100%" stop-color="#05080f"/></radialGradient></defs><rect width="64" height="64" fill="url(#avJvo)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#0c4a6e" stroke="#fbbf24" stroke-width="1.5"/><circle cx="32" cy="33" r="13" fill="#fde68a"/><polygon points="18,24 21,10 28,17 32,6 36,17 43,10 46,24" fill="#fbbf24" stroke="#92400e" stroke-width="1.4"/><circle cx="27" cy="33" r="2" fill="#0f172a"/><circle cx="37" cy="33" r="2" fill="#0f172a"/><path d="M27 39q5 3.5 10-1" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/></svg>`,
    fabi_caro: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avFbi" cx="50%" cy="28%" r="75%"><stop offset="0%" stop-color="#5b21b6"/><stop offset="100%" stop-color="#0a0614"/></radialGradient></defs><rect width="64" height="64" fill="url(#avFbi)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#1e293b" stroke="#c4b5fd" stroke-width="1.2"/><circle cx="32" cy="31" r="13" fill="#fed7aa"/><path d="M19 26c1-11 25-11 26 0z" fill="#27272a"/><rect x="21" y="28" width="9" height="6" rx="1.8" fill="none" stroke="#0f172a" stroke-width="1.9"/><rect x="34" y="28" width="9" height="6" rx="1.8" fill="none" stroke="#0f172a" stroke-width="1.9"/><path d="M30 31h4" stroke="#0f172a" stroke-width="1.8"/><circle cx="25.5" cy="31" r="1.4" fill="#0f172a"/><circle cx="38.5" cy="31" r="1.4" fill="#0f172a"/><path d="M27 38h10" stroke="#9a3412" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    milo_pawn: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avMlo" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#1d4ed8"/><stop offset="100%" stop-color="#070e1c"/></radialGradient></defs><rect width="64" height="64" fill="url(#avMlo)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#1e3a8a"/><circle cx="32" cy="33" r="13" fill="#fed7aa"/><path d="M18 28c0-11 28-11 28 0H18z" fill="#3b82f6"/><rect x="18" y="25" width="32" height="4" rx="2" fill="#60a5fa"/><circle cx="27" cy="34" r="2" fill="#0f172a"/><circle cx="37" cy="34" r="2" fill="#0f172a"/><path d="M27 40q5 2.5 10 0" fill="none" stroke="#9a3412" stroke-width="1.9" stroke-linecap="round"/></svg>`,
    sienna_b: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avSna" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#9d4edd"/><stop offset="100%" stop-color="#12071d"/></radialGradient></defs><rect width="64" height="64" fill="url(#avSna)"/><path d="M32 14c13 0 21 9 20 20c-1 8-7 10-12 9c-4-1-6 4-1 7c-2 4-8 4-13 2c-12-4-17-13-15-24c2-9 11-14 21-14z" fill="#fde2e4" stroke="#f472b6" stroke-width="1.5"/><circle cx="24" cy="26" r="4" fill="#ef4444"/><circle cx="34" cy="22" r="4" fill="#facc15"/><circle cx="43" cy="28" r="4" fill="#38bdf8"/><circle cx="23" cy="36" r="4" fill="#22c55e"/><circle cx="36" cy="40" r="3.5" fill="#7c3aed"/></svg>`,
    bruno_k: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avBrn" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#5c4033"/><stop offset="100%" stop-color="#120b08"/></radialGradient></defs><rect width="64" height="64" fill="url(#avBrn)"/><circle cx="19" cy="21" r="7" fill="#78350f"/><circle cx="45" cy="21" r="7" fill="#78350f"/><circle cx="19" cy="21" r="3.5" fill="#d97706"/><circle cx="45" cy="21" r="3.5" fill="#d97706"/><circle cx="32" cy="35" r="17" fill="#92400e"/><ellipse cx="32" cy="41" rx="9" ry="7" fill="#fde68a"/><circle cx="25" cy="32" r="2.3" fill="#1c1917"/><circle cx="39" cy="32" r="2.3" fill="#1c1917"/><ellipse cx="32" cy="38" rx="3.4" ry="2.4" fill="#1c1917"/><path d="M28 43q4 2.5 8 0" fill="none" stroke="#1c1917" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    kira_v: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avKra" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#7f1d1d"/><stop offset="100%" stop-color="#0d0505"/></radialGradient></defs><rect width="64" height="64" fill="url(#avKra)"/><path d="M16 48L46 14M48 48L18 14" stroke="#f8fafc" stroke-width="5" stroke-linecap="round"/><path d="M16 48L46 14M48 48L18 14" stroke="#ef4444" stroke-width="2" stroke-linecap="round"/><path d="M14 42l8 8M50 42l-8 8" stroke="#fbbf24" stroke-width="4" stroke-linecap="round"/><circle cx="32" cy="31" r="6" fill="#1f2937" stroke="#f8fafc" stroke-width="2"/></svg>`,
    dante_m: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avDnt" cx="50%" cy="30%" r="75%"><stop offset="0%" stop-color="#7c2d12"/><stop offset="100%" stop-color="#0f0704"/></radialGradient></defs><rect width="64" height="64" fill="url(#avDnt)"/><path d="M14 20c10-6 26-6 36 0v18c0 12-9 18-18 20c-9-2-18-8-18-20z" fill="#fef3c7" stroke="#f59e0b" stroke-width="2"/><ellipse cx="24" cy="31" rx="4.5" ry="3" fill="#0f172a"/><ellipse cx="40" cy="31" rx="4.5" ry="3" fill="#0f172a"/><path d="M22 43q10 7 20 0" fill="none" stroke="#9a3412" stroke-width="2.6" stroke-linecap="round"/></svg>`,
    helena_q: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avHln" cx="50%" cy="28%" r="75%"><stop offset="0%" stop-color="#334155"/><stop offset="100%" stop-color="#080c14"/></radialGradient></defs><rect width="64" height="64" fill="url(#avHln)"/><polygon points="14,34 18,16 26,28 32,12 38,28 46,16 50,34" fill="#fbbf24" stroke="#fef9c3" stroke-width="1.6"/><rect x="14" y="34" width="36" height="8" rx="3" fill="#f59e0b"/><circle cx="18" cy="15" r="2.6" fill="#fef9c3"/><circle cx="32" cy="11" r="3" fill="#fef9c3"/><circle cx="46" cy="15" r="2.6" fill="#fef9c3"/><path d="M18 46h28v6c0 2-2 4-4 4H22c-2 0-4-2-4-4z" fill="#cbd5e1"/></svg>`,
    guki_d: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avGki" cx="50%" cy="26%" r="76%"><stop offset="0%" stop-color="#ea580c"/><stop offset="55%" stop-color="#1e293b"/><stop offset="100%" stop-color="#060910"/></radialGradient></defs><rect width="64" height="64" fill="url(#avGki)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#1e3a8a" stroke="#fb923c" stroke-width="1.4"/><circle cx="32" cy="31" r="13" fill="#c68642"/><path d="M18 28c1-12 27-12 28 0-5-5-23-5-28 0z" fill="#0f172a"/><path d="M22 39q10 8 20 0v5c-5 5-15 5-20 0z" fill="#0f172a"/><circle cx="27" cy="31" r="2" fill="#0f172a"/><circle cx="37" cy="31" r="2" fill="#0f172a"/><path d="M27 38q5 2.5 10 0" fill="none" stroke="#fef3c7" stroke-width="1.8" stroke-linecap="round"/></svg>`,
    hans_chessmann: `<svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg"><defs><radialGradient id="avHns" cx="50%" cy="26%" r="76%"><stop offset="0%" stop-color="#ea580c"/><stop offset="60%" stop-color="#7c2d12"/><stop offset="100%" stop-color="#0f0704"/></radialGradient></defs><rect width="64" height="64" fill="url(#avHns)"/><path d="M12 58c3-11 10-15 20-15s17 4 20 15" fill="#f97316" stroke="#fff7ed" stroke-width="1.4"/><circle cx="32" cy="32" r="13" fill="#fde68a"/><path d="M18 29c0-14 28-14 28 0c-3-4-8-1-14-3c-6 2-11-1-14 3z" fill="#78350f"/><circle cx="27" cy="32" r="2" fill="#0f172a"/><circle cx="37" cy="32" r="2" fill="#0f172a"/><path d="M26 39q6 4 12-2" fill="none" stroke="#92400e" stroke-width="2" stroke-linecap="round"/></svg>`
  };

  const BOT_FLAVOR = {
    cpu: "No ego. No excuses. Just math.",
    bezkitty: "Shows 1 Elo. Actually eats Grandmasters for breakfast.",
    superfrog: "Not so sigma, is he?",
    shrimp: "Not a single thought behind those golden eyes.",
    paper: "Built the whole platform. Still hangs his queen.",
    joe: "Powered entirely by lukewarm coffee and vibes.",
    bord: "One braincell, bouncing around like a DVD logo.",
    jonathan: "Zero hair drag, 100% aerodynamic 1000 Elo calculation.",
    alien: "Still mad about you stealing the Alien Gambit.",
    secret_hero: "Refuses to reveal who's under the mask. Everyone knows.",
    chatgpt: "Definitely not named after another AI. Definitely.",
    maggy: "Plays the Scandinavian because he can.",
    dr_nakamura: "Takes, takes, takes, and blames his mouse.",
    paperbot: "Zero caffeine, zero blunders, pure origami.",
    fisherman: "Hates chess. Still plays 1. e4 like a legend.",
    papermaster: "His coffee literally never gets cold.",
    dr_boom: "Stand ten feet back before making your move.",
    drook: "I am Drook.",
    platinumman: "Scratch the visor and he takes it personally.",
    catman: "Don't tell Bezkitty he's on the roster.",
    jolly_paper: "Check the date — his Elo ages like fine wine.",
    tofu: "Softer than a hanging queen on move four.",
    pixel_pete: "Still trying to enter the Konami code.",
    noodle: "Drops a fork on the board every other game.",
    pebble: "Just vibing diagonally.",
    pancake: "Flips the board mentally, loses the rook.",
    waffles: "Trades bishops for pawns purely for aesthetics.",
    daisy: "Castles fifty percent of the time, every time.",
    taco: "Move-two queen attacks with zero regrets.",
    marcus: "Lo-fi beats and back-rank defeats.",
    chloe_p: "Sees the knight fork half a second after releasing.",
    otto_r: "Will double rooks on the a-file no matter what.",
    nia_f: "Never accept a free pawn from a fox.",
    felix_g: "It's 2 AM and it's Caro-Kann time.",
    maya_c: "Blitz first, regret later.",
    omar_t: "Follows his compass straight to the outpost.",
    zara_k: "Pushes f5 even down a full rook.",
    leo_s: "Pure fearless calculation on vibes alone.",
    tessa_n: "Snipes every hanging pawn on the board.",
    rafa_b: "Lives inside double-edged chaos.",
    viktor_z: "Turns every cramped position into concrete.",
    chessbek_y: "Uzbek GM grit — sharp, solid, fearless.",
    soren_x: "Never met a kingside pawn storm he didn't like.",
    ariel_gm: "Turns +0.2 into a forced resignation.",
    prags_r: "Ice-cold prodigy with zero fear.",
    nodirbek: "2752 — one Elo ahead where it matters most.",
    javo_sins: "The reigning undisputed World Champion! 🇺🇿👑",
    fabi_caro: "Knows move 31 of a line you just invented.",
    milo_pawn: "Will trade queens before the pawn leaves e2.",
    sienna_b: "Never tolerates an ugly pawn structure.",
    bruno_k: "Eats the London System for all three meals.",
    kira_v: "Opposite-side castling or nothing.",
    dante_m: "Refuses draws out of pure theatrical pride.",
    helena_q: "Converts +0.3 rook endgames while half asleep.",
    guki_d: "Former World Champion. Calculates with stone-cold calm.",
    hans_chessmann: "100% Dutch. The chess speaks for itself."
  };

  function setBotAvatarEl(el, bot) {
    if (!el || !bot) return;
    const svg = BOT_AVATARS[bot.id];
    if (svg) {
      el.classList.add("has-svg");
      el.innerHTML = svg;
    } else {
      el.classList.remove("has-svg");
      el.textContent = bot.avatar || "🤖";
    }
  }

  for (const bot of BOT_ROSTER) {
    const extra = EXTRA_BOT_QUOTES[bot.id];
    if (!extra) continue;
    for (const kind of Object.keys(extra)) {
      if (!bot.quotes[kind]) bot.quotes[kind] = [];
      bot.quotes[kind].push(...extra[kind]);
    }
  }

  const BotsGame = (() => {
    let initialized = false;
    let playMode = "bots"; // "bots" | "pass" | "online"
    let passP1Name = "White";
    let passP2Name = "Black";
    const STANDARD_START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    let autoFlipPass = false;
    let passVariant = "classic"; // "classic" | "chess960" | "custom"
    let pass960Fen = null;
    let pass960Label = "RNBQKBNR";
    let passCustomFen = "4k3/8/8/8/8/8/3Q4/4K3 w - - 0 1";
    let passCustomBuilding = false;
    let matchStartFen = null;
    let posCtxMenuEl = null;
    let posCtxTarget = null; // [r, c]

    function isCustomBuilding() {
      return playMode === "pass" && passVariant === "custom" && passCustomBuilding;
    }

    function normalizeBoardCastling(board) {
      return {
        K: board[7][4] === "K" && board[7][7] === "R",
        Q: board[7][4] === "K" && board[7][0] === "R",
        k: board[0][4] === "k" && board[0][7] === "r",
        q: board[0][4] === "k" && board[0][0] === "r"
      };
    }

    function syncCustomFenFromState() {
      state.castling = normalizeBoardCastling(state.board);
      state.ep = null;
      const fen = stateToFen(state);
      passCustomFen = fen;
      matchStartFen = fen;
      const inp = document.getElementById("passFenInput");
      if (inp) inp.value = fen;
      const errEl = document.getElementById("passFenErr");
      if (errEl) {
        const chk = validateCustomFen(fen);
        errEl.textContent = chk.ok ? "" : chk.error;
      }
      renderBotHeaders();
      renderBoard();
    }

    function closePosCtxMenu() {
      if (posCtxMenuEl) posCtxMenuEl.classList.remove("show");
      posCtxTarget = null;
    }

    function ensurePosCtxMenu() {
      if (posCtxMenuEl) return posCtxMenuEl;
      const el = document.createElement("div");
      el.id = "posCtxMenu";
      el.className = "pos-ctx-menu";
      el.addEventListener("contextmenu", e => e.preventDefault());
      el.addEventListener("pointerdown", e => e.stopPropagation());
      document.body.appendChild(el);
      document.addEventListener("pointerdown", e => {
        if (!posCtxMenuEl?.classList.contains("show")) return;
        if (posCtxMenuEl.contains(e.target)) return;
        closePosCtxMenu();
      });
      window.addEventListener("keydown", e => {
        if (e.key === "Escape") closePosCtxMenu();
      });
      window.addEventListener("resize", closePosCtxMenu);
      window.addEventListener("scroll", closePosCtxMenu, true);
      posCtxMenuEl = el;
      return el;
    }

    function applyBuilderPiece(r, c, code) {
      if (code === "K" || code === "k") {
        // Keep at most one king per color: move existing king instead of duplicating
        for (let rr = 0; rr < 8; rr++) {
          for (let cc = 0; cc < 8; cc++) {
            if (state.board[rr][cc] === code && (rr !== r || cc !== c)) {
              state.board[rr][cc] = null;
            }
          }
        }
      }
      state.board[r][c] = code;
      history = [];
      selectedSq = null;
      legalForSelected = [];
      syncCustomFenFromState();
    }

    function setBuilderTimeControl(tcVal) {
      const sel = document.getElementById("timeControlSelect");
      if (sel) sel.value = tcVal;
      const tc = parseTimeControl(tcVal);
      tcBaseMs = tc.baseMs;
      tcIncMs = tc.incMs;
      timeMs = { w: tcBaseMs, b: tcBaseMs };
      renderClocks();
    }

    function openPosCtxMenu(r, c, clientX, clientY) {
      const menu = ensurePosCtxMenu();
      posCtxTarget = [r, c];
      const curPiece = state.board[r][c];
      const sqName = idxToSq(r, c);
      const tcSel = document.getElementById("timeControlSelect");
      const curTc = tcSel?.value || "unlimited";
      const quickTcs = [
        ["unlimited", "∞"],
        ["60+0", "1+0"],
        ["180+2", "3+2"],
        ["300+0", "5+0"],
        ["600+0", "10+0"]
      ];
      const wRow = ["K", "Q", "R", "B", "N", "P"].map(p =>
        `<button type="button" class="pos-ctx-pbtn${curPiece === p ? " active" : ""}" data-ctx-piece="${p}" title="Place White ${p}">${pieceSvg(p)}</button>`
      ).join("");
      const bRow = ["k", "q", "r", "b", "n", "p"].map(p =>
        `<button type="button" class="pos-ctx-pbtn${curPiece === p ? " active" : ""}" data-ctx-piece="${p}" title="Place Black ${p.toUpperCase()}">${pieceSvg(p)}</button>`
      ).join("");
      const tcPills = quickTcs.map(([val, lbl]) =>
        `<button type="button" class="pos-ctx-tc-pill${curTc === val ? " active" : ""}" data-ctx-tc="${val}">${lbl}</button>`
      ).join("");
      const tcOptions = tcSel
        ? Array.from(tcSel.options).map(o => `<option value="${o.value}"${o.value === curTc ? " selected" : ""}>${o.textContent}</option>`).join("")
        : `<option value="unlimited">∞ Unlimited</option>`;

      menu.innerHTML = `
        <div class="pos-ctx-head">
          <div class="pos-ctx-title"><span class="pos-ctx-sq">${sqName}</span><span>Edit Position</span></div>
          <button type="button" class="pos-ctx-close" data-ctx-act="close" title="Close">×</button>
        </div>
        <div>
          <div class="pos-ctx-lbl">White Pieces</div>
          <div class="pos-ctx-pieces">${wRow}</div>
        </div>
        <div>
          <div class="pos-ctx-lbl">Black Pieces</div>
          <div class="pos-ctx-pieces">${bRow}</div>
        </div>
        <button type="button" class="pos-ctx-btn danger" data-ctx-act="clear-sq"${curPiece ? "" : " disabled"}>🗑 Clear ${sqName}</button>
        <div>
          <div class="pos-ctx-lbl">Whose Move</div>
          <div class="pos-ctx-row">
            <button type="button" class="pos-ctx-btn${state.turn === "w" ? " active" : ""}" data-ctx-turn="w">♔ White</button>
            <button type="button" class="pos-ctx-btn${state.turn === "b" ? " active" : ""}" data-ctx-turn="b">♚ Black</button>
          </div>
        </div>
        <div>
          <div class="pos-ctx-lbl">Time Control</div>
          <div class="pos-ctx-tc-pills">${tcPills}</div>
          <select class="tc-select" data-ctx-tcsel="1" style="font-size:11px;padding:5px 7px;">${tcOptions}</select>
        </div>
        <div class="pos-ctx-foot">
          <button type="button" class="pos-ctx-btn" data-ctx-act="clear-board">Empty</button>
          <button type="button" class="pos-ctx-btn" data-ctx-act="start-pos">Start</button>
          <button type="button" class="pos-ctx-btn" data-ctx-act="flip">Flip</button>
        </div>
      `;

      menu.querySelectorAll("[data-ctx-piece]").forEach(btn => {
        btn.addEventListener("click", () => {
          applyBuilderPiece(r, c, btn.dataset.ctxPiece);
          closePosCtxMenu();
        });
      });
      menu.querySelectorAll("[data-ctx-turn]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.turn = btn.dataset.ctxTurn;
          if (autoFlipPass) { flipped = state.turn === "b"; updateCoords(); }
          menu.querySelectorAll("[data-ctx-turn]").forEach(b => b.classList.toggle("active", b === btn));
          syncCustomFenFromState();
        });
      });
      const updateTcUi = val => {
        setBuilderTimeControl(val);
        menu.querySelectorAll("[data-ctx-tc]").forEach(b => b.classList.toggle("active", b.dataset.ctxTc === val));
        const s = menu.querySelector("[data-ctx-tcsel]");
        if (s) s.value = val;
      };
      menu.querySelectorAll("[data-ctx-tc]").forEach(btn => {
        btn.addEventListener("click", () => updateTcUi(btn.dataset.ctxTc));
      });
      const ctxSel = menu.querySelector("[data-ctx-tcsel]");
      if (ctxSel) ctxSel.addEventListener("change", () => updateTcUi(ctxSel.value));

      menu.querySelector('[data-ctx-act="close"]')?.addEventListener("click", closePosCtxMenu);
      menu.querySelector('[data-ctx-act="clear-sq"]')?.addEventListener("click", () => {
        applyBuilderPiece(r, c, null);
        closePosCtxMenu();
      });
      menu.querySelector('[data-ctx-act="clear-board"]')?.addEventListener("click", () => {
        state.board = Array.from({ length: 8 }, () => new Array(8).fill(null));
        history = [];
        selectedSq = null;
        legalForSelected = [];
        syncCustomFenFromState();
        closePosCtxMenu();
      });
      menu.querySelector('[data-ctx-act="start-pos"]')?.addEventListener("click", () => {
        state = createStartState();
        history = [];
        selectedSq = null;
        legalForSelected = [];
        syncCustomFenFromState();
        closePosCtxMenu();
      });
      menu.querySelector('[data-ctx-act="flip"]')?.addEventListener("click", () => {
        flipped = !flipped;
        updateCoords();
        renderBotHeaders();
        renderBoard();
        closePosCtxMenu();
      });

      menu.classList.add("show");
      const pad = 10;
      const rect = menu.getBoundingClientRect();
      let x = clientX + 6;
      let y = clientY + 6;
      if (x + rect.width > window.innerWidth - pad) x = Math.max(pad, window.innerWidth - rect.width - pad);
      if (y + rect.height > window.innerHeight - pad) y = Math.max(pad, window.innerHeight - rect.height - pad);
      menu.style.left = `${x}px`;
      menu.style.top = `${y}px`;
    }

    function enterCustomBuildMode(rawFen = null) {
      botToken++;
      stopClock();
      clearBotFx();
      clearHint();
      closePosCtxMenu();
      botThinking = false;
      gameOver = false;
      endResult = "*";
      lastOnlineEloMeta = null;
      selectedSq = null;
      legalForSelected = [];
      premoveQueue = [];
      history = [];
      passVariant = "custom";
      passCustomBuilding = true;
      const targetFen = rawFen || passCustomFen;
      const check = validateCustomFen(targetFen);
      if (check.ok) {
        state = check.state;
        passCustomFen = check.fen;
        matchStartFen = check.fen;
      } else {
        try { state = fenToState(targetFen); } catch { state = createStartState(); }
        matchStartFen = stateToFen(state);
      }
      const inp = document.getElementById("passFenInput");
      if (inp) inp.value = stateToFen(state);
      const tc = parseTimeControl(document.getElementById("timeControlSelect")?.value || "unlimited");
      tcBaseMs = tc.baseMs;
      tcIncMs = tc.incMs;
      timeMs = { w: tcBaseMs, b: tcBaseMs };
      flipped = autoFlipPass ? state.turn === "b" : false;
      updateCoords();
      renderBotHeaders();
      renderClocks();
      renderBoard();
    }

    function generateChess960Fen() {
      const rank = new Array(8).fill(null);
      const even = [0, 2, 4, 6];
      const odd = [1, 3, 5, 7];
      rank[even[Math.floor(Math.random() * even.length)]] = "B";
      rank[odd[Math.floor(Math.random() * odd.length)]] = "B";
      const empty = () => rank.map((p, i) => (p ? -1 : i)).filter(i => i >= 0);
      let slots = empty();
      rank[slots[Math.floor(Math.random() * slots.length)]] = "Q";
      for (let n = 0; n < 2; n++) {
        slots = empty();
        rank[slots[Math.floor(Math.random() * slots.length)]] = "N";
      }
      slots = empty();
      rank[slots[0]] = "R";
      rank[slots[1]] = "K";
      rank[slots[2]] = "R";
      const whiteRank = rank.join("");
      const blackRank = whiteRank.toLowerCase();
      // Enable standard castling flags only when King sits on e-file and Rook on h/a-file
      let castle = "";
      if (rank[4] === "K" && rank[7] === "R") castle += "K";
      if (rank[4] === "K" && rank[0] === "R") castle += "Q";
      if (rank[4] === "K" && rank[7] === "R") castle += "k";
      if (rank[4] === "K" && rank[0] === "R") castle += "q";
      if (!castle) castle = "-";
      return { fen: `${blackRank}/pppppppp/8/8/8/8/PPPPPPPP/${whiteRank} w ${castle} - 0 1`, rank: whiteRank };
    }

    function validateCustomFen(raw) {
      const trimmed = (raw || "").trim();
      if (!trimmed) return { ok: false, error: "Paste a FEN string first." };
      const parts = trimmed.split(/\s+/);
      const rows = parts[0].split("/");
      if (rows.length !== 8) return { ok: false, error: "FEN must have 8 ranks separated by '/'." };
      let wKings = 0, bKings = 0;
      for (let r = 0; r < 8; r++) {
        let sum = 0;
        for (const ch of rows[r]) {
          if (/[1-8]/.test(ch)) sum += Number(ch);
          else if (/^[pnbrqkPNBRQK]$/.test(ch)) {
            if (ch === "K") wKings++;
            if (ch === "k") bKings++;
            if ((r === 0 || r === 7) && (ch === "p" || ch === "P")) {
              return { ok: false, error: "Pawns cannot sit on the 1st or 8th rank." };
            }
            sum += 1;
          } else {
            return { ok: false, error: `Invalid character "${ch}" in board layout.` };
          }
        }
        if (sum !== 8) return { ok: false, error: `Rank ${8 - r} has ${sum} squares instead of 8.` };
      }
      if (wKings !== 1 || bKings !== 1) return { ok: false, error: "Both sides must have exactly one King." };
      const turn = parts[1] || "w";
      if (turn !== "w" && turn !== "b") return { ok: false, error: `Side to move must be "w" or "b".` };
      const castle = parts[2] && /^[KQkq-]+$/.test(parts[2]) ? parts[2] : "-";
      const ep = parts[3] && /^(-|[a-h][36])$/.test(parts[3]) ? parts[3] : "-";
      const half = parts[4] && /^\d+$/.test(parts[4]) ? parts[4] : "0";
      const full = parts[5] && /^\d+$/.test(parts[5]) && Number(parts[5]) >= 1 ? parts[5] : "1";
      const normalized = `${parts[0]} ${turn} ${castle} ${ep} ${half} ${full}`;
      try {
        const st = fenToState(normalized);
        if (inCheck(st.board, opp(st.turn))) {
          return { ok: false, error: "The side not to move cannot already be in check." };
        }
        return { ok: true, state: st, fen: normalized };
      } catch (err) {
        return { ok: false, error: "Could not parse FEN position." };
      }
    }
    // Online state
    let ws = null;
    let wsConnected = false;
    let onlineQueued = false;
    let onlineRoomCode = null;
    let onlineInMatch = false;
    let onlineSpectating = false;
    let spectatorCount = 0;
    let pendingChallenge = null;
    let pendingJoinCode = null;
    let _connectWs = null;
    let _reconnectWs = null;
    let _respondChallenge = null;
    let _spectateRoom = null;
    let _joinRoom = null;
    let _sendChallenge = null;
    let onlineOpp = null; // { username, tag, tagColor, elo, avatar, flair }
    let onlineSeriesScore = null; // { white, black }
    let onlineYou = null; // { username, tag, tagColor, elo }
    let onlinePgnOverride = null;
    let selectedBot = BOT_ROSTER[0];
    let preferredSide = "w"; // "w" | "b" | "r"
    let userColor = "w";
    let flipped = false;
    let state = createStartState();
    let history = []; // [{ move, san, prevState, nextState, color, repKey }]
    let repMap = new Map();
    let gameOver = false;
    let endResult = "*";
    let botThinking = false;
    let botToken = 0;
    let selectedSq = null;
    let legalForSelected = [];
    let premoveQueue = []; // [{ fr, fc, tr, tc, promo? }]
    let pendingPromo = null;
    let dragInfo = null;
    let sqEls = [];
    let bFxTimers = [];
    // Time Control state
    let tcBaseMs = 0;       // 0 = unlimited
    let tcIncMs = 0;
    let timeMs = { w: 0, b: 0 };
    let clockRunning = false;
    let clockTimer = null;
    let lastTickTs = 0;
    // Hint state
    let hintCount = 0;
    let hintBusy = false;
    let hintText = "";

    function parseTimeControl(val) {
      if (!val || val === "unlimited") return { baseMs: 0, incMs: 0 };
      const [sec, inc] = val.split("+").map(Number);
      return { baseMs: (sec || 0) * 1000, incMs: (inc || 0) * 1000 };
    }

    function formatClock(ms) {
      const clamped = Math.max(0, ms);
      if (clamped < 20000) {
        const totalSec = Math.floor(clamped / 1000);
        const tenths = Math.floor((clamped % 1000) / 100);
        const m = Math.floor(totalSec / 60);
        const s = totalSec % 60;
        return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${tenths}`;
      }
      const totalSec = Math.ceil(clamped / 1000);
      const m = Math.floor(totalSec / 60);
      const s = totalSec % 60;
      return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    }

    function renderClocks() {
      const botEl = document.getElementById("botClock");
      const usrEl = document.getElementById("userClock");
      if (!tcBaseMs) {
        botEl.classList.remove("show", "active", "low");
        usrEl.classList.remove("show", "active", "low");
        return;
      }
      const botCol = playMode === "pass" ? (flipped ? "w" : "b") : opp(userColor);
      const usrCol = opp(botCol);
      botEl.textContent = formatClock(timeMs[botCol]);
      usrEl.textContent = formatClock(timeMs[usrCol]);
      botEl.classList.add("show");
      usrEl.classList.add("show");
      botEl.classList.toggle("active", !gameOver && clockRunning && state.turn === botCol);
      usrEl.classList.toggle("active", !gameOver && clockRunning && state.turn === usrCol);
      botEl.classList.toggle("low", timeMs[botCol] < 20000 && !gameOver);
      usrEl.classList.toggle("low", timeMs[usrCol] < 20000 && !gameOver);
    }

    function stopClock() {
      clockRunning = false;
      if (clockTimer) { clearInterval(clockTimer); clockTimer = null; }
      renderClocks();
    }

    function startClock() {
      if (!tcBaseMs || gameOver) return;
      if (clockRunning) return;
      clockRunning = true;
      lastTickTs = performance.now();
      clockTimer = setInterval(() => {
        if (!clockRunning || gameOver) { stopClock(); return; }
        const now = performance.now();
        const dt = now - lastTickTs;
        lastTickTs = now;
        const turn = state.turn;
        timeMs[turn] = Math.max(0, timeMs[turn] - dt);
        renderClocks();
        if (timeMs[turn] <= 0) {
          stopClock();
          handleTimeout(turn);
        }
      }, 100);
      renderClocks();
    }

    function handleTimeout(flaggedColor) {
      if (gameOver || playMode === "online") return;
      botToken++;
      EngineHub.stopCurrent();
      botThinking = false;
      gameOver = true;
      endResult = userColor === "w" ? "0-1" : "1-0";
      premoveQueue = [];
      clearHint();
      const winner = opp(flaggedColor);
      endResult = winner === "w" ? "1-0" : "0-1";
      document.getElementById("botGameStateLbl").textContent = winner === userColor
        ? `${selectedBot.name} flagged — You win!`
        : "You ran out of time";
      renderBoard();
      showBotEnding({ kind: "win", winner, winLabel: "Time", loseLabel: "Flagged" });
    }

    function clearHint() {
      hintText = "";
      if (botAnnots) botAnnots.setHint(null);
    }

    async function requestHint() {
      if (gameOver || botThinking || hintBusy) return;
      if (playMode === "bots" && state.turn !== userColor) return;
      const legal = generateLegalMoves(state);
      if (!legal.length) return;
      hintBusy = true;
      const btn = document.getElementById("btnBotHint");
      btn.disabled = true;
      document.getElementById("botGameStateLbl").innerHTML = `<span class="thinking-dot"></span>Finding best move…`;

      try {
        let bestMove = null;
        let evalLabel = "";
        if (EngineHub.isWasmReady()) {
          const depth = tcBaseMs && timeMs[userColor] < 15000 ? 7 : 10;
          const res = await EngineHub.searchPosition(stateToFen(state), depth, 1);
          if (res && res.pvs && res.pvs[0]) {
            const pv = res.pvs[0];
            bestMove = uciToMove(legal, pv.moveUci || res.bestUci);
            const evWhite = scoreFromWhite(pv.scoreCp, state.turn);
            evalLabel = formatEval(evWhite, pv.isMate, pv.mateIn);
          }
        }
        if (!bestMove) {
          let bestVal = -Infinity;
          for (const cand of legal) {
            const next = applyMoveFast(state, cand);
            const sc = -negamax(next, 1, -30000, 30000, 1);
            if (sc > bestVal) { bestVal = sc; bestMove = cand; }
          }
          evalLabel = formatEval(scoreFromWhite(bestVal, state.turn), Math.abs(bestVal) > 25000, null);
        }

        if (bestMove && !gameOver && (playMode === "pass" || state.turn === userColor)) {
          hintCount++;
          const san = moveToSan(state, bestMove, legal);
          hintText = `Hint: ${san} (${evalLabel})`;
          if (botAnnots) botAnnots.setHint({ fr: bestMove.fr, fc: bestMove.fc, tr: bestMove.tr, tc: bestMove.tc });
          Sound.badge("great");
          renderCapturedAndMoves();
        }
      } finally {
        hintBusy = false;
        btn.disabled = gameOver || botThinking || (playMode === "bots" && state.turn !== userColor);
      }
    }

    function generatePremoveTargets(board, col, fr, fc) {
      const p = board[fr][fc];
      if (!p || pieceColor(p) !== col) return [];
      const t = p.toLowerCase();
      const targets = [];
      const dir = col === "w" ? -1 : 1;
      const startRank = col === "w" ? 6 : 1;
      const promoRank = col === "w" ? 0 : 7;

      const push = (tr, tc, extra = {}) => {
        if (tr < 0 || tr > 7 || tc < 0 || tc > 7 || (tr === fr && tc === fc)) return;
        targets.push({ fr, fc, tr, tc, piece: p, isPremove: true, ...extra });
      };

      if (t === "p") {
        const r1 = fr + dir;
        if (r1 >= 0 && r1 < 8) {
          if (r1 === promoRank) {
            for (const pr of ["q","r","b","n"]) push(r1, fc, { promo: pr });
            for (const dc of [-1, 1]) if (fc + dc >= 0 && fc + dc < 8) for (const pr of ["q","r","b","n"]) push(r1, fc + dc, { promo: pr });
          } else {
            push(r1, fc);
            if (fr === startRank) push(fr + dir * 2, fc);
            for (const dc of [-1, 1]) push(r1, fc + dc);
          }
        }
      } else if (t === "n") {
        for (const [dr, dc] of [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]]) push(fr + dr, fc + dc);
      } else if (t === "b" || t === "r" || t === "q") {
        const dirs = t === "b" ? [[1,1],[1,-1],[-1,1],[-1,-1]] : t === "r" ? [[1,0],[-1,0],[0,1],[0,-1]] : [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]];
        for (const [dr, dc] of dirs) {
          let nr = fr + dr, nc = fc + dc;
          while (nr >= 0 && nr < 8 && nc >= 0 && nc < 8) {
            push(nr, nc);
            nr += dr; nc += dc;
          }
        }
      } else if (t === "k") {
        for (let dr = -1; dr <= 1; dr++) for (let dc = -1; dc <= 1; dc++) push(fr + dr, fc + dc);
        const kr = col === "w" ? 7 : 0;
        if (fr === kr && fc === 4) { push(kr, 6, { castle: "K" }); push(kr, 2, { castle: "Q" }); }
      }
      return targets;
    }

    function getDisplayBoard() {
      const b = state.board.map(row => row.slice());
      for (const pm of premoveQueue) {
        const p = b[pm.fr][pm.fc];
        if (!p || pieceColor(p) !== userColor) continue;
        b[pm.fr][pm.fc] = null;
        b[pm.tr][pm.tc] = pm.promo ? (userColor === "w" ? pm.promo.toUpperCase() : pm.promo) : p;
        if (p.toLowerCase() === "k" && Math.abs(pm.tc - pm.fc) === 2) {
          if (pm.tc === 6) { b[pm.tr][5] = b[pm.tr][7]; b[pm.tr][7] = null; }
          if (pm.tc === 2) { b[pm.tr][3] = b[pm.tr][0]; b[pm.tr][0] = null; }
        }
      }
      return b;
    }

    function clearPremoves() {
      if (!premoveQueue.length) return;
      premoveQueue = [];
      selectedSq = null;
      legalForSelected = [];
      renderBoard();
    }

    const gridEl = document.getElementById("botBoardGrid");
    const piecesEl = document.getElementById("botPiecesLayer");
    const fxEl = document.getElementById("botFxLayer");
    const wrapEl = document.getElementById("botBoardWrap");

    const lastQuoteByBot = {};
    function pickQuote(bot, kind) {
      const list = bot.quotes?.[kind];
      if (!list || !list.length) return "";
      if (list.length === 1) return list[0];
      const key = `${bot.id}:${kind}`;
      const prev = lastQuoteByBot[key];
      let pick = list[Math.floor(Math.random() * list.length)];
      for (let tries = 0; tries < 5 && pick === prev; tries++) {
        pick = list[Math.floor(Math.random() * list.length)];
      }
      lastQuoteByBot[key] = pick;
      return pick;
    }

    function say(text) {
      const el = document.getElementById("botChatBubble");
      if (el) el.textContent = text ? `"${text}"` : "";
    }

    function setTitlePill(el, bot) {
      if (bot.title) {
        el.style.display = "inline-block";
        el.textContent = bot.title;
        el.className = "title-pill " + (bot.titleClass || bot.title.toLowerCase());
        el.title = getTitleTooltip(bot.title) || bot.title;
      } else {
        el.style.display = "none";
        el.title = "";
      }
    }

    function getBotThemePalette(botId) {
      const map = {
        cpu:         { light: "#cbd5e1", dark: "#475569", pieceSet: "neo" },
        bezkitty:    { light: "#fbcfe8", dark: "#9d174d", pieceSet: "classic" },
        superfrog:   { light: "#b6f0a3", dark: "#2a6f35", pieceSet: "minimal" },
        shrimp:      { light: "#f5e6d3", dark: "#8b5e3c", pieceSet: "classic" },
        paper:       { light: "#e5e7eb", dark: "#4b5563", pieceSet: "classic" },
        joe:         { light: "#e7d3b8", dark: "#6f4e37", pieceSet: "classic" },
        bord:        { light: "#fde68a", dark: "#92400e", pieceSet: "minimal" },
        jonathan:    { light: "#bfdbfe", dark: "#1d4ed8", pieceSet: "classic" },
        alien:       { light: "#d8b4fe", dark: "#581c87", pieceSet: "minimal" },
        secret_hero: { light: "#94a3b8", dark: "#1f2937", pieceSet: "neo" },
        chatgpt:     { light: "#ccfbf1", dark: "#0f766e", pieceSet: "minimal" },
        maggy:       { light: "#dbeafe", dark: "#1e40af", pieceSet: "classic" },
        dr_nakamura: { light: "#fed7aa", dark: "#9a3412", pieceSet: "neo" },
        paperbot:    { light: "#d6b495", dark: "#914e22", pieceSet: "classic" },
        fisherman:   { light: "#e6eed6", dark: "#4b7b4c", pieceSet: "classic" },
        papermaster: { light: "#e9d5ff", dark: "#581c87", pieceSet: "neo" },
        dr_boom:     { light: "#fde68a", dark: "#9a3412", pieceSet: "neo" },
        drook:       { light: "#d8c3a5", dark: "#5c4028", pieceSet: "classic" },
        platinumman: { light: "#e2e8f0", dark: "#64748b", pieceSet: "neo" },
        catman:      { light: "#64748b", dark: "#1e293b", pieceSet: "neo" },
        jolly_paper: { light: "#f7d9d9", dark: "#9b1c1c", pieceSet: "classic" },
        tofu:        { light: "#fef9c3", dark: "#a16207", pieceSet: "classic" },
        pixel_pete:  { light: "#c4b5fd", dark: "#4c1d95", pieceSet: "minimal" },
        noodle:      { light: "#ffedd5", dark: "#c2410c", pieceSet: "classic" },
        pebble:      { light: "#e5e7eb", dark: "#6b7280", pieceSet: "classic" },
        pancake:     { light: "#fef3c7", dark: "#b45309", pieceSet: "classic" },
        waffles:     { light: "#fde68a", dark: "#a16207", pieceSet: "minimal" },
        daisy:       { light: "#fef9c3", dark: "#65a30d", pieceSet: "classic" },
        taco:        { light: "#fed7aa", dark: "#ea580c", pieceSet: "classic" },
        marcus:      { light: "#c7d2fe", dark: "#3730a3", pieceSet: "minimal" },
        chloe_p:     { light: "#fbcfe8", dark: "#be185d", pieceSet: "classic" },
        otto_r:      { light: "#cbd5e1", dark: "#334155", pieceSet: "neo" },
        nia_f:       { light: "#ffedd5", dark: "#9a3412", pieceSet: "neo" },
        felix_g:     { light: "#e0e7ff", dark: "#312e81", pieceSet: "classic" },
        maya_c:      { light: "#fef08a", dark: "#ca8a04", pieceSet: "neo" },
        omar_t:      { light: "#ccfbf1", dark: "#0f766e", pieceSet: "classic" },
        zara_k:      { light: "#fecaca", dark: "#991b1b", pieceSet: "neo" },
        leo_s:       { light: "#fde68a", dark: "#92400e", pieceSet: "neo" },
        tessa_n:     { light: "#e2e8f0", dark: "#475569", pieceSet: "minimal" },
        rafa_b:      { light: "#bae6fd", dark: "#0c4a6e", pieceSet: "neo" },
        milo_pawn:   { light: "#dbeafe", dark: "#2563eb", pieceSet: "classic" },
        sienna_b:    { light: "#fde2e4", dark: "#9d4edd", pieceSet: "minimal" },
        bruno_k:     { light: "#e7d3b8", dark: "#5c4033", pieceSet: "classic" },
        kira_v:      { light: "#fecaca", dark: "#7f1d1d", pieceSet: "neo" },
        dante_m:     { light: "#fde68a", dark: "#7c2d12", pieceSet: "neo" },
        helena_q:    { light: "#e2e8f0", dark: "#334155", pieceSet: "classic" },
        viktor_z:    { light: "#cffafe", dark: "#155e75", pieceSet: "minimal" },
        chessbek_y:  { light: "#a7f3d0", dark: "#065f46", pieceSet: "classic" },
        soren_x:     { light: "#d1d5db", dark: "#374151", pieceSet: "neo" },
        ariel_gm:    { light: "#fef3c7", dark: "#92400e", pieceSet: "classic" },
        prags_r:     { light: "#bae6fd", dark: "#0369a1", pieceSet: "neo" },
        nodirbek:    { light: "#bbf7d0", dark: "#166534", pieceSet: "neo" },
        javo_sins:   { light: "#fef08a", dark: "#854d0e", pieceSet: "neo" },
        fabi_caro:   { light: "#ddd6fe", dark: "#5b21b6", pieceSet: "classic" },
        guki_d:      { light: "#fed7aa", dark: "#c2410c", pieceSet: "classic" },
        hans_chessmann: { light: "#ffedd5", dark: "#ea580c", pieceSet: "neo" }
      };
      return map[botId] || { light: "#e0c49a", dark: "#8f623d", pieceSet: "neo" };
    }

    let _oppThemeTimer1 = null, _oppThemeTimer2 = null;
    function playOppThemeIntro(light, dark, label = "Opponent's Theme", oppPieceSet = "") {
      if (!wrapEl || !light || !dark) return;
      if (typeof prefs !== "undefined" && prefs.anims === false) return;
      clearTimeout(_oppThemeTimer1);
      clearTimeout(_oppThemeTimer2);
      wrapEl.querySelectorAll(".opp-theme-reveal").forEach(n => n.remove());
      const cur = typeof themeSummaryFromCode === "function" ? themeSummaryFromCode("") : null;
      const pSet = ["classic", "neo", "minimal"].includes(oppPieceSet) ? oppPieceSet : (cur?.pieceSet || activePieceSet || "classic");

      const ov = document.createElement("div");
      ov.className = "opp-theme-reveal";
      ov.style.setProperty("--ot-light", light);
      ov.style.setProperty("--ot-dark", dark);
      let sqHtml = "";
      for (let vr = 0; vr < 4; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const [br, bc] = visToRC(vr, vc);
          const pc = state?.board?.[br]?.[bc];
          const pHtml = pc ? pieceSvg(pc, pSet) : "";
          sqHtml += `<div class="ot-sq ${(vr + vc) % 2 === 0 ? "l" : "d"}">${pHtml}</div>`;
        }
      }
      const pCap = pSet.charAt(0).toUpperCase() + pSet.slice(1);
      const safeLbl = String(label || "Opponent's Theme").replace(/[&<>"']/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]));
      ov.innerHTML = `${sqHtml}<div class="opp-theme-pill">🎨 ${safeLbl} · ${pCap}</div>`;
      wrapEl.appendChild(ov);

      _oppThemeTimer1 = setTimeout(() => ov.classList.add("slide-off"), 1150);
      _oppThemeTimer2 = setTimeout(() => ov.remove(), 1950);
    }

    function playOppThemeEnding(outcome, light, dark, label, oppPieceSet = "") {
      if (!wrapEl || !light || !dark || outcome === "win") return;
      if (typeof prefs !== "undefined" && prefs.anims === false) return;
      clearTimeout(_oppThemeTimer1);
      clearTimeout(_oppThemeTimer2);
      wrapEl.querySelectorAll(".opp-theme-reveal").forEach(n => n.remove());
      const cur = typeof themeSummaryFromCode === "function" ? themeSummaryFromCode("") : null;
      const pSet = ["classic", "neo", "minimal"].includes(oppPieceSet) ? oppPieceSet : (cur?.pieceSet || activePieceSet || "classic");
      const rows = outcome === "lose" ? 8 : 4;

      const ov = document.createElement("div");
      ov.className = `opp-theme-reveal ${outcome === "lose" ? "end-full" : "end-half"}`;
      ov.style.setProperty("--ot-light", light);
      ov.style.setProperty("--ot-dark", dark);
      let sqHtml = "";
      for (let vr = 0; vr < rows; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const [br, bc] = visToRC(vr, vc);
          const pc = state?.board?.[br]?.[bc];
          const pHtml = pc ? pieceSvg(pc, pSet) : "";
          sqHtml += `<div class="ot-sq ${(vr + vc) % 2 === 0 ? "l" : "d"}">${pHtml}</div>`;
        }
      }
      const pCap = pSet.charAt(0).toUpperCase() + pSet.slice(1);
      const safeLbl = String(label || "Opponent").replace(/[&<>"']/g, ch => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[ch]));
      const pillTxt = outcome === "lose" ? `👑 ${safeLbl}'s Board · ${pCap}` : `½ Split Board · ${safeLbl}`;
      ov.innerHTML = `${sqHtml}<div class="opp-theme-pill">${pillTxt}</div>`;
      wrapEl.appendChild(ov);
      // Force reflow so the slide-in transition always animates smoothly from top edge
      void ov.offsetWidth;
      requestAnimationFrame(() => ov.classList.add("slide-in"));
    }

    function clearOppThemeOverlay() {
      clearTimeout(_oppThemeTimer1);
      clearTimeout(_oppThemeTimer2);
      clearTimeout(_goModalTimer);
      if (wrapEl) wrapEl.querySelectorAll(".opp-theme-reveal").forEach(n => n.remove());
      document.getElementById("gameOverModal")?.classList.remove("open");
    }

    let _goModalTimer = null;
    let _goScanTok = 0;
    let lastOnlineEloMeta = null;
    async function runFastPostGameScan(myColor, tok) {
      const counts = { brilliant: 0, great: 0, best: 0, inaccuracy: 0, mistake: 0, blunder: 0 };
      const slice = history.slice(0, 80);
      for (let i = 0; i < slice.length; i++) {
        if (tok !== _goScanTok) return null;
        const h = slice[i];
        if (h.color !== myColor) continue;
        const legal = generateLegalMoves(h.prevState);
        if (!legal.length) continue;
        const playedKey = moveToUci(h.move);
        const scored = legal.map(cand => {
          const ns = applyMoveFast(h.prevState, cand);
          return { uci: moveToUci(cand), sc: -negamax(ns, 0, -30000, 30000, 0), cand };
        }).sort((a, b) => b.sc - a.sc);
        const bestSc = scored[0].sc;
        const secSc = (scored[1] || scored[0]).sc;
        const playedEntry = scored.find(x => x.uci === playedKey) || scored[0];
        const loss = Math.max(0, bestSc - playedEntry.sc);
        const san = h.san || "";
        const matB = materialBalance(h.prevState.board);
        const matA = materialBalance(h.nextState.board);
        const matDrop = myColor === "w" ? (matB.diff - matA.diff) : (matA.diff - matB.diff);

        if (i >= 4 && matDrop >= 180 && loss <= 60 && (playedEntry.sc >= 20 || san.includes("+") || san.includes("#"))) counts.brilliant++;
        else if (playedKey === scored[0].uci && bestSc - secSc >= 140) counts.great++;
        else if (loss <= 15 || san.endsWith("#")) counts.best++;
        else if (loss >= 220) counts.blunder++;
        else if (loss >= 110) counts.mistake++;
        else if (loss >= 55) counts.inaccuracy++;
        if (i % 4 === 3) await new Promise(r => setTimeout(r, 0));
      }
      const defs = [
        { k: "brilliant", sym: "!!", color: "#26c2a3", lbl: "Brilliant", count: counts.brilliant },
        { k: "great",     sym: "!",  color: "#5b9bd5", lbl: "Great",     count: counts.great },
        { k: "best",      sym: "★",  color: "#81b64c", lbl: "Best",      count: counts.best },
        { k: "mistake",   sym: "?",  color: "#f59e0b", lbl: "Mistake",   count: counts.mistake },
        { k: "blunder",   sym: "??", color: "#ef4444", lbl: "Blunder",   count: counts.blunder },
        { k: "inaccuracy",sym: "?!", color: "#eab308", lbl: "Inacc.",    count: counts.inaccuracy }
      ];
      const top = defs.filter(d => d.count > 0).slice(0, 3);
      while (top.length < 3) {
        const next = defs.find(d => !top.includes(d));
        if (!next) break;
        top.push(next);
      }
      return top;
    }

    function openGameOverModal(ending) {
      const modal = document.getElementById("gameOverModal");
      if (!modal) return;
      const head = document.getElementById("goHead");
      const titleEl = document.getElementById("goTitle");
      const subEl = document.getElementById("goSub");
      const isDraw = ending.kind === "draw";
      const userWon = !isDraw && ending.winner === userColor;
      let outcome = isDraw ? "draw" : (userWon ? "win" : "lose");
      const _t = s => window.PaperChessI18n ? window.PaperChessI18n.t(s) : s;
      const rawTitle = isDraw ? _t("Draw!") : (userWon ? _t("You Won!") : _t("You Lost"));
      let titleTxt = isDraw ? `🤝 ${rawTitle}` : (userWon ? `🏆 ${rawTitle}` : `💀 ${rawTitle}`);
      if (playMode === "pass" && !isDraw) {
        const wNm = ending.winner === "w" ? (passP1Name.trim() || "White") : (passP2Name.trim() || "Black");
        titleTxt = `🏆 ${wNm} Won!`;
        outcome = "win";
      }
      const rawReason = isDraw ? (ending.reason || "Agreement") : (ending.winLabel === "Time" || ending.loseLabel === "Flagged" ? "Timeout" : ending.loseLabel === "Resign" ? "Resignation" : ending.loseLabel === "Abandon" ? "Abandonment" : "Checkmate");
      head.className = `go-head ${outcome}`;
      titleEl.textContent = titleTxt;
      subEl.textContent = _t(`By ${rawReason}`);

      const rRow = document.getElementById("goRatingRow");
      const uObj = typeof AuthApp !== "undefined" ? AuthApp.getUser() : null;
      if (rRow && uObj && (playMode === "online" || playMode === "bots")) {
        const cat = lastOnlineEloMeta?.category || "rapid";
        const key = `elo_${cat}`;
        const eloVal = uObj[key] || uObj.elo_rapid || 1200;
        const delta = playMode === "online" ? (lastOnlineEloMeta?.eloDelta || 0) : 0;
        document.getElementById("goRatingIcon").textContent = cat === "bullet" ? "⚡" : cat === "blitz" ? "🔥" : "⏱";
        document.getElementById("goRatingVal").textContent = String(eloVal);
        const dEl = document.getElementById("goRatingDelta");
        if (delta) {
          dEl.textContent = delta > 0 ? `+${delta}` : String(delta);
          dEl.className = `go-rating-delta ${delta > 0 ? "pos" : "neg"}`;
        } else {
          dEl.textContent = "";
          dEl.className = "go-rating-delta";
        }
        document.getElementById("goRatingLabel").textContent = `${cat.charAt(0).toUpperCase() + cat.slice(1)} Rating`;
        rRow.style.display = "inline-flex";
      } else if (rRow) {
        rRow.style.display = "none";
      }

      const cId = typeof activeCoachId !== "undefined" ? activeCoachId : "paper";
      const lastHist = history.length ? history[history.length - 1] : null;
      const endSans = history.map(h => String(h.san || "").replace(/[+#!?]+$/g, ""));
      const endMotifRaw = lastHist ? detectSpecialMotifFromSans(endSans, { ...lastHist.move, san: lastHist.san, nextState: lastHist.nextState, isMate: ending.kind === "mate" }) : null;
      const endMotif = (endMotifRaw && userWon && window.PaperChessLines?.SPECIAL_MOTIF_LINES?.[`${endMotifRaw}_win`])
        ? `${endMotifRaw}_win`
        : endMotifRaw;
      let line = "";
      const trPg = window.PaperChessI18n?.postGameLine
        ? window.PaperChessI18n.postGameLine(isDraw && /stalemate/i.test(rawReason) ? "stalemate" : /timeout|time/i.test(rawReason) ? "timeout" : /resign/i.test(rawReason) ? "resign" : outcome)
        : null;
      if (trPg) {
        line = trPg;
      } else if (endMotif && window.PaperChessLines?.SPECIAL_MOTIF_LINES?.[endMotif]?.[cId]) {
        const sp = window.PaperChessLines.SPECIAL_MOTIF_LINES[endMotif][cId];
        line = sp[Math.floor(Math.random() * sp.length)];
      } else {
        const bank = (window.PaperChessLines?.POST_GAME_LINES || {})[cId] || window.PaperChessLines?.POST_GAME_LINES?.paper;
        let bucket = outcome;
        if (isDraw && /stalemate/i.test(rawReason)) bucket = "stalemate";
        else if (/timeout|time/i.test(rawReason)) bucket = "timeout";
        else if (/resign/i.test(rawReason)) bucket = "resign";
        const pool = bank?.[bucket] || bank?.[outcome] || ["GG!"];
        line = pool[Math.floor(Math.random() * pool.length)];
      }
      const avEl = document.getElementById("goCoachAvatar");
      if (avEl && typeof setCoachAvatarEl === "function") setCoachAvatarEl(avEl, cId);
      document.getElementById("goCoachText").textContent = line;

      const badgesBox = document.getElementById("goBadges");
      const myColor = playMode === "pass" ? (endResult === "0-1" ? "b" : "w") : userColor;
      const scanTok = ++_goScanTok;
      badgesBox.innerHTML = [0, 1, 2].map(() =>
        `<div class="go-badge-pill" title="May change in analysis."><div class="go-badge-top" style="color:var(--text-muted);font-size:13px;">⚡</div><div class="go-badge-lbl" style="color:var(--text-muted);">Scanning…</div></div>`
      ).join("");
      runFastPostGameScan(myColor, scanTok).then(top3 => {
        if (!top3 || scanTok !== _goScanTok) return;
        badgesBox.innerHTML = top3.map(b =>
          `<div class="go-badge-pill" title="May change in analysis." style="cursor:help;">
            <div class="go-badge-top">
              <span class="go-badge-circ" style="background:${b.color};">${b.sym}</span>
              <span style="color:${b.color};">${b.count}</span>
            </div>
            <div class="go-badge-lbl" style="color:${b.color};">${window.PaperChessI18n?.badgeLabel ? window.PaperChessI18n.badgeLabel(b.k, b.lbl) : b.lbl}</div>
          </div>`
        ).join("");
      });

      const tcRaw = document.getElementById("timeControlSelect")?.value || "unlimited";
      const tcDisp = tcRaw === "unlimited" ? "Casual" : tcRaw.replace(/(\d+)\+(\d+)/, (_, s, i) => Number(i) > 0 ? `${Math.max(1, Math.round(Number(s) / 60))}+${i}` : `${Math.max(1, Math.round(Number(s) / 60))} min`);
      const newBtn = document.getElementById("btnGoNew");
      if (newBtn) newBtn.textContent = `New ${tcDisp}`;

      const remBtn = document.getElementById("btnGoRematch");
      if (remBtn) remBtn.style.display = onlineSpectating ? "none" : "";

      modal.classList.add("open");
    }

    function fmtScoreNum(n) {
      return Number.isInteger(n) ? String(n) : Number(n || 0).toFixed(1);
    }
    function streamMask(name, fallback = "Opponent") {
      return (typeof prefs !== "undefined" && prefs.streamerMode) ? fallback : name;
    }

    function setOnlineAvatarEl(el, info) {
      if (!el) return;
      const inner = typeof renderUserAvatarInner === "function"
        ? renderUserAvatarInner(info?.avatar || "", info?.username || "?")
        : (info?.username?.[0] || "?").toUpperCase();
      if (inner.startsWith("<")) {
        el.classList.add("has-svg");
        el.innerHTML = inner;
      } else {
        el.classList.remove("has-svg");
        el.textContent = inner;
      }
    }

    function renderBotHeaders() {
      const isPass = playMode === "pass";
      const isOnline = playMode === "online";
      document.getElementById("passConfigBox").style.display = isPass ? "block" : "none";
      document.getElementById("onlineConfigBox").style.display = isOnline ? "block" : "none";
      document.getElementById("botsOnlyControls").style.display = (isPass || isOnline) ? "none" : "block";
      document.getElementById("botRosterList").style.display = (isPass || isOnline) ? "none" : "block";
      document.getElementById("btnStartBotMatch").style.display = isOnline ? "none" : "block";
      document.getElementById("btnBotDraw").style.display = (isOnline && onlineInMatch && !gameOver) ? "inline-flex" : "none";
      document.getElementById("btnBotRematch").style.display = (isOnline && !onlineInMatch && !onlineSpectating && gameOver && !!onlineOpp) ? "inline-flex" : "none";
      document.getElementById("onlineChatWrap").classList.toggle("show", isOnline && (onlineInMatch || onlineSpectating || gameOver));
      const specPill = document.getElementById("specCountPill");
      const leaveSpecBtn = document.getElementById("btnLeaveSpectate");
      if (specPill) {
        specPill.style.display = (isOnline && (onlineInMatch || onlineSpectating) && spectatorCount > 0) ? "inline-block" : "none";
        specPill.textContent = `👁 ${spectatorCount}`;
      }
      if (leaveSpecBtn) leaveSpecBtn.style.display = (isOnline && onlineSpectating) ? "inline-flex" : "none";
      document.querySelectorAll("[data-playmode]").forEach(b => b.classList.toggle("active", b.dataset.playmode === playMode));

      if (isOnline) {
        const youName = onlineYou?.username || (typeof AuthApp !== "undefined" && AuthApp.getUser()?.username) || "Guest";
        const oppName = onlineOpp?.username || "Waiting for opponent…";
        if (onlineSpectating && onlineYou && onlineOpp) {
          const hAv = document.getElementById("botHeroAvatar");
        hAv.classList.remove("has-svg");
        hAv.textContent = "👁";
          document.getElementById("botHeroName").textContent = `${onlineYou.username} vs ${onlineOpp.username}`;
          document.getElementById("botHeroElo").textContent = onlineRoomCode ? `#${onlineRoomCode}` : "SPEC";
          document.getElementById("botHeroBio").textContent = `Spectating live match · ${spectatorCount} watching · Chat is live.`;
          document.getElementById("botHeroTitle").style.display = "none";

          const tAv = document.getElementById("botTopAvatar");
          setOnlineAvatarEl(tAv, onlineOpp);
          const oppDisp = `${streamMask(onlineOpp.username, "Black")}${onlineOpp.flair && !(typeof prefs !== "undefined" && prefs.streamerMode) ? " " + onlineOpp.flair : ""}`;
          const youDisp = `${streamMask(onlineYou.username, "White")}${onlineYou.flair && !(typeof prefs !== "undefined" && prefs.streamerMode) ? " " + onlineYou.flair : ""}`;
          document.getElementById("botTopName").textContent = oppDisp;
          document.getElementById("botTopElo").textContent = `(${onlineOpp.elo})`;
          const tt = document.getElementById("botTopTitle");
          if (onlineOpp.tag) { tt.style.display = "inline-block"; tt.textContent = onlineOpp.tag; tt.className = `utag ${onlineOpp.tagColor || "green"}`; tt.title = getTitleTooltip(onlineOpp.tag); }
          else tt.style.display = "none";
          document.getElementById("botChatBubble").textContent = `Spectating · ${state.turn === "w" ? `${youDisp} to move` : `${oppDisp} to move`}`;

          const uAv = document.getElementById("botUserAvatar");
          uAv.className = "player-avatar white";
          setOnlineAvatarEl(uAv, onlineYou);
          document.getElementById("botUserSideLbl").textContent = `(${youDisp} · ${onlineYou.elo})`;
          return;
        }
        const hAv = document.getElementById("botHeroAvatar");
        hAv.classList.remove("has-svg");
        hAv.textContent = "🌐";
        const isSm = typeof prefs !== "undefined" && prefs.streamerMode;
        const safeOpp = isSm ? "Opponent" : oppName;
        const safeYou = isSm ? "You" : youName;
        const mySc = onlineSeriesScore ? (userColor === "w" ? onlineSeriesScore.white : onlineSeriesScore.black) : 0;
        const opSc = onlineSeriesScore ? (userColor === "w" ? onlineSeriesScore.black : onlineSeriesScore.white) : 0;
        const hasSeries = onlineSeriesScore && (mySc > 0 || opSc > 0);
        const oppFlairStr = (!isSm && onlineOpp?.flair) ? ` ${onlineOpp.flair}` : "";
        const youFlairStr = (!isSm && onlineYou?.flair) ? ` ${onlineYou.flair}` : "";
        document.getElementById("botHeroName").innerHTML = onlineInMatch
          ? `vs. ${safeOpp}${oppFlairStr}${hasSeries ? `<span class="series-score-pill" title="Head-to-head series score">${fmtScoreNum(mySc)} – ${fmtScoreNum(opSc)}</span>` : ""}`
          : "Online Lobby";
        document.getElementById("botHeroElo").textContent = onlineRoomCode ? (isSm ? "#••••••" : `#${onlineRoomCode}`) : "LIVE";
        document.getElementById("botHeroBio").textContent = onlineInMatch
          ? `Rated if both players are signed in · ${userColor === "w" ? "You play White" : "You play Black"}.`
          : "Quick Match, share a room link, or watch a live game below.";
        document.getElementById("botHeroTitle").style.display = "none";

        const tAv = document.getElementById("botTopAvatar");
        if (onlineOpp && !isSm) setOnlineAvatarEl(tAv, onlineOpp);
        else { tAv.classList.remove("has-svg"); tAv.textContent = isSm ? "🎭" : (onlineOpp ? (onlineOpp.username[0] || "O").toUpperCase() : "🌐"); }
        document.getElementById("botTopName").innerHTML = `${safeOpp}${oppFlairStr}${hasSeries ? `<span class="series-score-pill" title="Opponent series score">${fmtScoreNum(opSc)}</span>` : ""}`;
        document.getElementById("botTopElo").textContent = onlineOpp ? `(${onlineOpp.elo})` : "";
        const tt = document.getElementById("botTopTitle");
        if (onlineOpp?.tag && !isSm) {
          tt.style.display = "inline-block";
          tt.textContent = onlineOpp.tag;
          tt.className = `utag ${onlineOpp.tagColor || "green"}`;
          tt.title = getTitleTooltip(onlineOpp.tag);
        } else tt.style.display = "none";
        document.getElementById("botChatBubble").textContent = onlineInMatch
          ? `Live match · ${state.turn === userColor ? "Your move" : `${safeOpp}'s move`}`
          : "Find a match or share a room code.";

        const uAv = document.getElementById("botUserAvatar");
        uAv.className = "player-avatar " + (userColor === "w" ? "white" : "black");
        setOnlineAvatarEl(uAv, onlineYou || { username: youName, avatar: (typeof AuthApp !== "undefined" && AuthApp.getUser()?.avatar) || "" });
        document.getElementById("botUserSideLbl").innerHTML = `(${safeYou}${youFlairStr}${onlineYou?.elo ? ` · ${onlineYou.elo}` : ""})${hasSeries ? `<span class="series-score-pill" title="Your series score">${fmtScoreNum(mySc)}</span>` : ""}`;
        return;
      }

      const b960Box = document.getElementById("bot960Box");
      const bCustomBox = document.getElementById("botCustomBox");
      const b960Rank = document.getElementById("bot960Rank");
      if (b960Box) b960Box.style.display = passVariant === "chess960" ? "flex" : "none";
      if (bCustomBox) bCustomBox.style.display = passVariant === "custom" ? "block" : "none";
      if (b960Rank) b960Rank.textContent = pass960Label;
      document.querySelectorAll("[data-botvar]").forEach(b => b.classList.toggle("active", b.dataset.botvar === passVariant));

      if (isPass) {
        const wN = passP1Name.trim() || "White";
        const bN = passP2Name.trim() || "Black";
        const p960Box = document.getElementById("pass960Box");
        const pCustomBox = document.getElementById("passCustomBox");
        const p960Rank = document.getElementById("pass960Rank");
        if (p960Box) p960Box.style.display = passVariant === "chess960" ? "flex" : "none";
        if (pCustomBox) pCustomBox.style.display = passVariant === "custom" ? "block" : "none";
        if (p960Rank) p960Rank.textContent = pass960Label;
        document.querySelectorAll("[data-passvar]").forEach(b => b.classList.toggle("active", b.dataset.passvar === passVariant));
        document.querySelectorAll("[data-passturn]").forEach(b => b.classList.toggle("active", b.dataset.passturn === state.turn));
        const editToggle = document.getElementById("btnPassEditToggle");
        if (editToggle) {
          editToggle.textContent = passCustomBuilding ? "Done Editing" : "Edit Board";
          editToggle.classList.toggle("accent", passCustomBuilding);
        }
        const buildHint = document.getElementById("passBuildHint");
        if (buildHint) {
          buildHint.innerHTML = passCustomBuilding
            ? `✏️ <strong>Build Mode:</strong> Right-click any square for pieces, turn &amp; time. Drag freely.`
            : `✅ Playing custom position · click <strong>Edit Board</strong> to modify.`;
        }
        wrapEl.classList.toggle("is-building", isCustomBuilding());

        const hAv = document.getElementById("botHeroAvatar");
        hAv.classList.remove("has-svg");
        if (passVariant === "chess960") {
          hAv.textContent = "🎲";
          document.getElementById("botHeroName").textContent = "Pass & Play 960";
          document.getElementById("botHeroElo").textContent = "960";
          document.getElementById("botHeroBio").textContent = `${wN} (White) vs. ${bN} (Black) · ${pass960Label}.`;
        } else if (passVariant === "custom") {
          hAv.textContent = "📐";
          document.getElementById("botHeroName").textContent = "Custom Position";
          document.getElementById("botHeroElo").textContent = passCustomBuilding ? "EDIT" : "FEN";
          document.getElementById("botHeroBio").textContent = passCustomBuilding
            ? `Right-click squares to add pieces, pick turn & time.`
            : `${wN} (White) vs. ${bN} (Black) · custom starting position.`;
        } else {
          hAv.textContent = "👥";
          document.getElementById("botHeroName").textContent = "Pass and Play";
          document.getElementById("botHeroElo").textContent = "2P";
          document.getElementById("botHeroBio").textContent = `${wN} (White) vs. ${bN} (Black) on one board.`;
        }
        document.getElementById("botHeroTitle").style.display = "none";
        document.getElementById("btnStartBotMatch").textContent = isCustomBuilding() ? "Play Custom Position" : "Start Pass & Play Game";

        const topCol = flipped ? "w" : "b";
        const botCol = opp(topCol);
        const tAv = document.getElementById("botTopAvatar");
        tAv.classList.remove("has-svg");
        tAv.textContent = topCol === "w" ? "♔" : "♚";
        document.getElementById("botTopName").textContent = topCol === "w" ? wN : bN;
        document.getElementById("botTopElo").textContent = topCol === "w" ? "(White)" : "(Black)";
        document.getElementById("botTopTitle").style.display = "none";
        document.getElementById("botChatBubble").textContent = `Local match · ${state.turn === "w" ? wN : bN} to move`;

        const uAv = document.getElementById("botUserAvatar");
        uAv.className = "player-avatar " + (botCol === "w" ? "white" : "black");
        uAv.textContent = botCol === "w" ? "W" : "B";
        document.getElementById("botUserSideLbl").textContent = `(${botCol === "w" ? wN : bN} · ${botCol === "w" ? "White" : "Black"})`;
        return;
      }

      wrapEl.classList.remove("is-building");
      setBotAvatarEl(document.getElementById("botHeroAvatar"), selectedBot);
      document.getElementById("botHeroName").innerHTML = `${selectedBot.name} ${window.PaperChessFlags?.getBotFlagSvg ? window.PaperChessFlags.getBotFlagSvg(selectedBot.id, 13) : ""}`;
      document.getElementById("botHeroElo").textContent = selectedBot.eloDisplay || selectedBot.elo;
      setTitlePill(document.getElementById("botHeroTitle"), selectedBot);
      const flv = BOT_FLAVOR[selectedBot.id];
      const hBio = document.getElementById("botHeroBio");
      hBio.innerHTML = flv ? `${selectedBot.bio}<span class="bot-flavor">“${flv}”</span>` : selectedBot.bio;
      document.getElementById("btnStartBotMatch").textContent = `Play Against ${selectedBot.name}`;

      setBotAvatarEl(document.getElementById("botTopAvatar"), selectedBot);
      document.getElementById("botTopName").innerHTML = `${selectedBot.name} ${window.PaperChessFlags?.getBotFlagSvg ? window.PaperChessFlags.getBotFlagSvg(selectedBot.id, 12) : ""}`;
      document.getElementById("botTopElo").textContent = `(${selectedBot.eloDisplay || selectedBot.elo})`;
      setTitlePill(document.getElementById("botTopTitle"), selectedBot);

      const uAv = document.getElementById("botUserAvatar");
      uAv.className = "player-avatar " + (userColor === "w" ? "white" : "black");
      uAv.textContent = "Y";
      document.getElementById("botUserSideLbl").textContent = userColor === "w" ? "(White)" : "(Black)";

      const cpuBox = document.getElementById("cpuEloBox");
      if (cpuBox) {
        cpuBox.style.display = (playMode === "bots" && selectedBot.isCustom) ? "block" : "none";
        if (selectedBot.isCustom) syncCpuEloControls(selectedBot.elo);
      }
    }

    function syncCpuEloControls(elo) {
      const slider = document.getElementById("cpuEloSlider");
      const input = document.getElementById("cpuEloInput");
      const tierEl = document.getElementById("cpuEloTier");
      if (slider) slider.value = String(elo);
      if (input && document.activeElement !== input) input.value = String(elo);
      if (tierEl) tierEl.textContent = cpuStrengthTier(elo);
      document.querySelectorAll(".cpu-preset-btn").forEach(btn => {
        btn.classList.toggle("active", Number(btn.dataset.cpuElo) === elo);
      });
      const cpuCardElo = document.querySelector(".bot-card[data-bot-id='cpu'] .bot-card-elo");
      const cpuCardBio = document.querySelector(".bot-card[data-bot-id='cpu'] .bot-card-bio");
      if (cpuCardElo) cpuCardElo.textContent = String(elo);
      if (cpuCardBio) cpuCardBio.textContent = BOT_ROSTER[0].bio;
    }

    function setCpuElo(rawElo, save = true) {
      const cpu = BOT_ROSTER[0];
      const elo = calibrateCpuBot(cpu, rawElo);
      if (save) {
        try { localStorage.setItem(CPU_ELO_KEY, String(elo)); } catch {}
      }
      syncCpuEloControls(elo);
      if (selectedBot.isCustom) {
        document.getElementById("botHeroElo").textContent = String(elo);
        document.getElementById("botHeroBio").textContent = cpu.bio;
        document.getElementById("botTopElo").textContent = `(${elo})`;
      }
    }

    function renderRoster() {
      const container = document.getElementById("botRosterList");
      container.innerHTML = "";
      const tiers = ["Temporary", "Custom", "Beginner", "Intermediate", "Advanced", "Master"];
      for (const tier of tiers) {
        const grp = document.createElement("div");
        grp.className = "tier-group";
        grp.innerHTML = `<div class="tier-head">${tier === "Temporary" ? `✨ Temporary Event <span class="utag gold" style="margin-left:5px;">LIMITED</span>` : tier}</div>`;
        BOT_ROSTER.filter(b => b.tier === tier).forEach(bot => {
          const card = document.createElement("button");
          card.className = "bot-card" + (bot.id === selectedBot.id ? " active" : "");
          card.dataset.botId = bot.id;
          const titleHtml = bot.title ? `<span class="title-pill ${bot.titleClass || bot.title.toLowerCase()}" title="${getTitleTooltip(bot.title) || bot.title}">${bot.title}</span>` : "";
          card.innerHTML = `
            <div class="bot-avatar ${BOT_AVATARS[bot.id] ? "has-svg" : ""}">${BOT_AVATARS[bot.id] || bot.avatar}</div>
            <div class="bot-card-info">
              <div class="bot-card-top">
                ${titleHtml}
                <span class="bot-card-name" style="display:inline-flex;align-items:center;gap:5px;">${bot.name}${window.PaperChessFlags?.getBotFlagSvg ? window.PaperChessFlags.getBotFlagSvg(bot.id, 11) : ""}</span>
                <span class="bot-card-elo">${bot.eloDisplay || bot.elo}</span>
              </div>
              <div class="bot-card-bio">${bot.bio}</div>
              ${BOT_FLAVOR[bot.id] ? `<div class="bot-flavor">“${BOT_FLAVOR[bot.id]}”</div>` : ""}
            </div>
          `;
          card.addEventListener("click", () => {
            selectedBot = bot;
            renderRoster();
            renderBotHeaders();
            startNewGame();
          });
          grp.appendChild(card);
        });
        container.appendChild(grp);
      }
    }

    function initSquares() {
      gridEl.innerHTML = "";
      sqEls = [];
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const el = document.createElement("div");
          el.className = "sq " + ((vr + vc) % 2 === 0 ? "light" : "dark");
          el.dataset.vr = String(vr);
          el.dataset.vc = String(vc);
          el.addEventListener("pointerdown", ev => {
            if (ev.button !== 0) return;
            ev.preventDefault();
            const [r, c] = visToRC(vr, vc);
            onSquareClick(r, c);
          });
          gridEl.appendChild(el);
          sqEls.push(el);
        }
      }
      updateCoords();
    }

    function rcToVis(r, c) { return flipped ? [7 - r, 7 - c] : [r, c]; }
    function visToRC(vr, vc) { return flipped ? [7 - vr, 7 - vc] : [vr, vc]; }

    function updateCoords() {
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const el = sqEls[vr * 8 + vc];
          el.querySelectorAll(".coord").forEach(n => n.remove());
          const [r, c] = visToRC(vr, vc);
          if (vc === 0) {
            const sp = document.createElement("span");
            sp.className = "coord rank"; sp.textContent = String(8 - r); el.appendChild(sp);
          }
          if (vr === 7) {
            const sp = document.createElement("span");
            sp.className = "coord file"; sp.textContent = FILES[c]; el.appendChild(sp);
          }
        }
      }
    }

    function clearBotFx() {
      bFxTimers.forEach(t => clearTimeout(t));
      bFxTimers = [];
      fxEl.innerHTML = "";
      clearOppThemeOverlay();
      if (botAnnots) botAnnots.clear();
    }

    function spawnBotKingFx(r, c, mode, word) {
      const color = mode === "win" ? "#22c55e" : mode === "lose" ? "#ef4444" : "#676767";
      const iconHtml = mode === "draw" ? "½" : CROWN_SVG;
      const [vr, vc] = rcToVis(r, c);
      const wrap = document.createElement("div");
      wrap.className = `king-fx ${mode} step-1` + edgeCls(vr, vc);
      wrap.style.setProperty("--kfx-color", color);
      wrap.style.left = `${vc * 12.5}%`;
      wrap.style.top = `${vr * 12.5}%`;
      wrap.innerHTML = `<div class="king-fx-bg"><span class="king-fx-word">${word}</span><span class="king-fx-icon">${iconHtml}</span></div>`;
      fxEl.appendChild(wrap);
      bFxTimers.push(setTimeout(() => { wrap.classList.remove("step-1"); wrap.classList.add("step-2"); }, 420));
      bFxTimers.push(setTimeout(() => { wrap.classList.remove("step-2"); wrap.classList.add("step-3"); }, 1260));
    }

    function showBotEnding(ending, skipBotRecord = false) {
      const wK = findKing(state.board, "w");
      const bK = findKing(state.board, "b");
      if (ending.kind === "draw") {
        Sound.draw();
        if (playMode === "bots") say(pickQuote(selectedBot, "draw"));
        else document.getElementById("botChatBubble").textContent = `Draw — ${ending.reason}`;
        if (wK) spawnBotKingFx(wK[0], wK[1], "draw", ending.reason);
        if (bK) spawnBotKingFx(bK[0], bK[1], "draw", ending.reason);
      } else {
        if (playMode === "pass") {
          Sound.win();
          const winName = ending.winner === "w" ? (passP1Name.trim() || "White") : (passP2Name.trim() || "Black");
          document.getElementById("botChatBubble").textContent = `${winName} wins (${ending.winLabel || "Mate"})!`;
        } else if (playMode === "online") {
          const userWon = ending.winner === userColor;
          if (userWon) Sound.win(); else Sound.lose();
          document.getElementById("botChatBubble").textContent = userWon
            ? `You win! (${ending.winLabel || "Mate"})`
            : `You lose (${ending.loseLabel || "Mated"})`;
        } else {
          const userWon = ending.winner === userColor;
          if (userWon) { Sound.win(); say(pickQuote(selectedBot, "lose")); }
          else { Sound.lose(); say(pickQuote(selectedBot, "win")); }
        }
        const winK = ending.winner === "w" ? wK : bK;
        const loseK = ending.winner === "w" ? bK : wK;
        if (winK) spawnBotKingFx(winK[0], winK[1], "win", ending.winLabel || "Mate");
        if (loseK) spawnBotKingFx(loseK[0], loseK[1], "lose", ending.loseLabel || "Mated");
      }
      // End-of-game winner / split-board theme takeover animation (bots & online — handles BOTH draw & loss!)
      if (playMode === "bots" || playMode === "online") {
        const endOutcome = ending.kind === "draw" ? "draw" : (ending.winner === userColor ? "win" : "lose");
        if (endOutcome !== "win") {
          let oLight = "", oDark = "", oSet = "", oName = "Opponent";
          if (playMode === "bots") {
            const bt = getBotThemePalette(selectedBot.id);
            oLight = bt.light; oDark = bt.dark; oSet = bt.pieceSet; oName = selectedBot.name;
          } else if (onlineOpp) {
            const ot = (onlineOpp.themeCode && typeof themeSummaryFromCode === "function")
              ? themeSummaryFromCode(onlineOpp.themeCode)
              : { light: "#a8adb5", dark: "#4b5059", pieceSet: "classic" };
            oLight = ot.light; oDark = ot.dark; oSet = ot.pieceSet;
            oName = (typeof prefs !== "undefined" && prefs.streamerMode) ? "Opponent" : (onlineOpp.username || "Opponent");
          }
          if (oLight && oDark) setTimeout(() => playOppThemeEnding(endOutcome, oLight, oDark, oName, oSet), 160);
        }
      }
      clearTimeout(_goModalTimer);
      _goModalTimer = setTimeout(() => {
        if (gameOver) openGameOverModal(ending);
      }, 1050);
      document.getElementById("btnBotAnalyze").classList.add("primary");
      document.getElementById("btnBotDraw").style.display = "none";

      // Save to local history for Pass & Play, Guest Online, or Offline Bot games
      const pgnNow = exportPgn();
      const tcVal = document.getElementById("timeControlSelect")?.value || "unlimited";
      const isSignedIn = typeof AuthApp !== "undefined" && !!AuthApp.getUser();
      const outcomeForMe = endResult === "1/2-1/2" ? "d"
        : (playMode === "pass" ? (endResult === "1-0" ? "w" : "l")
          : ((endResult === "1-0" && userColor === "w") || (endResult === "0-1" && userColor === "b") ? "w" : "l"));

      if (playMode === "bots" && !skipBotRecord && isSignedIn) {
        const botFull = (selectedBot.title ? selectedBot.title + " " : "") + selectedBot.name;
        AuthApp.recordBotGame({
          opponent: botFull,
          oppElo: selectedBot.elo,
          timeControl: tcVal,
          result: endResult,
          userColor,
          pgn: pgnNow
        }).then?.(() => renderPlayHistory());
      } else if (history.length > 0 && !(playMode === "online" && isSignedIn && onlineOpp && !onlineOpp.isGuest)) {
        const modeTag = playMode === "pass" ? "Pass & Play" : (playMode === "online" ? "Online" : "Bots");
        const oppLabel = playMode === "pass"
          ? `${passP1Name.trim() || "White"} vs ${passP2Name.trim() || "Black"}`
          : (playMode === "online" ? (onlineOpp?.username || "Opponent") : ((selectedBot.title ? selectedBot.title + " " : "") + selectedBot.name));
        saveLocalHistoryGame({
          opponent: oppLabel,
          mode: modeTag,
          time_control: tcVal,
          result: endResult,
          outcome: outcomeForMe,
          pgn: pgnNow,
          played_at: new Date().toISOString().slice(0, 16).replace("T", " "),
          source: "local"
        });
      }
      renderPlayHistory();
    }

    const LOCAL_HIST_KEY = "paperchess_local_history_v1";
    let ghFilter = "all";

    function getLocalHistory() {
      try { return JSON.parse(localStorage.getItem(LOCAL_HIST_KEY) || "[]") || []; } catch { return []; }
    }

    function saveLocalHistoryGame(entry) {
      const list = getLocalHistory();
      list.unshift({ id: "l_" + Date.now() + "_" + Math.floor(Math.random() * 999), ...entry });
      try { localStorage.setItem(LOCAL_HIST_KEY, JSON.stringify(list.slice(0, 50))); } catch {}
    }

    function classifyResult(g) {
      if (g.outcome) return g.outcome;
      if (g.result === "1/2-1/2") return "d";
      if (typeof g.elo_change === "number") return g.elo_change > 0 ? "w" : (g.elo_change < 0 ? "l" : (g.result === "1-0" ? "w" : "l"));
      return g.result === "1-0" ? "w" : "l";
    }

    function renderPlayHistory() {
      const listEl = document.getElementById("ghList");
      if (!listEl) return;
      const esc = s => String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));

      const dbGames = (typeof AuthApp !== "undefined" ? AuthApp.getGames() : []).map(g => ({ ...g, source: "sqlite" }));
      const localGames = getLocalHistory();
      const all = [...dbGames, ...localGames].sort((a, b) => String(b.played_at || "").localeCompare(String(a.played_at || "")));

      let wins = 0, losses = 0, draws = 0;
      all.forEach(g => {
        const o = classifyResult(g);
        if (o === "w") wins++; else if (o === "l") losses++; else draws++;
      });
      document.getElementById("ghTotal").textContent = String(all.length);
      document.getElementById("ghWins").textContent = String(wins);
      document.getElementById("ghLosses").textContent = String(losses);
      document.getElementById("ghWinPct").textContent = all.length ? `${Math.round((wins / all.length) * 100)}%` : "0%";

      const shown = all.filter(g => ghFilter === "all" || classifyResult(g) === ghFilter);
      if (!shown.length) {
        listEl.innerHTML = `<div style="font-size:12px;color:var(--text-muted);text-align:center;padding:18px 8px;">No games here yet. Play a bot, Pass &amp; Play, or Online match!</div>`;
        return;
      }

      listEl.innerHTML = shown.map((g, idx) => {
        const o = classifyResult(g);
        const oLbl = o === "w" ? "W" : o === "l" ? "L" : "D";
        const srcPill = g.source === "sqlite"
          ? `<span class="utag green">SQLITE</span>`
          : `<span class="utag grey">LOCAL</span>`;
        const eloText = g.source === "sqlite"
          ? `<strong style="color:${g.elo_change >= 0 ? "var(--green-bright)" : "#fca5a5"}">${g.elo_change >= 0 ? "+" : ""}${g.elo_change} Elo</strong>`
          : `<span>${esc(g.mode || "Unrated")}</span>`;
        return `
          <div class="gh-card">
            <div class="gh-top">
              <div class="gh-opp">
                <span class="gh-res ${o}">${oLbl}</span>
                <span>${esc(g.opponent)}</span>
              </div>
              ${srcPill}
            </div>
            <div class="gh-meta">
              <span>${esc(g.result)} · ${esc(g.time_control || "unlimited")} · ${esc(String(g.played_at || "").slice(0, 16))}</span>
              ${eloText}
            </div>
            <div class="gh-actions">
              <button class="btn accent" data-gh-analyze="${idx}">Analyse</button>
              <button class="btn" data-gh-copy="${idx}">Copy PGN</button>
            </div>
          </div>
        `;
      }).join("");

      listEl.querySelectorAll("[data-gh-analyze]").forEach(btn => {
        btn.addEventListener("click", () => {
          const g = shown[Number(btn.dataset.ghAnalyze)];
          if (!g || !g.pgn) return;
          switchView("analyze");
          document.querySelector('[data-side="moves"]')?.click();
          loadAndAnalyze(g.pgn, null);
        });
      });
      listEl.querySelectorAll("[data-gh-copy]").forEach(btn => {
        btn.addEventListener("click", () => {
          const g = shown[Number(btn.dataset.ghCopy)];
          if (!g || !g.pgn) return;
          navigator.clipboard?.writeText(g.pgn).catch(() => {});
          btn.textContent = "Copied!";
          setTimeout(() => { btn.textContent = "Copy PGN"; }, 1100);
        });
      });
    }

    function renderBoard() {
      // Highlights
      const dispBoard = premoveQueue.length ? getDisplayBoard() : state.board;
      const last = history[history.length - 1];
      sqEls.forEach(el => el.classList.remove("last", "check", "selected", "legal-dot", "legal-cap", "premove", "premove-dot"));
      if (last) {
        const [fr, fc] = rcToVis(last.move.fr, last.move.fc);
        const [tr, tc] = rcToVis(last.move.tr, last.move.tc);
        sqEls[fr * 8 + fc].classList.add("last");
        sqEls[tr * 8 + tc].classList.add("last");
      }
      // Red Chess.com premove highlights for all queued premoves
      for (const pm of premoveQueue) {
        const [pfr, pfc] = rcToVis(pm.fr, pm.fc);
        const [ptr, ptc] = rcToVis(pm.tr, pm.tc);
        sqEls[pfr * 8 + pfc].classList.add("premove");
        sqEls[ptr * 8 + ptc].classList.add("premove");
      }
      if (inCheck(state.board, state.turn)) {
        const k = findKing(state.board, state.turn);
        if (k) {
          const [kr, kc] = rcToVis(k[0], k[1]);
          sqEls[kr * 8 + kc].classList.add("check");
        }
      }
      if (selectedSq) {
        const [sr, sc] = rcToVis(selectedSq[0], selectedSq[1]);
        sqEls[sr * 8 + sc].classList.add("selected");
        legalForSelected.forEach(m => {
          const [vr, vc] = rcToVis(m.tr, m.tc);
          const cls = m.isPremove ? "premove-dot" : ((m.captured || m.isEP) ? "legal-cap" : "legal-dot");
          sqEls[vr * 8 + vc].classList.add(cls);
        });
      }

      // Render pieces with pointer drag support (works on your turn AND for premoves!)
      piecesEl.innerHTML = "";
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = dispBoard[r][c];
          if (!p) continue;
          const el = document.createElement("div");
          el.className = "bot-piece no-anim";
          const [vr, vc] = rcToVis(r, c);
          el.style.transform = `translate(${vc * 100}%, ${vr * 100}%)`;
          el.innerHTML = pieceSvg(p);
          const onlineInteractive = playMode !== "online" || (onlineInMatch && !onlineSpectating);
          if (!gameOver && onlineInteractive && (isCustomBuilding() || pieceColor(p) === (playMode === "pass" ? state.turn : userColor))) {
            el.addEventListener("pointerdown", ev => onPiecePointerDown(ev, r, c, el));
          } else {
            el.style.cursor = "default";
            el.addEventListener("pointerdown", ev => {
              if (ev.button !== 0) return;
              ev.preventDefault();
              if (!onlineInteractive) return;
              onSquareClick(r, c);
            });
          }
          piecesEl.appendChild(el);
        }
      }

      renderCapturedAndMoves();
    }

    function renderCapturedAndMoves() {
      const startCounts = { p:8, n:2, b:2, r:2, q:1 };
      const curW = { p:0, n:0, b:0, r:0, q:0 }, curB = { p:0, n:0, b:0, r:0, q:0 };
      for (let r=0; r<8; r++) for (let c=0; c<8; c++) {
        const p = state.board[r][c];
        if (!p || p.toLowerCase() === "k") continue;
        if (pieceColor(p) === "w") curW[p.toLowerCase()]++; else curB[p.toLowerCase()]++;
      }
      const gW = { q:"♕", r:"♖", b:"♗", n:"♘", p:"♙" }, gB = { q:"♛", r:"♜", b:"♝", n:"♞", p:"♟" };
      let byW = "", byB = "";
      for (const t of ["q","r","b","n","p"]) {
        byW += gB[t].repeat(Math.max(0, startCounts[t] - curB[t]));
        byB += gW[t].repeat(Math.max(0, startCounts[t] - curW[t]));
      }
      const diff = Math.round(materialBalance(state.board).diff / 100);
      const userIsW = playMode === "pass" ? !flipped : (userColor === "w");
      document.getElementById("botUserCap").innerHTML = (userIsW ? byW : byB) + ((userIsW ? diff > 0 : diff < 0) ? `<span class="material-diff">+${Math.abs(diff)}</span>` : "");
      document.getElementById("botTopCap").innerHTML = (userIsW ? byB : byW) + ((userIsW ? diff < 0 : diff > 0) ? `<span class="material-diff">+${Math.abs(diff)}</span>` : "");

      const mt = document.getElementById("botMoveTable");
      mt.innerHTML = "";
      for (let i = 0; i < history.length; i += 2) {
        const row = document.createElement("div");
        row.className = "move-row";
        row.innerHTML = `<div class="move-num">${i / 2 + 1}.</div>` +
          `<div class="move-btn" style="cursor:default">${history[i]?.san || ""}</div>` +
          `<div class="move-btn" style="cursor:default">${history[i + 1]?.san || ""}</div>`;
        mt.appendChild(row);
      }
      document.getElementById("botMoveCount").textContent = `${Math.ceil(history.length / 2)} moves`;

      const status = document.getElementById("botGameStateLbl");
      const ind = document.getElementById("botTurnIndicator");
      const pmChip = premoveQueue.length
        ? `<button type="button" class="premove-chip" id="btnCancelPremove" title="Cancel queued premove (or right-click)">Premove (${premoveQueue.length}) ×</button>`
        : "";
      if (isCustomBuilding()) {
        status.textContent = "Build mode · Right-click a square";
        ind.textContent = "Editing custom position";
      } else if (playMode === "pass") {
        const wN = passP1Name.trim() || "White";
        const bN = passP2Name.trim() || "Black";
        const curName = state.turn === "w" ? wN : bN;
        if (gameOver) {
          ind.textContent = "Game over";
        } else {
          status.textContent = hintText || `${curName}'s move (${state.turn === "w" ? "White" : "Black"})`;
          ind.textContent = hintText || `${curName} to move`;
        }
      } else if (gameOver) {
        ind.textContent = "Game over";
      } else if (playMode === "online") {
        const oppNm = (typeof prefs !== "undefined" && prefs.streamerMode) ? "Opponent" : (onlineOpp?.username || "Opponent");
        if (onlineSpectating) {
          const turnNm = state.turn === "w" ? (onlineYou?.username || "White") : (onlineOpp?.username || "Black");
          status.textContent = `Spectating · ${turnNm}'s move`;
          ind.textContent = `Spectating (${state.turn === "w" ? "White" : "Black"} to move)`;
        } else if (!onlineInMatch) {
          status.textContent = "Online lobby";
          ind.textContent = "Find a match or join a room";
        } else if (state.turn === userColor) {
          status.textContent = "Your move";
          ind.textContent = `Your turn (${userColor === "w" ? "White" : "Black"})`;
        } else {
          status.innerHTML = `${oppNm}'s move${pmChip}`;
          ind.innerHTML = `${oppNm}'s turn${pmChip}`;
        }
      } else if (botThinking) {
        status.innerHTML = `<span class="thinking-dot"></span>${selectedBot.name} is thinking…${pmChip}`;
        ind.innerHTML = `<span class="thinking-dot"></span>${selectedBot.name} thinking…${pmChip}`;
      } else if (state.turn === userColor) {
        status.textContent = hintText || "Your move";
        ind.textContent = hintText || `Your turn (${userColor === "w" ? "White" : "Black"})`;
      } else {
        status.innerHTML = `${selectedBot.name}'s move${pmChip}`;
        ind.innerHTML = `${selectedBot.name}'s turn${pmChip}`;
      }
      document.querySelectorAll("#btnCancelPremove").forEach(btn => {
        btn.onclick = ev => { ev.stopPropagation(); clearPremoves(); };
      });
      document.getElementById("btnBotUndo").disabled = isCustomBuilding() || playMode === "online" || history.length === 0 || botThinking;
      document.getElementById("btnBotResign").disabled = isCustomBuilding() || gameOver || (playMode === "online" && !onlineInMatch);
      const hintBtn = document.getElementById("btnBotHint");
      if (hintBtn) {
        hintBtn.disabled = playMode === "online" || gameOver || botThinking || hintBusy || (playMode === "bots" && state.turn !== userColor);
        hintBtn.innerHTML = `💡 <span class="ctrl-label">Hint${hintCount ? ` (${hintCount})` : ""}</span>`;
      }
      renderClocks();
    }

    function isPremovePhase() {
      if (playMode === "online") return onlineInMatch && !gameOver && state.turn !== userColor;
      return playMode === "bots" && !gameOver && (botThinking || state.turn !== userColor);
    }

    function onSquareClick(r, c) {
      if (isCustomBuilding()) {
        if (selectedSq) {
          const [sr, sc] = selectedSq;
          if (sr !== r || sc !== c) {
            state.board[r][c] = state.board[sr][sc];
            state.board[sr][sc] = null;
            selectedSq = null;
            legalForSelected = [];
            syncCustomFenFromState();
            return;
          }
          selectedSq = null;
          legalForSelected = [];
          renderBoard();
          return;
        }
        if (state.board[r][c]) {
          selectedSq = [r, c];
          legalForSelected = [];
          renderBoard();
        }
        return;
      }
      if (gameOver) return;
      if (playMode === "online" && (!onlineInMatch || onlineSpectating)) return;
      const activeCol = playMode === "pass" ? state.turn : userColor;
      const premoveMode = isPremovePhase();
      if (selectedSq) {
        const matches = legalForSelected.filter(m => m.tr === r && m.tc === c);
        if (matches.length) {
          if (premoveMode) attemptPremove(matches);
          else attemptMove(matches);
          return;
        }
      }
      const board = premoveMode && premoveQueue.length ? getDisplayBoard() : state.board;
      const p = board[r][c];
      if (p && pieceColor(p) === activeCol) {
        selectedSq = [r, c];
        legalForSelected = premoveMode
          ? generatePremoveTargets(board, activeCol, r, c)
          : generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
      } else {
        selectedSq = null;
        legalForSelected = [];
        if (premoveMode && premoveQueue.length) premoveQueue = [];
      }
      renderBoard();
    }

    function onPiecePointerDown(ev, r, c, el) {
      if (ev.button !== 0) return;
      ev.preventDefault();
      if (isCustomBuilding()) {
        closePosCtxMenu();
        selectedSq = [r, c];
        legalForSelected = [];
        sqEls.forEach(s => s.classList.remove("selected", "legal-dot", "legal-cap", "premove-dot"));
        const [sr, sc] = rcToVis(r, c);
        sqEls[sr * 8 + sc].classList.add("selected");
        const rect = wrapEl.getBoundingClientRect();
        const sqSize = rect.width / 8;
        el.classList.add("dragging");
        el.setPointerCapture(ev.pointerId);
        dragInfo = { r, c, el, rect, sqSize, moved: false, startX: ev.clientX, startY: ev.clientY };
        const bMove = e => {
          if (!dragInfo) return;
          if (Math.hypot(e.clientX - dragInfo.startX, e.clientY - dragInfo.startY) > 4) dragInfo.moved = true;
          const x = e.clientX - dragInfo.rect.left - dragInfo.sqSize / 2;
          const y = e.clientY - dragInfo.rect.top - dragInfo.sqSize / 2;
          el.style.transform = `translate(${x}px, ${y}px) scale(1.12)`;
        };
        const bUp = e => {
          el.removeEventListener("pointermove", bMove);
          el.removeEventListener("pointerup", bUp);
          el.removeEventListener("pointercancel", bUp);
          if (!dragInfo) return;
          const info = dragInfo;
          dragInfo = null;
          el.classList.remove("dragging");
          if (!info.moved) { renderBoard(); return; }
          const vc = Math.floor((e.clientX - info.rect.left) / info.sqSize);
          const vr = Math.floor((e.clientY - info.rect.top) / info.sqSize);
          if (vr >= 0 && vr < 8 && vc >= 0 && vc < 8) {
            const [tr, tc] = visToRC(vr, vc);
            if (tr !== r || tc !== c) {
              state.board[tr][tc] = state.board[r][c];
              state.board[r][c] = null;
              selectedSq = null;
              syncCustomFenFromState();
              return;
            }
          }
          renderBoard();
        };
        el.addEventListener("pointermove", bMove);
        el.addEventListener("pointerup", bUp);
        el.addEventListener("pointercancel", bUp);
        return;
      }
      if (gameOver) return;
      if (playMode === "online" && (!onlineInMatch || onlineSpectating)) return;
      const activeCol = playMode === "pass" ? state.turn : userColor;
      const premoveMode = isPremovePhase();
      const board = premoveMode && premoveQueue.length ? getDisplayBoard() : state.board;
      selectedSq = [r, c];
      legalForSelected = premoveMode
        ? generatePremoveTargets(board, activeCol, r, c)
        : generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
      // Highlight legal/premove dots without killing this element during drag
      sqEls.forEach(s => s.classList.remove("selected", "legal-dot", "legal-cap", "premove-dot"));
      const [sr, sc] = rcToVis(r, c);
      sqEls[sr * 8 + sc].classList.add("selected");
      legalForSelected.forEach(m => {
        const [vr, vc] = rcToVis(m.tr, m.tc);
        const cls = m.isPremove ? "premove-dot" : ((m.captured || m.isEP) ? "legal-cap" : "legal-dot");
        sqEls[vr * 8 + vc].classList.add(cls);
      });

      const rect = wrapEl.getBoundingClientRect();
      const sqSize = rect.width / 8;
      el.classList.add("dragging");
      try { el.setPointerCapture(ev.pointerId); } catch {}
      dragInfo = { r, c, el, rect, sqSize, moved: false, startX: ev.clientX, startY: ev.clientY };

      const moveHandler = e => {
        if (!dragInfo) return;
        if (Math.hypot(e.clientX - dragInfo.startX, e.clientY - dragInfo.startY) > 4) dragInfo.moved = true;
        const x = e.clientX - dragInfo.rect.left - dragInfo.sqSize / 2;
        const y = e.clientY - dragInfo.rect.top - dragInfo.sqSize / 2;
        el.style.transform = `translate(${x}px, ${y}px) scale(1.12)`;
      };

      const cleanupDrag = () => {
        el.removeEventListener("pointermove", moveHandler);
        el.removeEventListener("pointerup", upHandler);
        el.removeEventListener("pointercancel", cancelHandler);
        el.removeEventListener("lostpointercapture", cancelHandler);
        window.removeEventListener("pointerup", upHandler);
      };
      const cancelHandler = () => {
        cleanupDrag();
        if (!dragInfo) return;
        dragInfo = null;
        el.classList.remove("dragging");
        renderBoard();
      };
      const upHandler = e => {
        cleanupDrag();
        if (!dragInfo) return;
        const info = dragInfo;
        dragInfo = null;
        el.classList.remove("dragging");
        if (!info.moved) { renderBoard(); return; }
        const vc = Math.floor((e.clientX - info.rect.left) / info.sqSize);
        const vr = Math.floor((e.clientY - info.rect.top) / info.sqSize);
        if (vr >= 0 && vr < 8 && vc >= 0 && vc < 8) {
          const [tr, tc] = visToRC(vr, vc);
          const matches = legalForSelected.filter(m => m.tr === tr && m.tc === tc);
          if (matches.length) {
            if (isPremovePhase()) attemptPremove(matches);
            else attemptMove(matches);
            return;
          }
        }
        renderBoard();
      };

      el.addEventListener("pointermove", moveHandler);
      el.addEventListener("pointerup", upHandler);
      el.addEventListener("pointercancel", cancelHandler);
      el.addEventListener("lostpointercapture", cancelHandler);
      window.addEventListener("pointerup", upHandler);
    }

    function attemptPremove(matches) {
      const pushPm = mv => {
        if (premoveQueue.length >= 4) premoveQueue.shift();
        premoveQueue.push({ fr: mv.fr, fc: mv.fc, tr: mv.tr, tc: mv.tc, promo: mv.promo || "" });
        selectedSq = null;
        legalForSelected = [];
        Sound.move();
        renderBoard();
      };
      if (matches.length > 1 && matches[0].promo) {
        const choices = document.getElementById("promoChoices");
        choices.innerHTML = "";
        for (const pr of ["q", "r", "b", "n"]) {
          const mv = matches.find(m => m.promo === pr);
          if (!mv) continue;
          const btn = document.createElement("button");
          btn.className = "promo-btn";
          btn.innerHTML = pieceSvg((playMode === "pass" ? state.turn : userColor) === "w" ? pr.toUpperCase() : pr);
          btn.addEventListener("click", () => {
            document.getElementById("promoBackdrop").classList.remove("show");
            pushPm(mv);
          });
          choices.appendChild(btn);
        }
        document.getElementById("promoBackdrop").classList.add("show");
        return;
      }
      pushPm(matches[0]);
    }

    function tryRunNextPremove() {
      if (!premoveQueue.length || gameOver || state.turn !== userColor) return;
      const pm = premoveQueue.shift();
      const legal = generateLegalMoves(state);
      const match = legal.find(m =>
        m.fr === pm.fr && m.fc === pm.fc && m.tr === pm.tr && m.tc === pm.tc &&
        ((!pm.promo && (!m.promo || m.promo === "q")) || m.promo === pm.promo)
      );
      if (match) {
        setTimeout(() => {
          if (gameOver || state.turn !== userColor) return;
          commitMove(match, false);
        }, 65);
      } else {
        // Premove became illegal (blocked/pinned/check) — cancel entire queue cleanly
        premoveQueue = [];
        renderBoard();
      }
    }

    function attemptMove(matches) {
      if (matches.length > 1 && matches[0].promo) {
        pendingPromo = matches;
        const choices = document.getElementById("promoChoices");
        choices.innerHTML = "";
        for (const pr of ["q", "r", "b", "n"]) {
          const mv = matches.find(m => m.promo === pr);
          if (!mv) continue;
          const btn = document.createElement("button");
          btn.className = "promo-btn";
          btn.innerHTML = pieceSvg((playMode === "pass" ? state.turn : userColor) === "w" ? pr.toUpperCase() : pr);
          btn.addEventListener("click", () => {
            document.getElementById("promoBackdrop").classList.remove("show");
            pendingPromo = null;
            commitMove(mv);
          });
          choices.appendChild(btn);
        }
        document.getElementById("promoBackdrop").classList.add("show");
        return;
      }
      commitMove(matches[0]);
    }

    function commitMove(move, isBot = false, fromServer = false) {
      const legal = generateLegalMoves(state);
      const san = moveToSan(state, move, legal);
      const uci = moveToUci(move);
      const prev = state;
      const next = applyMoveFast(state, move);
      const rk = stateKey(next);
      repMap.set(rk, (repMap.get(rk) || 0) + 1);
      history.push({ move, san, prevState: prev, nextState: next, color: prev.turn, repKey: rk });
      state = next;
      selectedSq = null;
      legalForSelected = [];
      clearHint();

      // Add time increment & start clock once first move is played
      if (tcBaseMs) {
        if (history.length > 0 && tcIncMs) timeMs[prev.turn] += tcIncMs;
        if (!clockRunning && history.length >= 1) startClock();
        lastTickTs = performance.now();
        renderClocks();
      }

      const nextLegal = generateLegalMoves(state);
      const chk = inCheck(state.board, state.turn);

      let endInfo = null;
      if (nextLegal.length === 0) endInfo = chk ? { kind: "mate" } : { kind: "draw", reason: "Stalemate" };
      else if ((repMap.get(rk) || 0) >= 3) endInfo = { kind: "draw", reason: "Threefold" };
      else if (state.halfmove >= 100) endInfo = { kind: "draw", reason: "50 Moves" };

      // Relay local player's move over WebSocket in Online mode (server validates legality authoritatively)
      if (playMode === "online" && !fromServer && ws && wsConnected && onlineInMatch) {
        ws.send(JSON.stringify({ type: "move", uci }));
      }

      if (endInfo) {
        stopClock();
        if (playMode === "online") {
          // Wait for authoritative server `game_over` (avoids double ending FX & attaches Elo/PGN cleanly)
          renderBotHeaders();
          renderBoard();
          document.getElementById("botGameStateLbl").textContent = endInfo.kind === "mate"
            ? (prev.turn === userColor ? "Checkmate — Finishing…" : "Checkmated — Finishing…")
            : `Draw (${endInfo.reason}) — Finishing…`;
          return;
        }
        gameOver = true;
        renderBoard();
        if (endInfo.kind === "mate") {
          endResult = prev.turn === "w" ? "1-0" : "0-1";
          document.getElementById("botGameStateLbl").textContent = prev.turn === userColor ? "Checkmate — You win!" : "Checkmate — You lose";
          showBotEnding({ kind: "mate", winner: prev.turn, winLabel: "Mate", loseLabel: "Mated" }, false);
        } else {
          endResult = "1/2-1/2";
          document.getElementById("botGameStateLbl").textContent = `Draw — ${endInfo.reason}`;
          showBotEnding({ kind: "draw", reason: endInfo.reason }, false);
        }
        return;
      }

      let alienCustomLine = null;
      if (playMode === "bots" && selectedBot.id === "alien") {
        const cleanSans = history.map(h => h.san.replace(/[+#!?]+$/g, ""));
        const seqStr = cleanSans.join(" ");
        if (!isBot && (
          seqStr === "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5" ||
          seqStr === "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nf6 Ng5 h6 Nxf7" ||
          seqStr === "e4 c6 d4 d5 Nc3 dxe4 Nxe4 Nd7 Ng5 Ngf6 Nxf7"
        )) {
          const stolen = ["Hey, that's my line!", "WAIT — that's MY Alien Gambit!", "Hey! Stealing my own gambit is illegal in space!"];
          alienCustomLine = stolen[Math.floor(Math.random() * stolen.length)];
        } else if (isBot) {
          const movedLow = (move.piece || "").toLowerCase();
          const isAlienSac = seqStr.endsWith("Ng5 h6 Nxf7") ||
            (["n", "b", "r", "q"].includes(movedLow) && isSquareAttacked(next.board, move.tr, move.tc, opp(prev.turn)));
          if (isAlienSac) alienCustomLine = "Brilliant coz I said so.";
        }
      }

      if (chk) Sound.check();
      else if (move.castle) Sound.castle();
      else if (move.captured) { Sound.capture(); if (playMode === "bots" && isBot && !alienCustomLine && Math.random() < 0.7) say(pickQuote(selectedBot, "capture")); }
      else { Sound.move(); if (playMode === "bots" && isBot && !alienCustomLine && Math.random() < 0.28) say(pickQuote(selectedBot, "move")); }
      if (alienCustomLine) say(alienCustomLine);

      if (playMode === "pass") {
        if (autoFlipPass) { flipped = state.turn === "b"; updateCoords(); }
        renderBotHeaders();
        renderBoard();
        return;
      }

      if (playMode === "online") {
        // Keep clock running when opponent reconnects or moves
        if (tcBaseMs && !clockRunning && history.length >= 1) startClock();
        renderBotHeaders();
        renderBoard();
        if (!gameOver && state.turn === userColor && premoveQueue.length) tryRunNextPremove();
        return;
      }

      renderBoard();
      if (!gameOver && state.turn !== userColor) scheduleBotMove();
      else if (!gameOver && state.turn === userColor && premoveQueue.length) tryRunNextPremove();
    }

    async function chooseBotMove(bot, curState, legal) {
      // Skip classical opening books when playing Chess960 or Custom FEN starts!
      if (!matchStartFen) {
        // Exact sequence opening book (Maggy's Scandinavian, Witty Alien's Alien Gambit vs. Caro-Kann)
        if (Array.isArray(bot.seqBook) && bot.seqBook.length) {
          const cleanSans = history.map(h => h.san.replace(/[+#!?]+$/g, ""));
          for (const entry of bot.seqBook) {
            if (entry.after.length === cleanSans.length && entry.after.every((s, idx) => s === cleanSans[idx])) {
              const mv = uciToMove(legal, entry.uci);
              if (mv && Math.random() < (entry.chance ?? 1)) return mv;
            }
          }
        }

        // Custom opening personality book (Bord 1. f4, GM ChessGPT weird 1. a5, PaperBot)
        if (history.length < 3 && bot.book) {
          const list = bot.book[curState.turn] || [];
          for (const uci of list) {
            const mv = uciToMove(legal, uci);
            if (mv && Math.random() < 0.78) return mv;
          }
        }
      }

      // Ultra-weak chaos mode (Shrimp, occasionally Joe/Bord)
      if (bot.randomChance && Math.random() < bot.randomChance) {
        const caps = legal.filter(m => m.captured);
        if (caps.length && Math.random() < 0.35) return caps[Math.floor(Math.random() * caps.length)];
        return legal[Math.floor(Math.random() * legal.length)];
      }

      // Try active WASM engine (SF12 or SF10 Lichess) when available
      if (EngineHub.isWasmReady()) {
        try {
          const mpv = bot.tacticalBias ? Math.min(4, legal.length) : (bot.blunderCp > 0 ? Math.min(5, legal.length) : 1);
          let depth = Math.max(1, Math.min(bot.sfDepth || 8, 12));
          if (tcBaseMs) {
            const left = timeMs[curState.turn];
            if (left < 5000) depth = Math.min(depth, 2);
            else if (left < 15000) depth = Math.min(depth, 4);
            else if (left < 35000) depth = Math.min(depth, 6);
          }
          const res = await EngineHub.searchPosition(stateToFen(curState), depth, mpv);
          if (res && res.pvs && res.pvs.length) {
            let pickPv = res.pvs[0];
            if (bot.tacticalBias && res.pvs.length > 1) {
              // Alien loves sharp checks/captures/sacrifices near top score
              const spicy = res.pvs.find((pv, idx) => {
                if (idx === 0 || pv.scoreCp < res.pvs[0].scoreCp - 140) return false;
                const mv = uciToMove(legal, pv.moveUci);
                return mv && (mv.captured || /[+#]/.test(addCheckSuffix(curState, mv, "")));
              });
              if (spicy) pickPv = spicy;
            } else if (bot.blunderCp > 0 && res.pvs.length > 1) {
              const allowed = res.pvs.filter(pv => pv.scoreCp >= res.pvs[0].scoreCp - bot.blunderCp);
              pickPv = allowed[Math.floor(Math.random() * allowed.length)] || res.pvs[0];
            }
            const mv = uciToMove(legal, pickPv.moveUci || res.bestUci);
            if (mv) return mv;
          }
        } catch {}
      }

      // Built-in JS fallback move picker (Elo-scaled)
      const scored = [];
      for (const cand of legal) {
        const next = applyMoveFast(curState, cand);
        const sc = -negamax(next, bot.jsDepth >= 2 ? 1 : 0, -30000, 30000, 1);
        const noise = bot.blunderCp ? (Math.random() - 0.5) * bot.blunderCp * 1.4 : 0;
        const spicy = bot.tacticalBias && cand.captured ? 45 : 0;
        scored.push({ cand, val: sc + noise + spicy });
      }
      scored.sort((a, b) => b.val - a.val);
      return scored[0].cand;
    }

    function scheduleBotMove() {
      const token = ++botToken;
      botThinking = true;
      renderCapturedAndMoves();
      const delay = tcBaseMs && timeMs[state.turn] < 15000 ? 120 : (selectedBot.elo < 900 ? 340 : 480);
      setTimeout(async () => {
        if (token !== botToken || gameOver) return;
        const legal = generateLegalMoves(state);
        if (!legal.length) { botThinking = false; return; }
        const chosen = await chooseBotMove(selectedBot, state, legal);
        if (token !== botToken || gameOver) return;
        botThinking = false;
        commitMove(chosen, true);
      }, delay);
    }

    function startNewGame() {
      closePosCtxMenu();
      botToken++;
      EngineHub.stopCurrent();
      stopClock();
      clearBotFx();
      clearHint();
      document.getElementById("promoBackdrop").classList.remove("show");
      document.getElementById("btnBotAnalyze").classList.remove("primary");
      pendingPromo = null;
      botThinking = false;
      gameOver = false;
      endResult = "*";
      lastOnlineEloMeta = null;
      selectedSq = null;
      legalForSelected = [];
      premoveQueue = [];
      hintCount = 0;
      hintBusy = false;
      const tc = parseTimeControl(document.getElementById("timeControlSelect")?.value || "unlimited");
      tcBaseMs = tc.baseMs;
      tcIncMs = tc.incMs;
      timeMs = { w: tcBaseMs, b: tcBaseMs };
      if (playMode === "pass" || playMode === "bots") {
        if (passVariant === "chess960") {
          passCustomBuilding = false;
          if (!pass960Fen) {
            const gen = generateChess960Fen();
            pass960Fen = gen.fen;
            pass960Label = gen.rank;
          }
          state = fenToState(pass960Fen);
          matchStartFen = pass960Fen;
        } else if (passVariant === "custom") {
          const check = validateCustomFen(passCustomFen);
          const errEl = document.getElementById(playMode === "bots" ? "botFenErr" : "passFenErr");
          if (!check.ok) {
            if (playMode === "pass") passCustomBuilding = true;
            if (errEl) errEl.textContent = check.error;
            renderBotHeaders();
            renderClocks();
            renderBoard();
            return false;
          }
          if (errEl) errEl.textContent = "";
          passCustomBuilding = false;
          state = check.state;
          passCustomFen = check.fen;
          matchStartFen = check.fen;
        } else {
          passCustomBuilding = false;
          state = createStartState();
          matchStartFen = null;
        }
      } else {
        passCustomBuilding = false;
        state = createStartState();
        matchStartFen = null;
      }
      history = [];
      repMap = new Map();
      repMap.set(stateKey(state), 1);
      userColor = playMode === "pass" ? "w" : (preferredSide === "r" ? (Math.random() < 0.5 ? "w" : "b") : preferredSide);
      flipped = playMode === "pass" ? (autoFlipPass ? state.turn === "b" : false) : (userColor === "b");
      updateCoords();
      renderBotHeaders();
      renderClocks();
      if (playMode === "bots") say(pickQuote(selectedBot, "start"));
      renderBoard();
      if (playMode === "bots") {
        const bt = getBotThemePalette(selectedBot.id);
        playOppThemeIntro(bt.light, bt.dark, `${selectedBot.name}'s Theme`, bt.pieceSet);
      }
      if (playMode === "bots" && state.turn !== userColor) scheduleBotMove();
      return true;
    }

    function undoMove() {
      if (!history.length || botThinking) return;
      botToken++;
      clearBotFx();
      gameOver = false;
      endResult = "*";
      lastOnlineEloMeta = null;
      // Pop 1 move in Pass & Play, or bot + player move in Play vs. Bots
      const popOne = () => {
        const popped = history.pop();
        if (!popped) return;
        repMap.set(popped.repKey, Math.max(0, (repMap.get(popped.repKey) || 1) - 1));
        state = popped.prevState;
      };
      popOne();
      if (playMode === "bots" && history.length && state.turn !== userColor) popOne();
      if (playMode === "pass" && autoFlipPass) { flipped = state.turn === "b"; updateCoords(); }
      selectedSq = null;
      legalForSelected = [];
      premoveQueue = [];
      clearHint();
      renderBotHeaders();
      renderBoard();
    }

    function resignGame() {
      if (gameOver) return;
      if (playMode === "online" && onlineInMatch && ws && wsConnected) {
        ws.send(JSON.stringify({ type: "resign" }));
        return;
      }
      botToken++;
      stopClock();
      botThinking = false;
      gameOver = true;
      const loser = playMode === "pass" ? state.turn : userColor;
      const winner = opp(loser);
      endResult = winner === "w" ? "1-0" : "0-1";
      premoveQueue = [];
      clearHint();
      document.getElementById("botGameStateLbl").textContent = playMode === "pass"
        ? `${loser === "w" ? (passP1Name.trim() || "White") : (passP2Name.trim() || "Black")} resigned`
        : "You resigned";
      renderBoard();
      showBotEnding({ kind: "win", winner, winLabel: "Win", loseLabel: "Resign" });
    }

    function exportPgn() {
      if (onlinePgnOverride) return onlinePgnOverride;
      const botFull = (selectedBot.title ? selectedBot.title + " " : "") + selectedBot.name;
      const white = playMode === "pass" ? (passP1Name.trim() || "White") : (userColor === "w" ? "You" : botFull);
      const black = playMode === "pass" ? (passP2Name.trim() || "Black") : (userColor === "b" ? "You" : botFull);
      const event = playMode === "pass"
        ? (passVariant === "chess960" ? "PaperChess Chess960" : passVariant === "custom" ? "PaperChess Custom Position" : "PaperChess Pass and Play")
        : (passVariant === "chess960" ? `PaperChess Chess960 vs. ${botFull}` : passVariant === "custom" ? `PaperChess Custom Position vs. ${botFull}` : `PaperChess vs. ${botFull}`);
      const setupHeaders = ((playMode === "pass" || playMode === "bots") && matchStartFen && matchStartFen !== STANDARD_START_FEN)
        ? `[SetUp "1"]\n[FEN "${matchStartFen}"]\n`
        : "";
      let result = gameOver ? endResult : "*";
      let movetext = "";
      const startsBlack = !!matchStartFen && matchStartFen.trim().split(/\s+/)[1] === "b";
      if (startsBlack && history.length) {
        movetext += `1... ${history[0].san} `;
        for (let i = 1; i < history.length; i += 2) {
          movetext += `${Math.floor((i + 1) / 2) + 1}. ${history[i].san}`;
          if (history[i + 1]) movetext += ` ${history[i + 1].san}`;
          movetext += " ";
        }
      } else {
        for (let i = 0; i < history.length; i += 2) {
          movetext += `${i / 2 + 1}. ${history[i].san}`;
          if (history[i + 1]) movetext += ` ${history[i + 1].san}`;
          movetext += " ";
        }
      }
      return `[Event "${event}"]\n[White "${white}"]\n[Black "${black}"]\n${setupHeaders}[Result "${result}"]\n\n${movetext.trim()} ${result}`;
    }

    function sendToAnalyze() {
      if (!history.length) return;
      const pgn = exportPgn();
      switchView("analyze");
      document.querySelector('[data-side="moves"]')?.click();
      loadAndAnalyze(pgn, null);
    }

    function ensureInit() {
      if (initialized) return;
      initialized = true;
      initSquares();
      renderRoster();
      renderBotHeaders();

      document.querySelectorAll("[data-botside]").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-botside]").forEach(t => t.classList.toggle("active", t === btn));
          document.querySelectorAll("#view-bots .side-pane").forEach(p => p.classList.toggle("active", p.id === `botpane-${btn.dataset.botside}`));
          if (btn.dataset.botside === "history") {
            if (typeof AuthApp !== "undefined" && AuthApp.getUser()) {
              AuthApp.refreshMe().then(renderPlayHistory);
            }
            renderPlayHistory();
          }
        });
      });

      document.querySelectorAll("[data-ghfilter]").forEach(btn => {
        btn.addEventListener("click", () => {
          ghFilter = btn.dataset.ghfilter;
          document.querySelectorAll("[data-ghfilter]").forEach(b => b.classList.toggle("active", b === btn));
          renderPlayHistory();
        });
      });
      document.getElementById("btnGhClearLocal").addEventListener("click", () => {
        localStorage.removeItem(LOCAL_HIST_KEY);
        renderPlayHistory();
      });

      // Online WebSocket helpers
      function setOnlineErr(txt) {
        const el = document.getElementById("onlineErrMsg");
        if (el) el.textContent = txt || "";
      }

      function addChatLine(from, tag, tagColor, text) {
        if (typeof prefs !== "undefined" && prefs.streamerMode) return;
        const log = document.getElementById("onlineChatLog");
        if (!log) return;
        const safe = s => String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
        const tagSpan = tag ? `<span class="utag ${["green","purple","gold","red","blue","grey"].includes(tagColor)?tagColor:"green"}" title="${safe(getTitleTooltip(tag))}" style="margin-right:4px;">${safe(tag)}</span>` : "";
        const div = document.createElement("div");
        div.innerHTML = `${tagSpan}<b>${safe(from)}:</b> ${safe(text)}`;
        log.appendChild(div);
        log.scrollTop = log.scrollHeight;
      }

      function renderActiveGames(games) {
        const box = document.getElementById("liveGamesList");
        if (!box) return;
        const safe = s => String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
        const isSm = typeof prefs !== "undefined" && prefs.streamerMode;
        if (!Array.isArray(games) || !games.length) {
          box.innerHTML = `<div style="font-size:11.5px;color:var(--text-muted);padding:6px 0;">No live games right now.</div>`;
          return;
        }
        box.innerHTML = games.map(g => `
          <div class="live-game-row">
            <div class="live-game-names">
              <span class="user-link" ${isSm ? "" : `data-open-profile="${safe(g.white.username)}"`}>${isSm ? "Player 1" : safe(g.white.username)}</span>
              <span style="color:var(--text-muted);">vs</span>
              <span class="user-link" ${isSm ? "" : `data-open-profile="${safe(g.black.username)}"`}>${isSm ? "Player 2" : safe(g.black.username)}</span>
              <div style="font-size:10px;color:var(--text-dim);">${safe(g.tc)} · ${g.moveCount} ply · 👁 ${g.spectators || 0}</div>
            </div>
            <button class="btn" data-watch-code="${safe(g.code)}" style="padding:4px 8px;font-size:11px;">Watch</button>
          </div>
        `).join("");
        box.querySelectorAll("[data-watch-code]").forEach(btn => {
          btn.addEventListener("click", () => spectateRoom(btn.dataset.watchCode));
        });
        box.querySelectorAll("[data-open-profile]").forEach(el => {
          el.addEventListener("click", () => { if (typeof AuthApp !== "undefined") AuthApp.openPublicProfile(el.dataset.openProfile); });
        });
      }

      function spectateRoom(code) {
        ensureInit();
        switchView("bots");
        playMode = "online";
        connectWs();
        const go = () => { if (ws && wsConnected) ws.send(JSON.stringify({ type: "spectate_join", code: String(code || "").toUpperCase() })); };
        if (ws && wsConnected) go();
        else pendingJoinCode = String(code || "").toUpperCase();
      }

      function joinRoom(code) {
        ensureInit();
        switchView("bots");
        playMode = "online";
        connectWs();
        const c = String(code || "").trim().toUpperCase();
        if (ws && wsConnected) ws.send(JSON.stringify({ type: "room_join", code: c }));
        else pendingJoinCode = c;
      }

      let pendingChallengeOut = null;

      function sendChallenge(to, tc = "300+0") {
        ensureInit();
        const target = String(to || "").trim();
        if (!target) return;
        if (ws && wsConnected && ws.readyState === WebSocket.OPEN) {
          ws.send(JSON.stringify({ type: "challenge_send", to: target, tc }));
          if (typeof showGlobalToast === "function") showGlobalToast(`Sending challenge to ${target}…`);
        } else {
          pendingChallengeOut = { to: target, tc, ts: Date.now() };
          connectWs();
          if (typeof showGlobalToast === "function") showGlobalToast(`Connecting to challenge ${target}…`);
        }
      }

      function connectWs() {
        if (ws && (ws.readyState === WebSocket.OPEN || ws.readyState === WebSocket.CONNECTING)) return;
        if (!location.protocol.startsWith("http")) {
          document.getElementById("onlineStatusTxt").textContent = "Run node server.js";
          return;
        }
        const proto = location.protocol === "https:" ? "wss:" : "ws:";
        ws = new WebSocket(`${proto}//${location.host}/ws`);
        ws.onopen = () => {
          wsConnected = true;
          document.getElementById("onlineDot").classList.add("live");
          document.getElementById("onlineStatusTxt").textContent = "Connected";
          if (pendingJoinCode) {
            const c = pendingJoinCode; pendingJoinCode = null;
            ws.send(JSON.stringify({ type: "room_join", code: c }));
          }
          if (pendingChallengeOut) {
            const ch = pendingChallengeOut; pendingChallengeOut = null;
            if (Date.now() - ch.ts < 15000) {
              ws.send(JSON.stringify({ type: "challenge_send", to: ch.to, tc: ch.tc }));
            }
          }
        };
        ws.onclose = () => {
          wsConnected = false;
          onlineQueued = false;
          document.getElementById("onlineDot").classList.remove("live");
          document.getElementById("onlineStatusTxt").textContent = "Offline (reconnecting…)";
          document.getElementById("btnQuickMatch").textContent = "⚡ Quick Match";
          const loggedIn = typeof AuthApp !== "undefined" && !!AuthApp.getUser();
          if (playMode === "online" || loggedIn) setTimeout(connectWs, 2500);
        };
        ws.onmessage = e => {
          let m;
          try { m = JSON.parse(e.data); } catch { return; }
          if (m.type === "welcome") {
            onlineYou = m.you;
            document.getElementById("onlineCountsTxt").textContent = `${m.online} online · ${m.playing} games`;
            renderActiveGames(m.activeGames || []);
            renderBotHeaders();
          } else if (m.type === "presence") {
            document.getElementById("onlineCountsTxt").textContent = `${m.online} online · ${m.playing} games`;
            renderActiveGames(m.activeGames || []);
          } else if (m.type === "spectators_update") {
            spectatorCount = m.count || 0;
            renderBotHeaders();
          } else if (m.type === "challenge_received") {
            pendingChallenge = m;
            if (typeof NotifsApp !== "undefined") NotifsApp.addChallenge(m.from, m.tc);
            const toast = document.getElementById("challengeToast");
            const chalFrom = (typeof prefs !== "undefined" && prefs.streamerMode) ? "Someone" : m.from.username;
            document.getElementById("challengeToastTitle").textContent = `⚔ ${chalFrom} challenged you!`;
            document.getElementById("challengeToastSub").textContent = `${m.from.elo} Elo · ${m.tc}`;
            document.getElementById("btnAcceptChallenge").textContent = "Accept";
            document.getElementById("btnDeclineChallenge").textContent = "Decline";
            toast.dataset.kind = "";
            toast.classList.add("show");
            pushDesktopNotif(`⚔ ${chalFrom} challenged you!`, `${m.from.elo} Elo · ${m.tc}`);
            Sound.check();
          } else if (m.type === "challenge_sent") {
            const txt = `⚔ Challenge sent to ${m.to} (${m.tc})!`;
            setOnlineErr(txt);
            const pMsg = document.getElementById("pubProfMsg");
            if (pMsg) { pMsg.style.color = "var(--green-bright)"; pMsg.textContent = txt; }
            if (typeof showGlobalToast === "function") showGlobalToast(txt, "ok");
          } else if (m.type === "challenge_declined") {
            const txt = `${m.by} declined your challenge.`;
            setOnlineErr(txt);
            if (typeof NotifsApp !== "undefined") NotifsApp.addAlert(`⚔ ${txt}`);
            const pMsg = document.getElementById("pubProfMsg");
            if (pMsg) { pMsg.style.color = "#fca5a5"; pMsg.textContent = txt; }
            if (typeof showGlobalToast === "function") showGlobalToast(txt, "err");
          } else if (m.type === "report_update") {
            if (typeof NotifsApp !== "undefined") NotifsApp.addAlert(m.text);
            if (typeof showGlobalToast === "function") showGlobalToast(m.text, "ok");
            pushDesktopNotif("PaperChess Report Update", m.text);
            Sound.check();
          } else if (m.type === "follow_live") {
            const msg = m.text || `🔴 ${m.username} started a live ${m.tc} game!`;
            if (typeof NotifsApp !== "undefined") NotifsApp.addAlert(msg);
            if (typeof showGlobalToast === "function") showGlobalToast(msg, "ok");
            pushDesktopNotif(`🔴 ${m.username} is playing live!`, `${m.tc} — click to watch`, false, () => {
              if (m.code) spectateRoom(m.code);
            });
            Sound.check();
          } else if (m.type === "follow_new") {
            const msg = `👤 ${m.from} started following you!`;
            if (typeof NotifsApp !== "undefined") NotifsApp.addAlert(msg);
            if (typeof showGlobalToast === "function") showGlobalToast(msg, "ok");
            pushDesktopNotif("New Follower", `${m.from} started following you!`);
          } else if (m.type === "post_new") {
            const msg = m.text || `📝 ${m.from} posted a new note!`;
            if (typeof NotifsApp !== "undefined") NotifsApp.addAlert(msg);
            if (typeof showGlobalToast === "function") showGlobalToast(msg, "ok");
            pushDesktopNotif("PaperChess Notes", msg);
          } else if (m.type === "friend_request" || m.type === "friend_accepted") {
            const toast = document.getElementById("challengeToast");
            if (typeof NotifsApp !== "undefined") {
              if (m.type === "friend_accepted") NotifsApp.addAlert(`🤝 ${m.from} accepted your friend request!`);
              else NotifsApp.refreshFriendRequests();
            }
            if (typeof AuthApp !== "undefined") AuthApp.refreshFriendsIfOpen();
            pushDesktopNotif(
              m.type === "friend_accepted" ? "🤝 Friend Accepted" : "👋 New Friend Request",
              m.type === "friend_accepted" ? `${m.from} accepted your request!` : `${m.from} wants to be friends.`
            );
            if (toast && !pendingChallenge) {
              document.getElementById("challengeToastTitle").textContent = m.type === "friend_accepted" ? "🤝 Friend Accepted" : "👋 New Friend Request";
              document.getElementById("challengeToastSub").textContent = m.type === "friend_accepted" ? `${m.from} accepted your request!` : `${m.from} wants to be friends.`;
              document.getElementById("btnAcceptChallenge").textContent = "Open Friends";
              document.getElementById("btnDeclineChallenge").textContent = "Dismiss";
              toast.dataset.kind = "friend";
              toast.classList.add("show");
            }
            Sound.check();
          } else if (m.type === "spectate_start") {
            onlineQueued = false;
            onlineInMatch = false;
            onlineSpectating = true;
            onlineRoomCode = m.code;
            spectatorCount = m.spectators || 1;
            onlinePgnOverride = null;
            playMode = "online";
            document.getElementById("onlineRoomBox").style.display = "none";
            document.getElementById("onlineDrawBanner").classList.remove("show");
            document.getElementById("onlineRematchBanner").classList.remove("show");
            document.getElementById("onlineChatLog").innerHTML = "";
            setOnlineErr("");

            botToken++;
            stopClock();
            clearBotFx();
            clearHint();
            gameOver = false;
            endResult = "*";
            premoveQueue = [];
            selectedSq = null;
            legalForSelected = [];
            userColor = "w";
            flipped = false;
            onlineYou = m.white;
            onlineOpp = m.black;
            tcBaseMs = m.baseMs;
            tcIncMs = m.incMs;
            timeMs = { ...m.timeMs };
            state = createStartState();
            history = [];
            repMap = new Map();
            repMap.set(stateKey(state), 1);
            for (const mvItem of (m.moves || [])) {
              const leg = generateLegalMoves(state);
              const mv = uciToMove(leg, mvItem.uci);
              if (mv) {
                const prev = state;
                const san = mvItem.san || moveToSan(prev, mv, leg);
                state = applyMoveFast(prev, mv);
                const rk = stateKey(state);
                repMap.set(rk, (repMap.get(rk) || 0) + 1);
                history.push({ move: mv, san, prevState: prev, nextState: state, color: prev.turn, repKey: rk });
              }
            }
            updateCoords();
            renderBotHeaders();
            renderClocks();
            renderBoard();
            document.querySelector('[data-botside="moves"]')?.click();
            switchView("bots");
          } else if (m.type === "queued") {
            onlineQueued = true;
            document.getElementById("btnQuickMatch").innerHTML = `<span class="thinking-dot"></span>Searching (${m.tc})… Cancel`;
          } else if (m.type === "queue_left") {
            onlineQueued = false;
            document.getElementById("btnQuickMatch").textContent = "⚡ Quick Match";
          } else if (m.type === "room_created") {
            onlineRoomCode = m.code;
            document.getElementById("onlineRoomBox").style.display = "flex";
            document.getElementById("onlineRoomCode").textContent = m.code;
            renderBotHeaders();
          } else if (m.type === "room_left") {
            onlineRoomCode = null;
            document.getElementById("onlineRoomBox").style.display = "none";
            renderBotHeaders();
          } else if (m.type === "error") {
            setOnlineErr(m.message);
            const pMsg = document.getElementById("pubProfMsg");
            if (pMsg && document.getElementById("profileModal")?.classList.contains("open")) {
              pMsg.style.color = "#fca5a5"; pMsg.textContent = m.message;
            }
            if (typeof showGlobalToast === "function") showGlobalToast(m.message, "err");
          } else if (m.type === "match_start") {
            onlineQueued = false;
            onlineSpectating = false;
            spectatorCount = 0;
            onlineRoomCode = m.code;
            onlineInMatch = true;
            onlinePgnOverride = null;
            playMode = "online";
            switchView("bots");
            document.getElementById("profileModal")?.classList.remove("open");
            document.getElementById("challengeToast")?.classList.remove("show");
            if (typeof NotifsApp !== "undefined") NotifsApp.clearChallenge(m.white?.username), NotifsApp.clearChallenge(m.black?.username);
            pendingChallenge = null;
            document.getElementById("onlineRoomBox").style.display = "none";
            document.getElementById("btnQuickMatch").textContent = "⚡ Quick Match";
            document.getElementById("onlineDrawBanner").classList.remove("show");
            document.getElementById("onlineRematchBanner").classList.remove("show");
            document.getElementById("btnBotRematch").disabled = false;
            document.getElementById("btnBotRematch").innerHTML = `🔄 <span class="ctrl-label">Rematch</span>`;
            document.getElementById("onlineChatLog").innerHTML = "";
            setOnlineErr("");

            botToken++;
            stopClock();
            clearBotFx();
            clearHint();
            gameOver = false;
            endResult = "*";
            premoveQueue = [];
            selectedSq = null;
            legalForSelected = [];
            userColor = m.yourColor;
            flipped = userColor === "b";
            onlineYou = userColor === "w" ? m.white : m.black;
            onlineOpp = userColor === "w" ? m.black : m.white;
            onlineSeriesScore = m.seriesScore || { white: 0, black: 0 };
            tcBaseMs = m.baseMs;
            tcIncMs = m.incMs;
            timeMs = { ...m.timeMs };
            state = createStartState();
            history = [];
            repMap = new Map();
            repMap.set(stateKey(state), 1);
            updateCoords();
            renderBotHeaders();
            renderClocks();
            renderBoard();
            Sound.check();
            if (onlineOpp) {
              const ot = (onlineOpp.themeCode && typeof themeSummaryFromCode === "function")
                ? themeSummaryFromCode(onlineOpp.themeCode)
                : { light: "#a8adb5", dark: "#4b5059", pieceSet: "classic" };
              const safeNm = (typeof prefs !== "undefined" && prefs.streamerMode) ? "Opponent" : (onlineOpp.username || "Opponent");
              requestAnimationFrame(() => playOppThemeIntro(ot.light, ot.dark, `${safeNm}'s Theme`, ot.pieceSet));
            }
            document.querySelector('[data-botside="moves"]')?.click();
          } else if (m.type === "rejoin_match") {
            onlineQueued = false;
            onlineSpectating = false;
            onlineInMatch = true;
            onlineRoomCode = m.code;
            onlinePgnOverride = null;
            playMode = "online";
            switchView("bots");
            document.getElementById("onlineRoomBox").style.display = "none";
            document.getElementById("onlineDrawBanner").classList.remove("show");
            document.getElementById("onlineRematchBanner").classList.remove("show");
            setOnlineErr("");
            stopClock();
            clearBotFx();
            clearHint();
            gameOver = false;
            endResult = "*";
            premoveQueue = [];
            selectedSq = null;
            legalForSelected = [];
            userColor = m.yourColor;
            flipped = userColor === "b";
            onlineYou = userColor === "w" ? m.white : m.black;
            onlineOpp = userColor === "w" ? m.black : m.white;
            onlineSeriesScore = m.seriesScore || { white: 0, black: 0 };
            tcBaseMs = m.baseMs;
            tcIncMs = m.incMs;
            timeMs = { ...m.timeMs };
            state = createStartState();
            history = [];
            repMap = new Map();
            repMap.set(stateKey(state), 1);
            for (const mvItem of (m.moves || [])) {
              const leg = generateLegalMoves(state);
              const mv = uciToMove(leg, mvItem.uci);
              if (mv) {
                const prev = state;
                const san = mvItem.san || moveToSan(prev, mv, leg);
                state = applyMoveFast(prev, mv);
                const rk = stateKey(state);
                repMap.set(rk, (repMap.get(rk) || 0) + 1);
                history.push({ move: mv, san, prevState: prev, nextState: state, color: prev.turn, repKey: rk });
              }
            }
            if (tcBaseMs && history.length >= 1) startClock();
            updateCoords();
            renderBotHeaders();
            renderClocks();
            renderBoard();
            document.querySelector('[data-botside="moves"]')?.click();
            if (typeof showGlobalToast === "function") showGlobalToast("Reconnected to live game!", "ok");
          } else if (m.type === "opponent_move") {
            if (m.timeMs) timeMs = { ...m.timeMs };
            const leg = generateLegalMoves(state);
            const mv = uciToMove(leg, m.uci);
            if (mv) commitMove(mv, false, true);
            lastTickTs = performance.now();
            renderClocks();
          } else if (m.type === "clock_sync" || m.type === "move_ok") {
            if (m.timeMs) timeMs = { ...m.timeMs };
            lastTickTs = performance.now();
            renderClocks();
          } else if (m.type === "invalid_move") {
            // Roll back any client-side forged/desynced move immediately
            if (history.length && history[history.length - 1].color === userColor) {
              const popped = history.pop();
              repMap.set(popped.repKey, Math.max(0, (repMap.get(popped.repKey) || 1) - 1));
              state = popped.prevState;
            }
            Sound.lose();
            document.getElementById("botGameStateLbl").textContent = m.reason || "Illegal move rejected by server";
            renderBoard();
          } else if (m.type === "draw_offered") {
            document.getElementById("onlineDrawTxt").textContent = `${m.by} offers a draw`;
            document.getElementById("onlineDrawBanner").classList.add("show");
          } else if (m.type === "draw_declined") {
            document.getElementById("botGameStateLbl").textContent = "Draw offer declined";
          } else if (m.type === "rematch_sent") {
            document.getElementById("btnBotRematch").disabled = true;
            document.getElementById("btnBotRematch").innerHTML = `⏳ <span class="ctrl-label">Waiting…</span>`;
            document.getElementById("botGameStateLbl").textContent = "Rematch offer sent…";
          } else if (m.type === "rematch_offered") {
            document.getElementById("onlineRematchTxt").textContent = `${m.by} wants a rematch!`;
            document.getElementById("onlineRematchBanner").classList.add("show");
          } else if (m.type === "rematch_declined") {
            document.getElementById("btnBotRematch").disabled = false;
            document.getElementById("btnBotRematch").innerHTML = `🔄 <span class="ctrl-label">Rematch</span>`;
            document.getElementById("botGameStateLbl").textContent = "Rematch declined";
          } else if (m.type === "rematch_unavailable") {
            document.getElementById("btnBotRematch").style.display = "none";
            document.getElementById("onlineRematchBanner").classList.remove("show");
            document.getElementById("botGameStateLbl").textContent = "Opponent left — start a new match";
          } else if (m.type === "chat") {
            addChatLine(m.from, m.tag, m.tagColor, m.text);
          } else if (m.type === "game_over") {
            const wasSpectating = onlineSpectating;
            onlineInMatch = false;
            onlineSpectating = false;
            gameOver = true;
            endResult = m.result;
            onlinePgnOverride = m.pgn || null;
            stopClock();
            premoveQueue = [];
            document.getElementById("onlineDrawBanner").classList.remove("show");
            if (m.timeMs) { timeMs = { ...m.timeMs }; renderClocks(); }
            if (m.seriesScore) { onlineSeriesScore = m.seriesScore; renderBotHeaders(); }
            if (m.kind === "draw") {
              showBotEnding({ kind: "draw", reason: m.drawReason || "Agreement" }, true);
            } else {
              const winner = m.result === "1-0" ? "w" : "b";
              showBotEnding({ kind: m.kind, winner, winLabel: m.winLabel || "Win", loseLabel: m.loseLabel || "Resign" }, true);
            }
            if (m.user && typeof AuthApp !== "undefined") AuthApp.setUser(m.user);
            lastOnlineEloMeta = { eloDelta: m.eloDelta || 0, category: m.category || "rapid" };
            if (m.eloDelta) {
              const d = m.eloDelta >= 0 ? `+${m.eloDelta}` : `${m.eloDelta}`;
              document.getElementById("botGameStateLbl").textContent += ` · ${d} ${m.category} Elo`;
            }
            renderBotHeaders();
            renderBoard();
          }
        };
      }

      document.querySelectorAll("[data-playmode]").forEach(btn => {
        btn.addEventListener("click", () => {
          playMode = btn.dataset.playmode;
          onlinePgnOverride = null;
          closePosCtxMenu();
          if (playMode === "online") {
            passCustomBuilding = false;
            onlineInMatch = false;
            connectWs();
            stopClock();
            renderBotHeaders();
            renderBoard();
          } else {
            if (ws && wsConnected && onlineQueued) ws.send(JSON.stringify({ type: "queue_leave" }));
            if (ws && wsConnected && onlineRoomCode && !onlineInMatch) ws.send(JSON.stringify({ type: "room_leave" }));
            onlineInMatch = false;
            if (playMode === "pass" && passVariant === "custom") enterCustomBuildMode();
            else startNewGame();
          }
        });
      });

      document.getElementById("btnQuickMatch").addEventListener("click", () => {
        setOnlineErr("");
        if (!ws || !wsConnected) { connectWs(); setOnlineErr("Connecting… click again in a second."); return; }
        if (onlineQueued) ws.send(JSON.stringify({ type: "queue_leave" }));
        else ws.send(JSON.stringify({ type: "queue_join", tc: document.getElementById("timeControlSelect").value }));
      });
      document.getElementById("btnCreateRoom").addEventListener("click", () => {
        setOnlineErr("");
        if (!ws || !wsConnected) { connectWs(); setOnlineErr("Connecting…"); return; }
        ws.send(JSON.stringify({ type: "room_create", tc: document.getElementById("timeControlSelect").value }));
      });
      document.getElementById("btnJoinRoom").addEventListener("click", () => {
        setOnlineErr("");
        const code = document.getElementById("joinRoomInput").value.trim().toUpperCase();
        if (!code) { setOnlineErr("Enter a 6-character room code."); return; }
        if (!ws || !wsConnected) { connectWs(); setOnlineErr("Connecting…"); return; }
        ws.send(JSON.stringify({ type: "room_join", code }));
      });
      document.getElementById("btnCopyRoom").addEventListener("click", () => {
        if (!onlineRoomCode) return;
        const shareUrl = `${location.origin}/?room=${onlineRoomCode}`;
        navigator.clipboard?.writeText(shareUrl).catch(() => {});
        document.getElementById("btnCopyRoom").textContent = "Copied!";
        setTimeout(() => { document.getElementById("btnCopyRoom").textContent = "Copy Link"; }, 1400);
      });
      document.getElementById("btnLeaveSpectate")?.addEventListener("click", () => {
        if (ws && wsConnected) ws.send(JSON.stringify({ type: "spectate_leave" }));
        onlineSpectating = false;
        onlineRoomCode = null;
        spectatorCount = 0;
        renderBotHeaders();
        document.querySelector('[data-botside="roster"]')?.click();
      });
      document.getElementById("btnAcceptChallenge")?.addEventListener("click", () => {
        const toast = document.getElementById("challengeToast");
        if (toast.dataset.kind === "friend") {
          toast.classList.remove("show");
          toast.dataset.kind = "";
          document.getElementById("btnAcceptChallenge").textContent = "Accept";
          document.getElementById("btnDeclineChallenge").textContent = "Decline";
          document.getElementById("btnAccount").click();
          if (typeof AuthApp !== "undefined") AuthApp.openTab("friends");
          return;
        }
        if (pendingChallenge && ws && wsConnected) {
          ws.send(JSON.stringify({ type: "challenge_respond", from: pendingChallenge.from.username, accept: true }));
        }
        pendingChallenge = null;
        toast.classList.remove("show");
      });
      document.getElementById("btnDeclineChallenge")?.addEventListener("click", () => {
        const toast = document.getElementById("challengeToast");
        if (toast.dataset.kind === "friend") {
          toast.classList.remove("show");
          toast.dataset.kind = "";
          document.getElementById("btnAcceptChallenge").textContent = "Accept";
          document.getElementById("btnDeclineChallenge").textContent = "Decline";
          return;
        }
        if (pendingChallenge && ws && wsConnected) {
          ws.send(JSON.stringify({ type: "challenge_respond", from: pendingChallenge.from.username, accept: false }));
        }
        pendingChallenge = null;
        toast.classList.remove("show");
      });
      document.getElementById("btnLeaveRoom").addEventListener("click", () => {
        if (ws && wsConnected) ws.send(JSON.stringify({ type: "room_leave" }));
      });
      document.getElementById("btnBotDraw").addEventListener("click", () => {
        if (ws && wsConnected && onlineInMatch) {
          ws.send(JSON.stringify({ type: "offer_draw" }));
          document.getElementById("botGameStateLbl").textContent = "Draw offer sent…";
        }
      });
      document.getElementById("btnAcceptDraw").addEventListener("click", () => {
        if (ws && wsConnected) ws.send(JSON.stringify({ type: "respond_draw", accept: true }));
      });
      document.getElementById("btnDeclineDraw").addEventListener("click", () => {
        document.getElementById("onlineDrawBanner").classList.remove("show");
        if (ws && wsConnected) ws.send(JSON.stringify({ type: "respond_draw", accept: false }));
      });
      document.getElementById("btnBotRematch").addEventListener("click", () => {
        if (ws && wsConnected && !onlineInMatch) ws.send(JSON.stringify({ type: "rematch_offer" }));
      });
      document.getElementById("btnAcceptRematch").addEventListener("click", () => {
        document.getElementById("onlineRematchBanner").classList.remove("show");
        if (ws && wsConnected) ws.send(JSON.stringify({ type: "rematch_respond", accept: true }));
      });
      document.getElementById("btnDeclineRematch").addEventListener("click", () => {
        document.getElementById("onlineRematchBanner").classList.remove("show");
        if (ws && wsConnected) ws.send(JSON.stringify({ type: "rematch_respond", accept: false }));
      });
      document.getElementById("onlineChatForm").addEventListener("submit", e => {
        e.preventDefault();
        if (window.ParentalControls?.isNoChat?.()) return;
        const inp = document.getElementById("onlineChatInput");
        const txt = inp.value.trim();
        if (!txt || !ws || !wsConnected || (!onlineInMatch && !onlineSpectating)) return;
        ws.send(JSON.stringify({ type: "chat", text: txt }));
        inp.value = "";
      });

      document.getElementById("passP1Input").addEventListener("input", e => { passP1Name = e.target.value; renderBotHeaders(); });
      document.getElementById("passP2Input").addEventListener("input", e => { passP2Name = e.target.value; renderBotHeaders(); });
      document.getElementById("passAutoFlip").addEventListener("change", e => {
        autoFlipPass = e.target.checked;
        if (playMode === "pass" && autoFlipPass) { flipped = state.turn === "b"; updateCoords(); renderBotHeaders(); renderBoard(); }
      });

      document.querySelectorAll("[data-botvar]").forEach(btn => {
        btn.addEventListener("click", () => {
          passVariant = btn.dataset.botvar;
          const errEl = document.getElementById("botFenErr");
          if (errEl) errEl.textContent = "";
          if (passVariant === "chess960" && !pass960Fen) {
            const gen = generateChess960Fen();
            pass960Fen = gen.fen;
            pass960Label = gen.rank;
          }
          passCustomBuilding = false;
          renderBotHeaders();
          if (playMode === "bots" && passVariant !== "custom") startNewGame();
          else if (playMode === "bots" && passVariant === "custom" && validateCustomFen(passCustomFen).ok) startNewGame();
        });
      });
      document.getElementById("btnBot960Shuffle")?.addEventListener("click", () => {
        const gen = generateChess960Fen();
        pass960Fen = gen.fen;
        pass960Label = gen.rank;
        passVariant = "chess960";
        passCustomBuilding = false;
        renderBotHeaders();
        if (playMode === "bots") startNewGame();
      });
      const loadBotCustomFen = raw => {
        const errEl = document.getElementById("botFenErr");
        const check = validateCustomFen(raw);
        if (!check.ok) {
          if (errEl) errEl.textContent = check.error;
          return;
        }
        if (errEl) errEl.textContent = "";
        passCustomFen = check.fen;
        passVariant = "custom";
        passCustomBuilding = false;
        const bInp = document.getElementById("botFenInput");
        if (bInp) bInp.value = check.fen;
        const pInp = document.getElementById("passFenInput");
        if (pInp) pInp.value = check.fen;
        renderBotHeaders();
        if (playMode === "bots") startNewGame();
      };
      document.getElementById("btnBotLoadFen")?.addEventListener("click", () => loadBotCustomFen(document.getElementById("botFenInput")?.value || ""));
      document.getElementById("botFenInput")?.addEventListener("keydown", e => {
        if (e.key === "Enter") { e.preventDefault(); loadBotCustomFen(e.currentTarget.value); }
      });
      document.getElementById("btnBotOpenBuilder")?.addEventListener("click", () => {
        switchView("chess");
        setTimeout(() => {
          document.querySelector('#chessSubTabs [data-chtab="builder"]')?.click();
          if (passVariant === "custom" && passCustomFen) window.ChessBuilder?.loadFen?.(passCustomFen);
          else if (passVariant === "chess960" && pass960Fen) window.ChessBuilder?.loadFen?.(pass960Fen);
        }, 40);
      });

      document.querySelectorAll("[data-passvar]").forEach(btn => {
        btn.addEventListener("click", () => {
          passVariant = btn.dataset.passvar;
          const errEl = document.getElementById("passFenErr");
          if (errEl) errEl.textContent = "";
          closePosCtxMenu();
          if (passVariant === "chess960" && !pass960Fen) {
            const gen = generateChess960Fen();
            pass960Fen = gen.fen;
            pass960Label = gen.rank;
          }
          if (passVariant === "custom") {
            if (playMode === "pass") enterCustomBuildMode();
            else renderBotHeaders();
            return;
          }
          passCustomBuilding = false;
          if (playMode === "pass") startNewGame();
          else renderBotHeaders();
        });
      });

      document.getElementById("btnPassClearBoard")?.addEventListener("click", () => {
        if (playMode !== "pass") return;
        passVariant = "custom";
        passCustomBuilding = true;
        state.board = Array.from({ length: 8 }, () => new Array(8).fill(null));
        history = [];
        selectedSq = null;
        legalForSelected = [];
        syncCustomFenFromState();
      });
      document.getElementById("btnPassResetStart")?.addEventListener("click", () => {
        if (playMode !== "pass") return;
        passVariant = "custom";
        passCustomBuilding = true;
        state = createStartState();
        history = [];
        selectedSq = null;
        legalForSelected = [];
        syncCustomFenFromState();
      });
      document.getElementById("btnPassEditToggle")?.addEventListener("click", () => {
        if (playMode !== "pass") return;
        if (passCustomBuilding) {
          startNewGame();
        } else {
          enterCustomBuildMode(stateToFen(state));
        }
      });
      document.querySelectorAll("[data-passturn]").forEach(btn => {
        btn.addEventListener("click", () => {
          if (playMode !== "pass" || passVariant !== "custom") return;
          state.turn = btn.dataset.passturn;
          if (autoFlipPass) { flipped = state.turn === "b"; updateCoords(); }
          syncCustomFenFromState();
        });
      });

      const shuffle960Btn = document.getElementById("btnPass960Shuffle");
      if (shuffle960Btn) {
        shuffle960Btn.addEventListener("click", () => {
          const gen = generateChess960Fen();
          pass960Fen = gen.fen;
          pass960Label = gen.rank;
          passVariant = "chess960";
          passCustomBuilding = false;
          if (playMode === "pass") startNewGame();
          else renderBotHeaders();
        });
      }

      const loadPassCustomFen = raw => {
        const errEl = document.getElementById("passFenErr");
        const check = validateCustomFen(raw);
        if (!check.ok) {
          if (errEl) errEl.textContent = check.error;
          return;
        }
        if (errEl) errEl.textContent = "";
        passCustomFen = check.fen;
        passVariant = "custom";
        const inp = document.getElementById("passFenInput");
        if (inp) inp.value = check.fen;
        if (playMode === "pass") enterCustomBuildMode(check.fen);
        else renderBotHeaders();
      };

      const loadFenBtn = document.getElementById("btnPassLoadFen");
      const fenInput = document.getElementById("passFenInput");
      if (loadFenBtn && fenInput) {
        loadFenBtn.addEventListener("click", () => loadPassCustomFen(fenInput.value));
        fenInput.addEventListener("keydown", e => {
          if (e.key === "Enter") { e.preventDefault(); loadPassCustomFen(fenInput.value); }
        });
      }
      document.querySelectorAll("[data-passfen]").forEach(btn => {
        btn.addEventListener("click", () => loadPassCustomFen(btn.dataset.passfen));
      });

      document.querySelectorAll(".side-opt[data-side]").forEach(btn => {
        btn.addEventListener("click", () => {
          preferredSide = btn.dataset.side;
          document.querySelectorAll(".side-opt[data-side]").forEach(b => b.classList.toggle("active", b === btn));
        });
      });

      document.getElementById("btnStartBotMatch").addEventListener("click", () => {
        const ok = startNewGame();
        if (ok !== false) document.querySelector('[data-botside="moves"]')?.click();
      });

      const cpuSlider = document.getElementById("cpuEloSlider");
      const cpuInput = document.getElementById("cpuEloInput");
      if (cpuSlider) {
        cpuSlider.addEventListener("input", e => setCpuElo(e.target.value));
      }
      if (cpuInput) {
        cpuInput.addEventListener("change", e => {
          const elo = setCpuEloAndReturn(e.target.value);
          e.target.value = String(elo);
        });
        cpuInput.addEventListener("input", e => {
          const v = Number(e.target.value);
          if (v >= 100 && v <= 3500) setCpuElo(v);
        });
      }
      function setCpuEloAndReturn(val) {
        setCpuElo(val);
        return BOT_ROSTER[0].elo;
      }
      document.querySelectorAll(".cpu-preset-btn").forEach(btn => {
        btn.addEventListener("click", () => setCpuElo(btn.dataset.cpuElo));
      });
      document.getElementById("btnBotNewGame").addEventListener("click", () => {
        if (playMode === "online") {
          document.querySelector('[data-botside="roster"]')?.click();
          if (!onlineInMatch) renderBotHeaders();
        } else startNewGame();
      });
      document.getElementById("btnBotUndo").addEventListener("click", undoMove);
      document.getElementById("btnBotResign").addEventListener("click", resignGame);
      document.getElementById("btnBotFlip").addEventListener("click", () => {
        flipped = !flipped;
        updateCoords();
        renderBotHeaders();
        renderBoard();
        if (botAnnots) botAnnots.render();
      });
      document.getElementById("btnBotHint").addEventListener("click", requestHint);
      document.getElementById("timeControlSelect").addEventListener("change", () => {
        if (playMode !== "online") startNewGame();
      });
      document.getElementById("btnBotAnalyze").addEventListener("click", sendToAnalyze);
      document.getElementById("btnBotAnalyzePanel").addEventListener("click", sendToAnalyze);
      document.getElementById("btnCloseGoModal")?.addEventListener("click", () => document.getElementById("gameOverModal")?.classList.remove("open"));
      document.getElementById("gameOverModal")?.addEventListener("click", e => { if (e.target.id === "gameOverModal") e.target.classList.remove("open"); });
      document.getElementById("btnGoReview")?.addEventListener("click", () => {
        document.getElementById("gameOverModal")?.classList.remove("open");
        sendToAnalyze();
      });
      document.getElementById("btnGoRematch")?.addEventListener("click", () => {
        document.getElementById("gameOverModal")?.classList.remove("open");
        if (playMode === "online") {
          if (ws && wsConnected && !onlineInMatch) ws.send(JSON.stringify({ type: "rematch_offer" }));
        } else {
          startNewGame();
        }
      });
      document.getElementById("btnGoNew")?.addEventListener("click", () => {
        document.getElementById("gameOverModal")?.classList.remove("open");
        if (playMode === "online") {
          document.querySelector('[data-botside="roster"]')?.click();
          if (ws && wsConnected && !onlineInMatch) {
            ws.send(JSON.stringify({ type: "queue_join", tc: document.getElementById("timeControlSelect").value }));
          }
        } else {
          startNewGame();
        }
      });

      window.addEventListener("keydown", e => {
        if (currentView !== "bots") return;
        if (["TEXTAREA", "INPUT", "SELECT"].includes(e.target.tagName)) return;
        if (e.key.toLowerCase() === "h") requestHint();
      });

      function respondChallenge(fromUsername, accept) {
        if (ws && wsConnected && fromUsername) {
          ws.send(JSON.stringify({ type: "challenge_respond", from: fromUsername, accept: !!accept }));
        }
        if (pendingChallenge && pendingChallenge.from?.username === fromUsername) {
          pendingChallenge = null;
          document.getElementById("challengeToast")?.classList.remove("show");
        }
        if (typeof NotifsApp !== "undefined") NotifsApp.clearChallenge(fromUsername);
      }

      function reconnectWs() {
        try { if (ws) { ws.onclose = null; ws.close(); } } catch {}
        ws = null;
        wsConnected = false;
        connectWs();
      }

      _connectWs = connectWs;
      _reconnectWs = reconnectWs;
      _respondChallenge = respondChallenge;
      _spectateRoom = spectateRoom;
      _joinRoom = joinRoom;
      _sendChallenge = sendChallenge;

      wrapEl.addEventListener("contextmenu", e => {
        if (!isCustomBuilding()) return;
        e.preventDefault();
        e.stopPropagation();
        const rect = wrapEl.getBoundingClientRect();
        const vc = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
        const vr = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
        if (vr < 0 || vr > 7 || vc < 0 || vc > 7) return;
        const [r, c] = visToRC(vr, vc);
        openPosCtxMenu(r, c, e.clientX, e.clientY);
      });

      document.getElementById("timeControlSelect")?.addEventListener("change", e => {
        if (!isCustomBuilding()) return;
        setBuilderTimeControl(e.target.value);
      });

      botAnnots = createBoardAnnotations(wrapEl, () => flipped, () => {
        if (premoveQueue.length) { clearPremoves(); return true; }
        return false;
      }, () => isCustomBuilding());
      startNewGame();
    }

    return {
      ensureInit,
      spectateRoom: code => { ensureInit(); _spectateRoom?.(code); },
      joinRoom: code => { ensureInit(); _joinRoom?.(code); },
      sendChallenge: (to, tc) => { ensureInit(); _sendChallenge?.(to, tc); },
      respondChallenge: (from, accept) => { ensureInit(); _respondChallenge?.(from, accept); },
      ensureOnlineWs: () => { ensureInit(); _connectWs?.(); },
      reconnectWs: () => { ensureInit(); _reconnectWs?.(); },
      refreshPieces: () => { if (initialized) renderBoard(); },
      refreshHeaders: () => { if (initialized) renderBotHeaders(); }
    };
  })();

  /* ══════════════════════════════════════════════════════════════
     11. RMB ARROW DRAWING & SQUARE HIGHLIGHTING (Chess.com style)
     Modifiers: RMB = Green · Shift = Red · Ctrl/Cmd = Amber · Alt = Blue
     ══════════════════════════════════════════════════════════════ */
  const ANNOT_COLORS = {
    green: { arrow: "rgba(34, 197, 94, 0.88)",  hl: "rgba(34, 197, 94, 0.52)"  },
    red:   { arrow: "rgba(239, 68, 68, 0.88)",  hl: "rgba(239, 68, 68, 0.52)"  },
    amber: { arrow: "rgba(245, 158, 11, 0.90)", hl: "rgba(245, 158, 11, 0.52)" },
    blue:  { arrow: "rgba(59, 130, 246, 0.88)", hl: "rgba(59, 130, 246, 0.52)" }
  };
  const ALL_ANNOT_INSTANCES = [];
  function hexToRgba(hex, alpha) {
    const h = String(hex || "").replace("#", "");
    if (!/^[0-9a-f]{6}$/i.test(h)) return `rgba(34, 197, 94, ${alpha})`;
    const r = parseInt(h.slice(0, 2), 16), g = parseInt(h.slice(2, 4), 16), b = parseInt(h.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  function applyArrowColors(arrows) {
    if (!arrows) return;
    for (const k of ["green", "red", "amber", "blue"]) {
      if (arrows[k]) {
        ANNOT_COLORS[k] = { arrow: hexToRgba(arrows[k], 0.88), hl: hexToRgba(arrows[k], 0.52) };
      }
    }
    ALL_ANNOT_INSTANCES.forEach(inst => { try { inst.render(); } catch {} });
  }

  function getAnnotColor(e) {
    if (e.shiftKey) return "red";
    if (e.ctrlKey || e.metaKey) return "amber";
    if (e.altKey) return "blue";
    return "green";
  }

  function createBoardAnnotations(boardWrap, getFlipped, onRightClickCancel = null, shouldSuppress = null) {
    const hlLayer = document.createElement("div");
    hlLayer.className = "annot-hl-layer";

    const svgNS = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(svgNS, "svg");
    svg.setAttribute("viewBox", "0 0 800 800");
    svg.setAttribute("class", "annot-arrow-layer");
    svg.innerHTML = `<defs>
      <filter id="arrShadow_${Math.random().toString(36).slice(2,7)}" x="-15%" y="-15%" width="130%" height="130%">
        <feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#000" flood-opacity="0.45"/>
      </filter>
    </defs><g class="arr-group"></g>`;
    const filterId = svg.querySelector("filter").id;
    const arrGroup = svg.querySelector(".arr-group");
    arrGroup.setAttribute("filter", `url(#${filterId})`);

    // Insert cleanly: hlLayer below pieces, svg above pieces (below fx-layer)
    const piecesChild = boardWrap.querySelector(".pieces-layer");
    const fxChild = boardWrap.querySelector(".fx-layer");
    boardWrap.insertBefore(hlLayer, piecesChild || boardWrap.firstChild);
    boardWrap.insertBefore(svg, fxChild || null);

    let highlights = new Map(); // "r,c" -> colorKey
    let arrows = new Map();     // "fr,fc-tr,tc" -> { fr, fc, tr, tc, color }
    let hintArrow = null;       // { fr, fc, tr, tc }
    let drag = null;            // { fr, fc, tr, tc, color }

    function clientToRC(e) {
      const rect = boardWrap.getBoundingClientRect();
      const vc = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
      const vr = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
      if (vr < 0 || vr > 7 || vc < 0 || vc > 7) return null;
      return getFlipped() ? [7 - vr, 7 - vc] : [vr, vc];
    }

    function rcToCenter(r, c) {
      const [vr, vc] = getFlipped() ? [7 - r, 7 - c] : [r, c];
      return [vc * 100 + 50, vr * 100 + 50];
    }

    function buildArrowEl(fr, fc, tr, tc, colorKey, isPreview = false) {
      const cVal = ANNOT_COLORS[colorKey].arrow;
      const g = document.createElementNS(svgNS, "g");
      if (isPreview) g.setAttribute("opacity", "0.78");

      const dr = tr - fr, dc = tc - fc;
      const isKnight = (Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2);
      const shaftW = 19;
      const headLen = 36;
      const headHalfW = 25;
      const startOffset = 28;
      const tipBack = 8;

      if (isKnight) {
        // Long leg first (2 squares), then 90° turn (1 square) into destination
        const [sx, sy] = rcToCenter(fr, fc);
        const [tx, ty] = rcToCenter(tr, tc);
        const er = Math.abs(dr) === 2 ? tr : fr;
        const ec = Math.abs(dc) === 2 ? tc : fc;
        const [ex, ey] = rcToCenter(er, ec);

        // Start point offset toward elbow
        const u1x = Math.sign(ex - sx), u1y = Math.sign(ey - sy);
        const p1x = sx + u1x * startOffset, p1y = sy + u1y * startOffset;

        // End leg unit vector (elbow -> destination)
        const u2x = Math.sign(tx - ex), u2y = Math.sign(ty - ey);
        const tipX = tx - u2x * tipBack, tipY = ty - u2y * tipBack;
        const baseX = tipX - u2x * headLen, baseY = tipY - u2y * headLen;
        const px = -u2y, py = u2x;

        const poly = document.createElementNS(svgNS, "polyline");
        poly.setAttribute("points", `${p1x},${p1y} ${ex},${ey} ${baseX},${baseY}`);
        poly.setAttribute("fill", "none");
        poly.setAttribute("stroke", cVal);
        poly.setAttribute("stroke-width", String(shaftW));
        poly.setAttribute("stroke-linejoin", "round");
        poly.setAttribute("stroke-linecap", "butt");
        g.appendChild(poly);

        const head = document.createElementNS(svgNS, "polygon");
        head.setAttribute("points", `${tipX},${tipY} ${baseX + px * headHalfW},${baseY + py * headHalfW} ${baseX - px * headHalfW},${baseY - py * headHalfW}`);
        head.setAttribute("fill", cVal);
        g.appendChild(head);
      } else {
        const [sx, sy] = rcToCenter(fr, fc);
        const [tx, ty] = rcToCenter(tr, tc);
        const vx = tx - sx, vy = ty - sy;
        const len = Math.hypot(vx, vy);
        if (len < 10) return g;
        const ux = vx / len, uy = vy / len;
        const px = -uy, py = ux;

        const p1x = sx + ux * startOffset, p1y = sy + uy * startOffset;
        const tipX = tx - ux * tipBack, tipY = ty - uy * tipBack;
        const baseX = tipX - ux * headLen, baseY = tipY - uy * headLen;

        const line = document.createElementNS(svgNS, "line");
        line.setAttribute("x1", String(p1x));
        line.setAttribute("y1", String(p1y));
        line.setAttribute("x2", String(baseX));
        line.setAttribute("y2", String(baseY));
        line.setAttribute("stroke", cVal);
        line.setAttribute("stroke-width", String(shaftW));
        line.setAttribute("stroke-linecap", "butt");
        g.appendChild(line);

        const head = document.createElementNS(svgNS, "polygon");
        head.setAttribute("points", `${tipX},${tipY} ${baseX + px * headHalfW},${baseY + py * headHalfW} ${baseX - px * headHalfW},${baseY - py * headHalfW}`);
        head.setAttribute("fill", cVal);
        g.appendChild(head);
      }
      return g;
    }

    function render() {
      hlLayer.innerHTML = "";
      highlights.forEach((colorKey, key) => {
        const [r, c] = key.split(",").map(Number);
        const [vr, vc] = getFlipped() ? [7 - r, 7 - c] : [r, c];
        const div = document.createElement("div");
        div.className = "annot-hl";
        div.style.left = `${vc * 12.5}%`;
        div.style.top = `${vr * 12.5}%`;
        div.style.background = ANNOT_COLORS[colorKey].hl;
        hlLayer.appendChild(div);
      });

      // Live preview highlight when holding RMB on start square without dragging away
      if (drag && drag.fr === drag.tr && drag.fc === drag.tc) {
        const [vr, vc] = getFlipped() ? [7 - drag.fr, 7 - drag.fc] : [drag.fr, drag.fc];
        const div = document.createElement("div");
        div.className = "annot-hl";
        div.style.left = `${vc * 12.5}%`;
        div.style.top = `${vr * 12.5}%`;
        div.style.background = ANNOT_COLORS[drag.color].hl;
        div.style.opacity = "0.55";
        hlLayer.appendChild(div);
      }

      arrGroup.innerHTML = "";
      if (hintArrow) {
        arrGroup.appendChild(buildArrowEl(hintArrow.fr, hintArrow.fc, hintArrow.tr, hintArrow.tc, hintArrow.color || "blue", false));
      }
      arrows.forEach(a => arrGroup.appendChild(buildArrowEl(a.fr, a.fc, a.tr, a.tc, a.color, false)));
      if (drag && (drag.fr !== drag.tr || drag.fc !== drag.tc)) {
        arrGroup.appendChild(buildArrowEl(drag.fr, drag.fc, drag.tr, drag.tc, drag.color, true));
      }
    }

    function setHint(arrow) {
      hintArrow = arrow;
      render();
    }

    function clear() {
      if (!highlights.size && !arrows.size && !drag) return;
      highlights.clear();
      arrows.clear();
      drag = null;
      render();
    }

    boardWrap.addEventListener("contextmenu", e => e.preventDefault());

    boardWrap.addEventListener("pointerdown", e => {
      if (e.button === 0) {
        // Left-click clears all arrows & highlights just like Chess.com
        clear();
        return;
      }
      if (e.button !== 2) return;
      if (shouldSuppress && shouldSuppress()) return;
      const rc = clientToRC(e);
      if (!rc) return;
      e.preventDefault();
      drag = { fr: rc[0], fc: rc[1], tr: rc[0], tc: rc[1], color: getAnnotColor(e) };
      render();
    });

    window.addEventListener("pointermove", e => {
      if (!drag) return;
      const rc = clientToRC(e);
      if (!rc) return;
      if (rc[0] !== drag.tr || rc[1] !== drag.tc) {
        drag.tr = rc[0];
        drag.tc = rc[1];
        drag.color = getAnnotColor(e);
        render();
      }
    });

    window.addEventListener("pointerup", e => {
      if (!drag || e.button !== 2) return;
      const rc = clientToRC(e) || [drag.tr, drag.tc];
      const color = getAnnotColor(e);
      const { fr, fc } = drag;
      const [tr, tc] = rc;
      drag = null;

      if (fr === tr && fc === tc) {
        if (onRightClickCancel && onRightClickCancel()) { render(); return; }
        const key = `${fr},${fc}`;
        if (highlights.get(key) === color) highlights.delete(key);
        else highlights.set(key, color);
      } else {
        const key = `${fr},${fc}-${tr},${tc}`;
        const existing = arrows.get(key);
        if (existing && existing.color === color) arrows.delete(key);
        else arrows.set(key, { fr, fc, tr, tc, color });
      }
      render();
    });

    const api = { render, clear, setHint };
    ALL_ANNOT_INSTANCES.push(api);
    return api;
  }

  /* ══════════════════════════════════════════════════════════════
     12. PUZZLES (42 Verified Curated + Infinite Procedural Levels)
     ══════════════════════════════════════════════════════════════ */
  const CURATED_PUZZLES = [
    // ── Mate in 1 (18 verified #) ──
    { t: "Mate in 1", r: 420, n: "Back Rank Strike", fen: "6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1", line: ["a1a8"] },
    { t: "Mate in 1", r: 450, n: "Scholar's Finale", fen: "r1bqkb1r/pppp1ppp/2n2n2/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR w KQkq - 4 4", line: ["h5f7"] },
    { t: "Mate in 1", r: 480, n: "Fool's Mate", fen: "rnbqkbnr/pppp1ppp/8/4p3/6P1/5P2/PPPPP2P/RNBQKBNR b KQkq - 0 2", line: ["d8h4"] },
    { t: "Mate in 1", r: 510, n: "Smothered Corner", fen: "6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1", line: ["h6f7"] },
    { t: "Mate in 1", r: 530, n: "Black Back Rank", fen: "6k1/5ppp/8/8/8/r7/5PPP/6K1 b - - 0 1", line: ["a3a1"] },
    { t: "Mate in 1", r: 550, n: "Arabian Mate", fen: "7k/R7/5N2/8/8/8/8/6K1 w - - 0 1", line: ["a7h7"] },
    { t: "Mate in 1", r: 570, n: "Queen Kiss Mate", fen: "6k1/8/6K1/4Q3/8/8/8/8 w - - 0 1", line: ["e5g7"] },
    { t: "Mate in 1", r: 590, n: "Support Mate", fen: "5k2/8/5K2/8/8/8/Q7/8 w - - 0 1", line: ["a2f7"] },
    { t: "Mate in 1", r: 610, n: "Black Queen Intrusion", fen: "r3k3/8/8/8/8/4q3/5PPP/6K1 b - - 0 1", line: ["e3e1"] },
    { t: "Mate in 1", r: 630, n: "Cornered by Bishop", fen: "7k/5Q2/8/8/8/6B1/8/6K1 w - - 0 1", line: ["g3e5"] },
    { t: "Mate in 1", r: 650, n: "Rook Box Mate", fen: "7k/5R2/7K/8/8/8/8/8 w - - 0 1", line: ["f7f8"] },
    { t: "Mate in 1", r: 670, n: "Anastasia Finish", fen: "5r1k/4N1pp/8/8/8/8/5R1P/6K1 w - - 0 1", line: ["f2f8"] },
    { t: "Mate in 1", r: 690, n: "A7 Kiss Mate", fen: "k7/6Q1/1K6/8/8/8/8/8 w - - 0 1", line: ["g7a7"] },
    { t: "Mate in 1", r: 710, n: "Corner Ladder", fen: "k7/8/1K6/8/8/8/8/7R w - - 0 1", line: ["h1h8"] },
    { t: "Mate in 1", r: 730, n: "Black Smothered", fen: "6k1/8/8/8/8/7n/6PP/6RK b - - 0 1", line: ["h3f2"] },
    { t: "Mate in 1", r: 750, n: "Back Rank Queen", fen: "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", line: ["d1d8"] },
    { t: "Mate in 1", r: 770, n: "Queen Back Rank", fen: "3r2k1/5ppp/8/8/8/1Q6/5PPP/3R2K1 w - - 0 1", line: ["d1d8"] },
    { t: "Mate in 1", r: 790, n: "Black Rook Finale", fen: "3rk2r/8/8/8/8/6Q1/5PPP/6K1 b - - 0 1", line: ["d8d1"] },
    // ── Mate in 2 (9 verified forced #) ──
    { t: "Mate in 2", r: 950, n: "Morphy's Opera Sac", fen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16", line: ["b3b8", "d7b8", "d1d8"] },
    { t: "Mate in 2", r: 1000, n: "Legal's Queen Sac", fen: "rn1qkbnr/ppp2ppp/3p4/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6", line: ["c4f7", "e8e7", "c3d5"] },
    { t: "Mate in 2", r: 1080, n: "Double Rook Corridor", fen: "5rk1/5ppp/8/8/8/8/R4PPP/R5K1 w - - 0 1", line: ["a2a8", "f8a8", "a1a8"] },
    { t: "Mate in 2", r: 1120, n: "Decoy Back Rank", fen: "3r2k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1", line: ["e2e8", "d8e8", "e1e8"] },
    { t: "Mate in 2", r: 1180, n: "Queen Corridor Sac", fen: "r5k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1", line: ["e2e8", "a8e8", "e1e8"] },
    { t: "Mate in 2", r: 1210, n: "Double Rook Trap", fen: "3r2k1/5ppp/8/8/8/8/R4PPP/R5K1 w - - 0 1", line: ["a2a8", "d8a8", "a1a8"] },
    { t: "Mate in 2", r: 1250, n: "Classic Back Rank Sac", fen: "3r2k1/5ppp/8/8/8/4Q3/5PPP/4R1K1 w - - 0 1", line: ["e3e8", "d8e8", "e1e8"] },
    { t: "Mate in 2", r: 1290, n: "Black Double Rook Sac", fen: "r5k1/5ppp/8/8/8/8/r4PPP/5RK1 b - - 0 1", line: ["a2a1", "f1a1", "a8a1"] },
    { t: "Mate in 2", r: 1330, n: "Corner Rook Sac", fen: "4r1k1/5ppp/8/8/8/8/2R2PPP/2R3K1 w - - 0 1", line: ["c2c8", "e8c8", "c1c8"] },
    // ── Forks (7 verified safe forks) ──
    { t: "Forks", r: 820, n: "Royal Knight Fork", fen: "q3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", line: ["d5c7"] },
    { t: "Forks", r: 860, n: "Family Fork", fen: "2r1k3/1q6/8/8/4N3/8/8/4K3 w - - 0 1", line: ["e4d6"] },
    { t: "Forks", r: 900, n: "Back-Rank Knight Fork", fen: "r3k2r/pp3ppp/2n5/1N2p3/8/8/PPPP1PPP/R3K2R w KQkq - 0 1", line: ["b5c7"] },
    { t: "Forks", r: 940, n: "Pawn Fork", fen: "4k3/8/2n1b3/8/3P4/8/8/4K3 w - - 0 1", line: ["d4d5"] },
    { t: "Forks", r: 990, n: "Queen Fork", fen: "7r/k7/8/8/8/8/8/3Q2K1 w - - 0 1", line: ["d1d4"] },
    { t: "Forks", r: 1050, n: "Black Knight Fork", fen: "4k3/8/8/4n3/8/8/5PPP/R3K3 b - - 0 1", line: ["e5d3"] },
    { t: "Forks", r: 1120, n: "King & Queen Fork", fen: "6k1/3q4/8/8/4N3/8/8/4K3 w - - 0 1", line: ["e4f6"] },
    // ── Pins & Skewers (4 verified non-capturing tactics) ──
    { t: "Pins & Skewers", r: 980, n: "Rook Skewer", fen: "R7/8/8/3k4/8/8/3q4/7K w - - 0 1", line: ["a8d8"] },
    { t: "Pins & Skewers", r: 1040, n: "Bishop Pin & Win", fen: "8/6k1/8/4q3/8/B7/K7/8 w - - 0 1", line: ["a3b2"] },
    { t: "Pins & Skewers", r: 1100, n: "Diagonal Queen Pin", fen: "4k3/8/8/p1b5/8/8/3Q4/4K3 b - - 0 1", line: ["c5b4"] },
    { t: "Pins & Skewers", r: 1160, n: "Diagonal Skewer", fen: "5B2/8/8/4k3/8/8/1q6/4K3 w - - 0 1", line: ["f8g7"] },
    // ── Endgames (4 verified) ──
    { t: "Endgames", r: 920, n: "Promotion Dash", fen: "8/4P3/8/8/8/8/7k/4K3 w - - 0 1", line: ["e7e8q"] },
    { t: "Endgames", r: 980, n: "Promote with Check", fen: "7k/5P2/6K1/8/8/8/8/8 w - - 0 1", line: ["f7f8q"] },
    { t: "Endgames", r: 1060, n: "Opposition Key", fen: "4k3/4P3/4K3/8/8/8/8/8 w - - 0 1", line: ["e6d6"] },
    { t: "Endgames", r: 1140, n: "Rook Cut-Off", fen: "4k3/8/4K3/8/8/8/8/R7 w - - 0 1", line: ["a1a8"] }
  ];

  function fenToState(fen) {
    const parts = fen.trim().split(/\s+/);
    const board = parts[0].split("/").map(r => {
      const out = [];
      for (const ch of r) {
        if (/[1-8]/.test(ch)) for (let i = 0; i < Number(ch); i++) out.push(null);
        else out.push(ch);
      }
      return out;
    });
    const cs = parts[2] || "-";
    return {
      board,
      turn: parts[1] || "w",
      castling: { K: cs.includes("K"), Q: cs.includes("Q"), k: cs.includes("k"), q: cs.includes("q") },
      ep: parts[3] && parts[3] !== "-" ? sqToRC(parts[3]) : null,
      halfmove: Number(parts[4] || 0),
      fullmove: Number(parts[5] || 1)
    };
  }

  function boardToFenPlacement(board) {
    return board.map(row => {
      let s = "", e = 0;
      for (const p of row) { if (!p) e++; else { if (e) { s += e; e = 0; } s += p; } }
      if (e) s += e;
      return s;
    }).join("/");
  }

  // Deterministic seeded RNG so "Level 1337" is always the same puzzle!
  function mulberry32(seed) {
    let a = seed >>> 0;
    return () => {
      a |= 0; a = a + 0x6D2B79F5 | 0;
      let t = Math.imul(a ^ a >>> 15, 1 | a);
      t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
      return ((t ^ t >>> 14) >>> 0) / 4294967296;
    };
  }

  // Procedural verified generator for Level 43 → ∞
  function generateEndlessPuzzle(levelNum) {
    const rng = mulberry32(levelNum * 2654435761 + 17);
    const pick = arr => arr[Math.floor(rng() * arr.length)];
    const emptyBoard = () => Array.from({ length: 8 }, () => Array(8).fill(null));
    const isWhite = rng() < 0.62;
    const turn = isWhite ? "w" : "b";
    const mk = (type, col) => col === "w" ? type.toUpperCase() : type;

    for (let attempt = 0; attempt < 24; attempt++) {
      const pattern = Math.floor(rng() * 5);
      const b = emptyBoard();
      let theme = "Mate in 1", name = `Endless #${levelNum}`, rating = 800 + Math.min(1800, Math.floor((levelNum - 42) * 18 + rng() * 250)), line = [];

      if (pattern === 0) {
        // Back Rank Mate (White or Black, any rook/queen file)
        const kr = isWhite ? 0 : 7;
        const pr = isWhite ? 1 : 6;
        const kc = pick([1, 2, 5, 6, 7]);
        const atkCol = turn, defCol = opp(turn);
        b[kr][kc] = mk("k", defCol);
        for (const dc of [-1, 0, 1]) if (kc + dc >= 0 && kc + dc < 8) b[pr][kc + dc] = mk("p", defCol);
        const startR = isWhite ? pick([4, 5, 6, 7]) : pick([0, 1, 2, 3]);
        const startC = pick([0, 1, 2, 3, 4, 5, 6, 7].filter(c => Math.abs(c - kc) >= 2));
        const pieceT = rng() < 0.65 ? "r" : "q";
        b[startR][startC] = mk(pieceT, atkCol);
        b[isWhite ? 7 : 0][kc === 6 ? 1 : 6] = mk("k", atkCol);
        line = [idxToSq(startR, startC) + idxToSq(kr, startC)];
        theme = "Mate in 1";
        name = `Back Rank #${levelNum}`;
      } else if (pattern === 1) {
        // Queen Support Mate on any edge
        const atkCol = turn, defCol = opp(turn);
        const side = pick([0, 7]);
        const kc = pick([2, 3, 4, 5]);
        b[side][kc] = mk("k", defCol);
        const kSupR = side === 0 ? 2 : 5;
        b[kSupR][kc] = mk("k", atkCol);
        const qFromR = side === 0 ? pick([3, 4, 5]) : pick([2, 3, 4]);
        const qFromC = pick([0, 1, 6, 7]);
        const qToR = side === 0 ? 1 : 6;
        b[qFromR][qFromC] = mk("q", atkCol);
        // Move along rank 1/6 if aligned, else use direct diagonal/file
        if (Math.abs(qToR - qFromR) === Math.abs(kc - qFromC) || qFromC === kc || qFromR === qToR) {
          line = [idxToSq(qFromR, qFromC) + idxToSq(qToR, kc)];
        } else {
          b[qFromR][qFromC] = null;
          b[qToR][qFromC] = mk("q", atkCol);
          line = [idxToSq(qToR, qFromC) + idxToSq(qToR, kc)];
        }
        theme = "Mate in 1";
        name = `Queen Kiss #${levelNum}`;
      } else if (pattern === 2) {
        // Smothered Corner Mate (any of 4 corners)
        const atkCol = turn, defCol = opp(turn);
        const kr = pick([0, 7]);
        const kc = pick([0, 7]);
        const rDir = kr === 0 ? 1 : -1;
        const cDir = kc === 0 ? 1 : -1;
        b[kr][kc] = mk("k", defCol);
        b[kr][kc + cDir] = mk("r", defCol);
        b[kr + rDir][kc] = mk("p", defCol);
        b[kr + rDir][kc + cDir] = mk("p", defCol);
        // Safe attacking king far away
        b[kr === 0 ? 7 : 0][kc === 0 ? 6 : 1] = mk("k", atkCol);
        // Knight lands at (kr+rDir, kc+2*cDir) or (kr+2*rDir, kc+cDir)
        const nr = kr + rDir * 2, nc = kc + cDir;
        const nFromR = nr + rDir, nFromC = nc + cDir * 2;
        if (nFromR >= 0 && nFromR < 8 && nFromC >= 0 && nFromC < 8 && !b[nFromR][nFromC]) {
          b[nFromR][nFromC] = mk("n", atkCol);
          line = [idxToSq(nFromR, nFromC) + idxToSq(nr, nc)];
          theme = "Mate in 1";
          name = `Smothered #${levelNum}`;
        } else continue;
      } else if (pattern === 3) {
        // Royal Knight Fork (King + Queen)
        const atkCol = turn, defCol = opp(turn);
        const fr = pick([2, 3, 4, 5]), fc = pick([2, 3, 4, 5]); // landing square
        const kOffsets = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
        const [kdr, kdc] = pick(kOffsets);
        const [qdr, qdc] = pick(kOffsets.filter(([dr, dc]) => dr !== kdr || dc !== kdc));
        const [ndr, ndc] = pick(kOffsets.filter(([dr, dc]) => (dr !== kdr || dc !== kdc) && (dr !== qdr || dc !== qdc)));
        const kr = fr + kdr, kc = fc + kdc;
        const qr = fr + qdr, qc = fc + qdc;
        const sr = fr + ndr, sc = fc + ndc;
        if ([kr,kc,qr,qc,sr,sc].some(v => v < 0 || v > 7)) continue;
        b[kr][kc] = mk("k", defCol);
        b[qr][qc] = mk("q", defCol);
        b[sr][sc] = mk("n", atkCol);
        b[kr < 4 ? 7 : 0][kc < 4 ? 7 : 0] = mk("k", atkCol);
        line = [idxToSq(sr, sc) + idxToSq(fr, fc)];
        theme = "Forks";
        name = `Knight Fork #${levelNum}`;
      } else {
        // Rook Back-Rank Double Sacrifice (Mate in 2!)
        const atkCol = turn, defCol = opp(turn);
        const kr = isWhite ? 0 : 7, pr = isWhite ? 1 : 6;
        const kc = pick([6, 7]);
        b[kr][kc] = mk("k", defCol);
        b[kr][kc - 1] = mk("r", defCol);
        for (const dc of [-1, 0, 1]) if (kc + dc >= 0 && kc + dc < 8) b[pr][kc + dc] = mk("p", defCol);
        const fc = pick([0, 1, 2, 3]);
        const r1 = isWhite ? 5 : 2, r2 = isWhite ? 7 : 0;
        b[r1][fc] = mk("r", atkCol);
        b[r2][fc] = mk("r", atkCol);
        b[isWhite ? 7 : 0][6] = mk("k", atkCol);
        line = [
          idxToSq(r1, fc) + idxToSq(kr, fc),
          idxToSq(kr, kc - 1) + idxToSq(kr, fc),
          idxToSq(r2, fc) + idxToSq(kr, fc)
        ];
        theme = "Mate in 2";
        name = `Corridor Sac #${levelNum}`;
      }

      const fen = `${boardToFenPlacement(b)} ${turn} - - 0 1`;
      let st = fenToState(fen);
      if (!findKing(st.board, "w") || !findKing(st.board, "b")) continue;
      if (inCheck(st.board, opp(turn)) || inCheck(st.board, turn)) continue; // neither king can start in check!
      let valid = true, isMate = false;
      for (let i = 0; i < line.length; i++) {
        const u = line[i];
        const leg = generateLegalMoves(st);
        const mv = uciToMove(leg, u);
        if (!mv) { valid = false; break; }
        st = applyMoveFast(st, mv);
        // For generated Fork puzzles, reject any landing square where the enemy can capture the forking piece!
        if (i === 0 && theme === "Forks") {
          const oppLeg = generateLegalMoves(st);
          if (oppLeg.some(om => om.tr === mv.tr && om.tc === mv.tc)) { valid = false; break; }
        }
        isMate = inCheck(st.board, st.turn) && generateLegalMoves(st).length === 0;
      }
      if (!valid) continue;
      if (theme.startsWith("Mate") && !isMate) continue;
      return { t: theme, r: rating, n: name, fen, line, endless: true };
    }
    // Guaranteed fallback puzzle
    return { ...CURATED_PUZZLES[levelNum % CURATED_PUZZLES.length], n: `Level #${levelNum}` };
  }

  function getPuzzleByLevel(lvl) {
    if (lvl >= 1 && lvl <= CURATED_PUZZLES.length) return { ...CURATED_PUZZLES[lvl - 1], level: lvl };
    return { ...generateEndlessPuzzle(lvl), level: lvl };
  }

  const PuzzlesApp = (() => {
    const STORE = "paperchess_puzzles_v1";
    let stats = { rating: 1000, streak: 0, best: 0, solved: [] };
    try {
      const saved = JSON.parse(localStorage.getItem(STORE) || "null");
      if (saved && typeof saved.rating === "number") stats = { ...stats, ...saved };
    } catch {}

    let initialized = false;
    let activeTheme = "All";
    let currentPuzzle = null;
    let state = createStartState();
    let stepIdx = 0; // index into currentPuzzle.line
    let flipped = false;
    let solved = false;
    let failedOnce = false;
    let hintStage = 0; // 0 none, 1 highlight piece, 2 draw arrow
    let selectedSq = null;
    let legalForSelected = [];
    let dragInfo = null;
    let sqEls = [];
    let fxTimers = [];
    let annots = null;
    let solvedMovesSan = [];

    // ── Woodpecker Cycle Mode State (persisted in localStorage) ──
    const WP_STORE = "paperchess_woodpecker_v1";
    let wp = {
      active: false,
      pool: "curated", // "curated" | "mistakes"
      cycle: 1,
      idx: 0,
      order: [],
      firstTryOk: 0,
      attempted: 0,
      elapsedMs: 0,
      pbMs: { curated: null, mistakes: null },
      finished: false,
      newPb: false
    };
    try {
      const savedWp = JSON.parse(localStorage.getItem(WP_STORE) || "null");
      if (savedWp && typeof savedWp === "object") {
        wp = { ...wp, ...savedWp, pbMs: { curated: null, mistakes: null, ...(savedWp.pbMs || {}) } };
      }
    } catch {}
    let wpTimerHandle = null;
    let wpLastTick = 0;
    let wpAdvanceTimer = null;

    function saveWp() {
      try { localStorage.setItem(WP_STORE, JSON.stringify(wp)); } catch {}
    }
    function fmtTime(ms) {
      const sec = Math.max(0, Math.floor((ms || 0) / 1000));
      const h = Math.floor(sec / 3600);
      const m = Math.floor((sec % 3600) / 60);
      const s = sec % 60;
      const pad = n => String(n).padStart(2, "0");
      return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
    }
    function getMistakePuzzles() {
      let raw = [];
      try { raw = JSON.parse(localStorage.getItem("paperchess_mistakes_v1") || "[]") || []; } catch {}
      return raw
        .filter(x => x && x.fen && x.bestUci && x.bestUci.length >= 4)
        .map((x, i) => ({
          id: x.id || `ms_${i}`,
          level: `M${i + 1}`,
          n: x.gameTitle ? `Blunder Shield — ${x.gameTitle}` : `Saved Mistake #${i + 1}`,
          t: "Blunder Shield",
          r: x.cls === "blunder" ? 900 : x.cls === "mistake" ? 1150 : 1250,
          fen: x.fen,
          line: [x.bestUci],
          isMistake: true
        }));
    }
    function resolveWpPuzzle(entry) {
      if (wp.pool === "mistakes") {
        const list = getMistakePuzzles();
        return list.find(x => x.id === entry) || null;
      }
      const lvl = Math.max(1, Math.min(CURATED_PUZZLES.length, Number(entry) || 1));
      return getPuzzleByLevel(lvl);
    }
    function stopWpTimer() {
      if (wpTimerHandle) { clearInterval(wpTimerHandle); wpTimerHandle = null; }
      wpLastTick = 0;
    }
    function startWpTimer() {
      if (wpTimerHandle) return;
      wpLastTick = Date.now();
      wpTimerHandle = setInterval(() => {
        if (!wp.active || wp.finished || currentView !== "puzzles") {
          wpLastTick = Date.now();
          return;
        }
        const now = Date.now();
        wp.elapsedMs += Math.max(0, now - (wpLastTick || now));
        wpLastTick = now;
        const el = document.getElementById("wpTimer");
        if (el) el.textContent = fmtTime(wp.elapsedMs);
        if (Math.floor(wp.elapsedMs / 1000) % 5 === 0) saveWp();
      }, 1000);
    }
    function renderWpHud() {
      const cNum = document.getElementById("wpCycleNum");
      const tEl = document.getElementById("wpTimer");
      const accEl = document.getElementById("wpAccuracy");
      const pbEl = document.getElementById("wpBestTime");
      const pLbl = document.getElementById("wpProgressLabel");
      const sBadge = document.getElementById("wpStatusBadge");
      const pBar = document.getElementById("wpProgressBar");
      const startBtn = document.getElementById("btnWpStart");
      const sumBox = document.getElementById("wpSummary");
      const sumTitle = document.getElementById("wpSummaryTitle");
      const sumStats = document.getElementById("wpSummaryStats");
      const hintMsg = document.getElementById("wpHintMsg");
      if (!cNum) return;

      document.getElementById("wpPoolCurated")?.classList.toggle("active", wp.pool === "curated");
      document.getElementById("wpPoolMistakes")?.classList.toggle("active", wp.pool === "mistakes");

      const total = wp.order.length || (wp.pool === "curated" ? CURATED_PUZZLES.length : getMistakePuzzles().length);
      const done = wp.finished ? total : Math.min(wp.idx, total);
      const acc = wp.attempted > 0 ? Math.round((wp.firstTryOk / wp.attempted) * 100) : 100;
      const pb = wp.pbMs?.[wp.pool];

      cNum.textContent = `#${wp.cycle}`;
      if (tEl) tEl.textContent = fmtTime(wp.elapsedMs);
      if (accEl) accEl.textContent = `${acc}%`;
      if (pbEl) pbEl.textContent = pb != null ? fmtTime(pb) : "—";
      if (pLbl) pLbl.textContent = `${done} / ${total}`;
      if (sBadge) sBadge.textContent = wp.finished ? "Done!" : wp.active ? "Running" : "Ready";
      if (pBar) pBar.style.width = `${total > 0 ? Math.round((done / total) * 100) : 0}%`;
      if (startBtn) startBtn.textContent = wp.active && !wp.finished ? "Exit Cycle" : (wp.idx > 0 && !wp.finished ? "Resume Cycle" : "Start Cycle");

      if (sumBox) {
        if (wp.finished) {
          sumBox.style.display = "";
          if (sumTitle) sumTitle.textContent = wp.newPb ? `🏆 Cycle #${wp.cycle} Complete — NEW PB!` : `Cycle #${wp.cycle} Complete!`;
          if (sumStats) {
            sumStats.innerHTML = `Time: <strong>${fmtTime(wp.elapsedMs)}</strong> · Accuracy: <strong>${acc}%</strong><br/>First-try solves: <strong>${wp.firstTryOk} / ${total}</strong>${pb != null ? `<br/>Best Cycle: <strong>${fmtTime(pb)}</strong>` : ""}`;
          }
        } else {
          sumBox.style.display = "none";
        }
      }
      if (hintMsg) {
        if (wp.pool === "mistakes") {
          const cnt = getMistakePuzzles().length;
          hintMsg.textContent = cnt ? `${cnt} Blunder Shield mistake${cnt === 1 ? "" : "s"} ready in your cycle.` : "No saved Blunder Shield mistakes yet — analyse a game in Analyse first!";
        } else {
          hintMsg.textContent = `Uses all ${CURATED_PUZZLES.length} verified curated puzzles. Beat your fastest cycle time!`;
        }
      }
    }
    function loadCurrentWpPuzzle() {
      const entry = wp.order[wp.idx];
      const pz = resolveWpPuzzle(entry);
      if (!pz) {
        finishWpCycle();
        return;
      }
      loadPuzzleObj(pz);
      const pill = document.getElementById("pzThemePill");
      if (pill) pill.textContent = `🪵 Cycle #${wp.cycle} · ${wp.idx + 1}/${wp.order.length}`;
      renderWpHud();
    }
    function startWpCycle(nextCycle = false) {
      clearTimeout(wpAdvanceTimer);
      if (!nextCycle && wp.active && !wp.finished) {
        wp.active = false;
        stopWpTimer();
        saveWp();
        renderWpHud();
        return;
      }
      if (nextCycle || !wp.order.length || wp.finished || wp.idx >= wp.order.length) {
        const poolItems = wp.pool === "mistakes"
          ? getMistakePuzzles().map(x => x.id)
          : CURATED_PUZZLES.map((_, i) => i + 1);
        if (!poolItems.length) {
          showGlobalToast("No Blunder Shield mistakes saved yet — analyse a game first!", "bad");
          renderWpHud();
          return;
        }
        wp.cycle = nextCycle ? wp.cycle + 1 : (wp.finished ? wp.cycle + 1 : wp.cycle);
        wp.idx = 0;
        wp.order = poolItems;
        wp.firstTryOk = 0;
        wp.attempted = 0;
        wp.elapsedMs = 0;
        wp.finished = false;
        wp.newPb = false;
      }
      wp.active = true;
      saveWp();
      startWpTimer();
      loadCurrentWpPuzzle();
    }
    function resetWpCycle() {
      clearTimeout(wpAdvanceTimer);
      stopWpTimer();
      wp.active = false;
      wp.cycle = 1;
      wp.idx = 0;
      wp.order = [];
      wp.firstTryOk = 0;
      wp.attempted = 0;
      wp.elapsedMs = 0;
      wp.finished = false;
      wp.newPb = false;
      saveWp();
      renderWpHud();
    }
    function finishWpCycle() {
      clearTimeout(wpAdvanceTimer);
      stopWpTimer();
      wp.active = false;
      wp.finished = true;
      const prevPb = wp.pbMs?.[wp.pool];
      if (wp.elapsedMs > 0 && (prevPb == null || wp.elapsedMs < prevPb)) {
        wp.pbMs[wp.pool] = wp.elapsedMs;
        wp.newPb = true;
      } else {
        wp.newPb = false;
      }
      saveWp();
      renderWpHud();
      Sound.badge("brilliant");
      document.querySelector('[data-pzside="woodpecker"]')?.click();
    }
    function advanceWp() {
      clearTimeout(wpAdvanceTimer);
      if (!wp.active || wp.finished) return;
      wp.idx++;
      if (wp.idx >= wp.order.length) {
        finishWpCycle();
      } else {
        saveWp();
        loadCurrentWpPuzzle();
      }
    }

    const gridEl = document.getElementById("pzBoardGrid");
    const piecesEl = document.getElementById("pzPiecesLayer");
    const fxEl = document.getElementById("pzFxLayer");
    const wrapEl = document.getElementById("pzBoardWrap");

    function saveStats() {
      try { localStorage.setItem(STORE, JSON.stringify(stats)); } catch {}
      if (typeof AuthApp !== "undefined") AuthApp.syncPuzzleRating(stats.rating);
    }

    function renderStats() {
      document.getElementById("pzUserRating").textContent = String(stats.rating);
      document.getElementById("pzStreak").textContent = `${stats.streak}${stats.streak ? "🔥" : ""}`;
      document.getElementById("pzBestStreak").textContent = String(stats.best);
      document.getElementById("pzSolvedCount").textContent = String(stats.solved.length);
    }

    function rcToVis(r, c) { return flipped ? [7 - r, 7 - c] : [r, c]; }
    function visToRC(vr, vc) { return flipped ? [7 - vr, 7 - vc] : [vr, vc]; }

    function clearFx() {
      fxTimers.forEach(t => clearTimeout(t));
      fxTimers = [];
      fxEl.innerHTML = "";
    }

    function playSpecialFx(r, c, key) {
      const b = BADGES[key];
      if (!b) return;
      const [vr, vc] = rcToVis(r, c);
      const wrap = document.createElement("div");
      wrap.className = "special-fx step-1" + edgeCls(vr, vc);
      wrap.style.setProperty("--fx-color", b.color);
      wrap.style.left = `${vc * 12.5}%`;
      wrap.style.top = `${vr * 12.5}%`;
      wrap.innerHTML = `<div class="special-fx-bg"><span class="special-fx-label">${b.label}</span><span class="special-fx-symbol">${b.symbol}</span></div>`;
      fxEl.appendChild(wrap);
      fxTimers.push(setTimeout(() => { wrap.classList.remove("step-1"); wrap.classList.add("step-2"); }, 360));
      fxTimers.push(setTimeout(() => { wrap.classList.remove("step-2"); wrap.classList.add("step-3"); }, 1080));
    }

    function setFeedback(kind, title, msg) {
      const el = document.getElementById("pzFeedback");
      el.className = "pz-feedback" + (kind ? ` ${kind}` : "");
      el.innerHTML = `<strong>${title}</strong>${msg}`;
    }

    function updateCoords() {
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const el = sqEls[vr * 8 + vc];
          el.querySelectorAll(".coord").forEach(n => n.remove());
          const [r, c] = visToRC(vr, vc);
          if (vc === 0) { const sp = document.createElement("span"); sp.className = "coord rank"; sp.textContent = String(8 - r); el.appendChild(sp); }
          if (vr === 7) { const sp = document.createElement("span"); sp.className = "coord file"; sp.textContent = FILES[c]; el.appendChild(sp); }
        }
      }
    }

    function initSquares() {
      gridEl.innerHTML = "";
      sqEls = [];
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const el = document.createElement("div");
          el.className = "sq " + ((vr + vc) % 2 === 0 ? "light" : "dark");
          el.addEventListener("pointerdown", ev => {
            if (ev.button !== 0) return;
            ev.preventDefault();
            const [r, c] = visToRC(vr, vc);
            onSquareClick(r, c);
          });
          gridEl.appendChild(el);
          sqEls.push(el);
        }
      }
      updateCoords();
    }

    function renderThemes() {
      const wrap = document.getElementById("pzThemePills");
      wrap.innerHTML = "";
      for (const th of ["All", "Mate in 1", "Mate in 2", "Forks", "Pins & Skewers", "Endgames"]) {
        const btn = document.createElement("button");
        btn.className = "pz-chip" + (activeTheme === th ? " active" : "");
        btn.textContent = th;
        btn.addEventListener("click", () => {
          activeTheme = th;
          renderThemes();
          loadNextByTheme();
        });
        wrap.appendChild(btn);
      }
    }

    function renderLevels() {
      const grid = document.getElementById("pzLevelGrid");
      grid.innerHTML = "";
      CURATED_PUZZLES.forEach((p, idx) => {
        const lvl = idx + 1;
        const btn = document.createElement("button");
        btn.className = "pz-lvl-btn" +
          (stats.solved.includes(lvl) ? " solved" : "") +
          (currentPuzzle && currentPuzzle.level === lvl ? " active" : "");
        btn.textContent = stats.solved.includes(lvl) ? `${lvl} ✓` : String(lvl);
        btn.title = `${p.n} (${p.t} · ${p.r})`;
        btn.addEventListener("click", () => {
          loadPuzzle(lvl);
          document.querySelector('[data-pzside="play"]')?.click();
        });
        grid.appendChild(btn);
      });
    }

    function renderBoard() {
      sqEls.forEach(el => el.classList.remove("last", "check", "selected", "legal-dot", "legal-cap", "pz-hint-sq"));
      if (inCheck(state.board, state.turn)) {
        const k = findKing(state.board, state.turn);
        if (k) { const [kr, kc] = rcToVis(k[0], k[1]); sqEls[kr * 8 + kc].classList.add("check"); }
      }
      if (hintStage >= 1 && !solved && stepIdx < currentPuzzle.line.length) {
        const [hr, hc] = sqToRC(currentPuzzle.line[stepIdx].slice(0, 2));
        const [vr, vc] = rcToVis(hr, hc);
        sqEls[vr * 8 + vc].classList.add("pz-hint-sq");
      }
      if (selectedSq) {
        const [sr, sc] = rcToVis(selectedSq[0], selectedSq[1]);
        sqEls[sr * 8 + sc].classList.add("selected");
        legalForSelected.forEach(m => {
          const [vr, vc] = rcToVis(m.tr, m.tc);
          sqEls[vr * 8 + vc].classList.add((m.captured || m.isEP) ? "legal-cap" : "legal-dot");
        });
      }

      piecesEl.innerHTML = "";
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const p = state.board[r][c];
          if (!p) continue;
          const el = document.createElement("div");
          el.className = "bot-piece no-anim";
          const [vr, vc] = rcToVis(r, c);
          el.style.transform = `translate(${vc * 100}%, ${vr * 100}%)`;
          el.innerHTML = pieceSvg(p);
          const isPlayerTurn = !solved && stepIdx % 2 === 0 && pieceColor(p) === state.turn;
          if (isPlayerTurn) el.addEventListener("pointerdown", ev => onPiecePointerDown(ev, r, c, el));
          else {
            el.style.cursor = "default";
            el.addEventListener("pointerdown", ev => { if (ev.button === 0) onSquareClick(r, c); });
          }
          piecesEl.appendChild(el);
        }
      }

      const totalPlayerSteps = Math.ceil(currentPuzzle.line.length / 2);
      const curPlayerStep = Math.min(totalPlayerSteps, Math.floor(stepIdx / 2) + (solved ? 0 : 1));
      document.getElementById("pzStepProgress").textContent = solved ? `Solved (${totalPlayerSteps}/${totalPlayerSteps})` : `Move ${curPlayerStep} / ${totalPlayerSteps}`;
      document.getElementById("pzLineText").textContent = solvedMovesSan.length ? solvedMovesSan.join(" ") : "—";
    }

    function loadPuzzleObj(pzObj) {
      clearFx();
      if (annots) { annots.clear(); annots.setHint(null); }
      currentPuzzle = pzObj;
      state = fenToState(currentPuzzle.fen);
      stepIdx = 0;
      solved = false;
      failedOnce = false;
      hintStage = 0;
      selectedSq = null;
      legalForSelected = [];
      solvedMovesSan = [];
      flipped = state.turn === "b";
      updateCoords();

      const pill = document.getElementById("pzThemePill");
      pill.textContent = currentPuzzle.t;
      pill.className = "title-pill " + (currentPuzzle.t === "Mate in 1" ? "sgm" : currentPuzzle.t === "Mate in 2" ? "pm" : currentPuzzle.t === "Forks" ? "im" : "gm");
      document.getElementById("pzIcon").textContent = currentPuzzle.isMistake ? "🛡️" : currentPuzzle.endless ? "∞" : currentPuzzle.t.startsWith("Mate") ? "⚔️" : currentPuzzle.t === "Forks" ? "🔱" : "🎯";
      document.getElementById("pzTitle").textContent = currentPuzzle.isMistake ? currentPuzzle.n : `Level ${currentPuzzle.level} — ${currentPuzzle.n}`;
      document.getElementById("pzRatingBadge").textContent = String(currentPuzzle.r);
      document.getElementById("pzTurnBadge").textContent = `${state.turn === "w" ? "White" : "Black"} to move · Find the best move`;
      setFeedback("", currentPuzzle.isMistake ? "Blunder Shield" : `Level ${currentPuzzle.level} Ready`, `Find the winning tactic for ${state.turn === "w" ? "White" : "Black"}.`);
      renderStats();
      renderLevels();
      renderBoard();
    }

    function loadPuzzle(levelNum) {
      loadPuzzleObj(getPuzzleByLevel(Math.max(1, levelNum)));
    }

    function loadNextByTheme() {
      if (activeTheme === "All") {
        const nextUnsolved = CURATED_PUZZLES.findIndex((_, i) => !stats.solved.includes(i + 1));
        loadPuzzle(nextUnsolved !== -1 ? nextUnsolved + 1 : Math.max(43, (currentPuzzle?.level || 42) + 1));
        return;
      }
      const matches = CURATED_PUZZLES.map((p, i) => ({ p, lvl: i + 1 })).filter(x => x.p.t === activeTheme);
      const next = matches.find(x => !stats.solved.includes(x.lvl)) || matches[Math.floor(Math.random() * matches.length)];
      if (next) loadPuzzle(next.lvl);
    }

    function onSquareClick(r, c) {
      if (solved || stepIdx % 2 !== 0) return;
      if (selectedSq) {
        const matches = legalForSelected.filter(m => m.tr === r && m.tc === c);
        if (matches.length) { attemptPuzzleMove(matches); return; }
      }
      const p = state.board[r][c];
      if (p && pieceColor(p) === state.turn) {
        selectedSq = [r, c];
        legalForSelected = generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
      } else {
        selectedSq = null; legalForSelected = [];
      }
      renderBoard();
    }

    function onPiecePointerDown(ev, r, c, el) {
      if (ev.button !== 0 || solved || stepIdx % 2 !== 0) return;
      ev.preventDefault();
      selectedSq = [r, c];
      legalForSelected = generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
      sqEls.forEach(s => s.classList.remove("selected", "legal-dot", "legal-cap"));
      const [sr, sc] = rcToVis(r, c);
      sqEls[sr * 8 + sc].classList.add("selected");
      legalForSelected.forEach(m => {
        const [vr, vc] = rcToVis(m.tr, m.tc);
        sqEls[vr * 8 + vc].classList.add((m.captured || m.isEP) ? "legal-cap" : "legal-dot");
      });

      const rect = wrapEl.getBoundingClientRect();
      const sqSize = rect.width / 8;
      el.classList.add("dragging");
      el.setPointerCapture(ev.pointerId);
      dragInfo = { r, c, el, rect, sqSize, moved: false, startX: ev.clientX, startY: ev.clientY };

      const onMove = e => {
        if (!dragInfo) return;
        if (Math.hypot(e.clientX - dragInfo.startX, e.clientY - dragInfo.startY) > 4) dragInfo.moved = true;
        el.style.transform = `translate(${e.clientX - rect.left - sqSize / 2}px, ${e.clientY - rect.top - sqSize / 2}px) scale(1.12)`;
      };
      const onUp = e => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onUp);
        const info = dragInfo; dragInfo = null;
        el.classList.remove("dragging");
        if (!info || !info.moved) { renderBoard(); return; }
        const vc = Math.floor((e.clientX - rect.left) / sqSize);
        const vr = Math.floor((e.clientY - rect.top) / sqSize);
        if (vr >= 0 && vr < 8 && vc >= 0 && vc < 8) {
          const [tr, tc] = visToRC(vr, vc);
          const matches = legalForSelected.filter(m => m.tr === tr && m.tc === tc);
          if (matches.length) { attemptPuzzleMove(matches); return; }
        }
        renderBoard();
      };
      el.addEventListener("pointermove", onMove);
      el.addEventListener("pointerup", onUp);
      el.addEventListener("pointercancel", onUp);
    }

    function attemptPuzzleMove(matches) {
      if (matches.length > 1 && matches[0].promo) {
        const ch = document.getElementById("pzPromoChoices");
        ch.innerHTML = "";
        for (const pr of ["q", "r", "b", "n"]) {
          const mv = matches.find(m => m.promo === pr);
          if (!mv) continue;
          const btn = document.createElement("button");
          btn.className = "promo-btn";
          btn.innerHTML = pieceSvg(state.turn === "w" ? pr.toUpperCase() : pr);
          btn.addEventListener("click", () => {
            document.getElementById("pzPromoBackdrop").classList.remove("show");
            evaluateAttempt(mv);
          });
          ch.appendChild(btn);
        }
        document.getElementById("pzPromoBackdrop").classList.add("show");
        return;
      }
      evaluateAttempt(matches[0]);
    }

    function evaluateAttempt(mv) {
      const legal = generateLegalMoves(state);
      const uci = moveToUci(mv);
      const expected = currentPuzzle.line[stepIdx];
      const next = applyMoveFast(state, mv);
      const isInstantMate = inCheck(next.board, next.turn) && generateLegalMoves(next).length === 0;
      const isRight = uci === expected || (currentPuzzle.t.startsWith("Mate") && isInstantMate && stepIdx === currentPuzzle.line.length - 1);

      selectedSq = null;
      legalForSelected = [];

      if (!isRight) {
        if (!failedOnce) {
          failedOnce = true;
          stats.streak = 0;
          stats.rating = Math.max(250, stats.rating - Math.max(8, Math.round((stats.rating - currentPuzzle.r + 300) / 30)));
          saveStats();
          renderStats();
        }
        Sound.lose();
        setFeedback("bad", "Not quite!", `${moveToSan(state, mv, legal)} isn't the winning move. Try again or tap Hint!`);
        renderBoard();
        return;
      }

      // Correct move!
      const san = moveToSan(state, mv, legal);
      solvedMovesSan.push(san);
      state = next;
      stepIdx++;
      hintStage = 0;
      if (annots) annots.setHint(null);

      if (stepIdx >= currentPuzzle.line.length || isInstantMate) {
        solved = true;
        if (!currentPuzzle.isMistake && !stats.solved.includes(currentPuzzle.level)) stats.solved.push(currentPuzzle.level);
        if (!failedOnce) {
          stats.streak++;
          stats.best = Math.max(stats.best, stats.streak);
          stats.rating += Math.max(6, Math.round((currentPuzzle.r - stats.rating + 320) / 26));
        }
        saveStats();
        renderStats();
        renderLevels();
        Sound.badge("brilliant");
        playSpecialFx(mv.tr, mv.tc, currentPuzzle.line.length >= 3 ? "brilliant" : "great");
        if (wp.active && !wp.finished) {
          wp.attempted++;
          if (!failedOnce) wp.firstTryOk++;
          saveWp();
          renderWpHud();
          setFeedback("ok", `Solved! ${san}`, wp.idx + 1 >= wp.order.length ? "Final puzzle done — finishing cycle!" : "Nice! Advancing Woodpecker cycle…");
          clearTimeout(wpAdvanceTimer);
          wpAdvanceTimer = setTimeout(advanceWp, 750);
        } else {
          setFeedback("ok", `Solved! ${san}`, failedOnce ? "Nice recovery! Hit Next Level to keep going." : `Clean find! Streak: ${stats.streak} 🔥`);
        }
        renderBoard();
      } else {
        Sound.move();
        setFeedback("ok", `Nice! ${san}`, "Opponent replying… find the follow-up!");
        renderBoard();
        const replyUci = currentPuzzle.line[stepIdx];
        setTimeout(() => {
          const rLeg = generateLegalMoves(state);
          const rMv = uciToMove(rLeg, replyUci);
          if (!rMv) return;
          solvedMovesSan.push(moveToSan(state, rMv, rLeg));
          state = applyMoveFast(state, rMv);
          stepIdx++;
          Sound.move();
          renderBoard();
        }, 420);
      }
    }

    function showHint() {
      if (solved || stepIdx >= currentPuzzle.line.length) return;
      hintStage = Math.min(2, hintStage + 1);
      const uci = currentPuzzle.line[stepIdx];
      const [fr, fc] = sqToRC(uci.slice(0, 2));
      const [tr, tc] = sqToRC(uci.slice(2, 4));
      if (hintStage >= 2 && annots) annots.setHint({ fr, fc, tr, tc });
      setFeedback("", hintStage === 1 ? "Hint 1/2" : "Hint 2/2",
        hintStage === 1 ? `Look closely at the highlighted piece on ${uci.slice(0, 2)}.` : `Try moving ${uci.slice(0, 2)} → ${uci.slice(2, 4)}.`);
      renderBoard();
    }

    function revealSolution() {
      if (solved) return;
      failedOnce = true;
      stats.streak = 0;
      saveStats();
      renderStats();
      const uci = currentPuzzle.line[stepIdx];
      if (!uci) return;
      const [fr, fc] = sqToRC(uci.slice(0, 2));
      const [tr, tc] = sqToRC(uci.slice(2, 4));
      if (annots) annots.setHint({ fr, fc, tr, tc, color: "green" });
      setFeedback("bad", "Solution Shown", `Best move: ${uci.slice(0, 2)} → ${uci.slice(2, 4)}. Play it on the board or hit Next Level.`);
    }

    function ensureInit() {
      if (initialized) return;
      initialized = true;
      initSquares();
      renderThemes();
      renderStats();
      annots = createBoardAnnotations(wrapEl, () => flipped);

      document.querySelectorAll("[data-pzside]").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-pzside]").forEach(t => t.classList.toggle("active", t === btn));
          document.querySelectorAll("#view-puzzles .side-pane").forEach(p => p.classList.toggle("active", p.id === `pzpane-${btn.dataset.pzside}`));
        });
      });

      document.getElementById("btnPzHint").addEventListener("click", showHint);
      document.getElementById("btnPzRetry").addEventListener("click", () => {
        if (wp.active && !wp.finished) loadCurrentWpPuzzle();
        else loadPuzzle(currentPuzzle.level);
      });
      document.getElementById("btnPzSolve").addEventListener("click", revealSolution);
      document.getElementById("btnPzFlip").addEventListener("click", () => { flipped = !flipped; updateCoords(); renderBoard(); if (annots) annots.render(); });
      document.getElementById("btnPzNext").addEventListener("click", () => {
        if (wp.active && !wp.finished) advanceWp();
        else loadPuzzle((currentPuzzle?.level || 0) + 1);
      });
      document.getElementById("btnPzNextPanel").addEventListener("click", () => {
        if (wp.active && !wp.finished) advanceWp();
        else loadPuzzle((currentPuzzle?.level || 0) + 1);
      });

      // Woodpecker Cycle Mode listeners
      document.getElementById("wpPoolCurated")?.addEventListener("click", () => {
        if (wp.pool === "curated") return;
        stopWpTimer(); wp.active = false; wp.pool = "curated"; wp.idx = 0; wp.order = []; wp.elapsedMs = 0; wp.finished = false; wp.firstTryOk = 0; wp.attempted = 0;
        saveWp(); renderWpHud();
      });
      document.getElementById("wpPoolMistakes")?.addEventListener("click", () => {
        if (wp.pool === "mistakes") return;
        stopWpTimer(); wp.active = false; wp.pool = "mistakes"; wp.idx = 0; wp.order = []; wp.elapsedMs = 0; wp.finished = false; wp.firstTryOk = 0; wp.attempted = 0;
        saveWp(); renderWpHud();
      });
      document.getElementById("btnWpStart")?.addEventListener("click", () => startWpCycle(false));
      document.getElementById("btnWpReset")?.addEventListener("click", resetWpCycle);
      document.getElementById("btnWpNextCycle")?.addEventListener("click", () => startWpCycle(true));
      renderWpHud();
      document.getElementById("btnPzDaily").addEventListener("click", () => {
        const d = new Date();
        const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
        loadPuzzle((seed % CURATED_PUZZLES.length) + 1);
      });
      document.getElementById("btnPzEndless").addEventListener("click", () => loadPuzzle(43 + Math.floor(Math.random() * 5000)));
      document.getElementById("btnPzRandom43").addEventListener("click", () => {
        loadPuzzle(43 + Math.floor(Math.random() * 9000));
        document.querySelector('[data-pzside="play"]')?.click();
      });
      document.getElementById("btnPzJump").addEventListener("click", () => {
        const val = Math.max(1, Math.min(99999, Number(document.getElementById("pzJumpInput").value) || 43));
        loadPuzzle(val);
        document.querySelector('[data-pzside="play"]')?.click();
      });

      window.addEventListener("keydown", e => {
        if (currentView !== "puzzles") return;
        if (["TEXTAREA", "INPUT", "SELECT"].includes(e.target.tagName)) return;
        if (e.key.toLowerCase() === "h") showHint();
        if (e.key === "ArrowRight" || e.key === "Enter") {
          if (wp.active && !wp.finished) advanceWp();
          else loadPuzzle((currentPuzzle?.level || 0) + 1);
        }
      });

      const firstUnsolved = CURATED_PUZZLES.findIndex((_, i) => !stats.solved.includes(i + 1));
      loadPuzzle(firstUnsolved !== -1 ? firstUnsolved + 1 : 43);
    }

    return { ensureInit, refreshPieces: () => { if (initialized) renderBoard(); } };
  })();

  /* ══════════════════════════════════════════════════════════════
     14. LEARN (8 Interactive Coach-Led Lessons: Openings · Tactics · Endgames)
     ══════════════════════════════════════════════════════════════ */
  const LESSONS = [
    {
      id: "basics-pawn", cat: "How Pieces Move", icon: "♙", title: "The Pawn",
      bio: "Forward 1 square (or 2 on its first move), captures diagonally.",
      startFen: "6k1/8/5p2/3p4/8/8/4P3/6K1 w - - 0 1", flip: false,
      steps: [
        { uci: "e2e4", auto: false, paper: "Pawns march straight forward. On their very first move from the starting rank, they can leap <b>2 squares</b> — play <b>e4</b>!", shrimp: "Tiny footsoldier gets a turbo jump on turn one! Push <b>e4</b>!", levy: "Pawns can move <b>2 squares</b> on their first move. Push <b>e4</b>!" },
        { uci: "f6f5", auto: true,  paper: "Black pushes their pawn forward 1 square. After leaving the starting rank, pawns only move 1 square at a time.", shrimp: "Hooman pawn took a tiny baby step forward.", levy: "See? After moving once, pawns only go 1 square." },
        { uci: "e4d5", auto: false, paper: "Pawns move straight, but they <b>capture diagonally</b>! Grab the Black pawn with <b>exd5</b>.", shrimp: "CHOMP sideways! Pawns eat diagonally — <b>exd5</b>!", levy: "Pawns walk straight, bite diagonally! Take <b>exd5</b>!" },
        { uci: "g8h7", auto: true,  paper: "Nice capture! Black steps aside.", shrimp: "Nom nom! Pawn snagged!", levy: "Clean capture!" },
        { uci: "d5d6", auto: false, paper: "Now push forward <b>1 square</b> to <b>d6</b>. Pawns can never move backwards!", shrimp: "One more step forward to <b>d6</b>! No reversing allowed!", levy: "Push <b>d6</b>! Pawns only march forward — never backwards!" }
      ]
    },
    {
      id: "basics-rook", cat: "How Pieces Move", icon: "♖", title: "The Rook",
      bio: "Slides any distance straight up, down, left, or right.",
      startFen: "7k/8/8/p3p1p1/8/8/8/R5K1 w - - 0 1", flip: false,
      steps: [
        { uci: "a1a5", auto: false, paper: "The Rook slides any number of squares straight along a file or rank. Capture the pawn with <b>Rxa5</b>!", shrimp: "Castle go ZOOM straight up! Smash <b>Rxa5</b>!", levy: "Rooks own straight lines. Rip straight up to <b>Rxa5</b>!" },
        { uci: "h8g8", auto: true,  paper: "Black shifts their king. Now let's slide horizontally.", shrimp: "Easy prey! Now go sideways!", levy: "Now go horizontal!" },
        { uci: "a5e5", auto: false, paper: "Sweep across the 5th rank to capture <b>Rxe5</b>!", shrimp: "DRIFT across the rank! <b>Rxe5</b>!", levy: "Slide across the 5th rank — <b>Rxe5</b>!" },
        { uci: "g8f8", auto: true,  paper: "One pawn left on the same rank!", shrimp: "One snack left!", levy: "Finish the sweep!" },
        { uci: "e5g5", auto: false, paper: "Grab <b>Rxg5</b>! Remember: Rooks cannot jump over pieces.", shrimp: "YOINK <b>Rxg5</b>! Rooks own files and ranks!", levy: "BOOM! <b>Rxg5</b>! Rook basics mastered!" }
      ]
    },
    {
      id: "basics-bishop", cat: "How Pieces Move", icon: "♗", title: "The Bishop",
      bio: "Diagonal sniper — stays on its starting colour forever.",
      startFen: "7k/6p1/8/4p3/8/2p5/8/B5K1 w - - 0 1", flip: false,
      steps: [
        { uci: "a1c3", auto: false, paper: "The Bishop glides any distance <b>diagonally</b>. Notice it starts on a dark square, so it stays on dark squares forever! Play <b>Bxc3</b>.", shrimp: "Laser beam diagonally! Zap <b>Bxc3</b>!", levy: "Bishops slice diagonally! Snipe <b>Bxc3</b>!" },
        { uci: "h8g8", auto: true,  paper: "Keep following that long dark diagonal.", shrimp: "Keep laser-beaming!", levy: "Keep marching up the diagonal!" },
        { uci: "c3e5", auto: false, paper: "Slide diagonally again to take <b>Bxe5</b>!", shrimp: "ZAP <b>Bxe5</b>!", levy: "Take <b>Bxe5</b>!" },
        { uci: "g8f8", auto: true,  paper: "One more diagonal capture!", shrimp: "One more zap!", levy: "Deliver the check!" },
        { uci: "e5g7", auto: false, paper: "Capture <b>Bxg7+</b> — with check! Every player has one light-squared and one dark-squared bishop.", shrimp: "CHECK!! <b>Bxg7+</b>! Sniper cat!", levy: "<b>Bxg7+</b>! Check! Diagonal mastery!" }
      ]
    },
    {
      id: "basics-queen", cat: "How Pieces Move", icon: "♕", title: "The Queen",
      bio: "Rook + Bishop combined — the strongest piece on the board.",
      startFen: "k7/8/6p1/3p4/8/8/6p1/3Q2K1 w - - 0 1", flip: false,
      steps: [
        { uci: "d1d5", auto: false, paper: "The Queen moves like a <b>Rook AND a Bishop</b> — straight or diagonal, any distance! First go straight up to <b>Qxd5</b>.", shrimp: "Big boss lady time! Straight up: <b>Qxd5</b>!", levy: "The Queen is a Rook + Bishop in one! Play <b>Qxd5</b>!" },
        { uci: "a8b8", auto: true,  paper: "Now switch to diagonal mode!", shrimp: "Now slice diagonally!", levy: "Now show off the Bishop side!" },
        { uci: "d5g2", auto: false, paper: "Cut diagonally across the board to capture <b>Qxg2</b>!", shrimp: "SWOOSH! <b>Qxg2</b>!", levy: "Slice diagonally — <b>Qxg2</b>!" },
        { uci: "b8c8", auto: true,  paper: "Back to Rook mode for the final pawn!", shrimp: "One more nom!", levy: "Back up the file!" },
        { uci: "g2g6", auto: false, paper: "Finish with <b>Qxg6</b>! Straight and diagonal — just don't hang your Queen for free!", shrimp: "<b>Qxg6</b>! Just keep her safe from snacks-hunters!", levy: "<b>Qxg6</b>! Most powerful piece on the board!" }
      ]
    },
    {
      id: "basics-knight", cat: "How Pieces Move", icon: "♘", title: "The Knight",
      bio: "Moves in an L-shape and is the ONLY piece that can jump!",
      startFen: "7k/8/5p2/3p4/8/8/PPPPPPPP/1N4K1 w - - 0 1", flip: false,
      steps: [
        { uci: "b1c3", auto: false, paper: "The Knight moves in an <b>L-shape</b> (2 squares one way, 1 square sideways) — and it's the <b>ONLY</b> piece that can jump over others! Hop over your pawn wall with <b>Nc3</b>.", shrimp: "BOING!! Horse jumps straight over the wall to <b>Nc3</b>!", levy: "The Knight is the ONLY jumper! Hop over the pawns with <b>Nc3</b>!" },
        { uci: "h8g8", auto: true,  paper: "Notice how a Knight lands on the opposite colour square every single jump!", shrimp: "From dark to light, light to dark!", levy: "Every jump flips the square colour!" },
        { uci: "c3d5", auto: false, paper: "Another L-shape (2 up, 1 right) captures the pawn: <b>Nxd5</b>!", shrimp: "Hop and CHOMP: <b>Nxd5</b>!", levy: "Play <b>Nxd5</b>!" },
        { uci: "g8f8", auto: true,  paper: "Now try an L-shape going sideways!", shrimp: "Sideways hop time!", levy: "Now jump sideways!" },
        { uci: "d5f6", auto: false, paper: "2 squares right, 1 square up — capture <b>Nxf6</b>! Master the L-shape!", shrimp: "PARKOUR! <b>Nxf6</b>!", levy: "<b>Nxf6</b>! Knight L-shape unlocked!" }
      ]
    },
    {
      id: "basics-king", cat: "How Pieces Move", icon: "♔", title: "The King",
      bio: "Moves 1 square in any direction — protect him at all costs!",
      startFen: "7k/8/8/4r3/8/3p4/3K4/8 w - - 0 1", flip: false,
      steps: [
        { uci: "d2d3", auto: false, paper: "The King can only move <b>1 square</b> in any direction — up, down, left, right, or diagonal. Capture the pawn with <b>Kxd3</b>!", shrimp: "Slow royal shuffle! Grab <b>Kxd3</b>!", levy: "One square at a time — take <b>Kxd3</b>!" },
        { uci: "e5e3", auto: true,  paper: "<b>CHECK!</b> The Black rook attacks your King on the 3rd rank. You MUST get out of check!", shrimp: "HISSS! ROOK ALERT! Get the King out of check!", levy: "CHECK! When your King is attacked, you MUST escape!" },
        { uci: "d3c4", auto: false, paper: "Step 1 square diagonally off the 3rd rank to <b>Kc4</b>! Remember: a King can never move into check or stand next to the enemy King.", shrimp: "Whew! Safe on <b>Kc4</b>! If you can't escape check, it's checkmate!", levy: "<b>Kc4</b> — out of check! Protect the King at all costs!" }
      ]
    },
    {
      id: "basics-castle", cat: "How Pieces Move", icon: "🏰", title: "Castling",
      bio: "The special King + Rook move that tucks your King to safety.",
      startFen: "4k3/8/8/8/8/8/5PPP/4K2R w K - 0 1", flip: false,
      steps: [
        { uci: "e1g1", auto: false, paper: "<b>Castling</b> is the only move where two pieces move at once! Move your King <b>2 squares</b> toward the Rook (<b>e1→g1</b>), and the Rook hops right beside it on f1. (Requires: neither piece has moved, empty path, not in or through check!)", shrimp: "Tuck the King in his cardboard fortress! Castle with <b>O-O</b>!", levy: "Castle kingside! Drag the King 2 squares to <b>g1</b> — the Rook hops over automatically!" },
        { uci: "e8d8", auto: true,  paper: "Safe behind a cosy wall of pawns, with your Rook activated towards the centre! Works on the Queenside too (<b>O-O-O</b>).", shrimp: "Cosy fortress achieved! King is safe and Rook is awake!", levy: "Textbook castling! Your King is safe and your Rook is in the game!" }
      ]
    },
    {
      id: "basics-enpassant", cat: "How Pieces Move", icon: "⚡", title: "En Passant",
      bio: "The sneaky pawn capture everyone thinks is a glitch.",
      startFen: "7k/3p4/8/4P3/8/8/8/6K1 b - - 0 1", flip: false,
      steps: [
        { uci: "d7d5", auto: true,  paper: "Watch closely! Black just double-pushed their pawn from d7 to d5 — right past your pawn on e5!", shrimp: "WHOA! They tried to sneak right past our pawn!", levy: "OHH! Black double-pushed right past your pawn! You know what time it is…" },
        { uci: "e5d6", auto: false, paper: "<b>EN PASSANT!</b> Capture diagonally onto <b>d6</b> — removing the Black pawn on d5! You can ONLY do this immediately on the very next turn.", shrimp: "SNEAK ATTACK!! <b>exd6</b>! It's NOT hacks, it's real chess!", levy: "<b>EN PASSANT!</b> Capture to <b>d6</b>! Real rule, zero hacks!" },
        { uci: "h8g7", auto: true,  paper: "Wait — you really just pulled off en passant! Keep that in your pocket for when someone thinks they can sneak past you.", shrimp: "Purr-fect! Now go confuse your friends with that rule!", levy: "Legendary! En passant unlocked forever!" }
      ]
    },
    {
      id: "basics-promo", cat: "How Pieces Move", icon: "👑", title: "Pawn Promotion",
      bio: "Reach the far end of the board and turn your pawn into a Queen!",
      startFen: "7k/4P3/8/8/8/8/8/6K1 w - - 0 1", flip: false,
      steps: [
        { uci: "e7e8q", auto: false, paper: "When a pawn reaches the far back rank, it MUST <b>promote</b> into a Queen, Rook, Bishop, or Knight! Push to <b>e8</b> to crown a brand-new <b>Queen</b>!", shrimp: "From humble kitten to ROYAL QUEEN! Push <b>e8=Q</b>!", levy: "Reach the 8th rank and BOOM — promote to a Queen with <b>e8=Q</b>!" },
        { uci: "h8g7", auto: true,  paper: "Brand-new Queen with check! (You can even promote to a Knight for sneaky underpromotion forks!)", shrimp: "BOW DOWN! We got a brand-new Queen!", levy: "Instant Queen! That's all 9 chess basics mastered!" }
      ]
    },
    {
      id: "scandi", cat: "Opening", icon: "🛡️", title: "Scandinavian Defence",
      bio: "Immediate central challenge vs 1. e4 with tempo.",
      startFen: null, flip: true,
      steps: [
        { uci: "e2e4", auto: true,  paper: "White starts classic with <b>1. e4</b>. Now we strike back immediately.", shrimp: "Hooman pushed e4! Time to slap it off the table!", levy: "White plays <b>1. e4</b>—and we're going straight into the Scandi!" },
        { uci: "d7d5", auto: false, paper: "Play <b>1… d5</b> to challenge the e4 pawn right on move one.", shrimp: "Bonk their centre pawn with <b>1… d5</b>! No mercy!", levy: "Hit 'em with <b>1… d5</b>! The Scandinavian Defence!" },
        { uci: "e4d5", auto: true,  paper: "White accepts with <b>2. exd5</b>—now you recapture actively.", shrimp: "They ate our pawn! Go grab it back!", levy: "White takes on d5—you know what comes next." },
        { uci: "d8d5", auto: false, paper: "Recapture with <b>2… Qxd5</b>. Central queen, easy development plan.", shrimp: "Bring out the big cat! <b>2… Qxd5</b>!", levy: "<b>2… Qxd5</b>—yes, bring the queen out early!" },
        { uci: "b1c3", auto: true,  paper: "White hits your queen with <b>3. Nc3</b>—tuck it safely on a strong square.", shrimp: "Hiss! Horse poked our queen! Scoot to safety!", levy: "Danger levels! <b>3. Nc3</b> kicks the queen!" },
        { uci: "d5a5", auto: false, paper: "Retreat to <b>3… Qa5</b>! Pins the knight after d4 and eyes the centre.", shrimp: "Park on <b>3… Qa5</b> like a cozy box in the corner!", levy: "Play <b>3… Qa5</b>—classic mainline Scandinavian!" },
        { uci: "d2d4", auto: true,  paper: "From here: play Nf6, c6, Bf5/Bg4, and castle safely. Main line complete — hit <b>Next Line →</b> for more variations!", shrimp: "Purr-fect! Hit <b>Next Line →</b> for more Scandi spice!", levy: "Textbook Scandi! Hit <b>Next Line →</b> for the sidelines!" }
      ],
      variations: [
        {
          name: "Modern (2… Nf6)",
          steps: [
            { uci: "e2e4", auto: true,  paper: "White opens <b>1. e4</b>. Try the sharper Modern Scandinavian!", shrimp: "Spicy cat variant!", levy: "Modern Scandi time!" },
            { uci: "d7d5", auto: false, paper: "Challenge immediately with <b>1… d5</b>.", shrimp: "Bonk e4!", levy: "<b>1… d5</b>!" },
            { uci: "e4d5", auto: true,  paper: "White takes <b>2. exd5</b>. Skip Qxd5 and develop fast!", shrimp: "Keep the queen tucked in!", levy: "Don't bring the queen out — develop!" },
            { uci: "g8f6", auto: false, paper: "Play <b>2… Nf6</b>—attacking d5 with rapid development!", shrimp: "Horse leap: <b>2… Nf6</b>!", levy: "<b>2… Nf6</b>! Modern Scandinavian!" },
            { uci: "d2d4", auto: true,  paper: "White grabs space with <b>3. d4</b>. Win the pawn back cleanly!", shrimp: "Nom d5!", levy: "Recapture with the knight!" },
            { uci: "f6d5", auto: false, paper: "Play <b>3… Nxd5</b>! Active knight, zero queen tempo loss!", shrimp: "Purr-fect knight outpost: <b>3… Nxd5</b>!", levy: "<b>3… Nxd5</b>! Clean Modern Scandi!" }
          ]
        },
        {
          name: "Advance (2. e5?)",
          steps: [
            { uci: "e2e4", auto: true,  paper: "What if White pushes past instead of taking?", shrimp: "White scared to take!", levy: "What if White plays 2. e5?!" },
            { uci: "d7d5", auto: false, paper: "Play <b>1… d5</b> as usual.", shrimp: "<b>1… d5</b>!", levy: "<b>1… d5</b>!" },
            { uci: "e4e5", auto: true,  paper: "White plays <b>2. e5</b>. Turn this into a French with a FREE bishop!", shrimp: "Free outside bishop! Go!", levy: "Best kind of French — release the bishop!" },
            { uci: "c8f5", auto: false, paper: "Play <b>2… Bf5</b>! Light-squared bishop outside the pawn chain, then e6 &amp; c5!", shrimp: "Laser bishop free: <b>2… Bf5</b>!", levy: "<b>2… Bf5</b>! Easy equality!" }
          ]
        }
      ]
    },
    {
      id: "englund", cat: "Opening", icon: "🪤", title: "Englund Gambit Trap",
      bio: "Play 1… e5 against 1. d4 and arm the b4/b2 trap.",
      startFen: null, flip: true,
      steps: [
        { uci: "d2d4", auto: true,  paper: "White opens <b>1. d4</b>. Ready for a sharp gambit?", shrimp: "1. d4?! Boring! Time for chaos!", levy: "White plays <b>1. d4</b>—let's unleash pure disrespect!" },
        { uci: "e7e5", auto: false, paper: "Offer the pawn with <b>1… e5</b>—the Englund Gambit!", shrimp: "Throw a pawn right at them: <b>1… e5</b>!", levy: "PLAY <b>1… e5</b>! The Englund Gambit!" },
        { uci: "d4e5", auto: true,  paper: "White takes <b>2. dxe5</b>. Now attack the pawn with tempo.", shrimp: "They bit the bait! Heehee!", levy: "White accepts—trap loading…" },
        { uci: "b8c6", auto: false, paper: "Develop and attack e5 with <b>2… Nc6</b>.", shrimp: "Jump the horse out: <b>2… Nc6</b>!", levy: "<b>2… Nc6</b> puts pressure right on e5!" },
        { uci: "g1f3", auto: true,  paper: "White defends e5 with <b>3. Nf3</b>. Double up on it!", shrimp: "They protected the snack! Attack it again!", levy: "<b>3. Nf3</b> defends e5—pile on!" },
        { uci: "d8e7", auto: false, paper: "Play <b>3… Qe7</b> hitting e5 twice—setting the infamous queen fork!", shrimp: "Sneaky queen line: <b>3… Qe7</b>!", levy: "<b>3… Qe7</b>! Setting up pure Gotham filth!" },
        { uci: "c1f4", auto: true,  paper: "White falls for <b>4. Bf4</b> defending e5—leaving b2 & e1 vulnerable!", shrimp: "OOH they stepped in the cardboard box!", levy: "WAIT A SECOND—<b>4. Bf4</b> walks straight into the trap!" },
        { uci: "e7b4", auto: false, paper: "Deliver <b>4… Qb4+</b>! Forks the king, the f4 bishop, AND the b2 pawn!", shrimp: "POUNCE! <b>4… Qb4+</b> forks EVERYTHING!", levy: "BOOM! <b>4… Qb4+</b>! Forking the king, bishop, AND b2!" },
        { uci: "f4d2", auto: true,  paper: "White blocks with <b>5. Bd2</b>. Grab the free b2 pawn!", shrimp: "Free midnight snack on b2!", levy: "They block with Bd2—cash in!" },
        { uci: "b4b2", auto: false, paper: "Snatch <b>5… Qxb2</b> attacking the a1 rook! Hit <b>Next Line →</b> for the sneaky mate trap!", shrimp: "YOINK!! <b>5… Qxb2</b>! Hit Next Line for mate!", levy: "<b>5… Qxb2</b>! Hit Next Line for the mate trap!" }
      ],
      variations: [
        {
          name: "Back-Rank Mate Trap",
          steps: [
            { uci: "d2d4", auto: true,  paper: "White opens <b>1. d4</b>.", shrimp: "Time for the mate line!", levy: "Watch how greedy players get mated!" },
            { uci: "e7e5", auto: false, paper: "<b>1… e5</b>!", shrimp: "<b>1… e5</b>!", levy: "<b>1… e5</b>!" },
            { uci: "d4e5", auto: true,  paper: "2. dxe5.", shrimp: "Bait taken!", levy: "dxe5." },
            { uci: "b8c6", auto: false, paper: "<b>2… Nc6</b>.", shrimp: "<b>2… Nc6</b>!", levy: "<b>2… Nc6</b>!" },
            { uci: "g1f3", auto: true,  paper: "3. Nf3.", shrimp: "Nf3.", levy: "Nf3." },
            { uci: "d8e7", auto: false, paper: "<b>3… Qe7</b>.", shrimp: "<b>3… Qe7</b>!", levy: "<b>3… Qe7</b>!" },
            { uci: "c1f4", auto: true,  paper: "4. Bf4.", shrimp: "Trap armed!", levy: "Bf4!" },
            { uci: "e7b4", auto: false, paper: "<b>4… Qb4+</b>!", shrimp: "<b>4… Qb4+</b>!", levy: "<b>4… Qb4+</b>!" },
            { uci: "f4d2", auto: true,  paper: "5. Bd2.", shrimp: "Bd2.", levy: "Bd2." },
            { uci: "b4b2", auto: false, paper: "<b>5… Qxb2</b>!", shrimp: "<b>5… Qxb2</b>!", levy: "<b>5… Qxb2</b>!" },
            { uci: "d2c3", auto: true,  paper: "White thinks they trapped your queen with <b>6. Bc3??</b> — pin the bishop!", shrimp: "OHH BIG MISTAKE!", levy: "<b>6. Bc3??</b> walks into a DISGUSTING pin!" },
            { uci: "f8b4", auto: false, paper: "<b>6… Bb4!</b> pinning the c3 bishop to the king and threatening mate!", shrimp: "PINNED!! <b>6… Bb4</b>!", levy: "<b>6… Bb4!!</b> Total destruction!" }
          ]
        }
      ]
    },
    {
      id: "bird", cat: "Opening", icon: "🐦", title: "Bird's / Paper System",
      bio: "Bord & PaperBot's signature 1. f4 kingside clamp.",
      startFen: null, flip: false,
      steps: [
        { uci: "f2f4", auto: false, paper: "Open with <b>1. f4</b>—clamping e5 immediately (Bird's / Paper System).", shrimp: "CAW! Push <b>1. f4</b> like Bord!", levy: "<b>1. f4</b>! Bird's Opening—let's get weird!" },
        { uci: "d7d5", auto: true,  paper: "Black stakes a central claim with <b>1… d5</b>. Reinforce e5!", shrimp: "Black took the centre—paws on e5!", levy: "Black responds <b>1… d5</b>." },
        { uci: "g1f3", auto: false, paper: "Develop <b>2. Nf3</b> to dominate the e5 outpost.", shrimp: "Horse to f3! <b>2. Nf3</b>!", levy: "<b>2. Nf3</b> controls e5 cleanly!" },
        { uci: "g8f6", auto: true,  paper: "Black mirrors with <b>2… Nf6</b>. Build a rock-solid centre.", shrimp: "Cozy setup time!", levy: "Black plays Nf6—now lock the bishop." },
        { uci: "e2e3", auto: false, paper: "Play <b>3. e3</b> supporting f4 and freeing the light-squared bishop.", shrimp: "Tiny protective pawn: <b>3. e3</b>!", levy: "<b>3. e3</b> keeps everything rock solid!" },
        { uci: "g7g6", auto: true,  paper: "Black fianchettos. Counter on the long diagonal!", shrimp: "Ooh shiny diagonal!", levy: "Copy them on the long diagonal!" },
        { uci: "b2b3", auto: false, paper: "Prepare your monster bishop with <b>4. b3</b>.", shrimp: "Make a little window on b2!", levy: "<b>4. b3</b>—fianchetto incoming!" },
        { uci: "f8g7", auto: true,  paper: "Complete your diagonal battery!", shrimp: "Fire the laser bishop!", levy: "Time to aim straight at the kingside!" },
        { uci: "c1b2", auto: false, paper: "Place <b>5. Bb2</b>! Classic Bird's / Paper clamp! Hit <b>Next Line →</b> to dodge From's Gambit!", shrimp: "PERFECT! Hit Next Line for the gambit!", levy: "<b>5. Bb2</b>! Hit Next Line for From's Gambit!" }
      ],
      variations: [
        {
          name: "Paper Gambit (Greedy)",
          steps: [
            { uci: "f2f4", auto: false, paper: "Open with <b>1. f4</b>.", shrimp: "CAW! <b>1. f4</b>!", levy: "<b>1. f4</b>!" },
            { uci: "e7e5", auto: true,  paper: "Black offers <b>1… e5</b>! <b>DON'T take the pawn</b> — develop with <b>Nf3</b>!", shrimp: "Ignore the bait! Horse out!", levy: "Paper Gambit rule #1: DON'T take e5!" },
            { uci: "g1f3", auto: false, paper: "<b>2. Nf3!</b> Ignoring e5 and refusing From's Gambit tricks.", shrimp: "Smooth ignore: <b>2. Nf3</b>!", levy: "<b>2. Nf3!</b> No free traps today!" },
            { uci: "e5f4", auto: true,  paper: "Greedy Black grabs <b>2… exf4</b> — seize the centre with <b>d4</b>!", shrimp: "Greedy hooman! Shove d4!", levy: "THEY GOT GREEDY — punch the centre!" },
            { uci: "d2d4", auto: false, paper: "<b>3. d4!</b> Full centre control and Bxf4 coming right back!", shrimp: "OWN THE CENTRE: <b>3. d4</b>!", levy: "<b>3. d4!</b> Paper Gambit perfected!" }
          ]
        },
        {
          name: "Paper Gambit (Declined)",
          steps: [
            { uci: "f2f4", auto: false, paper: "Open with <b>1. f4</b>.", shrimp: "CAW! <b>1. f4</b>!", levy: "<b>1. f4</b>!" },
            { uci: "e7e5", auto: true,  paper: "Black tries <b>1… e5</b> — again, don't take! Play <b>Nf3</b>.", shrimp: "Nope, horse out!", levy: "Still ignoring e5 — <b>2. Nf3!</b>" },
            { uci: "g1f3", auto: false, paper: "<b>2. Nf3!</b>", shrimp: "<b>2. Nf3</b>!", levy: "<b>2. Nf3!</b>" },
            { uci: "d7d6", auto: true,  paper: "Black doesn't take — slide straight back into the main Paper System setup!", shrimp: "Back to the cozy setup!", levy: "Mainline setup time!" },
            { uci: "e2e3", auto: false, paper: "<b>3. e3</b> supporting f4 and freeing the bishop.", shrimp: "Tiny wall: <b>3. e3</b>!", levy: "<b>3. e3</b>!" },
            { uci: "g8f6", auto: true,  paper: "3… Nf6 — prepare Bb2!", shrimp: "Fianchetto window!", levy: "Prep the laser bishop!" },
            { uci: "b2b3", auto: false, paper: "<b>4. b3</b> aiming straight at the long diagonal.", shrimp: "<b>4. b3</b>!", levy: "<b>4. b3</b>!" },
            { uci: "f8e7", auto: true,  paper: "Complete the Paper System!", shrimp: "Laser online!", levy: "Fire Bb2!" },
            { uci: "c1b2", auto: false, paper: "<b>5. Bb2</b>! Back to the main Paper System with zero stress.", shrimp: "Purr-fect: <b>5. Bb2</b>!", levy: "<b>5. Bb2!</b> Textbook Paper Gambit!" }
          ]
        }
      ]
    },
    {
      id: "pins", cat: "Core Tactics", icon: "📌", title: "Pins & Skewers",
      bio: "Freeze defenders to their king and win material for free.",
      startFen: "3k4/8/8/4q3/8/8/1B6/4K3 w - - 0 1", flip: false,
      steps: [
        { uci: "b2e5", auto: false, paper: "Black's queen is lined up along the long diagonal—capture it cleanly with <b>Bxe5</b>!", shrimp: "SNATCH the tasty queen right off e5!", levy: "BOOM! <b>Bxe5</b> grabs the queen on the spot!" }
      ]
    },
    {
      id: "forks", cat: "Core Tactics", icon: "🔱", title: "Knight & Royal Forks",
      bio: "Attack king and rook simultaneously with one knight hop.",
      startFen: "r3k3/8/8/3N4/8/8/8/4K3 w - - 0 1", flip: false,
      steps: [
        { uci: "d5c7", auto: false, paper: "Jump to <b>1. Nc7+</b>—a royal fork attacking both the king on e8 and the rook on a8!", shrimp: "POUNCE! <b>1. Nc7+</b> hits king AND rook!", levy: "FORK!! <b>1. Nc7+</b> attacks EVERYTHING!" },
        { uci: "e8e7", auto: true,  paper: "Black's king MUST move. Cash in the rook!", shrimp: "King ran away—eat the rook!", levy: "King moves—now collect the prize!" },
        { uci: "c7a8", auto: false, paper: "Play <b>2. Nxa8</b>! Up a clean rook—textbook knight fork.", shrimp: "YOINK! Free rook snack!", levy: "<b>2. Nxa8</b>! Up a full rook—too easy!" }
      ]
    },
    {
      id: "backrank", cat: "Core Tactics", icon: "⚔️", title: "Back-Rank Decoy & Mate",
      bio: "Use a queen sacrifice to deflect the sole defender.",
      startFen: "3r2k1/5ppp/8/8/8/8/4QPPP/4R1K1 w - - 0 1", flip: false,
      steps: [
        { uci: "e2e8", auto: false, paper: "Black's rook on d8 is the ONLY guard of the 8th rank. Sacrifice with <b>1. Qe8+</b>!", shrimp: "Throw the queen in! <b>1. Qe8+</b>!", levy: "HE SACRIFICED… THE QUEEEEN! <b>1. Qe8+</b>!" },
        { uci: "d8e8", auto: true,  paper: "Black is forced to take <b>1… Rxe8</b>. Finish the mate!", shrimp: "They fell for it! Bite 'em!", levy: "Forced recapture—now lower the boom!" },
        { uci: "e1e8", auto: false, paper: "Deliver <b>2. Rxe8#</b>! Trapped behind its own pawns.", shrimp: "CHOMP!! <b>2. Rxe8#</b>!! Victory zoomies!", levy: "<b>2. Rxe8#</b>! Back-rank checkmate! Frame it!" }
      ]
    },
    {
      id: "opp", cat: "Endgames", icon: "👑", title: "Pawn Opposition Endgame",
      bio: "Lead with your king to escort the pawn cleanly.",
      startFen: "4k3/4P3/4K3/8/8/8/8/8 w - - 0 1", flip: false,
      steps: [
        { uci: "e6d6", auto: false, paper: "Sidestep with <b>1. Kd6</b>! Never push blind—keep controlling the promotion square e8.", shrimp: "Sneaky sideways king shuffle: <b>1. Kd6</b>!", levy: "<b>1. Kd6</b>! Master-level endgame technique!" },
        { uci: "e8f7", auto: true,  paper: "Black tries to detour with <b>1… Kf7</b>. Slam the door!", shrimp: "Block the escape route!", levy: "Black tries Kf7—cut them off!" },
        { uci: "d6d7", auto: false, paper: "Play <b>2. Kd7</b>! Guards e8 completely—promotion is unstoppable!", shrimp: "King owns the board! Queen incoming!", levy: "<b>2. Kd7</b>! Promotion guaranteed—textbook endgame!" }
      ]
    },
    {
      id: "rookend", cat: "Endgames", icon: "🏰", title: "Rook Box Checkmate",
      bio: "Trap the king on the edge and deliver the back-rank mate.",
      startFen: "7k/5R2/7K/8/8/8/8/8 w - - 0 1", flip: false,
      steps: [
        { uci: "f7f8", auto: false, paper: "Your king guards g7 and h7. Slide the rook to <b>1. Rf8#</b> for checkmate!", shrimp: "Shut the cardboard box! <b>1. Rf8#</b>!", levy: "<b>1. Rf8#</b>! Cleanest rook-and-king mate alive!" }
      ]
    },
    {
      id: "italian", cat: "Opening", icon: "🇮🇹", title: "Italian Game (Giuoco Piano)",
      bio: "Classical rapid development and central d4 breakthrough.",
      startFen: null, flip: false,
      steps: [
        { uci: "e2e4", auto: false, paper: "Stake the centre with <b>1. e4</b>.", shrimp: "Push <b>1. e4</b>! Classic!", levy: "<b>1. e4</b>—best by test!" },
        { uci: "e7e5", auto: true,  paper: "Black mirrors with <b>1… e5</b>. Develop your kingside knight!", shrimp: "Bring out the horse!", levy: "Classic <b>1… e5</b> response." },
        { uci: "g1f3", auto: false, paper: "Play <b>2. Nf3</b> attacking e5 immediately.", shrimp: "Poke e5 with <b>2. Nf3</b>!", levy: "<b>2. Nf3</b> develops with tempo!" },
        { uci: "b8c6", auto: true,  paper: "Black defends with <b>2… Nc6</b>. Aim right at f7!", shrimp: "Stare straight at the weak pawn f7!", levy: "Aim the laser at f7!" },
        { uci: "f1c4", auto: false, paper: "Develop <b>3. Bc4</b> targeting Black's weakest square: f7.", shrimp: "Bishop slides to <b>3. Bc4</b>! Purr!", levy: "<b>3. Bc4</b>—the Italian Game!" },
        { uci: "f8c5", auto: true,  paper: "Black replies <b>3… Bc5</b>. Prepare your central pawn strike!", shrimp: "Get ready to shove d4!", levy: "Giuoco Piano! Now prep d4!" },
        { uci: "c2c3", auto: false, paper: "Play <b>4. c3</b> preparing a huge pawn duo with d4.", shrimp: "Tiny backup pawn: <b>4. c3</b>!", levy: "<b>4. c3</b>—textbook central build-up!" },
        { uci: "g8f6", auto: true,  paper: "Now rip open the centre!", shrimp: "CHARGE!", levy: "Pull the trigger!" },
        { uci: "d2d4", auto: false, paper: "Boom: <b>5. d4</b> hits both e5 and c5 with tempo! Hit <b>Next Line →</b> for Evans Gambit &amp; Two Knights!", shrimp: "BONK! Hit Next Line for Evans Gambit!", levy: "<b>5. d4</b>! Hit Next Line for the Evans Gambit!" }
      ],
      variations: [
        {
          name: "Evans Gambit",
          steps: [
            { uci: "e2e4", auto: false, paper: "<b>1. e4</b>.", shrimp: "<b>1. e4</b>!", levy: "<b>1. e4</b>!" },
            { uci: "e7e5", auto: true,  paper: "1… e5.", shrimp: "e5.", levy: "e5." },
            { uci: "g1f3", auto: false, paper: "<b>2. Nf3</b>.", shrimp: "<b>2. Nf3</b>!", levy: "<b>2. Nf3</b>!" },
            { uci: "b8c6", auto: true,  paper: "2… Nc6.", shrimp: "Nc6.", levy: "Nc6." },
            { uci: "f1c4", auto: false, paper: "<b>3. Bc4</b>.", shrimp: "<b>3. Bc4</b>!", levy: "<b>3. Bc4</b>!" },
            { uci: "f8c5", auto: true,  paper: "Black plays <b>3… Bc5</b>. Sacrifice the b-pawn for explosive attack!", shrimp: "YEET the b-pawn!", levy: "Play the LEGENDARY Evans Gambit!" },
            { uci: "b2b4", auto: false, paper: "<b>4. b4!</b> The Evans Gambit — lures the bishop away so c3 + d4 roll in with tempo!", shrimp: "CAOS! <b>4. b4</b>!", levy: "<b>4. b4!!</b> EVANS GAMBIT!" },
            { uci: "c5b4", auto: true,  paper: "Black takes <b>4… Bxb4</b>. Kick the bishop immediately!", shrimp: "Chomp centre next!", levy: "Hit the bishop with c3!" },
            { uci: "c2c3", auto: false, paper: "<b>5. c3</b> gains a free tempo toward your unstoppable d4 steamroller!", shrimp: "<b>5. c3</b>! Zoomies!", levy: "<b>5. c3</b>! Total domination!" }
          ]
        },
        {
          name: "Two Knights (3… Nf6)",
          steps: [
            { uci: "e2e4", auto: false, paper: "<b>1. e4</b>.", shrimp: "<b>1. e4</b>!", levy: "<b>1. e4</b>!" },
            { uci: "e7e5", auto: true,  paper: "1… e5.", shrimp: "e5.", levy: "e5." },
            { uci: "g1f3", auto: false, paper: "<b>2. Nf3</b>.", shrimp: "<b>2. Nf3</b>!", levy: "<b>2. Nf3</b>!" },
            { uci: "b8c6", auto: true,  paper: "2… Nc6.", shrimp: "Nc6.", levy: "Nc6." },
            { uci: "f1c4", auto: false, paper: "<b>3. Bc4</b>.", shrimp: "<b>3. Bc4</b>!", levy: "<b>3. Bc4</b>!" },
            { uci: "g8f6", auto: true,  paper: "Black plays <b>3… Nf6</b> — play the calm, strong positional option!", shrimp: "Quiet fortress move!", levy: "Skip Ng5 chaos — play rock-solid d3!" },
            { uci: "d2d3", auto: false, paper: "<b>4. d3</b> defends e4 smoothly and leads into a rich Italian middlegame.", shrimp: "Cozy setup: <b>4. d3</b>!", levy: "<b>4. d3</b>! Solid as concrete!" }
          ]
        }
      ]
    },
    {
      id: "london", cat: "Opening", icon: "🇬🇧", title: "London System",
      bio: "Rock-solid pyramid setup playable against almost anything.",
      startFen: null, flip: false,
      steps: [
        { uci: "d2d4", auto: false, paper: "Start calmly with <b>1. d4</b>.", shrimp: "Calm start: <b>1. d4</b>.", levy: "<b>1. d4</b>—London System time!" },
        { uci: "d7d5", auto: true,  paper: "Black answers <b>1… d5</b>. Get your dark-squared bishop out early!", shrimp: "Send the bishop outside before closing the door!", levy: "Bishop goes to f4 FIRST!" },
        { uci: "c1f4", auto: false, paper: "Play <b>2. Bf4</b>—the signature London move controlling e5.", shrimp: "Plop on <b>2. Bf4</b>!", levy: "<b>2. Bf4</b>—everyone loves/hates it!" },
        { uci: "g8f6", auto: true,  paper: "Complete your sturdy pawn triangle.", shrimp: "Build the cozy pyramid!", levy: "Time for the e3 triangle!" },
        { uci: "e2e3", auto: false, paper: "Play <b>3. e3</b> locking in the bishop chain.", shrimp: "Tiny wall: <b>3. e3</b>!", levy: "<b>3. e3</b>—unbreakable structure!" },
        { uci: "e7e6", auto: true,  paper: "Develop the kingside knight next.", shrimp: "Horse to f3!", levy: "Develop naturally!" },
        { uci: "g1f3", auto: false, paper: "<b>4. Nf3</b> clamps down on e5 and prepares castling.", shrimp: "Cozy knight: <b>4. Nf3</b>!", levy: "<b>4. Nf3</b>—classic London clamp!" },
        { uci: "f8d6", auto: true,  paper: "Black challenges your f4 bishop—tuck it back neatly!", shrimp: "Scoot back safely and keep the file open!", levy: "Slide back to g3—never take!" },
        { uci: "f4g3", auto: false, paper: "Play <b>5. Bg3</b>! Hit <b>Next Line →</b> for the aggressive Jobava London!", shrimp: "Elite defence! Hit Next Line for Jobava!", levy: "<b>5. Bg3</b>! Hit Next Line for the Jobava!" }
      ],
      variations: [
        {
          name: "Jobava London (Nc3)",
          steps: [
            { uci: "d2d4", auto: false, paper: "<b>1. d4</b>.", shrimp: "<b>1. d4</b>!", levy: "<b>1. d4</b>!" },
            { uci: "d7d5", auto: true,  paper: "1… d5.", shrimp: "d5.", levy: "d5." },
            { uci: "b1c3", auto: false, paper: "Play <b>2. Nc3</b> first — preparing the spicy Jobava London!", shrimp: "Horse BEFORE c4!", levy: "<b>2. Nc3</b>! Jobava London!" },
            { uci: "g8f6", auto: true,  paper: "2… Nf6.", shrimp: "Nf6.", levy: "Nf6." },
            { uci: "c1f4", auto: false, paper: "<b>3. Bf4</b> eyeing the classic Nb5 → Nxc7+ fork threat!", shrimp: "Sneaky fork radar ON: <b>3. Bf4</b>!", levy: "<b>3. Bf4</b>! Ready to launch Nb5!" }
          ]
        }
      ]
    },
    {
      id: "friedliver", cat: "Opening", icon: "🍳", title: "Fried Liver Attack",
      bio: "Classic knight sacrifice blasting open the king on f7.",
      startFen: null, flip: false,
      steps: [
        { uci: "e2e4", auto: true,  paper: "We start in a standard <b>1. e4</b> game.", shrimp: "Let's cook some liver (or tuna)!", levy: "Get ready—this gets SPICY!" },
        { uci: "e7e5", auto: true,  paper: "Black meets us with <b>1… e5</b>.", shrimp: "Nom nom!", levy: "Classic 1… e5." },
        { uci: "g1f3", auto: true,  paper: "<b>2. Nf3</b>.", shrimp: "Horse out!", levy: "Nf3." },
        { uci: "b8c6", auto: true,  paper: "<b>2… Nc6</b>.", shrimp: "Their horse!", levy: "Nc6." },
        { uci: "f1c4", auto: true,  paper: "<b>3. Bc4</b>.", shrimp: "Laser bishop!", levy: "Bc4 targeting f7." },
        { uci: "g8f6", auto: true,  paper: "Black invites trouble with <b>3… Nf6</b>! Jump right in!", shrimp: "OHH they left f7 wide open!", levy: "GO! Attack f7 right now!" },
        { uci: "f3g5", auto: false, paper: "Play <b>4. Ng5</b> double-attacking f7 with knight and bishop!", shrimp: "TWO paws aimed at f7! <b>4. Ng5</b>!", levy: "<b>4. Ng5</b>—pure aggression!" },
        { uci: "d7d5", auto: true,  paper: "Black blocks with <b>4… d5</b>. Capture cleanly!", shrimp: "Chomp d5!", levy: "Take it!" },
        { uci: "e4d5", auto: false, paper: "Play <b>5. exd5</b> opening up the attack.", shrimp: "Crunch! <b>5. exd5</b>!", levy: "<b>5. exd5</b>!" },
        { uci: "f6d5", auto: true,  paper: "Black blunders with <b>5… Nxd5</b>! Spring the Fried Liver!", shrimp: "THEY FELL FOR IT! SAC THE HORSE!", levy: "OH MY GOD—<b>5… Nxd5</b>! UNLEASH IT!" },
        { uci: "g5f7", auto: false, paper: "Boom: <b>6. Nxf7</b>! Hit <b>Next Line →</b> for what to do against the solid 5… Na5!", shrimp: "CHOMP!! Hit Next Line for 5… Na5!", levy: "<b>6. Nxf7</b>!! Hit Next Line for 5… Na5!" }
      ],
      variations: [
        {
          name: "vs. Polerio (5… Na5)",
          steps: [
            { uci: "e2e4", auto: true,  paper: "1. e4.", shrimp: "e4!", levy: "e4." },
            { uci: "e7e5", auto: true,  paper: "1… e5.", shrimp: "e5.", levy: "e5." },
            { uci: "g1f3", auto: true,  paper: "2. Nf3.", shrimp: "Nf3.", levy: "Nf3." },
            { uci: "b8c6", auto: true,  paper: "2… Nc6.", shrimp: "Nc6.", levy: "Nc6." },
            { uci: "f1c4", auto: true,  paper: "3. Bc4.", shrimp: "Bc4.", levy: "Bc4." },
            { uci: "g8f6", auto: true,  paper: "3… Nf6.", shrimp: "Nf6.", levy: "Nf6." },
            { uci: "f3g5", auto: false, paper: "<b>4. Ng5</b>.", shrimp: "<b>4. Ng5</b>!", levy: "<b>4. Ng5</b>!" },
            { uci: "d7d5", auto: true,  paper: "4… d5.", shrimp: "d5.", levy: "d5." },
            { uci: "e4d5", auto: false, paper: "<b>5. exd5</b>.", shrimp: "<b>5. exd5</b>!", levy: "<b>5. exd5</b>!" },
            { uci: "c6a5", auto: true,  paper: "Black knows theory and plays <b>5… Na5!</b> — don't retreat, give check!", shrimp: "Check first!", levy: "Always hit <b>6. Bb5+</b>!" },
            { uci: "c4b5", auto: false, paper: "<b>6. Bb5+</b> keeps the extra pawn and forces awkward blocking!", shrimp: "BONK! <b>6. Bb5+</b>!", levy: "<b>6. Bb5+</b>! Mainline theory!" }
          ]
        }
      ]
    },
    {
      id: "qgambit", cat: "Opening", icon: "♛", title: "Queen's Gambit",
      bio: "Offer a wing pawn to dominate the center from move 2.",
      startFen: null, flip: false,
      steps: [
        { uci: "d2d4", auto: false, paper: "Claim the d-file with <b>1. d4</b>.", shrimp: "Push <b>1. d4</b>!", levy: "<b>1. d4</b>—classy chess!" },
        { uci: "d7d5", auto: true,  paper: "Black stops e4 with <b>1… d5</b>. Challenge it right away!", shrimp: "Offer the decoy pawn!", levy: "Hit 'em with the Gambit!" },
        { uci: "c2c4", auto: false, paper: "Play <b>2. c4</b>—the Queen's Gambit! Luring Black's d-pawn off the centre.", shrimp: "Sneaky snack on c4: <b>2. c4</b>!", levy: "<b>2. c4</b>! The Queen's Gambit!" },
        { uci: "e7e6", auto: true,  paper: "Black declines solidly with <b>2… e6</b>. Keep developing toward d5!", shrimp: "Horse up!", levy: "Pile pressure onto d5!" },
        { uci: "b1c3", auto: false, paper: "Develop <b>3. Nc3</b> adding pressure directly onto d5.", shrimp: "Horse on <b>3. Nc3</b>!", levy: "<b>3. Nc3</b>—textbook pressure!" },
        { uci: "g8f6", auto: true,  paper: "Pin the knight guarding d5!", shrimp: "Pin that little horse!", levy: "Bring out the pin!" },
        { uci: "c1g5", auto: false, paper: "Play <b>4. Bg5</b> pinning the f6 knight! Hit <b>Next Line →</b> for Accepted &amp; Slav!", shrimp: "LASER PIN! Hit Next Line for Accepted!", levy: "<b>4. Bg5</b>! Hit Next Line for QGA!" }
      ],
      variations: [
        {
          name: "Accepted (2… dxc4)",
          steps: [
            { uci: "d2d4", auto: false, paper: "<b>1. d4</b>.", shrimp: "<b>1. d4</b>!", levy: "<b>1. d4</b>!" },
            { uci: "d7d5", auto: true,  paper: "1… d5.", shrimp: "d5.", levy: "d5." },
            { uci: "c2c4", auto: false, paper: "<b>2. c4</b>.", shrimp: "<b>2. c4</b>!", levy: "<b>2. c4</b>!" },
            { uci: "d5c4", auto: true,  paper: "Black grabs <b>2… dxc4</b>! Grab full central control — you'll win c4 right back!", shrimp: "Build a giant centre!", levy: "Take the whole centre with e4/Nf3!" },
            { uci: "e2e4", auto: false, paper: "<b>3. e4!</b> Huge centre duo threatening Bxc4 anytime.", shrimp: "OWN THE MIDDLE: <b>3. e4</b>!", levy: "<b>3. e4</b>! Beautiful centre!" }
          ]
        },
        {
          name: "Slav Defence (2… c6)",
          steps: [
            { uci: "d2d4", auto: false, paper: "<b>1. d4</b>.", shrimp: "<b>1. d4</b>!", levy: "<b>1. d4</b>!" },
            { uci: "d7d5", auto: true,  paper: "1… d5.", shrimp: "d5.", levy: "d5." },
            { uci: "c2c4", auto: false, paper: "<b>2. c4</b>.", shrimp: "<b>2. c4</b>!", levy: "<b>2. c4</b>!" },
            { uci: "c7c6", auto: true,  paper: "Black defends d5 solidly with <b>2… c6</b> (Slav). Develop cleanly!", shrimp: "Horse up!", levy: "Solid Nf3 against the Slav!" },
            { uci: "g1f3", auto: false, paper: "<b>3. Nf3</b> keeps all options open and prevents any cheap tricks.", shrimp: "Cozy <b>3. Nf3</b>!", levy: "<b>3. Nf3</b>! Clean Slav theory!" }
          ]
        }
      ]
    },
    {
      id: "legal_l", cat: "Core Tactics", icon: "⚡", title: "Legal's Queen Sacrifice",
      bio: "Give up your queen and force a brutal 2-move mate.",
      startFen: "rn1qkbnr/ppp2ppp/3p4/4N3/2B1P3/2N5/PPPP1PPP/R1BbK2R w KQkq - 0 6", flip: false,
      steps: [
        { uci: "c4f7", auto: false, paper: "Black grabbed your queen! Strike back with <b>6. Bxf7+</b> forcing the king forward.", shrimp: "Forget the queen—BITE f7!", levy: "OH NO MY QUEEN—<b>6. Bxf7+</b>!" },
        { uci: "e8e7", auto: true,  paper: "Black's ONLY legal move is <b>6… Ke7</b>. Finish the mate!", shrimp: "Cornered mouse! Leap for the mate!", levy: "One legal move—deliver the knockout!" },
        { uci: "c3d5", auto: false, paper: "Checkmate! <b>7. Nd5#</b> uses both knights and the bishop to seal every square!", shrimp: "MEOW-CHECKMATE!! <b>7. Nd5#</b>!", levy: "<b>7. Nd5#</b>!! LEGAL'S MATE! Put it in the Louvre!" }
      ]
    },
    {
      id: "opera_l", cat: "Core Tactics", icon: "🎭", title: "Morphy's Opera Sacrifice",
      bio: "The most iconic queen sacrifice finish in chess history.",
      startFen: "4kb1r/p2n1ppp/4q3/4p1B1/4P3/1Q6/PPP2PPP/2KR4 w k - 1 16", flip: false,
      steps: [
        { uci: "b3b8", auto: false, paper: "Black's d7 knight guards d8. Sacrifice the queen with <b>16. Qb8+</b>!", shrimp: "YEET the queen to b8!! <b>16. Qb8+</b>!", levy: "HE SACRIFICED… THE QUEEEEN! <b>16. Qb8+</b>!" },
        { uci: "d7b8", auto: true,  paper: "Forced recapture <b>16… Nxb8</b>! Now the d-file is wide open!", shrimp: "They took the bait! ROOK SMASH!", levy: "Forced! Now drop the hammer!" },
        { uci: "d1d8", auto: false, paper: "Checkmate! <b>17. Rd8#</b> protected by the g5 bishop!", shrimp: "CHOMP! <b>17. Rd8#</b>! Victory zoomies!", levy: "<b>17. Rd8#</b>! Morphy's Opera Game! Legendary!" }
      ]
    },
    {
      id: "smother_l", cat: "Core Tactics", icon: "🐴", title: "Smothered Corner Mate",
      bio: "When the enemy king is boxed in by its own pieces.",
      startFen: "6rk/6pp/7N/8/8/8/8/6K1 w - - 0 1", flip: false,
      steps: [
        { uci: "h6f7", auto: false, paper: "Black's rook and pawns trap their own king! Leap to <b>Nf7#</b> for smothered mate!", shrimp: "BOOP! Trapped by its own toys—<b>Nf7#</b>!", levy: "<b>Nf7#</b>! Smothered checkmate! Reset the clock!" }
      ]
    },
    {
      id: "arabian_l", cat: "Core Tactics", icon: "🏹", title: "Arabian Mate Pattern",
      bio: "Knight guards the rook and cuts off the corner escape.",
      startFen: "7k/R7/5N2/8/8/8/8/6K1 w - - 0 1", flip: false,
      steps: [
        { uci: "a7h7", auto: false, paper: "Your knight guards h7 and covers g8. Slide the rook to <b>Rh7#</b>!", shrimp: "Teamwork purr! <b>Rh7#</b>!", levy: "<b>Rh7#</b>! Classic Arabian Mate pattern!" }
      ]
    },
    {
      id: "qkiss_l", cat: "Endgames", icon: "💋", title: "Queen Kiss Checkmate",
      bio: "Walk your queen right next to the king backed by yours.",
      startFen: "6k1/5Q2/6K1/8/8/8/8/8 w - - 0 1", flip: false,
      steps: [
        { uci: "f7g7", auto: false, paper: "Your king supports g7 safely. Play <b>Qg7#</b>—the simplest checkmate in chess!", shrimp: "Tiny nose boop! <b>Qg7#</b>!", levy: "<b>Qg7#</b>! Kiss of death! Never stalemate it!" }
      ]
    },
    {
      id: "promo_l", cat: "Endgames", icon: "⬆️", title: "Passed Pawn Promotion",
      bio: "March the final rank and promote cleanly into a Queen.",
      startFen: "8/4P3/8/8/8/8/7k/4K3 w - - 0 1", flip: false,
      steps: [
        { uci: "e7e8q", auto: false, paper: "Nothing can stop the pawn—push to e8 and promote to a queen (<b>e8=Q</b>)!", shrimp: "Tiny pawn grows up into a BIG CAT! <b>e8=Q</b>!", levy: "BOOM! <b>e8=Q</b>! New queen on the board!" }
      ]
    },
    {
      id: "sicilian", cat: "Opening", icon: "⚡", title: "Sicilian Defence (Open)",
      bio: "The sharpest, most ambitious reply to 1. e4.",
      startFen: null, flip: true,
      steps: [
        { uci: "e2e4", auto: true,  paper: "White opens <b>1. e4</b>. Instead of mirroring, fight asymmetrically!", shrimp: "Time for spicy counter-scratches!", levy: "White plays <b>1. e4</b>—bring out the king of defences!" },
        { uci: "c7c5", auto: false, paper: "Play <b>1… c5</b>—stopping d4 without mirroring e5!", shrimp: "Sideways claw swipe: <b>1… c5</b>!", levy: "<b>1… c5</b>! The Sicilian Defence!" },
        { uci: "g1f3", auto: true,  paper: "White develops <b>2. Nf3</b>. Prepare central flexibility.", shrimp: "Build the sneaky cat wall!", levy: "White develops Nf3—now d6!" },
        { uci: "d7d6", auto: false, paper: "Play <b>2… d6</b> guarding e5 and opening c8.", shrimp: "Tiny fortress pawn: <b>2… d6</b>!", levy: "<b>2… d6</b>—classic Najdorf/Dragon setup!" },
        { uci: "d2d4", auto: true,  paper: "White strikes open the centre with <b>3. d4</b>. Trade off your flank pawn!", shrimp: "Chomp their centre pawn!", levy: "<b>3. d4</b>! Trade flank for centre!" },
        { uci: "c5d4", auto: false, paper: "Capture <b>3… cxd4</b> opening the semi-open c-file for your rook!", shrimp: "Crunch! <b>3… cxd4</b>!", levy: "<b>3… cxd4</b>—now Black gets TWO centre pawns!" },
        { uci: "f3d4", auto: true,  paper: "Open Sicilian reached! Hit <b>Next Line →</b> for Alapin &amp; Dragon!", shrimp: "Purr-fect! Hit Next Line for Dragon!", levy: "Open Sicilian! Hit Next Line for Dragon!" }
      ],
      variations: [
        {
          name: "Dragon Setup",
          steps: [
            { uci: "e2e4", auto: true,  paper: "1. e4.", shrimp: "e4.", levy: "e4." },
            { uci: "c7c5", auto: false, paper: "<b>1… c5</b>.", shrimp: "<b>1… c5</b>!", levy: "<b>1… c5</b>!" },
            { uci: "g1f3", auto: true,  paper: "2. Nf3.", shrimp: "Nf3.", levy: "Nf3." },
            { uci: "d7d6", auto: false, paper: "<b>2… d6</b>.", shrimp: "<b>2… d6</b>!", levy: "<b>2… d6</b>!" },
            { uci: "d2d4", auto: true,  paper: "3. d4.", shrimp: "d4.", levy: "d4." },
            { uci: "c5d4", auto: false, paper: "<b>3… cxd4</b>.", shrimp: "<b>3… cxd4</b>!", levy: "<b>3… cxd4</b>!" },
            { uci: "f3d4", auto: true,  paper: "4. Nxd4.", shrimp: "Nxd4.", levy: "Nxd4." },
            { uci: "g8f6", auto: false, paper: "<b>4… Nf6</b> attacking e4.", shrimp: "Poke e4: <b>4… Nf6</b>!", levy: "<b>4… Nf6</b>!" },
            { uci: "b1c3", auto: true,  paper: "5. Nc3. Unleash the Dragon!", shrimp: "RAWR! Fire bishop!", levy: "Time to summon the Dragon!" },
            { uci: "g7g6", auto: false, paper: "<b>5… g6!</b> Preparing Bg7 slicing straight across the board!", shrimp: "<b>5… g6</b>! Dragon breath!", levy: "<b>5… g6!</b> The Sicilian Dragon!" }
          ]
        },
        {
          name: "vs. Alapin (2. c3)",
          steps: [
            { uci: "e2e4", auto: true,  paper: "1. e4.", shrimp: "e4.", levy: "e4." },
            { uci: "c7c5", auto: false, paper: "<b>1… c5</b>.", shrimp: "<b>1… c5</b>!", levy: "<b>1… c5</b>!" },
            { uci: "c2c3", auto: true,  paper: "White plays the anti-Sicilian <b>2. c3</b> (Alapin)! Strike the centre immediately!", shrimp: "Bonk their plan!", levy: "Punish the Alapin right away!" },
            { uci: "d7d5", auto: false, paper: "<b>2… d5!</b> Challenging e4 before White can build d4 cleanly.", shrimp: "<b>2… d5</b>! No free centre!", levy: "<b>2… d5!</b> Instant equality!" }
          ]
        }
      ]
    },
    {
      id: "carokann", cat: "Opening", icon: "🪨", title: "Caro-Kann Defence",
      bio: "Rock-solid structure that frees the light-squared bishop.",
      startFen: null, flip: true,
      steps: [
        { uci: "e2e4", auto: true,  paper: "White starts <b>1. e4</b>. Build an unbreakable centre.", shrimp: "Time for sturdy cardboard walls!", levy: "White plays <b>1. e4</b>—Gotham's favourite defence incoming!" },
        { uci: "c7c6", auto: false, paper: "Play <b>1… c6</b> preparing d5 while keeping your light-squared bishop free!", shrimp: "Cozy prep pawn: <b>1… c6</b>!", levy: "<b>1… c6</b>! The Caro-Kann Defence!" },
        { uci: "d2d4", auto: true,  paper: "Now challenge the centre directly!", shrimp: "Bonk the centre with d5!", levy: "Strike immediately!" },
        { uci: "d7d5", auto: false, paper: "Push <b>2… d5</b> attacking e4.", shrimp: "Push <b>2… d5</b>!", levy: "<b>2… d5</b>!" },
        { uci: "b1c3", auto: true,  paper: "White defends with <b>3. Nc3</b>. Trade cleanly on e4!", shrimp: "Snatch e4!", levy: "Classical Caro! Trade it off!" },
        { uci: "d5e4", auto: false, paper: "Capture <b>3… dxe4</b>.", shrimp: "Nom! <b>3… dxe4</b>!", levy: "<b>3… dxe4</b>!" },
        { uci: "c3e4", auto: true,  paper: "Now bring out your best piece before closing the pawn chain!", shrimp: "Release the laser bishop!", levy: "Classical move—bishop outside the chain!" },
        { uci: "c8f5", auto: false, paper: "Play <b>4… Bf5</b>! Hit <b>Next Line →</b> for Advance &amp; Exchange Caro-Kann!", shrimp: "Laser eyes! Hit Next Line for Advance!", levy: "<b>4… Bf5</b>! Hit Next Line for Advance!" }
      ],
      variations: [
        {
          name: "Advance (3. e5)",
          steps: [
            { uci: "e2e4", auto: true,  paper: "1. e4.", shrimp: "e4.", levy: "e4." },
            { uci: "c7c6", auto: false, paper: "<b>1… c6</b>.", shrimp: "<b>1… c6</b>!", levy: "<b>1… c6</b>!" },
            { uci: "d2d4", auto: true,  paper: "2. d4.", shrimp: "d4.", levy: "d4." },
            { uci: "d7d5", auto: false, paper: "<b>2… d5</b>.", shrimp: "<b>2… d5</b>!", levy: "<b>2… d5</b>!" },
            { uci: "e4e5", auto: true,  paper: "White pushes <b>3. e5</b>. Remember: free the light-squared bishop BEFORE playing e6!", shrimp: "Bishop out FIRST!", levy: "The golden Caro-Kann rule!" },
            { uci: "c8f5", auto: false, paper: "<b>3… Bf5!</b> Then e6 and c5 — textbook Advance Caro-Kann.", shrimp: "<b>3… Bf5</b>! Purr-fect!", levy: "<b>3… Bf5!</b> So clean!" }
          ]
        },
        {
          name: "vs. Alien Gambit",
          steps: [
            { uci: "e2e4", auto: true,  paper: "1. e4.", shrimp: "e4.", levy: "Watch out for Witty Alien!" },
            { uci: "c7c6", auto: false, paper: "<b>1… c6</b>.", shrimp: "<b>1… c6</b>!", levy: "<b>1… c6</b>!" },
            { uci: "d2d4", auto: true,  paper: "2. d4.", shrimp: "d4.", levy: "d4." },
            { uci: "d7d5", auto: false, paper: "<b>2… d5</b>.", shrimp: "<b>2… d5</b>!", levy: "<b>2… d5</b>!" },
            { uci: "b1c3", auto: true,  paper: "3. Nc3.", shrimp: "Nc3.", levy: "Nc3." },
            { uci: "d5e4", auto: false, paper: "<b>3… dxe4</b>.", shrimp: "<b>3… dxe4</b>!", levy: "<b>3… dxe4</b>!" },
            { uci: "c3e4", auto: true,  paper: "4. Nxe4.", shrimp: "Nxe4.", levy: "Nxe4." },
            { uci: "g8f6", auto: false, paper: "<b>4… Nf6</b>.", shrimp: "<b>4… Nf6</b>!", levy: "<b>4… Nf6</b>!" },
            { uci: "e4g5", auto: true,  paper: "Uh oh — <b>5. Ng5!</b> (The Alien Gambit!) Don't play h6 blindly — kick the knight carefully or play h6 + ACCEPT Nxf7?", shrimp: "Alien alert!", levy: "STAY CALM against the Alien Gambit!" },
            { uci: "h7h6", auto: false, paper: "Play <b>5… h6</b> — then meet <b>6. Nxf7 Kxf7</b> calmly (stay safe &amp; up a piece)!", shrimp: "Shoo alien: <b>5… h6</b>!", levy: "<b>5… h6</b>! Test their nerve!" }
          ]
        }
      ]
    },
    {
      id: "ruylopez", cat: "Opening", icon: "🇪🇸", title: "Ruy Lopez (Spanish)",
      bio: "Timeless grandmaster opening pressuring the e5 knight.",
      startFen: null, flip: false,
      steps: [
        { uci: "e2e4", auto: false, paper: "Open with <b>1. e4</b>.", shrimp: "Classic start: <b>1. e4</b>!", levy: "<b>1. e4</b>—Spanish time!" },
        { uci: "e7e5", auto: true,  paper: "Black plays <b>1… e5</b>. Hit e5 directly!", shrimp: "Bring the horse!", levy: "Nf3!" },
        { uci: "g1f3", auto: false, paper: "Develop <b>2. Nf3</b> attacking e5.", shrimp: "Poke e5: <b>2. Nf3</b>!", levy: "<b>2. Nf3</b>!" },
        { uci: "b8c6", auto: true,  paper: "Now put pressure on the defender itself!", shrimp: "Go poke the horse guarding e5!", levy: "Bring out the Ruy Lopez!" },
        { uci: "f1b5", auto: false, paper: "Play <b>3. Bb5</b>—the Ruy Lopez! Pressure c6 and indirectly e5.", shrimp: "Pin-ish vibes: <b>3. Bb5</b>!", levy: "<b>3. Bb5</b>! The Ruy Lopez!" },
        { uci: "a7a6", auto: true,  paper: "Black kicks the bishop with <b>3… a6</b>. Keep the tension!", shrimp: "Scoot back one square—keep staring!", levy: "Morphy Defence! Slide back to a4!" },
        { uci: "b5a4", auto: false, paper: "Retreat to <b>4. Ba4</b>! Hit <b>Next Line →</b> for the Exchange Variation!", shrimp: "Still stalking! Hit Next Line!", levy: "<b>4. Ba4</b>! Hit Next Line for Exchange!" }
      ],
      variations: [
        {
          name: "Exchange (4. Bxc6)",
          steps: [
            { uci: "e2e4", auto: false, paper: "<b>1. e4</b>.", shrimp: "<b>1. e4</b>!", levy: "<b>1. e4</b>!" },
            { uci: "e7e5", auto: true,  paper: "1… e5.", shrimp: "e5.", levy: "e5." },
            { uci: "g1f3", auto: false, paper: "<b>2. Nf3</b>.", shrimp: "<b>2. Nf3</b>!", levy: "<b>2. Nf3</b>!" },
            { uci: "b8c6", auto: true,  paper: "2… Nc6.", shrimp: "Nc6.", levy: "Nc6." },
            { uci: "f1b5", auto: false, paper: "<b>3. Bb5</b>.", shrimp: "<b>3. Bb5</b>!", levy: "<b>3. Bb5</b>!" },
            { uci: "a7a6", auto: true,  paper: "3… a6 — try doubling Black's pawns immediately!", shrimp: "CHOMP the horse!", levy: "Bobby Fischer's Exchange Lopez!" },
            { uci: "b5c6", auto: false, paper: "<b>4. Bxc6!</b> Gives Black doubled c-pawns and an endgame target for life.", shrimp: "<b>4. Bxc6</b>! Crunch!", levy: "<b>4. Bxc6!</b> Classic Exchange Variation!" }
          ]
        }
      ]
    },
    {
      id: "french", cat: "Opening", icon: "🇫🇷", title: "French Defence (Advance)",
      bio: "Fight back against White's pawn chain with … c5.",
      startFen: null, flip: true,
      steps: [
        { uci: "e2e4", auto: true,  paper: "White plays <b>1. e4</b>.", shrimp: "Let's try croissant chess!", levy: "<b>1. e4</b>—French Defence time!" },
        { uci: "e7e6", auto: false, paper: "Play <b>1… e6</b> preparing a rock-solid d5 push.", shrimp: "Tiny shield: <b>1… e6</b>!", levy: "<b>1… e6</b>!" },
        { uci: "d2d4", auto: true,  paper: "Strike immediately with <b>2… d5</b>.", shrimp: "Challenge the middle!", levy: "Hit the centre!" },
        { uci: "d7d5", auto: false, paper: "Push <b>2… d5</b> contesting e4.", shrimp: "Boop e4: <b>2… d5</b>!", levy: "<b>2… d5</b>!" },
        { uci: "e4e5", auto: true,  paper: "White clamps down with <b>3. e5</b>. Always attack the base of the pawn chain!", shrimp: "Scratch the bottom of the chain!", levy: "Attack d4 IMMEDIATELY!" },
        { uci: "c7c5", auto: false, paper: "Play <b>3… c5</b>! Hit <b>Next Line →</b> for Winawer / Classical French!", shrimp: "Chomp d4! Hit Next Line!", levy: "<b>3… c5</b>! Hit Next Line for Exchange!" }
      ],
      variations: [
        {
          name: "Exchange (3. exd5)",
          steps: [
            { uci: "e2e4", auto: true,  paper: "1. e4.", shrimp: "e4.", levy: "e4." },
            { uci: "e7e6", auto: false, paper: "<b>1… e6</b>.", shrimp: "<b>1… e6</b>!", levy: "<b>1… e6</b>!" },
            { uci: "d2d4", auto: true,  paper: "2. d4.", shrimp: "d4.", levy: "d4." },
            { uci: "d7d5", auto: false, paper: "<b>2… d5</b>.", shrimp: "<b>2… d5</b>!", levy: "<b>2… d5</b>!" },
            { uci: "e4d5", auto: true,  paper: "White trades with <b>3. exd5</b>! Recapture cleanly — your c8 bishop is now completely free!", shrimp: "Free bishop day!", levy: "Easy equality!" },
            { uci: "e6d5", auto: false, paper: "<b>3… exd5!</b> Symmetrical structure, open e-file, and zero bad French bishop!", shrimp: "<b>3… exd5</b>! Croissant secured!", levy: "<b>3… exd5</b>! Completely fine for Black!" }
          ]
        }
      ]
    },
    {
      id: "stafford", cat: "Opening", icon: "☠️", title: "Stafford Gambit Trap",
      bio: "Dangerous blitz gambit punishing greedy Bg5 players.",
      startFen: null, flip: true,
      steps: [
        { uci: "e2e4", auto: true,  paper: "Entering the Petrov / Stafford setup.", shrimp: "Evil goblin trap loading…", levy: "OH YES—Stafford Gambit time!" },
        { uci: "e7e5", auto: true,  paper: "1… e5.", shrimp: "Step 1!", levy: "e5." },
        { uci: "g1f3", auto: true,  paper: "2. Nf3.", shrimp: "Step 2!", levy: "Nf3." },
        { uci: "g8f6", auto: false, paper: "Play <b>2… Nf6</b> (Petrov's Defence).", shrimp: "Jump out: <b>2… Nf6</b>!", levy: "<b>2… Nf6</b>!" },
        { uci: "f3e5", auto: true,  paper: "White grabs e5. Offer the Stafford!", shrimp: "Offer the poison pawn!", levy: "Release the Stafford!" },
        { uci: "b8c6", auto: false, paper: "Play <b>3… Nc6</b>—the Stafford Gambit!", shrimp: "<b>3… Nc6</b>! Trap armed!", levy: "<b>3… Nc6</b>! THE STAFFORD GAMBIT!" },
        { uci: "e5c6", auto: true,  paper: "Recapture toward the centre opening both bishops and the queen!", shrimp: "Open the cat door!", levy: "Recapture dxc6!" },
        { uci: "d7c6", auto: false, paper: "<b>4… dxc6</b> unleashes the dark-squared bishop and queen.", shrimp: "Both lasers online: <b>4… dxc6</b>!", levy: "<b>4… dxc6</b>!" },
        { uci: "d2d3", auto: true,  paper: "White defends e4 passively with <b>5. d3</b>. Target f2!", shrimp: "Stare right at f2!", levy: "Aim the bishop straight at f2!" },
        { uci: "f8c5", auto: false, paper: "Play <b>5… Bc5</b> aiming straight at the weak f2 pawn.", shrimp: "<b>5… Bc5</b>! Sneaky claws!", levy: "<b>5… Bc5</b>!" },
        { uci: "c1g5", auto: true,  paper: "White falls for <b>6. Bg5??</b> thinking the f6 knight is pinned to the queen! Spring it!", shrimp: "THEY FELL FOR IT!! EAT e4!", levy: "OH NO MY QUEEN—UNLEASH <b>6… Nxe4!!</b>" },
        { uci: "f6e4", auto: false, paper: "BOOM! <b>6… Nxe4</b>! Hit <b>Next Line →</b> for the queen-sac mate vs 7. Bxd8!", shrimp: "MEOW-TRAPPED!! Hit Next Line for mate!", levy: "<b>6… Nxe4</b>! Hit Next Line for the mate!" }
      ],
      variations: [
        {
          name: "Queen Sac Mate (7. Bxd8)",
          steps: [
            { uci: "e2e4", auto: true,  paper: "1. e4.", shrimp: "e4.", levy: "e4." },
            { uci: "e7e5", auto: true,  paper: "1… e5.", shrimp: "e5.", levy: "e5." },
            { uci: "g1f3", auto: true,  paper: "2. Nf3.", shrimp: "Nf3.", levy: "Nf3." },
            { uci: "g8f6", auto: true,  paper: "2… Nf6.", shrimp: "Nf6.", levy: "Nf6." },
            { uci: "f3e5", auto: true,  paper: "3. Nxe5.", shrimp: "Nxe5.", levy: "Nxe5." },
            { uci: "b8c6", auto: true,  paper: "3… Nc6.", shrimp: "Nc6.", levy: "Nc6." },
            { uci: "e5c6", auto: true,  paper: "4. Nxc6.", shrimp: "Nxc6.", levy: "Nxc6." },
            { uci: "d7c6", auto: true,  paper: "4… dxc6.", shrimp: "dxc6.", levy: "dxc6." },
            { uci: "d2d3", auto: true,  paper: "5. d3.", shrimp: "d3.", levy: "d3." },
            { uci: "f8c5", auto: true,  paper: "5… Bc5.", shrimp: "Bc5.", levy: "Bc5." },
            { uci: "c1g5", auto: true,  paper: "6. Bg5??", shrimp: "Bg5??", levy: "Bg5??" },
            { uci: "f6e4", auto: false, paper: "<b>6… Nxe4!</b>", shrimp: "<b>6… Nxe4!</b>", levy: "<b>6… Nxe4!!</b>" },
            { uci: "g5d8", auto: true,  paper: "Greedy White takes <b>7. Bxd8??</b> — punish immediately!", shrimp: "CHECKMATE IN 2!!", levy: "OH NO MY QUEEN — FINISH THEM!" },
            { uci: "c5f2", auto: false, paper: "<b>7… Bxf2+!</b>", shrimp: "<b>7… Bxf2+!</b>", levy: "<b>7… Bxf2+!!</b>" },
            { uci: "e1e2", auto: true,  paper: "8. Ke2 is forced! Mate in 1!", shrimp: "BONK!", levy: "DELIVER IT!" },
            { uci: "c8g4", auto: false, paper: "<b>8… Bg4#</b>!! One of the nastiest traps in blitz history!", shrimp: "<b>8… Bg4#</b>!! MEOW-MATE!", levy: "<b>8… Bg4#</b>!! STAFFORD SPECIAL!!" }
          ]
        }
      ]
    },
    {
      id: "aliengambit", cat: "Opening", icon: "👽", title: "Alien Gambit (Witty Alien)",
      bio: "Sacrifice the knight on f7 against the Caro-Kann for pure cosmic chaos!",
      startFen: null, flip: false,
      steps: [
        { uci: "e2e4", auto: false, paper: "Open with <b>1. e4</b> — hunting for a Caro-Kann victim!", shrimp: "Alien beam charging: <b>1. e4</b>!", levy: "<b>1. e4</b> — praying they play the Caro-Kann!" },
        { uci: "c7c6", auto: true,  paper: "Black plays <b>1… c6</b>! Lock on target!", shrimp: "Target acquired!", levy: "OH THEY PLAYED THE CARO-KANN!" },
        { uci: "d2d4", auto: false, paper: "Claim the centre with <b>2. d4</b>.", shrimp: "March forward: <b>2. d4</b>!", levy: "<b>2. d4</b>!" },
        { uci: "d7d5", auto: true,  paper: "2… d5 — defend e4 with Nc3!", shrimp: "Horse up!", levy: "Classical Nc3!" },
        { uci: "b1c3", auto: false, paper: "Play <b>3. Nc3</b>.", shrimp: "<b>3. Nc3</b>!", levy: "<b>3. Nc3</b>!" },
        { uci: "d5e4", auto: true,  paper: "3… dxe4 — recapture cleanly!", shrimp: "Chomp e4!", levy: "Take it back!" },
        { uci: "c3e4", auto: false, paper: "Play <b>4. Nxe4</b>.", shrimp: "Nom: <b>4. Nxe4</b>!", levy: "<b>4. Nxe4</b>!" },
        { uci: "g8f6", auto: true,  paper: "4… Nf6! Skip Nxf6+ — launch the <b>Alien Gambit</b>!", shrimp: "OHH TIME FOR SPACE CHAOS!", levy: "DON'T TAKE ON f6 — PLAY <b>5. Ng5!!</b>" },
        { uci: "e4g5", auto: false, paper: "Play <b>5. Ng5!</b> eyeballing f7 from outer space!", shrimp: "UFO parked on g5: <b>5. Ng5</b>!", levy: "<b>5. Ng5!!</b> Setting up pure disrespect!" },
        { uci: "h7h6", auto: true,  paper: "Black kicks the knight with <b>5… h6?</b> — BRILLIANT COZ I SAID SO!", shrimp: "SAC THE HORSE!!", levy: "OH NO MY KNIGHT — UNLEASH <b>6. Nxf7!!</b>" },
        { uci: "g5f7", auto: false, paper: "<b>6. Nxf7!!</b> The Alien Gambit! Rip open the king and fork Q + R!", shrimp: "ABDUCTED!! <b>6. Nxf7</b>!", levy: "<b>6. Nxf7!!</b> THE ALIEN GAMBIT!!" },
        { uci: "e8f7", auto: true,  paper: "7. Nf3 follows — massive attack, Bc4/Qd3/Ne5 coming! Hit <b>Next Line →</b> for more!", shrimp: "King trapped outside! Hit Next Line!", levy: "King stuck in the open! Hit Next Line!" },
        { uci: "g1f3", auto: false, paper: "Play <b>7. Nf3!</b> preparing Ne5+ &amp; Bc4! Brilliant coz I said so! 👽", shrimp: "<b>7. Nf3</b>! Aliens win!", levy: "<b>7. Nf3!</b> Pure Witty Alien terror!" }
      ],
      variations: [
        {
          name: "vs. 4… Nd7",
          steps: [
            { uci: "e2e4", auto: false, paper: "<b>1. e4</b>.", shrimp: "<b>1. e4</b>!", levy: "<b>1. e4</b>!" },
            { uci: "c7c6", auto: true,  paper: "1… c6.", shrimp: "c6.", levy: "c6." },
            { uci: "d2d4", auto: false, paper: "<b>2. d4</b>.", shrimp: "<b>2. d4</b>!", levy: "<b>2. d4</b>!" },
            { uci: "d7d5", auto: true,  paper: "2… d5.", shrimp: "d5.", levy: "d5." },
            { uci: "b1c3", auto: false, paper: "<b>3. Nc3</b>.", shrimp: "<b>3. Nc3</b>!", levy: "<b>3. Nc3</b>!" },
            { uci: "d5e4", auto: true,  paper: "3… dxe4.", shrimp: "dxe4.", levy: "dxe4." },
            { uci: "c3e4", auto: false, paper: "<b>4. Nxe4</b>.", shrimp: "<b>4. Nxe4</b>!", levy: "<b>4. Nxe4</b>!" },
            { uci: "b8d7", auto: true,  paper: "Black avoids Nf6 with <b>4… Nd7</b> (Karpov). Still go <b>Ng5</b>!", shrimp: "Same UFO square!", levy: "Doesn't matter — STILL <b>5. Ng5!</b>" },
            { uci: "e4g5", auto: false, paper: "<b>5. Ng5!</b> Threatening Ne6 (trapping the queen!) and Nxf7!", shrimp: "<b>5. Ng5</b>! Queen trap armed!", levy: "<b>5. Ng5!</b> Threatening Ne6!!" },
            { uci: "g8f6", auto: true,  paper: "Black plays <b>5… Ngf6</b> — go straight for Bc4 or Bd3!", shrimp: "Fire the bishop!", levy: "Keep piling straight onto f7!" },
            { uci: "f1c4", auto: false, paper: "<b>6. Bc4!</b> Attacking f7 immediately — if e6, Black's position feels cramped &amp; spicy!", shrimp: "LASER ON f7: <b>6. Bc4</b>!", levy: "<b>6. Bc4!</b> Alien energy at 100%!" }
          ]
        },
        {
          name: "vs. 5… h6 6. Nxf7 Qd5?",
          steps: [
            { uci: "e2e4", auto: false, paper: "<b>1. e4</b>.", shrimp: "<b>1. e4</b>!", levy: "<b>1. e4</b>!" },
            { uci: "c7c6", auto: true,  paper: "1… c6.", shrimp: "c6.", levy: "c6." },
            { uci: "d2d4", auto: false, paper: "<b>2. d4</b>.", shrimp: "<b>2. d4</b>!", levy: "<b>2. d4</b>!" },
            { uci: "d7d5", auto: true,  paper: "2… d5.", shrimp: "d5.", levy: "d5." },
            { uci: "b1c3", auto: false, paper: "<b>3. Nc3</b>.", shrimp: "<b>3. Nc3</b>!", levy: "<b>3. Nc3</b>!" },
            { uci: "d5e4", auto: true,  paper: "3… dxe4.", shrimp: "dxe4.", levy: "dxe4." },
            { uci: "c3e4", auto: false, paper: "<b>4. Nxe4</b>.", shrimp: "<b>4. Nxe4</b>!", levy: "<b>4. Nxe4</b>!" },
            { uci: "g8f6", auto: true,  paper: "4… Nf6.", shrimp: "Nf6.", levy: "Nf6." },
            { uci: "e4g5", auto: false, paper: "<b>5. Ng5!</b>", shrimp: "<b>5. Ng5</b>!", levy: "<b>5. Ng5!</b>" },
            { uci: "h7h6", auto: true,  paper: "5… h6.", shrimp: "h6.", levy: "h6." },
            { uci: "g5f7", auto: false, paper: "<b>6. Nxf7!</b>", shrimp: "<b>6. Nxf7</b>!", levy: "<b>6. Nxf7!!</b>" },
            { uci: "d8d5", auto: true,  paper: "Black refuses the knight and tries <b>6… Qd5?</b> — just grab the rook on h8!", shrimp: "FREE ROOK!!", levy: "Free rook AND attack!" },
            { uci: "f7h8", auto: false, paper: "<b>7. Nxh8</b> — up a full exchange + pawn with a raging king attack! 👽", shrimp: "YOINK!! <b>7. Nxh8</b>!", levy: "<b>7. Nxh8!</b> Free rook from Mars!" }
          ]
        }
      ]
    },
    {
      id: "scholars", cat: "Core Tactics", icon: "🎓", title: "Scholar's Mate Trap",
      bio: "The classic 4-move mate—learn it so you spot and stop it.",
      startFen: null, flip: false,
      steps: [
        { uci: "e2e4", auto: false, paper: "Open with <b>1. e4</b>.", shrimp: "Step 1: <b>1. e4</b>!", levy: "<b>1. e4</b>!" },
        { uci: "e7e5", auto: true,  paper: "Black mirrors <b>1… e5</b>. Aim at f7!", shrimp: "Release the early queen!", levy: "Bring out the Wayward Queen!" },
        { uci: "d1h5", auto: false, paper: "Play <b>2. Qh5</b> targeting e5 and f7.", shrimp: "Zoom! <b>2. Qh5</b>!", levy: "<b>2. Qh5</b>!" },
        { uci: "b8c6", auto: true,  paper: "Black defends e5 with <b>2… Nc6</b>. Add the bishop!", shrimp: "Add laser bishop!", levy: "Add the sniper bishop!" },
        { uci: "f1c4", auto: false, paper: "Play <b>3. Bc4</b> doubling directly on f7.", shrimp: "<b>3. Bc4</b>! Trap set!", levy: "<b>3. Bc4</b> threatening mate in 1!" },
        { uci: "g8f6", auto: true,  paper: "Black overlooks the threat with <b>3… Nf6??</b>. Finish it!", shrimp: "POUNCE ON f7!!", levy: "THEY BLUNDERED! END IT!" },
        { uci: "h5f7", auto: false, paper: "<b>4. Qxf7#</b>! Scholar's Mate—always guard f7!", shrimp: "CHOMP! <b>4. Qxf7#</b>! (Sorry Guest-2895!)", levy: "<b>4. Qxf7#</b>! Scholar's Mate!" }
      ]
    },
    {
      id: "fools", cat: "Core Tactics", icon: "🤡", title: "Fool's Mate (2 Moves)",
      bio: "The fastest possible checkmate in chess history.",
      startFen: null, flip: true,
      steps: [
        { uci: "f2f3", auto: true,  paper: "White weakens the e1-h4 diagonal with <b>1. f3</b>.", shrimp: "Uh oh, they opened the window!", levy: "<b>1. f3?!</b>—already suspicious!" },
        { uci: "e7e5", auto: false, paper: "Open your queen diagonal with <b>1… e5</b>.", shrimp: "Push <b>1… e5</b>!", levy: "<b>1… e5</b> opening the diagonal!" },
        { uci: "g2g4", auto: true,  paper: "White blunders catastrophically with <b>2. g4??</b>!", shrimp: "OHH FREE KING!!", levy: "<b>2. g4??</b>! INSTANT CHECKMATE!" },
        { uci: "d8h4", auto: false, paper: "Deliver <b>2… Qh4#</b>! Fastest checkmate in chess!", shrimp: "MEOW! <b>2… Qh4#</b> in two moves!", levy: "<b>2… Qh4#</b>! Fool's Mate!" }
      ]
    },
    {
      id: "corridor", cat: "Core Tactics", icon: "🧱", title: "Double Rook Corridor",
      bio: "Overload the back rank using two rooks on one file.",
      startFen: "5rk1/5ppp/8/8/8/8/R4PPP/R5K1 w - - 0 1", flip: false,
      steps: [
        { uci: "a2a8", auto: false, paper: "Strike first with <b>1. Ra8</b> threatening the rook and back rank!", shrimp: "Send rook #1!", levy: "<b>1. Ra8!</b> Overloading the 8th rank!" },
        { uci: "f8a8", auto: true,  paper: "Black takes <b>1… Rxa8</b>. Follow straight through!", shrimp: "Now rook #2!", levy: "Recapture with mate!" },
        { uci: "a1a8", auto: false, paper: "Checkmate! <b>2. Rxa8#</b>—textbook doubled-rook finish.", shrimp: "CHOMP! <b>2. Rxa8#</b>!", levy: "<b>2. Rxa8#</b>! Corridor mate!" }
      ]
    },
    {
      id: "qcorridor", cat: "Core Tactics", icon: "💥", title: "Classic Back-Rank Sac",
      bio: "Queen sacrifice on e8 clears the path for your rook.",
      startFen: "3r2k1/5ppp/8/8/8/4Q3/5PPP/4R1K1 w - - 0 1", flip: false,
      steps: [
        { uci: "e3e8", auto: false, paper: "Deflect the d8 rook with <b>1. Qe8+</b>!", shrimp: "Throw the big cat on e8!", levy: "HE SACRIFICED… THE QUEEEEN! <b>1. Qe8+</b>!" },
        { uci: "d8e8", auto: true,  paper: "Forced <b>1… Rxe8</b>. Finish it!", shrimp: "BOOP! Take 'em!", levy: "Deliver the mate!" },
        { uci: "e1e8", auto: false, paper: "Checkmate! <b>2. Rxe8#</b>.", shrimp: "Purr-fect <b>2. Rxe8#</b>!", levy: "<b>2. Rxe8#</b>! Classic!" }
      ]
    },
    {
      id: "promochk", cat: "Endgames", icon: "📣", title: "Promote with Check",
      bio: "Promote right into check to steal tempo in the endgame.",
      startFen: "6k1/5P2/6K1/8/8/8/8/8 w - - 0 1", flip: false,
      steps: [
        { uci: "f7f8q", auto: false, paper: "Push to f8 and promote straight into check (<b>f8=Q+</b>)!", shrimp: "Giant queen shout: <b>f8=Q+</b>!", levy: "<b>f8=Q+</b>! Promoting with check!" }
      ]
    },
    {
      id: "ladder_l", cat: "Endgames", icon: "🪜", title: "Rook Corner Finish",
      bio: "Use your king to trap theirs, then swing the rook home.",
      startFen: "k7/8/1K6/8/8/8/8/7R w - - 0 1", flip: false,
      steps: [
        { uci: "h1h8", auto: false, paper: "Your king seals b7 and a7—finish with <b>Rh8#</b>!", shrimp: "Slide across and bonk: <b>Rh8#</b>!", levy: "<b>Rh8#</b>! Clean ladder finish!" }
      ]
    },
    {
      id: "qback_l", cat: "Endgames", icon: "♛", title: "Back-Rank Queen Mate",
      bio: "Punish a king trapped behind three unmoved pawns.",
      startFen: "6k1/5ppp/8/8/8/8/5PPP/3Q2K1 w - - 0 1", flip: false,
      steps: [
        { uci: "d1d8", auto: false, paper: "Always create an escape pawn ('luft')—here Black didn't, so <b>Qd8#</b> ends it!", shrimp: "Shut the door: <b>Qd8#</b>!", levy: "<b>Qd8#</b>! Make luft, people!" }
      ]
    }
  ];
  if (window.PaperChessOpenings?.buildExtraOpeningLessons) {
    const extraLessons = window.PaperChessOpenings.buildExtraOpeningLessons({
      createStartState,
      generateLegalMoves,
      applyMoveFast,
      moveToSan,
      existingIds: LESSONS.map(l => l.id)
    });
    for (const l of extraLessons) LESSONS.push(l);
  }

  const LearnApp = (() => {
    const STORE = "paperchess_lessons_v1";
    let doneIds = [];
    try { doneIds = JSON.parse(localStorage.getItem(STORE) || "[]") || []; } catch {}

    let initialized = false;
    let curLesson = LESSONS[0];
    let varIdx = 0;
    let stepIdx = 0;
    function getLessonLines(lesson = curLesson) {
      return [{ name: "Main Line", steps: lesson.steps }, ...(lesson.variations || [])];
    }
    function getCurSteps() {
      const lines = getLessonLines(curLesson);
      return (lines[varIdx] || lines[0]).steps;
    }
    function renderVarBar() {
      const bar = document.getElementById("lnVarBar");
      if (!bar) return;
      if (vsCoachActive || trainerActive || mistakesActive) { bar.style.display = "none"; return; }
      const lines = getLessonLines(curLesson);
      if (lines.length <= 1) { bar.style.display = "none"; bar.innerHTML = ""; return; }
      bar.style.display = "flex";
      bar.innerHTML = lines.map((ln, i) =>
        `<button type="button" class="pz-chip${i === varIdx ? " active" : ""}" data-lnvar="${i}">${i === 0 ? "★ " : ""}${ln.name}</button>`
      ).join("");
      bar.querySelectorAll("[data-lnvar]").forEach(btn => {
        btn.addEventListener("click", () => loadLesson(curLesson.id, Number(btn.dataset.lnvar)));
      });
    }
    let lessonToken = 0;
    let state = createStartState();
    let flipped = false;
    let selectedSq = null;
    let legalForSelected = [];
    let dragInfo = null;
    let sqEls = [];
    let fxTimers = [];
    let annots = null;
    let playedSans = [];
    // Opening Trainer state (reuses all 96 ECO-tagged openings in BOOK_LINES!)
    const TR_STORE = "paperchess_trainer_v1";
    let trMastered = [];
    try { trMastered = JSON.parse(localStorage.getItem(TR_STORE) || "[]") || []; } catch {}
    let trainerActive = false;
    let trSide = "w"; // "w" | "b"
    let trOpening = null;
    let trStep = 0;
    let trStreak = 0;
    let trRight = 0;
    let trWrong = 0;
    let trHadMiss = false;
    // Learn from your Mistakes (FREE Blunder Shield)
    const MISTAKES_STORE = "paperchess_mistakes_v1";
    let mistakes = [];
    try { mistakes = JSON.parse(localStorage.getItem(MISTAKES_STORE) || "[]") || []; } catch {}
    let mistakesActive = false;
    let msFilter = "all";
    let curMistake = null;
    let msSolvedCur = false;
    let msShowPlayed = true;
    // Vs. Coach state (plays against whichever coach you picked in Analyze / Settings!)
    const VC_DIFFS = {
      easy:   { label: "Easy",   elo: 600,  sfDepth: 2, jsDepth: 1, randomChance: 0.32, blunderCp: 420 },
      normal: { label: "Normal", elo: 1100, sfDepth: 4, jsDepth: 1, randomChance: 0.08, blunderCp: 160 },
      hard:   { label: "Hard",   elo: 1800, sfDepth: 7, jsDepth: 2, randomChance: 0,    blunderCp: 55 },
      boss:   { label: "Boss",   elo: 2600, sfDepth: 10, jsDepth: 2, randomChance: 0,   blunderCp: 10 }
    };
    const { VS_COACH_LINES } = window.PaperChessLines;
    let vsCoachActive = false;
    let vcDiff = "normal";
    let vcSide = "w";
    let vcHistory = []; // [{ move, san, prevState, nextState }]
    let vcThinking = false;
    let vcGameOver = false;
    let vcResult = "*";
    let vcTok = 0;
    let vcEvalWhite = 15;
    let vcIsMate = false;
    let vcMateIn = null;
    let vcEvalSeq = 0;

    function updateVcEvalBar(evalW = vcEvalWhite, isM = vcIsMate, mIn = vcMateIn) {
      const bar = document.getElementById("lnEvalBar");
      if (!bar) return;
      bar.style.display = vsCoachActive ? "flex" : "none";
      if (!vsCoachActive) return;
      bar.classList.toggle("flipped", flipped);
      const clamped = Math.max(-1000, Math.min(1000, evalW));
      const pct = isM ? (evalW >= 0 ? 100 : 0) : 50 + 50 * Math.tanh(clamped / 360);
      document.getElementById("lnEvalFill").style.height = `${pct.toFixed(1)}%`;
      const label = formatEval(evalW, isM, mIn);
      const topEl = document.getElementById("lnEvalTop");
      const botEl = document.getElementById("lnEvalBot");
      if (evalW >= 0) {
        botEl.textContent = label;
        botEl.style.color = flipped ? "#f5f6f7" : "#111316";
        topEl.textContent = "";
      } else {
        topEl.textContent = label;
        topEl.style.color = flipped ? "#111316" : "#f5f6f7";
        botEl.textContent = "";
      }
    }

    function showVcCompactBadge(r, c, key) {
      const b = BADGES[key]; if (!b) return;
      fxEl.querySelectorAll(".sq-badge, .special-fx, .compact-badge").forEach(n => n.remove());
      if (b.special) {
        playFx(r, c, key);
        return;
      }
      const [vr, vc] = rcToVis(r, c);
      const el = document.createElement("div");
      el.className = "sq-badge pop-in";
      el.style.background = b.color;
      el.style.color = b.darkText ? "#111316" : "#ffffff";
      el.style.width = "4.75%";
      el.style.height = "4.75%";
      el.style.left = `${Math.min(vc * 12.5 + 8.6, 94.7)}%`;
      el.style.top = `${Math.max(vr * 12.5 - 0.9, 0.45)}%`;
      el.innerHTML = badgeInnerHtml(key);
      fxEl.appendChild(el);
    }

    function renderVcMoveList() {
      const ml = document.getElementById("vcMoveList");
      if (!ml) return;
      if (!vcHistory.length) { ml.textContent = "Your move! Play on the board."; return; }
      const rows = [];
      for (let i = 0; i < vcHistory.length; i += 2) {
        const w = vcHistory[i];
        const b = vcHistory[i + 1];
        const cell = item => {
          if (!item) return `<span></span>`;
          const bd = item.badge ? BADGES[item.badge] : null;
          const bHtml = bd
            ? `<span class="vc-mv-badge${bd.darkText ? " dark-txt" : ""}" style="background:${bd.color}" title="${bd.label}">${badgeInnerHtml(item.badge)}</span>`
            : `<span class="vc-mv-badge" style="background:rgba(255,255,255,.08);color:var(--text-muted)">·</span>`;
          return `<span class="vc-mv-cell">${item.san}${bHtml}</span>`;
        };
        rows.push(`<div class="vc-mv-row"><span class="vc-mv-num">${i / 2 + 1}.</span>${cell(w)}${cell(b)}</div>`);
      }
      ml.innerHTML = rows.join("");
      ml.scrollTop = ml.scrollHeight;
    }

    async function evaluateVcMove(entry, prevEvalW, isCoach) {
      const seq = ++vcEvalSeq;
      const mover = entry.prevState.turn;
      const legal = generateLegalMoves(entry.prevState);
      const playedUci = moveToUci(entry.move);
      let bestUci = playedUci, bestEvalTurn = 0, secondEvalTurn = -30000;
      let playedEvalTurn = 0, isMate = false, mateIn = null;

      if (entry.san.endsWith("#")) {
        playedEvalTurn = 29999; bestEvalTurn = 29999; isMate = true; mateIn = 1;
      } else if (EngineHub.isWasmReady()) {
        try {
          const prevRes = await EngineHub.searchPosition(stateToFen(entry.prevState), 7, Math.min(2, legal.length));
          if (prevRes?.pvs?.length) {
            bestUci = prevRes.pvs[0].moveUci || prevRes.bestUci;
            bestEvalTurn = prevRes.pvs[0].scoreCp;
            if (prevRes.pvs[1]) secondEvalTurn = prevRes.pvs[1].scoreCp;
          }
          if (playedUci === bestUci) {
            playedEvalTurn = bestEvalTurn;
            if (prevRes?.pvs?.[0]?.mate != null) { isMate = true; mateIn = Math.abs(prevRes.pvs[0].mate); }
          } else {
            const afterRes = await EngineHub.searchPosition(stateToFen(entry.nextState), 7, 1);
            if (afterRes?.pvs?.length) {
              playedEvalTurn = -afterRes.pvs[0].scoreCp;
              if (afterRes.pvs[0].mate != null) { isMate = true; mateIn = Math.abs(afterRes.pvs[0].mate); }
            } else {
              playedEvalTurn = -negamax(entry.nextState, 1, -30000, 30000, 1);
            }
          }
        } catch {
          bestEvalTurn = scoreFromWhite(prevEvalW, mover);
          playedEvalTurn = -negamax(entry.nextState, 1, -30000, 30000, 1);
        }
      } else {
        bestEvalTurn = scoreFromWhite(prevEvalW, mover);
        playedEvalTurn = -negamax(entry.nextState, 1, -30000, 30000, 1);
      }

      if (!vsCoachActive || !vcHistory.includes(entry)) return;
      const evalW = scoreFromWhite(playedEvalTurn, mover);
      const lossCp = Math.max(0, bestEvalTurn - playedEvalTurn);
      const isBest = playedUci === bestUci || playedEvalTurn >= bestEvalTurn - 5;
      const gap2 = bestEvalTurn - secondEvalTurn;

      // Sacrifice check for live !! Brilliant
      let isSac = false;
      const oppRep = generateLegalMoves(entry.nextState);
      for (const rm of oppRep) {
        if (!rm.captured || rm.captured.toLowerCase() === "k" || rm.captured.toLowerCase() === "p") continue;
        const vv = VAL[rm.captured.toLowerCase()] || 0;
        const av = VAL[rm.piece.toLowerCase()] || 0;
        const def = isSquareAttacked(entry.nextState.board, rm.tr, rm.tc, mover);
        if (vv >= 300 && (def ? vv - av : vv) >= 180) { isSac = true; break; }
      }

      let badge = "good";
      if (legal.length === 1 && !entry.san.endsWith("#")) badge = "forced";
      else if (entry.san.endsWith("#")) badge = "best";
      else if (isSac && (playedEvalTurn >= 30 || (isMate && playedEvalTurn > 0)) && (isBest || lossCp <= 65)) badge = "brilliant";
      else if (isBest && gap2 >= 160 && playedEvalTurn >= 80) badge = "great";
      else if (isBest || lossCp <= 5) badge = "best";
      else if (lossCp <= 20) badge = "excellent";
      else if (lossCp <= 35) badge = "good";
      else if (lossCp <= 65) badge = "okay";
      else if (lossCp <= 105) badge = "inaccuracy";
      else if (lossCp <= 200) badge = "mistake";
      else badge = "blunder";

      entry.badge = badge;
      entry.evalWhite = evalW;
      entry.isMate = isMate;
      entry.mateIn = mateIn;
      const bestMv = uciToMove(legal, bestUci);
      entry.bestMoveSan = bestMv ? moveToSan(entry.prevState, bestMv, legal) : entry.san;

      if (seq === vcEvalSeq) {
        vcEvalWhite = evalW; vcIsMate = isMate; vcMateIn = mateIn;
        updateVcEvalBar(evalW, isMate, mateIn);
        if (vcHistory[vcHistory.length - 1] === entry) {
          showVcCompactBadge(entry.move.tr, entry.move.tc, badge);
        }
      }
      renderVcMoveList();

      // Speak a live badge reaction for the player's move (concise + animated!)
      if (!isCoach && !vcGameOver && vcHistory.includes(entry)) {
        const bd = BADGES[badge];
        const evTxt = formatEval(evalW, isMate, mateIn);
        if (badge === "brilliant") coachSpeak(`<b>${bd.symbol} ${entry.san}</b> — BRILLIANT!! (${evTxt})`);
        else if (badge === "forced") coachSpeak(`<b>→ ${entry.san}</b> — Forced! Only legal move.`);
        else if (badge === "great") coachSpeak(`<b>! ${entry.san}</b> — Great move! Only one holding (${evTxt}).`);
        else if (badge === "blunder") coachSpeak(`<b>?? ${entry.san}</b> — Blunder (${evTxt})! Better was <b>${entry.bestMoveSan}</b>.`);
        else if (badge === "mistake") coachSpeak(`<b>? ${entry.san}</b> — Mistake (${evTxt}). Check <b>${entry.bestMoveSan}</b>.`);
        else if (badge === "inaccuracy") coachSpeak(`<b>?! ${entry.san}</b> — Slight inaccuracy (${evTxt}).`);
        else if (badge === "best") coachSpeak(`<b>★ ${entry.san}</b> — Best move! (${evTxt})`);
      }
    }
    function vcPick(kind) {
      const c = VS_COACH_LINES[activeCoachId] || VS_COACH_LINES.paper;
      const arr = c[kind] || c.move;
      return arr[Math.floor(Math.random() * arr.length)];
    }

    const gridEl = document.getElementById("lnBoardGrid");
    const piecesEl = document.getElementById("lnPiecesLayer");
    const fxEl = document.getElementById("lnFxLayer");
    const wrapEl = document.getElementById("lnBoardWrap");

    function saveDone() { try { localStorage.setItem(STORE, JSON.stringify(doneIds)); } catch {} }
    function rcToVis(r, c) { return flipped ? [7 - r, 7 - c] : [r, c]; }
    function visToRC(vr, vc) { return flipped ? [7 - vr, 7 - vc] : [vr, vc]; }

    function syncCoachHeader() {
      const c = COACHES[activeCoachId] || COACHES.paper;
      document.getElementById("lnCoachBox").style.setProperty("--coach-accent", c.accent);
      const lnAv = document.getElementById("lnCoachAvatar");
      setCoachAvatarEl(lnAv, c.id);
      document.getElementById("lnCoachName").textContent = c.name;
      document.getElementById("lnCoachRole").textContent = `${c.role} · Lesson`;
      document.querySelectorAll("[data-lncoach]").forEach(b => b.classList.toggle("active", b.dataset.lncoach === activeCoachId));
    }

    let lastCoachDone = Promise.resolve();
    function renderLessonIcon(icon) {
      const s = String(icon || "");
      const cps = Array.from(s);
      if (cps.length === 2) {
        const a = cps[0].codePointAt(0);
        const b = cps[1].codePointAt(0);
        if (a >= 0x1F1E6 && a <= 0x1F1FF && b >= 0x1F1E6 && b <= 0x1F1FF && window.PaperChessFlags?.getFlagSvg) {
          const cc = String.fromCharCode(a - 0x1F1E6 + 65, b - 0x1F1E6 + 65);
          const svg = window.PaperChessFlags.getFlagSvg(cc, 22);
          if (svg) return svg;
        }
      }
      return s;
    }
    function scheduleAutoLessonStep(targetStep, tok, fallbackDelayMs = 720, guardExtra = null) {
      const startedAt = Date.now();
      const ttsOn = CoachTTS.isEnabled ? CoachTTS.isEnabled() : true;
      const waitVoice = ttsOn
        ? Promise.race([lastCoachDone, new Promise(r => setTimeout(r, 15000))])
        : Promise.resolve();
      waitVoice.then(() => {
        const elapsed = Date.now() - startedAt;
        const pauseMs = ttsOn ? Math.max(320, fallbackDelayMs - elapsed) : fallbackDelayMs;
        setTimeout(() => {
          if (tok !== lessonToken) return;
          if (guardExtra && !guardExtra()) return;
          if (getCurSteps()[stepIdx] === targetStep) applyLessonStep(false);
        }, pauseMs);
      });
    }

    function coachSpeak(html) {
      syncCoachHeader();
      const b = document.getElementById("lnCoachBubble");
      b.style.animation = "none"; void b.offsetWidth; b.style.animation = "";
      b.innerHTML = html;
      const av = document.getElementById("lnCoachAvatar");
      if (currentView !== "learn") {
        lastCoachDone = Promise.resolve();
        return lastCoachDone;
      }
      triggerCoachTalk(av, String(html || "").replace(/<[^>]+>/g, "").length);
      lastCoachDone = Promise.resolve(CoachTTS.speak(html, activeCoachId, av, false));
      return lastCoachDone;
    }

    function playFx(r, c, key) {
      const b = BADGES[key]; if (!b) return;
      const [vr, vc] = rcToVis(r, c);
      const wrap = document.createElement("div");
      wrap.className = "special-fx step-1" + edgeCls(vr, vc);
      wrap.style.setProperty("--fx-color", b.color);
      wrap.style.left = `${vc * 12.5}%`; wrap.style.top = `${vr * 12.5}%`;
      wrap.innerHTML = `<div class="special-fx-bg"><span class="special-fx-label">${b.label}</span><span class="special-fx-symbol">${b.symbol}</span></div>`;
      fxEl.appendChild(wrap);
      fxTimers.push(setTimeout(() => { wrap.classList.remove("step-1"); wrap.classList.add("step-2"); }, 350));
      fxTimers.push(setTimeout(() => { wrap.classList.remove("step-2"); wrap.classList.add("step-3"); }, 1050));
    }

    function clearFx() { fxTimers.forEach(t => clearTimeout(t)); fxTimers = []; fxEl.innerHTML = ""; }

    function updateCoords() {
      for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
        const el = sqEls[vr * 8 + vc];
        el.querySelectorAll(".coord").forEach(n => n.remove());
        const [r, c] = visToRC(vr, vc);
        if (vc === 0) { const sp = document.createElement("span"); sp.className = "coord rank"; sp.textContent = String(8 - r); el.appendChild(sp); }
        if (vr === 7) { const sp = document.createElement("span"); sp.className = "coord file"; sp.textContent = FILES[c]; el.appendChild(sp); }
      }
    }

    function initSquares() {
      gridEl.innerHTML = ""; sqEls = [];
      for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
        const el = document.createElement("div");
        el.className = "sq " + ((vr + vc) % 2 === 0 ? "light" : "dark");
        el.addEventListener("pointerdown", ev => { if (ev.button === 0) { const [r, c] = visToRC(vr, vc); onSquareClick(r, c); } });
        gridEl.appendChild(el); sqEls.push(el);
      }
      updateCoords();
    }

    let lastLessonListKey = "";
    function renderLessonList() {
      const box = document.getElementById("lnLessonList");
      const qEl = document.getElementById("lnLessonSearch");
      const cntEl = document.getElementById("lnLessonCount");
      const q = (qEl?.value || "").trim().toLowerCase();
      const cacheKey = `${q}|${doneIds.join(",")}`;
      if (cacheKey === lastLessonListKey && box.children.length) {
        box.querySelectorAll(".bot-card[data-lid]").forEach(c => c.classList.toggle("active", c.dataset.lid === curLesson.id));
        document.getElementById("lnProgressBadge").textContent = `${doneIds.length}/${LESSONS.length}`;
        return;
      }
      lastLessonListKey = cacheKey;
      box.innerHTML = "";
      let shownTotal = 0;
      for (const cat of ["How Pieces Move", "Opening", "Core Tactics", "Endgames"]) {
        const items = LESSONS.filter(l => {
          if (l.cat !== cat) return false;
          if (!q) return true;
          return (
            l.title.toLowerCase().includes(q) ||
            (l.bio || "").toLowerCase().includes(q) ||
            (l.eco || "").toLowerCase().includes(q) ||
            cat.toLowerCase().includes(q)
          );
        });
        if (!items.length) continue;
        shownTotal += items.length;
        const grp = document.createElement("div");
        grp.className = "tier-group";
        grp.innerHTML = `<div class="tier-head">${cat} (${items.length})</div>`;
        items.forEach(l => {
          const isDone = doneIds.includes(l.id);
          const card = document.createElement("button");
          card.className = "bot-card" + (l.id === curLesson.id ? " active" : "");
          card.dataset.lid = l.id;
          card.innerHTML = `
            <div class="bot-avatar">${renderLessonIcon(l.icon)}</div>
            <div class="bot-card-info">
              <div class="bot-card-top">
                <span class="bot-card-name">${l.title}</span>
                <span class="bot-card-elo" style="color:${isDone ? "var(--green-bright)" : "var(--text-muted)"}">${isDone ? "✓ Done" : `${l.steps.length} steps`}</span>
              </div>
              <div class="bot-card-bio">${l.bio}</div>
            </div>
          `;
          card.addEventListener("click", () => loadLesson(l.id));
          grp.appendChild(card);
        });
        box.appendChild(grp);
      }
      if (!shownTotal) {
        box.innerHTML = `<div style="padding:18px;text-align:center;color:var(--text-muted);font-size:12px;">No lessons match “${q.replace(/</g, "&lt;")}”.</div>`;
      }
      if (cntEl) cntEl.textContent = q ? `${shownTotal}/${LESSONS.length}` : `${LESSONS.length}`;
      document.getElementById("lnProgressBadge").textContent = `${doneIds.length}/${LESSONS.length}`;
    }

    function renderBoard() {
      sqEls.forEach(el => el.classList.remove("last", "check", "selected", "legal-dot", "legal-cap"));
      if (inCheck(state.board, state.turn)) {
        const k = findKing(state.board, state.turn);
        if (k) { const [kr, kc] = rcToVis(k[0], k[1]); sqEls[kr * 8 + kc].classList.add("check"); }
      }
      if (selectedSq) {
        const [sr, sc] = rcToVis(selectedSq[0], selectedSq[1]);
        sqEls[sr * 8 + sc].classList.add("selected");
        legalForSelected.forEach(m => {
          const [vr, vc] = rcToVis(m.tr, m.tc);
          sqEls[vr * 8 + vc].classList.add((m.captured || m.isEP) ? "legal-cap" : "legal-dot");
        });
      }

      const curStep = getCurSteps()[stepIdx];
      const interactive = vsCoachActive
        ? (!vcGameOver && !vcThinking && state.turn === vcSide)
        : trainerActive
          ? (trOpening && trStep < trOpening.moves.length && state.turn === trSide)
          : (curStep && !curStep.auto);
      piecesEl.innerHTML = "";
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const p = state.board[r][c]; if (!p) continue;
        const el = document.createElement("div");
        el.className = "bot-piece no-anim";
        const [vr, vc] = rcToVis(r, c);
        el.style.transform = `translate(${vc * 100}%, ${vr * 100}%)`;
        el.innerHTML = pieceSvg(p);
        if (interactive && pieceColor(p) === state.turn) el.addEventListener("pointerdown", ev => onPiecePointerDown(ev, r, c, el));
        else { el.style.cursor = "default"; el.addEventListener("pointerdown", ev => { if (ev.button === 0) onSquareClick(r, c); }); }
        piecesEl.appendChild(el);
      }

      if (vsCoachActive) {
        const d = VC_DIFFS[vcDiff];
        const c = COACHES[activeCoachId] || COACHES.paper;
        document.getElementById("lnIcon").textContent = "⚔";
        document.getElementById("lnCatPill").textContent = d.label.toUpperCase();
        document.getElementById("lnTitle").textContent = `vs. ${c.name} (${d.elo})`;
        document.getElementById("lnSubtitle").textContent = vcGameOver
          ? `Game Over (${vcResult})`
          : (vcThinking ? `${c.name} is thinking…` : `Your turn (${state.turn === "w" ? "White" : "Black"})`);
        document.getElementById("btnLnPrev").disabled = vcHistory.length === 0 || vcThinking;
        document.getElementById("btnLnNext").textContent = vcGameOver ? "Rematch ⟳" : "New Match ⟳";
        updateVcEvalBar();
        renderVcMoveList();
        return;
      }

      updateVcEvalBar();
      if (mistakesActive) {
        const solvedCnt = mistakes.filter(x => x.solved).length;
        document.getElementById("lnProgressBadge").textContent = `${solvedCnt}/${mistakes.length}`;
        if (!curMistake) {
          document.getElementById("lnSubtitle").textContent = "No mistakes loaded yet — analyze a game!";
          document.getElementById("lnMoveLine").textContent = "—";
          document.getElementById("lnDoneTag").textContent = "Waiting";
          document.getElementById("btnLnPrev").disabled = true;
          document.getElementById("btnLnNext").textContent = "Pull from Review →";
          return;
        }
        const sideLbl = curMistake.color === "w" ? "White" : "Black";
        document.getElementById("lnSubtitle").textContent = msSolvedCur
          ? `Fixed! Best was ${curMistake.bestSan}`
          : `Find better than ${curMistake.playedSan} (${sideLbl} to move)`;
        document.getElementById("lnMoveLine").textContent = `${curMistake.playedSan} → ${msSolvedCur ? curMistake.bestSan : "?"}`;
        document.getElementById("lnDoneTag").textContent = msSolvedCur ? "✓ Fixed" : "Unsolved";
        document.getElementById("btnLnPrev").disabled = false;
        document.getElementById("btnLnNext").textContent = msSolvedCur ? "Next Mistake →" : "Show Answer →";
        return;
      }
      if (trainerActive && trOpening) {
        const done = trStep >= trOpening.moves.length;
        document.getElementById("lnSubtitle").textContent = done
          ? `Opening Complete! (${trOpening.eco})`
          : `Move ${trStep + 1} / ${trOpening.moves.length} · ${state.turn === trSide ? `Play as ${trSide === "w" ? "White" : "Black"}` : "Opponent replying…"}`;
        document.getElementById("lnMoveLine").textContent = playedSans.length ? playedSans.join(" ") : "—";
        document.getElementById("lnDoneTag").textContent = trMastered.includes(trOpening.name) ? "✓ Mastered" : "Drilling";
        document.getElementById("btnLnPrev").disabled = trStep === 0;
        document.getElementById("btnLnNext").textContent = done ? "Next Opening →" : "Show Move →";
        return;
      }

      renderVarBar();
      const cSteps = getCurSteps();
      const lines = getLessonLines(curLesson);
      const hasNextVar = varIdx + 1 < lines.length;
      const lineDone = stepIdx >= cSteps.length;
      document.getElementById("lnSubtitle").textContent = lineDone
        ? (hasNextVar ? `${lines[varIdx].name} Complete! · ${lines.length - varIdx - 1} more line${lines.length - varIdx - 1 === 1 ? "" : "s"}` : "Lesson Complete! 🎉")
        : `${lines.length > 1 ? lines[varIdx].name + " · " : ""}Step ${stepIdx + 1} / ${cSteps.length} · ${cSteps[stepIdx]?.auto ? "Demonstrating…" : `Your turn (${state.turn === "w" ? "White" : "Black"})`}`;
      document.getElementById("lnMoveLine").textContent = playedSans.length ? playedSans.join(" ") : "—";
      document.getElementById("lnDoneTag").textContent = doneIds.includes(curLesson.id) ? "✓ Completed" : "In progress";
      document.getElementById("btnLnPrev").disabled = stepIdx === 0;
      document.getElementById("btnLnNext").textContent = lineDone
        ? (hasNextVar ? `Next Line (${varIdx + 2}/${lines.length}) →` : "Next Lesson →")
        : "Next Step →";
    }

    function showCurrentStepCoach() {
      const cSteps = getCurSteps();
      const lines = getLessonLines(curLesson);
      const st = cSteps[stepIdx];
      if (!st) {
        const c = COACHES[activeCoachId] || COACHES.paper;
        const nextLn = lines[varIdx + 1];
        const trDone = window.PaperChessI18n?.lessonDoneLine ? window.PaperChessI18n.lessonDoneLine(lines[varIdx].name, nextLn?.name || "", activeCoachId) : null;
        if (trDone) {
          coachSpeak(trDone);
        } else {
          const nextTxt = nextLn ? ` Hit <b>Next Line →</b> for <b>${nextLn.name}</b>!` : "";
          coachSpeak(c.id === "shrimp"
            ? `PURRR! You finished <b>${lines[varIdx].name}</b>!${nextTxt}`
            : c.id === "levy"
              ? `BOOM! <b>${lines[varIdx].name}</b> crushed!${nextTxt}`
              : `Great work completing <b>${lines[varIdx].name}</b>!${nextTxt || " Pick the next lesson anytime!"}`);
        }
        document.getElementById("lnStepNote").innerHTML = `<strong>${nextLn ? "Line Complete!" : "Completed!"}</strong>${nextLn ? `Up next: ${nextLn.name}` : `You finished all lines in ${curLesson.title}.`}`;
        return;
      }
      let line = st[activeCoachId] || st.paper;
      if (window.PaperChessI18n?.lessonStepLine && window.PaperChessI18n.getLang() !== "en-GB") {
        const leg = generateLegalMoves(state);
        const mv = uciToMove(leg, st.uci);
        const san = mv ? moveToSan(state, mv, leg) : st.uci;
        const moveNo = state.fullmove + (state.turn === "w" ? ". " : "… ");
        const trStep = window.PaperChessI18n.lessonStepLine(moveNo + san, !!st.auto, activeCoachId);
        if (trStep) line = trStep;
      }
      coachSpeak(line);
      document.getElementById("lnStepNote").innerHTML = `<strong>${lines.length > 1 ? lines[varIdx].name + " · " : ""}Step ${stepIdx + 1} / ${cSteps.length}</strong>${line}`;
      if (annots) {
        if (!st.auto) {
          const [fr, fc] = sqToRC(st.uci.slice(0, 2));
          const [tr, tc] = sqToRC(st.uci.slice(2, 4));
          annots.setHint({ fr, fc, tr, tc });
        } else {
          annots.setHint(null);
        }
      }
    }
    window.__pcRefreshLearnCoach = () => {
      if (!trainerActive && !vsCoachActive && !mistakesActive) showCurrentStepCoach();
    };

    function applyLessonStep(animateFx = false) {
      const cSteps = getCurSteps();
      const st = cSteps[stepIdx]; if (!st) return;
      const leg = generateLegalMoves(state);
      const mv = uciToMove(leg, st.uci); if (!mv) return;
      playedSans.push(moveToSan(state, mv, leg));
      state = applyMoveFast(state, mv);
      stepIdx++;
      if (animateFx && !st.auto) {
        Sound.badge(stepIdx >= cSteps.length ? "brilliant" : "great");
        playFx(mv.tr, mv.tc, stepIdx >= cSteps.length ? "brilliant" : "great");
      } else {
        if (inCheck(state.board, state.turn)) Sound.check();
        else if (mv.captured) Sound.capture();
        else Sound.move();
      }
      if (stepIdx >= cSteps.length && !doneIds.includes(curLesson.id)) {
        doneIds.push(curLesson.id);
        saveDone();
        renderLessonList();
      }
      selectedSq = null; legalForSelected = [];
      if (annots) annots.setHint(null);
      renderBoard();
      showCurrentStepCoach();

      // Auto-play opponent/demo steps smoothly AFTER the coach finishes speaking
      const nextSt = cSteps[stepIdx];
      if (nextSt && nextSt.auto) {
        const tok = lessonToken;
        scheduleAutoLessonStep(nextSt, tok, 720);
      }
    }

    function loadLesson(id, nextVarIdx = 0) {
      lessonToken++;
      clearFx();
      if (annots) { annots.clear(); annots.setHint(null); }
      curLesson = LESSONS.find(l => l.id === id) || LESSONS[0];
      const lines = getLessonLines(curLesson);
      varIdx = Math.max(0, Math.min(lines.length - 1, nextVarIdx));
      const cSteps = getCurSteps();
      state = curLesson.startFen ? fenToState(curLesson.startFen) : createStartState();
      stepIdx = 0;
      playedSans = [];
      selectedSq = null;
      legalForSelected = [];
      flipped = !!curLesson.flip;
      updateCoords();
      document.getElementById("lnIcon").innerHTML = renderLessonIcon(curLesson.icon);
      document.getElementById("lnCatPill").textContent = curLesson.cat;
      document.getElementById("lnTitle").textContent = curLesson.title;
      renderLessonList();
      renderVarBar();
      renderBoard();
      showCurrentStepCoach();
      if (cSteps[0]?.auto) {
        const tok = lessonToken;
        scheduleAutoLessonStep(cSteps[0], tok, 650, () => stepIdx === 0 && curLesson.id === id && varIdx === nextVarIdx);
      }
    }

    function onSquareClick(r, c) {
      if (vsCoachActive) {
        if (vcGameOver || vcThinking || state.turn !== vcSide) return;
        if (selectedSq) {
          const matches = legalForSelected.filter(m => m.tr === r && m.tc === c);
          if (matches.length) {
            const pick = matches.find(m => m.promo === "q") || matches[0];
            playVsCoachMove(pick, false);
            return;
          }
        }
        const p = state.board[r][c];
        if (p && pieceColor(p) === state.turn) {
          selectedSq = [r, c];
          legalForSelected = generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
        } else { selectedSq = null; legalForSelected = []; }
        renderBoard();
        return;
      }
      if (mistakesActive) {
        if (!curMistake || msSolvedCur) return;
        if (selectedSq) {
          const matches = legalForSelected.filter(m => m.tr === r && m.tc === c);
          if (matches.length) {
            const pick = matches.find(m => m.promo === "q") || matches[0];
            checkMistakeMove(pick);
            return;
          }
        }
        const p = state.board[r][c];
        if (p && pieceColor(p) === state.turn) {
          selectedSq = [r, c];
          legalForSelected = generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
        } else { selectedSq = null; legalForSelected = []; }
        renderBoard();
        return;
      }
      if (trainerActive) {
        if (!trOpening || trStep >= trOpening.moves.length || state.turn !== trSide) return;
        if (selectedSq) {
          const matches = legalForSelected.filter(m => m.tr === r && m.tc === c);
          if (matches.length) { checkTrainerMove(matches[0]); return; }
        }
        const p = state.board[r][c];
        if (p && pieceColor(p) === state.turn) {
          selectedSq = [r, c];
          legalForSelected = generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
        } else { selectedSq = null; legalForSelected = []; }
        renderBoard();
        return;
      }
      const curStep = getCurSteps()[stepIdx];
      if (!curStep || curStep.auto) return;
      if (selectedSq) {
        const matches = legalForSelected.filter(m => m.tr === r && m.tc === c);
        if (matches.length) {
          const pick = matches.find(m => m.promo === "q") || matches[0];
          checkLessonMove(pick);
          return;
        }
      }
      const p = state.board[r][c];
      if (p && pieceColor(p) === state.turn) {
        selectedSq = [r, c];
        legalForSelected = generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
      } else { selectedSq = null; legalForSelected = []; }
      renderBoard();
    }

    function onPiecePointerDown(ev, r, c, el) {
      if (vsCoachActive) {
        if (ev.button !== 0 || vcGameOver || vcThinking || state.turn !== vcSide) return;
      } else if (mistakesActive) {
        if (ev.button !== 0 || !curMistake || msSolvedCur) return;
      } else if (trainerActive) {
        if (ev.button !== 0 || !trOpening || trStep >= trOpening.moves.length || state.turn !== trSide) return;
      } else {
        const curStep = getCurSteps()[stepIdx];
        if (ev.button !== 0 || !curStep || curStep.auto) return;
      }
      ev.preventDefault();
      selectedSq = [r, c];
      legalForSelected = generateLegalMoves(state).filter(m => m.fr === r && m.fc === c);
      const rect = wrapEl.getBoundingClientRect();
      const sqSize = rect.width / 8;
      el.classList.add("dragging");
      try { el.setPointerCapture(ev.pointerId); } catch {}
      dragInfo = { el, moved: false, startX: ev.clientX, startY: ev.clientY };
      const onMove = e => {
        if (!dragInfo) return;
        if (Math.hypot(e.clientX - dragInfo.startX, e.clientY - dragInfo.startY) > 4) dragInfo.moved = true;
        el.style.transform = `translate(${e.clientX - rect.left - sqSize / 2}px, ${e.clientY - rect.top - sqSize / 2}px) scale(1.12)`;
      };
      const cleanUp = () => {
        el.removeEventListener("pointermove", onMove);
        el.removeEventListener("pointerup", onUp);
        el.removeEventListener("pointercancel", onCancel);
        el.removeEventListener("lostpointercapture", onCancel);
        window.removeEventListener("pointerup", onUp);
      };
      const onCancel = () => {
        cleanUp();
        if (!dragInfo) return;
        dragInfo = null;
        el.classList.remove("dragging");
        renderBoard();
      };
      const onUp = e => {
        cleanUp();
        const info = dragInfo; dragInfo = null; el.classList.remove("dragging");
        if (!info || !info.moved) { renderBoard(); return; }
        const vc = Math.floor((e.clientX - rect.left) / sqSize);
        const vr = Math.floor((e.clientY - rect.top) / sqSize);
        if (vr >= 0 && vr < 8 && vc >= 0 && vc < 8) {
          const [tr, tc] = visToRC(vr, vc);
          const mv = legalForSelected.find(m => m.tr === tr && m.tc === tc);
          if (mv) {
            if (vsCoachActive) {
              const all = legalForSelected.filter(x => x.tr === tr && x.tc === tc);
              playVsCoachMove(all.find(x => x.promo === "q") || mv, false);
            } else if (mistakesActive) {
              const all = legalForSelected.filter(x => x.tr === tr && x.tc === tc);
              checkMistakeMove(all.find(x => x.promo === "q") || mv);
            } else if (trainerActive) checkTrainerMove(mv);
            else checkLessonMove(mv);
            return;
          }
        }
        renderBoard();
      };
      el.addEventListener("pointermove", onMove); el.addEventListener("pointerup", onUp); el.addEventListener("pointercancel", onCancel); el.addEventListener("lostpointercapture", onCancel); window.addEventListener("pointerup", onUp);
    }

    function checkLessonMove(mv) {
      const curStep = getCurSteps()[stepIdx];
      if (!curStep) return;
      if (moveToUci(mv).slice(0, 4) === curStep.uci.slice(0, 4)) {
        applyLessonStep(true);
      } else {
        Sound.lose();
        const c = COACHES[activeCoachId] || COACHES.paper;
        coachSpeak(c.id === "shrimp"
          ? `HISS (tiny one)! Wrong paw—try following the glowing arrow to <b>${curStep.uci.slice(2, 4)}</b>!`
          : c.id === "levy"
            ? `Nope! Not that one—follow the arrow and play <b>${curStep.uci.slice(0, 2)} → ${curStep.uci.slice(2, 4)}</b>!`
            : `Not quite—follow the highlighted arrow from <b>${curStep.uci.slice(0, 2)}</b> to <b>${curStep.uci.slice(2, 4)}</b>.`);
        selectedSq = null; legalForSelected = [];
        renderBoard();
      }
    }

    /* ── Learn from your Mistakes (FREE Blunder Shield) ── */
    function saveMistakes() {
      try { localStorage.setItem(MISTAKES_STORE, JSON.stringify(mistakes.slice(0, 80))); } catch {}
    }
    function recordGameMistakes(result) {
      if (!result || !Array.isArray(result.moves)) return 0;
      const w = result.headers?.White || "White";
      const b = result.headers?.Black || "Black";
      const title = `${w} vs. ${b}`;
      let added = 0;
      const existing = new Set(mistakes.map(x => `${x.fen}|${x.playedUci}`));
      for (const m of result.moves) {
        if (!["blunder", "worst", "mistake", "miss"].includes(m.badge)) continue;
        const bestUci = m.topLines?.[0]?.firstUci || "";
        const playedUci = moveToUci(m);
        if (!bestUci || bestUci.slice(0, 4) === playedUci.slice(0, 4)) continue;
        const fen = stateToFen(m.prevState);
        const key = `${fen}|${playedUci}`;
        if (existing.has(key)) continue;
        existing.add(key);
        let principle = "";
        try {
          const pr = typeof detectMovePrinciple === "function" ? detectMovePrinciple(m) : null;
          if (pr?.label) principle = pr.label;
        } catch {}
        mistakes.unshift({
          id: `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
          fen,
          color: m.color,
          playedUci,
          playedSan: m.san,
          bestUci,
          bestSan: m.bestMoveSan || bestUci,
          cls: m.badge === "worst" ? "blunder" : m.badge,
          lossCp: m.lossCp || 0,
          principle,
          gameTitle: title,
          ply: m.ply || 0,
          solved: false
        });
        added++;
      }
      if (mistakes.length > 80) mistakes = mistakes.slice(0, 80);
      if (added) saveMistakes();
      if (initialized) renderMistakeList();
      return added;
    }
    function getFilteredMistakes() {
      return mistakes.filter(m => {
        if (msFilter === "all") return true;
        if (msFilter === "unsolved") return !m.solved;
        return m.cls === msFilter;
      });
    }
    function renderMistakeList() {
      const box = document.getElementById("msList");
      const statsEl = document.getElementById("msStatsTxt");
      const pctEl = document.getElementById("msPctTxt");
      const barEl = document.getElementById("msBarFill");
      const solved = mistakes.filter(m => m.solved).length;
      const pct = mistakes.length ? Math.round((solved / mistakes.length) * 100) : 0;
      if (statsEl) statsEl.textContent = `${solved} / ${mistakes.length} fixed`;
      if (pctEl) pctEl.textContent = `${pct}%`;
      if (barEl) barEl.style.width = `${pct}%`;
      document.querySelectorAll("#msFilterPills [data-msfilt]").forEach(b => b.classList.toggle("active", b.dataset.msfilt === msFilter));
      if (!box) return;
      const list = getFilteredMistakes();
      if (!list.length) {
        box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:10px 4px;line-height:1.45;">${mistakes.length ? "No mistakes match this filter — nice!" : "No mistakes saved yet! Analyse any game (or hit <b>Pull from Review</b> above) and every blunder, mistake &amp; miss shows up here for free."}</div>`;
        return;
      }
      const glyph = m => m.solved ? "✓" : (m.cls === "blunder" ? "??" : m.cls === "miss" ? "✕" : "?");
      box.innerHTML = list.map(m => {
        const drop = m.lossCp ? `-${(m.lossCp / 100).toFixed(1)}` : "";
        const active = curMistake && curMistake.id === m.id;
        return `
          <button type="button" class="mistake-row${active ? " active" : ""}${m.solved ? " solved" : ""}" data-msid="${m.id}">
            <span class="ms-badge ${m.solved ? "solved" : m.cls}">${glyph(m)}</span>
            <div style="min-width:0;flex:1;">
              <div style="font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:space-between;gap:6px;">
                <span>${m.playedSan} → ${m.solved ? m.bestSan : "?"}</span>
                <span style="font-size:10.5px;color:#fca5a5;">${m.solved ? "FIXED" : drop}</span>
              </div>
              <div style="font-size:10.5px;color:var(--text-muted);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${m.gameTitle} · Move ${Math.ceil((m.ply || 1) / 2)}</div>
            </div>
          </button>`;
      }).join("");
      box.querySelectorAll("[data-msid]").forEach(btn => {
        btn.addEventListener("click", () => {
          const found = mistakes.find(x => x.id === btn.dataset.msid);
          if (found) startMistakeDrill(found);
        });
      });
    }
    function mistakePick(kind, vars = {}) {
      const trMs = window.PaperChessI18n?.mistakeLine ? window.PaperChessI18n.mistakeLine(kind, vars) : null;
      if (trMs) return trMs;
      const bank = (window.PaperChessLines?.MISTAKE_LINES || {})[activeCoachId] || window.PaperChessLines?.MISTAKE_LINES?.paper;
      const arr = bank?.[kind] || [];
      let tpl = arr.length ? arr[Math.floor(Math.random() * arr.length)] : "";
      for (const [k, v] of Object.entries(vars)) tpl = tpl.replaceAll(`{${k}}`, String(v ?? ""));
      return tpl;
    }
    function startMistakeDrill(m) {
      lessonToken++;
      vcTok++;
      clearFx();
      if (annots) { annots.clear(); annots.setHint(null); }
      mistakesActive = true;
      trainerActive = false;
      vsCoachActive = false;
      curMistake = m || null;
      msSolvedCur = !!m?.solved;
      msShowPlayed = true;
      selectedSq = null;
      legalForSelected = [];
      if (!m) {
        state = createStartState();
        flipped = false;
        document.getElementById("lnIcon").textContent = "🛡";
        document.getElementById("lnCatPill").textContent = "BLUNDER SHIELD";
        document.getElementById("lnTitle").textContent = "Learn from your Mistakes";
        coachSpeak(mistakePick("empty"));
        updateCoords();
        renderMistakeList();
        renderBoard();
        return;
      }
      state = fenToState(m.fen);
      flipped = m.color === "b";
      updateCoords();
      document.getElementById("lnIcon").textContent = "🛡";
      document.getElementById("lnCatPill").textContent = m.cls.toUpperCase();
      document.getElementById("lnTitle").textContent = m.gameTitle;
      const side = m.color === "w" ? "White" : "Black";
      const drop = m.lossCp ? ` (-${(m.lossCp / 100).toFixed(1)})` : "";
      const pTxt = m.principle ? ` <i>(${m.principle})</i>` : "";
      const vars = { side, played: m.playedSan, best: m.bestSan, drop, p: pTxt };
      coachSpeak(mistakePick(m.solved ? "alreadySolved" : "intro", vars));
      if (annots && m.playedUci && msShowPlayed && !m.solved) {
        const [pfr, pfc] = sqToRC(m.playedUci.slice(0, 2));
        const [ptr, ptc] = sqToRC(m.playedUci.slice(2, 4));
        annots.setHint({ fr: pfr, fc: pfc, tr: ptr, tc: ptc, color: "red" });
      }
      renderMistakeList();
      renderBoard();
    }
    function showMistakeHint(reveal = false) {
      if (!curMistake) return;
      const [fr, fc] = sqToRC(curMistake.bestUci.slice(0, 2));
      const [tr, tc] = sqToRC(curMistake.bestUci.slice(2, 4));
      if (annots) annots.setHint({ fr, fc, tr, tc, color: "green" });
      const vars = { from: curMistake.bestUci.slice(0, 2), to: curMistake.bestUci.slice(2, 4), best: curMistake.bestSan, played: curMistake.playedSan };
      if (reveal) {
        const leg = generateLegalMoves(state);
        const mv = uciToMove(leg, curMistake.bestUci);
        if (mv) {
          state = applyMoveFast(state, mv);
          msSolvedCur = true;
          playFx(mv.tr, mv.tc, "best");
          Sound.badge("best");
          coachSpeak(mistakePick("reveal", vars));
          renderBoard();
        }
      } else {
        coachSpeak(mistakePick("hint", vars));
      }
    }
    function checkMistakeMove(mv) {
      if (!curMistake) return;
      const uci = moveToUci(mv);
      const vars = { best: curMistake.bestSan, played: curMistake.playedSan };
      if (uci.slice(0, 4) === curMistake.bestUci.slice(0, 4)) {
        state = applyMoveFast(state, mv);
        msSolvedCur = true;
        if (!curMistake.solved) {
          curMistake.solved = true;
          saveMistakes();
        }
        Sound.badge("brilliant");
        playFx(mv.tr, mv.tc, "best");
        if (annots) annots.setHint(null);
        selectedSq = null; legalForSelected = [];
        coachSpeak(mistakePick("solved", vars));
        renderMistakeList();
        renderBoard();
      } else if (uci.slice(0, 4) === curMistake.playedUci.slice(0, 4)) {
        Sound.lose();
        coachSpeak(mistakePick("repeatBlunder", vars));
        selectedSq = null; legalForSelected = [];
        renderBoard();
      } else {
        Sound.lose();
        coachSpeak(mistakePick("wrong", vars));
        selectedSq = null; legalForSelected = [];
        renderBoard();
      }
    }

    /* ── Opening Trainer (96 ECO Openings) ── */
    function saveTrMastered() { try { localStorage.setItem(TR_STORE, JSON.stringify(trMastered)); } catch {} }
    function getDrillableOpenings() {
      const minLen = trSide === "b" ? 2 : 1;
      return BOOK_LINES.filter(o => o.moves && o.moves.length >= minLen);
    }
    function syncTrStats() {
      document.getElementById("trMastered").textContent = `${trMastered.length} / ${BOOK_LINES.length}`;
      document.getElementById("trStreak").textContent = String(trStreak);
      const tot = trRight + trWrong;
      document.getElementById("trAcc").textContent = tot ? `${Math.round((trRight / tot) * 100)}%` : "—%";
    }
    function renderTrainerList() {
      const box = document.getElementById("trOpeningList");
      if (!box) return;
      const q = (document.getElementById("trSearch")?.value || "").trim().toLowerCase();
      const list = getDrillableOpenings().filter(o => !q || o.name.toLowerCase().includes(q) || o.eco.toLowerCase().includes(q));
      if (!list.length) {
        box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">No matching openings.</div>`;
        return;
      }
      box.innerHTML = "";
      list.forEach(o => {
        const mastered = trMastered.includes(o.name);
        const btn = document.createElement("button");
        btn.className = "tr-item" + (trOpening && trOpening.name === o.name ? " active" : "");
        btn.innerHTML = `
          <span class="tr-eco">${o.eco}</span>
          <span class="tr-name">${o.name}</span>
          <span style="font-size:11px;font-weight:800;color:${mastered ? "var(--green-bright)" : "var(--text-muted)"};">${mastered ? "✓" : `${o.moves.length}`}</span>
        `;
        btn.addEventListener("click", () => startOpeningDrill(o));
        box.appendChild(btn);
      });
      syncTrStats();
    }
    function findBookMove(st, targetSan) {
      const norm = s => String(s || "").replace(/[+#?!]/g, "");
      const legal = generateLegalMoves(st);
      return legal.find(m => norm(moveToSan(st, m, legal)) === norm(targetSan)) || null;
    }
    function showTrainerHint() {
      if (!trOpening || trStep >= trOpening.moves.length) return;
      const expected = trOpening.moves[trStep];
      const mv = findBookMove(state, expected);
      if (mv && annots) annots.setHint({ fr: mv.fr, fc: mv.fc, tr: mv.tr, tc: mv.tc });
      coachSpeak(`Try <b>${expected}</b> to stay in <b>${trOpening.name}</b> theory!`);
    }
    function advanceTrainerOpponent() {
      if (!trOpening || trStep >= trOpening.moves.length || state.turn === trSide) return;
      const tok = lessonToken;
      setTimeout(() => {
        if (!trainerActive || tok !== lessonToken || !trOpening || trStep >= trOpening.moves.length || state.turn === trSide) return;
        const mv = findBookMove(state, trOpening.moves[trStep]);
        if (!mv) return;
        const leg = generateLegalMoves(state);
        playedSans.push(moveToSan(state, mv, leg));
        state = applyMoveFast(state, mv);
        trStep++;
        if (mv.captured) Sound.capture(); else Sound.move();
        renderBoard();
        if (trStep >= trOpening.moves.length) finishOpeningDrill();
        else {
          coachSpeak(`Opponent played <b>${playedSans[playedSans.length - 1]}</b>. Your turn in the <b>${trOpening.name}</b>!`);
        }
      }, 480);
    }
    function finishOpeningDrill() {
      if (!trOpening) return;
      if (!trHadMiss && !trMastered.includes(trOpening.name)) {
        trMastered.push(trOpening.name);
        saveTrMastered();
      }
      renderTrainerList();
      Sound.win();
      const c = COACHES[activeCoachId] || COACHES.paper;
      coachSpeak(c.id === "shrimp"
        ? `PURRR! You nailed <b>${trOpening.name}</b> (${trOpening.eco})! Brain cell activated!`
        : c.id === "levy"
          ? `THEORY LOCKED IN!! <b>${trOpening.name}</b> (${trOpening.eco}) mastered! Next!`
          : `Clean! Completed <b>${trOpening.name}</b> (${trOpening.eco})${trHadMiss ? " — replay cleanly to mark Mastered." : " — marked Mastered!"}`);
      document.getElementById("lnStepNote").innerHTML = `<strong>${trOpening.name} (${trOpening.eco})</strong>Line: ${trOpening.moves.join(" ")}`;
      renderBoard();
    }
    function checkTrainerMove(mv) {
      if (!trOpening || trStep >= trOpening.moves.length) return;
      const expected = trOpening.moves[trStep];
      const leg = generateLegalMoves(state);
      const played = moveToSan(state, mv, leg);
      const norm = s => String(s || "").replace(/[+#?!]/g, "");
      if (norm(played) === norm(expected)) {
        trRight++;
        trStreak++;
        playedSans.push(played);
        state = applyMoveFast(state, mv);
        trStep++;
        selectedSq = null; legalForSelected = [];
        if (annots) annots.setHint(null);
        Sound.badge("best");
        playFx(mv.tr, mv.tc, "book");
        syncTrStats();
        renderBoard();
        if (trStep >= trOpening.moves.length) finishOpeningDrill();
        else {
          coachSpeak(`<b>${played}</b> is exact theory! Keep it rolling.`);
          advanceTrainerOpponent();
        }
      } else {
        trWrong++;
        trStreak = 0;
        trHadMiss = true;
        selectedSq = null; legalForSelected = [];
        Sound.lose();
        syncTrStats();
        const c = COACHES[activeCoachId] || COACHES.paper;
        coachSpeak(c.id === "shrimp"
          ? `Nope! Not <b>${played}</b> — sniff out <b>${expected}</b> for the ${trOpening.name}!`
          : c.id === "levy"
            ? `Leaving theory! <b>${played}</b> ain't it — you need <b>${expected}</b>!`
            : `Off-book with <b>${played}</b>. In the ${trOpening.name}, play <b>${expected}</b>.`);
        showTrainerHint();
        renderBoard();
      }
    }
    function startOpeningDrill(opening) {
      lessonToken++;
      trainerActive = true;
      clearFx();
      if (annots) { annots.clear(); annots.setHint(null); }
      trOpening = opening || getDrillableOpenings()[0];
      trStep = 0;
      trHadMiss = false;
      playedSans = [];
      selectedSq = null;
      legalForSelected = [];
      state = createStartState();
      flipped = trSide === "b";
      updateCoords();
      document.getElementById("lnIcon").textContent = "🎯";
      document.getElementById("lnCatPill").textContent = trOpening.eco;
      document.getElementById("lnTitle").textContent = trOpening.name;
      document.getElementById("lnStepNote").innerHTML = `<strong>${trOpening.name} (${trOpening.eco})</strong>Drill this ${trOpening.moves.length}-ply line as ${trSide === "w" ? "White" : "Black"}.`;
      renderTrainerList();
      renderBoard();
      if (state.turn === trSide) coachSpeak(`Drill time! Play move 1 of the <b>${trOpening.name}</b> as ${trSide === "w" ? "White" : "Black"}.`);
      else advanceTrainerOpponent();
    }

    /* ── Vs. Coach (Spar against your active Analyze/Settings coach!) ── */
    function syncVsCoachPreview() {
      const c = COACHES[activeCoachId] || COACHES.paper;
      const pv = document.getElementById("vcPreviewAvatar");
      if (pv) setCoachAvatarEl(pv, c.id);
      const nm = document.getElementById("vcHeroName");
      if (nm) nm.textContent = c.name;
      const sb = document.getElementById("vcHeroSub");
      if (sb) sb.textContent = `${c.role} · ${VC_DIFFS[vcDiff].label} (${VC_DIFFS[vcDiff].elo})`;
      document.querySelectorAll("[data-vcdiff]").forEach(b => b.classList.toggle("active", b.dataset.vcdiff === vcDiff));
      document.querySelectorAll("[data-vcside]").forEach(b => b.classList.toggle("active", b.dataset.vcside === vcSide));
    }

    function exportVsCoachPgn() {
      const c = COACHES[activeCoachId] || COACHES.paper;
      const d = VC_DIFFS[vcDiff];
      const wName = vcSide === "w" ? "You" : `${c.name} (${d.elo})`;
      const bName = vcSide === "b" ? "You" : `${c.name} (${d.elo})`;
      let mvTxt = "";
      for (let i = 0; i < vcHistory.length; i += 2) {
        mvTxt += `${i / 2 + 1}. ${vcHistory[i].san}${vcHistory[i + 1] ? " " + vcHistory[i + 1].san : ""} `;
      }
      return `[Event "PaperChess Vs. Coach (${d.label})"]\n[White "${wName}"]\n[Black "${bName}"]\n[Result "${vcResult}"]\n\n${mvTxt.trim()} ${vcResult}`;
    }

    function checkVsCoachEnd() {
      const legal = generateLegalMoves(state);
      if (legal.length === 0) {
        vcGameOver = true;
        if (inCheck(state.board, state.turn)) {
          const userWon = state.turn !== vcSide;
          vcResult = state.turn === "w" ? "0-1" : "1-0";
          if (userWon) { Sound.win(); coachSpeak(vcPick("lose")); }
          else { Sound.lose(); coachSpeak(vcPick("win")); }
        } else {
          vcResult = "1/2-1/2";
          Sound.draw();
          coachSpeak(vcPick("draw"));
        }
        renderBoard();
        return true;
      }
      if (state.halfmove >= 100) {
        vcGameOver = true;
        vcResult = "1/2-1/2";
        Sound.draw();
        coachSpeak(vcPick("draw"));
        renderBoard();
        return true;
      }
      return false;
    }

    function playVsCoachMove(mv, isCoach) {
      const leg = generateLegalMoves(state);
      const prev = state;
      const prevEval = vcEvalWhite;
      const san = moveToSan(prev, mv, leg);
      state = applyMoveFast(prev, mv);
      const entry = { move: mv, san, prevState: prev, nextState: state, badge: null, evalWhite: prevEval };
      vcHistory.push(entry);
      selectedSq = null; legalForSelected = [];
      if (annots) annots.setHint(null);
      const isChk = inCheck(state.board, state.turn);
      if (isChk) Sound.check();
      else if (mv.captured) Sound.capture();
      else Sound.move();
      renderBoard();
      // Live eval bar + badge evaluation (non-blocking!)
      evaluateVcMove(entry, prevEval, isCoach);
      if (checkVsCoachEnd()) return;
      if (isCoach) {
        if (isChk) coachSpeak(vcPick("check"));
        else if (mv.captured) coachSpeak(vcPick("cap"));
        else if (Math.random() < 0.72) coachSpeak(vcPick("move"));
      } else {
        scheduleVsCoachReply();
      }
    }

    function scheduleVsCoachReply() {
      const tok = ++vcTok;
      vcThinking = true;
      renderBoard();
      const d = VC_DIFFS[vcDiff];
      setTimeout(async () => {
        if (!vsCoachActive || tok !== vcTok || vcGameOver) { vcThinking = false; return; }
        const legal = generateLegalMoves(state);
        if (!legal.length) { vcThinking = false; return; }
        let chosen = null;
        if (d.randomChance && Math.random() < d.randomChance) {
          chosen = legal[Math.floor(Math.random() * legal.length)];
        }
        if (!chosen && EngineHub.isWasmReady()) {
          try {
            const mpv = d.blunderCp > 0 ? Math.min(5, legal.length) : 1;
            const res = await EngineHub.searchPosition(stateToFen(state), d.sfDepth, mpv);
            if (res && res.pvs && res.pvs.length) {
              const allowed = d.blunderCp > 0
                ? res.pvs.filter(pv => pv.scoreCp >= res.pvs[0].scoreCp - d.blunderCp)
                : [res.pvs[0]];
              const pickPv = allowed[Math.floor(Math.random() * allowed.length)] || res.pvs[0];
              chosen = uciToMove(legal, pickPv.moveUci || res.bestUci);
            }
          } catch {}
        }
        if (!chosen) {
          const scored = legal.map(cand => ({
            cand,
            val: -negamax(applyMoveFast(state, cand), d.jsDepth >= 2 ? 1 : 0, -30000, 30000, 1) + (d.blunderCp ? (Math.random() - 0.5) * d.blunderCp * 1.4 : 0)
          })).sort((a, b) => b.val - a.val);
          chosen = scored[0].cand;
        }
        if (!vsCoachActive || tok !== vcTok || vcGameOver) { vcThinking = false; return; }
        vcThinking = false;
        playVsCoachMove(chosen, true);
      }, 360);
    }

    async function showVsCoachHint() {
      if (vcGameOver || vcThinking || state.turn !== vcSide) return;
      const legal = generateLegalMoves(state);
      if (!legal.length) return;
      let mv = null;
      if (EngineHub.isWasmReady()) {
        try {
          const res = await EngineHub.searchPosition(stateToFen(state), 8, 1);
          if (res?.bestUci) mv = uciToMove(legal, res.bestUci);
        } catch {}
      }
      if (!mv) mv = legal[0];
      if (annots) annots.setHint({ fr: mv.fr, fc: mv.fc, tr: mv.tr, tc: mv.tc });
      coachSpeak(`Psst—check out <b>${moveToSan(state, mv, legal)}</b>!`);
    }

    function startVsCoach() {
      lessonToken++;
      vcTok++;
      vcEvalSeq++;
      vcEvalWhite = 15; vcIsMate = false; vcMateIn = null;
      vsCoachActive = true;
      trainerActive = false;
      vcThinking = false;
      vcGameOver = false;
      vcResult = "*";
      vcHistory = [];
      state = createStartState();
      selectedSq = null; legalForSelected = [];
      flipped = vcSide === "b";
      clearFx();
      if (annots) { annots.clear(); annots.setHint(null); }
      updateCoords();
      syncVsCoachPreview();
      renderBoard();
      coachSpeak(vcPick("start"));
      if (state.turn !== vcSide) scheduleVsCoachReply();
    }

    function ensureInit() {
      if (initialized) {
        syncCoachHeader();
        syncVsCoachPreview();
        if (!trainerActive && !vsCoachActive) showCurrentStepCoach();
        return;
      }
      initialized = true;
      initSquares();
      annots = createBoardAnnotations(wrapEl, () => flipped);

      document.querySelectorAll("[data-lnside]").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("[data-lnside]").forEach(t => t.classList.toggle("active", t === btn));
          document.querySelectorAll("#view-learn .side-pane").forEach(p => p.classList.toggle("active", p.id === `lnpane-${btn.dataset.lnside}`));
          if (btn.dataset.lnside === "vscoach") {
            mistakesActive = false;
            startVsCoach();
          } else if (btn.dataset.lnside === "mistakes") {
            vsCoachActive = false; vcTok++;
            trainerActive = false;
            mistakesActive = true;
            if (!mistakes.length && game) recordGameMistakes(game);
            const list = getFilteredMistakes();
            startMistakeDrill(list.find(x => !x.solved) || list[0] || null);
          } else if (btn.dataset.lnside === "trainer") {
            vsCoachActive = false; vcTok++;
            mistakesActive = false;
            trainerActive = true;
            renderTrainerList();
            if (!trOpening) startOpeningDrill(BOOK_LINES.find(o => o.moves.length >= 4) || BOOK_LINES[0]);
            else startOpeningDrill(trOpening);
          } else if (btn.dataset.lnside === "lessons") {
            vsCoachActive = false; vcTok++;
            mistakesActive = false;
            trainerActive = false;
            loadLesson(curLesson.id);
          } else if (btn.dataset.lnside === "guide") {
            if (typeof SkillsApp !== "undefined") SkillsApp.renderVault();
          } else if (btn.dataset.lnside === "chess") {
            renderChessHub();
          }
        });
      });

      document.querySelectorAll("[data-vcdiff]").forEach(btn => {
        btn.addEventListener("click", () => { vcDiff = btn.dataset.vcdiff; syncVsCoachPreview(); if (vsCoachActive && !vcHistory.length) renderBoard(); });
      });
      document.querySelectorAll("[data-vcside]").forEach(btn => {
        btn.addEventListener("click", () => { vcSide = btn.dataset.vcside; syncVsCoachPreview(); });
      });
      document.getElementById("btnVcStart")?.addEventListener("click", startVsCoach);
      document.getElementById("btnVcAnalyze")?.addEventListener("click", () => {
        if (!vcHistory.length) return;
        const pgn = exportVsCoachPgn();
        switchView("analyze");
        loadAndAnalyze(pgn, null);
      });

      document.querySelectorAll("[data-trside]").forEach(btn => {
        btn.addEventListener("click", () => {
          trSide = btn.dataset.trside;
          document.querySelectorAll("[data-trside]").forEach(b => b.classList.toggle("active", b === btn));
          renderTrainerList();
          if (trOpening) startOpeningDrill(trOpening.moves.length >= (trSide === "b" ? 2 : 1) ? trOpening : getDrillableOpenings()[0]);
        });
      });
      document.getElementById("trSearch")?.addEventListener("input", renderTrainerList);
      document.getElementById("btnTrRandom")?.addEventListener("click", () => {
        const list = getDrillableOpenings().filter(o => o.moves.length >= 3);
        const pick = list[Math.floor(Math.random() * list.length)] || getDrillableOpenings()[0];
        if (pick) startOpeningDrill(pick);
      });

      document.querySelectorAll("[data-lncoach]").forEach(btn => {
        btn.addEventListener("click", () => {
          activeCoachId = btn.dataset.lncoach;
          localStorage.setItem(COACH_KEY, activeCoachId);
          syncVsCoachPreview();
          if (vsCoachActive) { syncCoachHeader(); renderBoard(); coachSpeak(vcPick("start")); }
          else if (mistakesActive) { syncCoachHeader(); startMistakeDrill(curMistake); }
          else if (trainerActive) syncCoachHeader();
          else showCurrentStepCoach();
          if (game) updateCoachUI(currentPly > 0 ? game.moves[currentPly - 1] : null);
        });
      });

      document.getElementById("btnLnFlip").addEventListener("click", () => { flipped = !flipped; updateCoords(); renderBoard(); if (annots) annots.render(); });
      document.getElementById("btnLnHint").addEventListener("click", () => mistakesActive ? showMistakeHint(false) : (vsCoachActive ? showVsCoachHint() : (trainerActive ? showTrainerHint() : showCurrentStepCoach())));
      document.getElementById("btnLnPrev").addEventListener("click", () => {
        if (mistakesActive) {
          if (curMistake) startMistakeDrill(curMistake);
          return;
        }
        if (vsCoachActive) {
          if (!vcHistory.length || vcThinking) return;
          const stepsBack = (vcHistory.length >= 2 && state.turn === vcSide) ? 2 : 1;
          for (let i = 0; i < stepsBack && vcHistory.length; i++) {
            state = vcHistory.pop().prevState;
          }
          const last = vcHistory[vcHistory.length - 1];
          vcEvalWhite = last?.evalWhite ?? 15;
          vcIsMate = last?.isMate ?? false;
          vcMateIn = last?.mateIn ?? null;
          vcGameOver = false; vcResult = "*";
          clearFx();
          if (annots) annots.setHint(null);
          renderBoard();
          if (last?.badge) showVcCompactBadge(last.move.tr, last.move.tc, last.badge);
          return;
        }
        if (trainerActive && trOpening) {
          const target = Math.max(0, trStep - 1);
          startOpeningDrill(trOpening);
          lessonToken++;
          for (let i = 0; i < target; i++) {
            const mv = findBookMove(state, trOpening.moves[i]);
            if (!mv) break;
            const leg = generateLegalMoves(state);
            playedSans.push(moveToSan(state, mv, leg));
            state = applyMoveFast(state, mv);
            trStep++;
          }
          renderBoard();
          return;
        }
        if (stepIdx <= 0) return;
        const keepVar = varIdx;
        const target = Math.max(0, stepIdx - 1);
        loadLesson(curLesson.id, keepVar);
        lessonToken++; // cancel auto step timer
        const cSteps = getCurSteps();
        for (let i = 0; i < target; i++) {
          const st = cSteps[i];
          const leg = generateLegalMoves(state);
          const mv = uciToMove(leg, st.uci);
          if (!mv) break;
          playedSans.push(moveToSan(state, mv, leg));
          state = applyMoveFast(state, mv);
          stepIdx++;
        }
        renderBoard(); showCurrentStepCoach();
      });
      document.getElementById("btnLnNext").addEventListener("click", () => {
        if (mistakesActive) {
          if (!curMistake) {
            if (game) recordGameMistakes(game);
            const first = getFilteredMistakes()[0] || null;
            startMistakeDrill(first);
            return;
          }
          if (!msSolvedCur) { showMistakeHint(true); return; }
          const list = getFilteredMistakes();
          const idx = list.findIndex(x => x.id === curMistake.id);
          const next = list.slice(idx + 1).find(x => !x.solved) || list[(idx + 1) % list.length];
          startMistakeDrill(next || null);
          return;
        }
        if (vsCoachActive) { startVsCoach(); return; }
        if (trainerActive && trOpening) {
          if (trStep >= trOpening.moves.length) {
            const list = getDrillableOpenings();
            const idx = list.findIndex(o => o.name === trOpening.name);
            startOpeningDrill(list[(idx + 1) % list.length]);
          } else {
            const mv = findBookMove(state, trOpening.moves[trStep]);
            if (mv) {
              const leg = generateLegalMoves(state);
              playedSans.push(moveToSan(state, mv, leg));
              state = applyMoveFast(state, mv);
              trStep++;
              if (annots) annots.setHint(null);
              renderBoard();
              if (trStep >= trOpening.moves.length) finishOpeningDrill();
              else advanceTrainerOpponent();
            }
          }
          return;
        }
        const cSteps = getCurSteps();
        const lines = getLessonLines(curLesson);
        if (stepIdx >= cSteps.length) {
          if (varIdx + 1 < lines.length) {
            loadLesson(curLesson.id, varIdx + 1);
          } else {
            const idx = LESSONS.findIndex(l => l.id === curLesson.id);
            loadLesson(LESSONS[(idx + 1) % LESSONS.length].id, 0);
          }
        } else {
          applyLessonStep(true);
        }
      });

      document.querySelectorAll("#msFilterPills [data-msfilt]").forEach(btn => {
        btn.addEventListener("click", () => { msFilter = btn.dataset.msfilt; renderMistakeList(); });
      });
      document.getElementById("btnMsImport")?.addEventListener("click", () => {
        if (!game) { coachSpeak("Analyse a game first in the <b>Analyse</b> tab!"); return; }
        const added = recordGameMistakes(game);
        coachSpeak(added ? `Pulled <b>${added}</b> mistake${added === 1 ? "" : "s"} from your current review!` : "Already imported every mistake from this game!");
        const list = getFilteredMistakes();
        startMistakeDrill(list.find(x => !x.solved) || list[0] || null);
      });
      document.getElementById("btnMsClearSolved")?.addEventListener("click", () => {
        mistakes = mistakes.filter(m => !m.solved);
        saveMistakes();
        if (curMistake?.solved) curMistake = null;
        const list = getFilteredMistakes();
        startMistakeDrill(list[0] || null);
      });
      renderTrainerList();
      renderMistakeList();
      if (typeof SkillsApp !== "undefined") SkillsApp.renderVault();
      let lnSearchTimer = null;
      document.getElementById("lnLessonSearch")?.addEventListener("input", () => {
        clearTimeout(lnSearchTimer);
        lnSearchTimer = setTimeout(() => renderLessonList(), 140);
      });
      loadLesson(LESSONS[0].id);
      initChessHub();
    }

    /* ── ♟ Chess Hub (14 Rules · 64 Terms · 500 Famous Games DB) ── */
    const CHESS_RULES = [
      { title: "♟ Goal of Chess", body: "Trap the enemy king so it is attacked and has zero legal escapes — that's <b>checkmate</b>. Stalemate (no legal moves, NOT in check) is a draw." },
      { title: "🧩 Piece Values & Moves", body: "<b>Pawn (1)</b> forward 1 (2 from start), captures diagonally. <b>Knight (3)</b> L-shape, jumps pieces. <b>Bishop (3)</b> diagonals. <b>Rook (5)</b> ranks &amp; files. <b>Queen (9)</b> rook + bishop. <b>King (∞)</b> 1 square any way." },
      { title: "📐 Board Setup & White on Right", body: "Always set the board so each player's <b>bottom-right corner (h1 / a8) is a light square</b>. Queens stand on their own colour (white queen on d1, black queen on d8)." },
      { title: "🏰 Castling (O-O / O-O-O)", body: "Move your king 2 squares towards a rook, and the rook jumps over. Allowed only if: neither moved, squares between are empty, you're NOT in check, and the king doesn't cross or land in check." },
      { title: "⚡ En Passant", body: "If an enemy pawn pushes 2 squares right next to your pawn (landing beside it), you may capture it diagonally <i>as if it moved 1 square</i> — ONLY on the very next turn." },
      { title: "👑 Pawn Promotion", body: "When a pawn reaches the last rank (8th for White, 1st for Black), it immediately promotes into a Queen, Rook, Bishop, or Knight (even if you already have one)." },
      { title: "🚨 Check & Escape Rules", body: "When your king is attacked, you MUST escape immediately by only 3 ways: <b>Move</b> the king, <b>Block</b> the line (not possible vs. knights or double check), or <b>Capture</b> the attacker." },
      { title: "🤝 Touch-Move Rule (OTB)", body: "In official over-the-board play, touching one of your own pieces obliges you to move it (if legal), and touching an enemy piece obliges you to capture it. Say <i>“J'adoube”</i> (I adjust) <b>before</b> straightening a piece." },
      { title: "⏱ Clock & Flagging", body: "Always hit the chess clock with the <b>same hand</b> you moved the piece with. Running out of time loses — unless your opponent lacks sufficient material to ever checkmate you (draw)." },
      { title: "½ Stalemate & Repetition", body: "A game is drawn by <b>Stalemate</b> (no legal moves, not in check), <b>Threefold Repetition</b> (same position, turn, and rights reached 3 times — doesn't have to be consecutive), or mutual agreement." },
      { title: "📜 50-Move & 75-Move Rules", body: "If <b>50 full moves</b> pass with no pawn push and no capture, either side may claim a draw. Under FIDE rules, <b>75 moves</b> triggers an automatic draw." },
      { title: "⚖️ Insufficient Material", body: "Automatic draw when neither side can force checkmate: <b>K vs K</b>, <b>K+B vs K</b>, <b>K+N vs K</b>, or <b>K+B vs K+B</b> on the same colour. (K+B+N vs K <i>is</i> winning!)" },
      { title: "🎲 Chess960 Castling", body: "In Fischer Random (960), castling always lands your king on <b>g1/c1</b> (or g8/c8) and rook on <b>f1/d1</b> (or f8/d8) — even if the pieces didn't move far!" },
      { title: "📝 Algebraic Notation", body: "<code>K</code>=King, <code>Q</code>=Queen, <code>R</code>=Rook, <code>B</code>=Bishop, <code>N</code>=Knight (pawns have no letter). <code>x</code>=capture, <code>+</code>=check, <code>#</code>=mate, <code>=Q</code>=promotion, <code>O-O</code>=castle kingside, <code>O-O-O</code>=queenside." }
    ];

    const CHESS_TERMS = [
      { term: "Fork", cat: "Tactic", def: "One piece attacks two or more enemy pieces at the same time (classic knight Royal Fork!)." },
      { term: "Pin", cat: "Tactic", def: "A piece can't move because doing so exposes a more valuable piece (or the king) behind it." },
      { term: "Skewer", cat: "Tactic", def: "Reverse pin: you attack a valuable piece first, forcing it to move and expose the piece behind it." },
      { term: "Discovered Attack", cat: "Tactic", def: "Moving one piece reveals an attack from another piece hiding behind it." },
      { term: "Double Check", cat: "Tactic", def: "Two pieces give check simultaneously — the enemy king MUST move." },
      { term: "Zwischenzug", cat: "Tactic", def: "German for 'in-between move' — inserting a surprising check or threat before recapturing." },
      { term: "Deflection", cat: "Tactic", def: "Forcing an overloaded defender away from its crucial duty." },
      { term: "Decoy", cat: "Tactic", def: "Luring an enemy piece (usually the king) onto a terrible square." },
      { term: "Overloading", cat: "Tactic", def: "When one defender is asked to guard two separate threats at once." },
      { term: "Desperado", cat: "Tactic", def: "A doomed piece that captures as much material as possible before being taken." },
      { term: "Windmill", cat: "Tactic", def: "A ruthless seesaw of discovered checks and checks by a rook/bishop pair that wipes the board." },
      { term: "Interference", cat: "Tactic", def: "Placing a piece between two enemy pieces to cut their defensive connection." },
      { term: "Clearance", cat: "Tactic", def: "Moving (or sacrificing) a piece purely to vacate its square, rank, file, or diagonal for a teammate." },
      { term: "Removal of the Defender", cat: "Tactic", def: "Capturing or driving away the key piece guarding an important target." },
      { term: "Trapped Piece", cat: "Tactic", def: "A piece with zero safe escape squares — like a bishop buried behind pawns." },
      { term: "Back-Rank Mate", cat: "Mate", def: "Checkmate delivered on the 1st or 8th rank because the king is trapped behind its own pawns." },
      { term: "Smothered Mate", cat: "Mate", def: "A knight checkmates a king completely boxed in by its own pieces." },
      { term: "Arabian Mate", cat: "Mate", def: "A rook and knight teaming up to trap the enemy king cleanly in a corner." },
      { term: "Anastasia's Mate", cat: "Mate", def: "A knight covers escape squares along the edge while a rook delivers mate on the h- or a-file." },
      { term: "Boden's Mate", cat: "Mate", def: "Criss-crossing twin bishops slicing up a castled king on the queenside." },
      { term: "Greek Gift", cat: "Mate", def: "The classic <code>Bxh7+!</code> (or <code>Bxh2+!</code>) bishop sacrifice ripping open a castled king." },
      { term: "Epaulette Mate", cat: "Mate", def: "A queen mates a king flanked symmetrically by its own two pieces (like shoulder pads)." },
      { term: "Fool's Mate", cat: "Mate", def: "The fastest possible checkmate in chess — just 2 moves (<code>1. f3 e5 2. g4 Qh4#</code>)." },
      { term: "Scholar's Mate", cat: "Mate", def: "The famous 4-move mate targeting f7 with queen and bishop (defend easily with <code>...g6</code> or <code>...Qe7</code>)." },
      { term: "Zugzwang", cat: "Endgame", def: "When ANY move you make worsens your position — you'd rather pass, if chess allowed it." },
      { term: "Opposition", cat: "Endgame", def: "Two kings staring directly at each other with one square between them — crucial in pawn endgames." },
      { term: "Triangulation", cat: "Endgame", def: "Taking a 3-move king detour to pass the turn and hand your opponent zugzwang." },
      { term: "Lucena Position", cat: "Endgame", def: "The famous winning rook-endgame method using the 'bridge' to block checks and promote." },
      { term: "Philidor Position", cat: "Endgame", def: "The essential drawing fortress in rook endgames: hold the 6th rank, then check from behind." },
      { term: "Passed Pawn", cat: "Endgame", def: "A pawn with zero enemy pawns ahead of it on the same or adjacent files." },
      { term: "Outside Passed Pawn", cat: "Endgame", def: "A far-flung passed pawn that distracts the enemy king while yours gobbles the other side." },
      { term: "Rule of the Square", cat: "Endgame", def: "A quick geometry trick to see if a lone king can catch a racing passed pawn." },
      { term: "Wrong-Colour Bishop", cat: "Endgame", def: "When a bishop doesn't match a rook-pawn's promotion square, allowing the defender to draw in the corner." },
      { term: "Fortress", cat: "Endgame", def: "An unbreakable defensive wall that draws even when down material." },
      { term: "Doubled Pawns", cat: "Structure", def: "Two friendly pawns stacked on the same file — usually easier to target long-term." },
      { term: "Isolated Pawn", cat: "Structure", def: "A pawn with no friendly pawns on neighbouring files to defend it." },
      { term: "Backward Pawn", cat: "Structure", def: "A pawn stranded behind its neighbours on a half-open file, stuck as a juicy target." },
      { term: "Hanging Pawns", cat: "Structure", def: "Two side-by-side pawns (often c and d) with no pawn support on either flank." },
      { term: "Pawn Chain", cat: "Structure", def: "A diagonal staircase of pawns protecting each other — attack its base!" },
      { term: "Pawn Majority", cat: "Structure", def: "Having more pawns than your opponent on one wing, ideal for creating a passed pawn." },
      { term: "Hole", cat: "Structure", def: "A permanently weak square that can never be guarded by any friendly pawn again." },
      { term: "Outpost", cat: "Strategy", def: "A safe, strong square (often for a knight) that no enemy pawn can kick you off." },
      { term: "Open File", cat: "Strategy", def: "A vertical column with zero pawns from either side — ideal highway for rooks." },
      { term: "Semi-Open File", cat: "Strategy", def: "A file containing only the opponent's pawns — great for attacking them with rooks." },
      { term: "Pig on the 7th", cat: "Strategy", def: "A rook invading the opponent's 2nd rank (your 7th), gobbling pawns and trapping the king." },
      { term: "Bishop Pair", cat: "Strategy", def: "Keeping both light- and dark-squared bishops while your opponent has lost one." },
      { term: "Bad Bishop", cat: "Strategy", def: "A bishop hemmed in by its own pawns standing on the exact same colour squares." },
      { term: "Good Bishop", cat: "Strategy", def: "A bishop roaming freely because your pawns sit on the opposite colour." },
      { term: "Battery", cat: "Tactic", def: "Two aligned pieces attacking the same line (like doubled rooks or queen + bishop)." },
      { term: "X-Ray", cat: "Tactic", def: "Attacking or defending a square <i>through</i> another piece along a line." },
      { term: "Luft", cat: "Strategy", def: "German for 'air' — pushing h3/g3 (or h6/g6) so your castled king never suffers back-rank mate." },
      { term: "Prophylaxis", cat: "Strategy", def: "Preventing your opponent's idea before they even get to execute it." },
      { term: "Tempo", cat: "Strategy", def: "One single move or unit of time. Gaining a tempo means developing while forcing the opponent to react." },
      { term: "Initiative", cat: "Strategy", def: "Being the player making threats and dictating the flow while the opponent reacts." },
      { term: "Exchange Sacrifice", cat: "Strategy", def: "Giving up a rook for a knight or bishop (usually for positional dominance or attack)." },
      { term: "Compensation", cat: "Strategy", def: "Non-material rewards (activity, safer king, attack) justifying being down pawns or pieces." },
      { term: "Gambit", cat: "Opening", def: "Voluntarily sacrificing a pawn or piece in the opening for fast development or an attack." },
      { term: "Fianchetto", cat: "Opening", def: "Developing a bishop to b2/g2 (or b7/g7) along the longest diagonal on the board." },
      { term: "Transposition", cat: "Opening", def: "Reaching the exact same position through a different move order." },
      { term: "Novelty", cat: "Opening", def: "A brand-new move played for the first time in recorded master chess history." },
      { term: "Tabiya", cat: "Opening", def: "A standard opening starting point reached after well-known theory where the real battle begins." },
      { term: "Perpetual Check", cat: "Draw", def: "Forcing a draw by giving unstoppable checks forever." },
      { term: "Hope Chess", cat: "Habit", def: "Playing a sneaky move hoping your opponent misses the obvious refutation." },
      { term: "Blunder", cat: "Rating", def: "A big mistake (??) that hangs material, mate, or blows a winning advantage." }
    ];

    const CHESS_CAT_GUIDE = {
      Tactic: {
        deep: "Tactics are short, forcing move sequences that exploit loose pieces, exposed kings, or overloaded defenders. Before making a quiet move, always scan forcing <b>checks, captures, and threats</b> first — both for yourself and your opponent.",
        tip: "Ask on every turn: <i>“What is undefended, and what squares do my pieces line up on?”</i> Practice these patterns daily in <b>Puzzles</b>."
      },
      Mate: {
        deep: "Mating patterns are repeatable checkmate shapes. Memorising them helps you spot kills instantaneously — and just as importantly, warns you when your own king is drifting into a deadly net.",
        tip: "Create an escape square (<i>luft</i>) for your castled king once queens and rooks hit open files."
      },
      Endgame: {
        deep: "With fewer pieces on the board, precision matters more than flashy threats. Your <b>king transforms into an active attacking piece</b>, and passed pawns become decisive queens-in-waiting.",
        tip: "In king-and-pawn endgames, count tempos carefully and march your king <i>in front</i> of your pawn."
      },
      Structure: {
        deep: "Pawn structures act like the skeleton of the entire game — pawns can't move backwards, so every pawn push permanently shapes diagonals, outposts, and open files for the rooks.",
        tip: "Only push pawns when it wins space, unlocks a piece, stops an opponent's break, or creates a real weakness."
      },
      Strategy: {
        deep: "Strategy is long-term planning: improving your worst piece, clamping down on key squares, seizing open files, and denying your opponent counterplay even when no tactic is on the board yet.",
        tip: "Ask: <i>“Which piece of mine is doing the least right now?”</i> — then reroute it to a stronger square."
      },
      Opening: {
        deep: "Opening concepts help you fight for the centre, develop minor pieces rapidly, tuck the king to safety early, and enter a middlegame where every piece works together.",
        tip: "Avoid moving the same piece twice or launching early queen raids until your knights and bishops are active."
      },
      Draw: {
        deep: "Knowing how draws work lets you save hopeless positions by steering into perpetuals, stalemates, or fortresses — and prevents you from throwing away a winning game by repetition.",
        tip: "When down material, keep trading pawns or chase the exposed enemy king for unstoppable checks."
      },
      Habit: {
        deep: "Strong players never assume the opponent will blunder. Calculate what happens if your opponent finds the <i>very best</i> defence — that's how you eliminate hope chess forever.",
        tip: "Run <b>Analyse</b> on every loss and drill the saved blunders inside <b>Learn → Mistakes</b>."
      },
      Rating: {
        deep: "Move classifications measure centipawn loss against Stockfish's best choice. Big drops usually come from missing a forcing check, capture, or hanging piece.",
        tip: "Before clicking a move, pause 3 seconds for a quick blunder check: <i>“What does this move stop guarding?”</i>"
      }
    };

    const CHESS_RULE_GUIDE = {
      "♟ Goal of Chess": {
        deep: "You never actually capture the enemy king — the game ends the instant the king is attacked with zero legal escapes (move, block, or capture). Capturing material only helps you build up enough power to reach checkmate.",
        tip: "Always check king safety before grabbing a suspicious free pawn!"
      },
      "🏰 Castling (O-O / O-O-O)": {
        deep: "Castling is the only move in chess where you move <b>two pieces in one turn</b>. Even if your rook is attacked (or passes through an attacked square like b1), queenside castling is still legal — only the <i>king's</i> start, crossed, and landing squares must be safe.",
        tip: "In open positions, try to castle within the first 8–10 moves."
      },
      "⚡ En Passant": {
        deep: "Introduced centuries ago so pawns couldn't sneak past enemy pawns using the new two-square start jump. It is strictly legal <b>only on the very next turn</b> immediately after the double push — if you delay even one move, the right vanishes forever.",
        tip: "En passant can even uncover a discovered check or deliver checkmate itself!"
      },
      "🤝 Touch-Move Rule (OTB)": {
        deep: "In over-the-board tournaments, once your fingers touch a piece with intent to move it, you're locked in — even if it hangs your queen! If you simply want to centre a crooked piece on its square, announce <i>“J'adoube”</i> clearly <b>before</b> touching it.",
        tip: "Sit on your hands while calculating so you never accidentally brush a piece."
      },
      "⚖️ Insufficient Material": {
        deep: "Under FIDE rules, flagging isn't a loss if no legal sequence of moves could ever checkmate you. Because two knights alone can't <i>force</i> mate (even though a mate exists if the opponent walks into the corner), flagging vs. K+N+N still counts as a win for the side with time unless agreed otherwise — whereas K vs K+B or K+N is an instant draw.",
        tip: "Learn K+Q vs K and K+R vs K first — they show up constantly in real games!"
      },
      "🎲 Chess960 Castling": {
        deep: "All 960 legal Fischer Random back ranks obey three rules: opposite-colour bishops, king strictly between the two rooks, and mirrored Black pieces. Castling still ends with K+R on the exact classic squares (<code>g1/f1</code> or <code>c1/d1</code>).",
        tip: "Try <b>Play → Bots → Chess960</b> right here on PaperChess to out-think memorised opening theory!"
      }
    };

    const FAMOUS_GAMES = ALL_FAMOUS_GAMES;

    let chDrawerItems = [];
    let chDrawerIdx = -1;
    let chDrawerWired = false;

    function openChessDrawer(items, idx) {
      chDrawerItems = items;
      chDrawerIdx = (idx + items.length) % items.length;
      const item = chDrawerItems[chDrawerIdx];
      if (!item) return;
      document.getElementById("chDrawerTag").textContent = item.tag;
      document.getElementById("chDrawerTitle").textContent = item.title;
      document.getElementById("chDrawerLead").innerHTML = item.lead;
      document.getElementById("chDrawerDeep").innerHTML = item.deep;
      document.getElementById("chDrawerTip").innerHTML = item.tip;
      document.getElementById("chDrawer").classList.add("open");
      document.getElementById("chDrawerBackdrop").classList.add("open");
      document.getElementById("chDrawer").setAttribute("aria-hidden", "false");
      document.querySelectorAll("#chessRulesPane .ch-card, #chessTermsList .ch-card").forEach(c => c.classList.remove("selected"));
      const sel = document.querySelector(`[data-chkey="${item.key}"]`);
      if (sel) sel.classList.add("selected");
      wireChessDrawerOnce();
    }
    function closeChessDrawer() {
      document.getElementById("chDrawer")?.classList.remove("open");
      document.getElementById("chDrawerBackdrop")?.classList.remove("open");
      document.getElementById("chDrawer")?.setAttribute("aria-hidden", "true");
      document.querySelectorAll("#chessRulesPane .ch-card, #chessTermsList .ch-card").forEach(c => c.classList.remove("selected"));
    }
    function wireChessDrawerOnce() {
      if (chDrawerWired) return;
      chDrawerWired = true;
      document.getElementById("chDrawerClose")?.addEventListener("click", closeChessDrawer);
      document.getElementById("chDrawerBackdrop")?.addEventListener("click", closeChessDrawer);
      document.getElementById("chDrawerPrev")?.addEventListener("click", () => {
        if (chDrawerItems.length) openChessDrawer(chDrawerItems, chDrawerIdx - 1);
      });
      document.getElementById("chDrawerNext")?.addEventListener("click", () => {
        if (chDrawerItems.length) openChessDrawer(chDrawerItems, chDrawerIdx + 1);
      });
      window.addEventListener("keydown", e => {
        if (!document.getElementById("chDrawer")?.classList.contains("open")) return;
        if (e.key === "Escape") closeChessDrawer();
        else if (e.key === "ArrowLeft") openChessDrawer(chDrawerItems, chDrawerIdx - 1);
        else if (e.key === "ArrowRight") openChessDrawer(chDrawerItems, chDrawerIdx + 1);
      });
    }

    function renderChessRules() {
      const box = document.getElementById("chessRulesPane");
      if (!box) return;
      const drawerItems = CHESS_RULES.map((r, i) => {
        const g = CHESS_RULE_GUIDE[r.title] || {
          deep: "Mastering the exact rules ensures you spot legal edge cases, never lose a won position on a technicality, and feel confident both online and over the board.",
          tip: "Test any edge case live inside <b>Chess → Position Builder</b> or <b>Analyse</b>!"
        };
        return { key: `rule-${i}`, tag: "Rule", title: r.title, lead: r.body, deep: g.deep, tip: g.tip };
      });
      box.innerHTML = CHESS_RULES.map((r, i) => `<div class="ch-card" data-chkey="rule-${i}" role="button" tabindex="0"><strong>${r.title}</strong><p>${r.body}</p></div>`).join("");
      box.querySelectorAll(".ch-card").forEach((el, i) => {
        el.addEventListener("click", () => openChessDrawer(drawerItems, i));
        el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openChessDrawer(drawerItems, i); } });
      });
    }
    function renderChessTerms() {
      const box = document.getElementById("chessTermsList");
      if (!box) return;
      const q = (document.getElementById("chessTermSearch")?.value || "").trim().toLowerCase();
      const list = CHESS_TERMS.filter(t => !q || t.term.toLowerCase().includes(q) || t.cat.toLowerCase().includes(q) || t.def.toLowerCase().includes(q));
      if (!list.length) { box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:6px;">No matching terms.</div>`; return; }
      const drawerItems = list.map((t, i) => {
        const g = CHESS_CAT_GUIDE[t.cat] || CHESS_CAT_GUIDE.Strategy;
        return { key: `term-${i}`, tag: t.cat, title: t.term, lead: t.def, deep: g.deep, tip: g.tip };
      });
      box.innerHTML = list.map((t, i) => `<div class="ch-card" data-chkey="term-${i}" role="button" tabindex="0"><div class="ch-game-meta"><strong>${t.term}</strong><span class="ch-term-tag">${t.cat}</span></div><p>${t.def}</p></div>`).join("");
      box.querySelectorAll(".ch-card").forEach((el, i) => {
        el.addEventListener("click", () => openChessDrawer(drawerItems, i));
        el.addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openChessDrawer(drawerItems, i); } });
      });
    }
    let chGamesLimit = 60;
    let chGamesBound = false;
    function renderFamousGames(resetLimit = false) {
      const box = document.getElementById("chessGamesList");
      if (!box) return;
      if (resetLimit) chGamesLimit = 60;
      const q = (document.getElementById("chessGameSearch")?.value || "").trim().toLowerCase();
      const list = FAMOUS_GAMES.filter(g => !q || g.title.toLowerCase().includes(q) || g.white.toLowerCase().includes(q) || g.black.toLowerCase().includes(q) || g.year.toLowerCase().includes(q) || g.eco.toLowerCase().includes(q));
      if (!list.length) { box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:6px;">No matching famous games.</div>`; return; }
      const visible = list.slice(0, chGamesLimit);
      const rem = list.length - visible.length;
      const cards = visible.map(g => `
        <div class="ch-card">
          <div class="ch-game-meta">
            <strong>${g.title} <span style="color:var(--text-muted);font-weight:600;">(${g.year})</span></strong>
            <span class="ch-term-tag">${g.eco} · ${g.result}</span>
          </div>
          <div style="font-size:11px;color:var(--text);font-weight:700;margin-bottom:2px;">${g.white} vs. ${g.black}</div>
          <p>${g.note}</p>
          <div style="margin-top:6px;display:flex;justify-content:flex-end;">
            <button type="button" class="btn accent" data-fg-load="${g.id}" style="padding:4px 10px;font-size:11px;">Analyse →</button>
          </div>
        </div>`).join("");
      const moreBtn = rem > 0
        ? `<button type="button" class="btn" id="btnChGamesMore" style="grid-column:1/-1;justify-self:center;padding:8px 18px;font-size:12px;margin-top:4px;">Show more games (${rem} left)</button>`
        : "";
      box.innerHTML = cards + moreBtn;
      if (!chGamesBound) {
        chGamesBound = true;
        box.addEventListener("click", ev => {
          const more = ev.target.closest("#btnChGamesMore");
          if (more) { chGamesLimit += 60; renderFamousGames(false); return; }
          const btn = ev.target.closest("[data-fg-load]");
          if (!btn) return;
          const found = FAMOUS_GAMES.find(x => x.id === btn.dataset.fgLoad);
          if (!found) return;
          switchView("analyze");
          document.querySelector('[data-side="moves"]')?.click();
          loadAndAnalyze(found.pgn, null);
        });
      }
    }
    function renderChessHub() {
      renderChessRules();
      renderChessTerms();
      renderFamousGames();
    }
    function initChessHub() {
      renderChessHub();
      document.querySelectorAll("#chessSubTabs [data-chtab]").forEach(btn => {
        btn.addEventListener("click", () => {
          const tab = btn.dataset.chtab;
          document.querySelectorAll("#chessSubTabs [data-chtab]").forEach(b => b.classList.toggle("active", b === btn));
          document.getElementById("chessRulesPane").style.display = tab === "rules" ? "grid" : "none";
          document.getElementById("chessTermsPane").style.display = tab === "terms" ? "block" : "none";
          document.getElementById("chessGamesPane").style.display = tab === "games" ? "block" : "none";
          const clk = document.getElementById("chessClockPane");
          if (clk) clk.style.display = tab === "clock" ? "block" : "none";
          const bld = document.getElementById("chessBuilderPane");
          if (bld) bld.style.display = tab === "builder" ? "block" : "none";
          if (tab === "builder") window.ChessBuilder?.render?.();
        });
      });
      let chTermTimer = null, chGameTimer = null;
      document.getElementById("chessTermSearch")?.addEventListener("input", () => {
        clearTimeout(chTermTimer);
        chTermTimer = setTimeout(renderChessTerms, 120);
      });
      document.getElementById("chessGameSearch")?.addEventListener("input", () => {
        clearTimeout(chGameTimer);
        chGameTimer = setTimeout(() => renderFamousGames(true), 140);
      });
      initOtbClock();
    }

    function initOtbClock() {
      const padW = document.getElementById("otbPadW");
      const padB = document.getElementById("otbPadB");
      const timeWEl = document.getElementById("otbTimeW");
      const timeBEl = document.getElementById("otbTimeB");
      const movesWEl = document.getElementById("otbMovesW");
      const movesBEl = document.getElementById("otbMovesB");
      const btnPause = document.getElementById("otbBtnPause");
      const btnReset = document.getElementById("otbBtnReset");
      const btnFlip = document.getElementById("otbBtnFlip");
      const delayWEl = document.getElementById("otbDelayW");
      const delayBEl = document.getElementById("otbDelayB");
      const stageWEl = document.getElementById("otbStageW");
      const stageBEl = document.getElementById("otbStageB");
      if (!padW || !padB || padW.dataset.bound) return;
      padW.dataset.bound = "1";

      // Advanced OTB Clock State: Fischer / Simple Delay / Bronstein + Asymmetric Odds + Multi-Stage
      let baseW = 300000, baseB = 300000, incW = 0, incB = 0;
      let timingMode = "fischer"; // "fischer" | "delay" | "bronstein"
      let asymOn = false;
      let multiOn = false, stageMoves = 40, stageBonusMs = 30 * 60000, stageRepeat = false;
      let stageW = 1, stageB = 1;
      let tW = baseW, tB = baseB, mW = 0, mB = 0;
      let delayLeft = 0, turnElapsed = 0;
      let active = null, paused = false, flagged = null, lastTs = 0, raf = null;

      const fmt = ms => {
        const clamped = Math.max(0, ms);
        const totalSec = clamped / 1000;
        if (totalSec < 10) return totalSec.toFixed(1);
        const s = Math.ceil(totalSec);
        const mm = Math.floor(s / 60);
        const ss = s % 60;
        return `${String(mm).padStart(2, "0")}:${String(ss).padStart(2, "0")}`;
      };

      const render = () => {
        timeWEl.textContent = flagged === "w" ? "FLAGGED!" : fmt(tW);
        timeBEl.textContent = flagged === "b" ? "FLAGGED!" : fmt(tB);
        movesWEl.textContent = `Moves: ${mW}`;
        movesBEl.textContent = `Moves: ${mB}`;
        const showDelW = timingMode === "delay" && active === "w" && delayLeft > 0 && !paused && !flagged;
        const showDelB = timingMode === "delay" && active === "b" && delayLeft > 0 && !paused && !flagged;
        if (delayWEl) {
          delayWEl.style.display = showDelW ? "inline-block" : "none";
          if (showDelW) delayWEl.textContent = `DELAY ${(delayLeft / 1000).toFixed(1)}s`;
        }
        if (delayBEl) {
          delayBEl.style.display = showDelB ? "inline-block" : "none";
          if (showDelB) delayBEl.textContent = `DELAY ${(delayLeft / 1000).toFixed(1)}s`;
        }
        if (stageWEl) {
          stageWEl.style.display = multiOn ? "inline-block" : "none";
          if (multiOn) stageWEl.textContent = `S${stageW}`;
        }
        if (stageBEl) {
          stageBEl.style.display = multiOn ? "inline-block" : "none";
          if (multiOn) stageBEl.textContent = `S${stageB}`;
        }
        padW.classList.toggle("running", active === "w" && !paused && !flagged);
        padB.classList.toggle("running", active === "b" && !paused && !flagged);
        padW.classList.toggle("low", tW > 0 && tW < 10000 && active === "w" && !paused);
        padB.classList.toggle("low", tB > 0 && tB < 10000 && active === "b" && !paused);
        padW.classList.toggle("flagged", flagged === "w");
        padB.classList.toggle("flagged", flagged === "b");
        if (btnPause) btnPause.textContent = paused ? "▶ Resume" : "⏸ Pause";
      };

      const stopLoop = () => { if (raf) { cancelAnimationFrame(raf); raf = null; } };
      const startTurnTiming = side => {
        turnElapsed = 0;
        delayLeft = timingMode === "delay" ? (side === "w" ? incW : incB) : 0;
      };
      const tick = now => {
        if (!active || paused || flagged) { raf = null; return; }
        const dt = Math.max(0, now - lastTs);
        lastTs = now;
        turnElapsed += dt;
        let drain = dt;
        if (timingMode === "delay" && delayLeft > 0) {
          const used = Math.min(delayLeft, drain);
          delayLeft -= used;
          drain -= used;
        }
        if (drain > 0) {
          if (active === "w") {
            tW = Math.max(0, tW - drain);
            if (tW === 0) { flagged = "w"; active = null; try { Sound.badge("blunder"); } catch {} }
          } else {
            tB = Math.max(0, tB - drain);
            if (tB === 0) { flagged = "b"; active = null; try { Sound.badge("blunder"); } catch {} }
          }
        }
        render();
        if (active && !paused && !flagged) raf = requestAnimationFrame(tick);
      };

      const maybeGrantStageBonus = side => {
        if (!multiOn || stageMoves <= 0 || stageBonusMs <= 0) return;
        const m = side === "w" ? mW : mB;
        const curStage = side === "w" ? stageW : stageB;
        const hit = stageRepeat ? (m > 0 && m % stageMoves === 0) : (curStage === 1 && m >= stageMoves);
        if (hit) {
          if (side === "w") { tW += stageBonusMs; stageW++; }
          else { tB += stageBonusMs; stageB++; }
          try { Sound.badge("great"); } catch {}
          showGlobalToast?.(`${side === "w" ? "White" : "Black"} hit move ${m}! +${Math.round(stageBonusMs / 60000)} min added.`, "ok");
        }
      };

      const press = side => {
        if (flagged) return;
        if (!active) {
          // Pressing White starts Black (and vice versa) just like a real clock!
          active = side === "w" ? "b" : "w";
          if (side === "w") mW++; else mB++;
          maybeGrantStageBonus(side);
          startTurnTiming(active);
          paused = false;
          lastTs = performance.now();
          try { Sound.move(); } catch {}
          render();
          stopLoop();
          raf = requestAnimationFrame(tick);
          return;
        }
        if (paused) {
          paused = false;
          lastTs = performance.now();
          render();
          stopLoop();
          raf = requestAnimationFrame(tick);
          return;
        }
        if (active !== side) return;
        const myInc = side === "w" ? incW : incB;
        if (timingMode === "fischer") {
          if (side === "w") tW += myInc; else tB += myInc;
        } else if (timingMode === "bronstein") {
          const refund = Math.min(turnElapsed, myInc);
          if (side === "w") tW += refund; else tB += refund;
        }
        if (side === "w") { mW++; maybeGrantStageBonus("w"); active = "b"; }
        else { mB++; maybeGrantStageBonus("b"); active = "w"; }
        startTurnTiming(active);
        lastTs = performance.now();
        try { Sound.move(); } catch {}
        render();
      };

      const reset = (newBaseW = baseW, newIncW = incW, newBaseB = newBaseW, newIncB = newIncW) => {
        stopLoop();
        baseW = newBaseW; incW = newIncW; baseB = newBaseB; incB = newIncB;
        tW = baseW; tB = baseB; mW = 0; mB = 0;
        stageW = 1; stageB = 1; delayLeft = 0; turnElapsed = 0;
        active = null; paused = false; flagged = null;
        render();
      };

      // Instant palm-slam friendly input (fires on FIRST finger contact, ignores multi-touch & trailing click!)
      const lastSlamAt = { w: 0, b: 0 };
      const bindSlamPad = (el, side) => {
        const trigger = e => {
          if (e.type === "mousedown" && e.button !== 0) return;
          e.preventDefault();
          const now = performance.now();
          if (now - lastSlamAt[side] < 90) return; // debounce 2–5 fingers slamming together as 1 press
          lastSlamAt[side] = now;
          press(side);
        };
        el.addEventListener("touchstart", trigger, { passive: false });
        el.addEventListener("pointerdown", e => {
          if (e.pointerType === "touch") return; // already handled instantaneously by touchstart
          trigger(e);
        });
        // Keyboard accessibility (Enter/Space focused on pad)
        el.addEventListener("click", e => {
          if (e.detail === 0) press(side);
        });
      };
      bindSlamPad(padW, "w");
      bindSlamPad(padB, "b");
      btnPause?.addEventListener("click", () => {
        if (!active || flagged) return;
        paused = !paused;
        if (!paused) { lastTs = performance.now(); stopLoop(); raf = requestAnimationFrame(tick); }
        render();
      });
      btnReset?.addEventListener("click", () => reset());
      btnFlip?.addEventListener("click", () => padB.classList.toggle("flipped"));

      const btnFs = document.getElementById("otbBtnFullscreen");
      const wrapFs = document.querySelector(".otb-clock-wrap");
      const setFs = on => {
        if (!wrapFs) return;
        wrapFs.classList.toggle("is-fullscreen", on);
        if (btnFs) btnFs.textContent = on ? "✕ Exit" : "⛶ Fullscreen";
        if (on) {
          wrapFs.requestFullscreen?.().catch?.(() => {});
        } else if (document.fullscreenElement) {
          document.exitFullscreen?.().catch?.(() => {});
        }
      };
      btnFs?.addEventListener("click", () => setFs(!wrapFs?.classList.contains("is-fullscreen")));
      document.addEventListener("fullscreenchange", () => {
        if (!document.fullscreenElement && wrapFs?.classList.contains("is-fullscreen")) {
          wrapFs.classList.remove("is-fullscreen");
          if (btnFs) btnFs.textContent = "⛶ Fullscreen";
        }
      });
      document.addEventListener("keydown", e => {
        if (e.key === "Escape" && wrapFs?.classList.contains("is-fullscreen")) setFs(false);
      });

      document.querySelectorAll("#otbPresets [data-otb]").forEach(btn => {
        btn.addEventListener("click", () => {
          document.querySelectorAll("#otbPresets [data-otb], #otbArmageddon").forEach(b => b.classList.toggle("active", b === btn));
          setAsym(false);
          const [sec, inc] = btn.dataset.otb.split(",").map(Number);
          const minInp = document.getElementById("otbCustomMin");
          const incInp = document.getElementById("otbCustomInc");
          if (minInp) minInp.value = Math.max(1, Math.round(sec / 60));
          if (incInp) incInp.value = inc || 0;
          reset(sec * 1000, (inc || 0) * 1000);
        });
      });

      document.getElementById("otbApplyCustom")?.addEventListener("click", () => {
        const mins = Math.max(1, Math.min(180, Number(document.getElementById("otbCustomMin")?.value || 5)));
        const inc = Math.max(0, Math.min(60, Number(document.getElementById("otbCustomInc")?.value || 0)));
        document.querySelectorAll("#otbPresets [data-otb], #otbArmageddon").forEach(b => b.classList.remove("active"));
        reset(mins * 60000, inc * 1000, mins * 60000, inc * 1000);
      });

      // Timing mode switcher (Fischer / Simple Delay / Bronstein)
      document.querySelectorAll("#otbTimingModes [data-otbmode]").forEach(btn => {
        btn.addEventListener("click", () => {
          timingMode = btn.dataset.otbmode || "fischer";
          document.querySelectorAll("#otbTimingModes [data-otbmode]").forEach(b => b.classList.toggle("active", b === btn));
          const lbl = document.getElementById("otbIncLbl");
          if (lbl) {
            const inp = lbl.querySelector("input");
            lbl.childNodes[0].nodeValue = timingMode === "delay" ? "Delay s " : (timingMode === "bronstein" ? "Bron s " : "+Sec ");
            if (inp && timingMode === "delay" && Number(inp.value) === 0) inp.value = 3;
          }
          if (timingMode === "delay" && incW === 0 && incB === 0) {
            incW = 3000; incB = 3000;
            const cInc = document.getElementById("otbCustomInc");
            if (cInc) cInc.value = 3;
          }
          reset(baseW, incW, baseB, incB);
        });
      });

      // Asymmetric (Time Odds) toggle & apply
      const setAsym = on => {
        asymOn = on;
        document.getElementById("otbToggleAsym")?.classList.toggle("active", on);
        const symRow = document.getElementById("otbSymRow");
        const asymRow = document.getElementById("otbAsymRow");
        if (symRow) symRow.style.display = on ? "none" : "flex";
        if (asymRow) asymRow.style.display = on ? "flex" : "none";
      };
      document.getElementById("otbToggleAsym")?.addEventListener("click", () => setAsym(!asymOn));
      document.getElementById("otbApplyAsym")?.addEventListener("click", () => {
        const wM = Math.max(1, Math.min(180, Number(document.getElementById("otbWMin")?.value || 5)));
        const wI = Math.max(0, Math.min(60, Number(document.getElementById("otbWInc")?.value || 0)));
        const bM = Math.max(1, Math.min(180, Number(document.getElementById("otbBMin")?.value || 4)));
        const bI = Math.max(0, Math.min(60, Number(document.getElementById("otbBInc")?.value || 0)));
        document.querySelectorAll("#otbPresets [data-otb], #otbArmageddon").forEach(b => b.classList.remove("active"));
        reset(wM * 60000, wI * 1000, bM * 60000, bI * 1000);
      });

      // Armageddon quick toggle (ON: White 5:00 vs Black 4:00 · OFF: back to 5+0)
      document.getElementById("otbArmageddon")?.addEventListener("click", e => {
        const wasActive = e.currentTarget.classList.contains("active");
        if (wasActive) {
          e.currentTarget.classList.remove("active");
          document.querySelector('#otbPresets [data-otb="300,0"]')?.classList.add("active");
          setAsym(false);
          const minInp = document.getElementById("otbCustomMin"), incInp = document.getElementById("otbCustomInc");
          if (minInp) minInp.value = 5; if (incInp) incInp.value = 0;
          reset(300000, 0, 300000, 0);
          showGlobalToast?.("Armageddon OFF — back to 5+0.", "ok");
          return;
        }
        document.querySelectorAll("#otbPresets [data-otb]").forEach(b => b.classList.remove("active"));
        e.currentTarget.classList.add("active");
        setAsym(true);
        const wM = document.getElementById("otbWMin"), wI = document.getElementById("otbWInc");
        const bM = document.getElementById("otbBMin"), bI = document.getElementById("otbBInc");
        if (wM) wM.value = 5; if (wI) wI.value = 0;
        if (bM) bM.value = 4; if (bI) bI.value = 0;
        reset(300000, 0, 240000, 0);
        showGlobalToast?.("Armageddon: White 5:00 vs Black 4:00 (draw odds for Black)!", "ok");
      });

      // Multi-Stage Classical Time Control toggle & apply
      document.getElementById("otbToggleMulti")?.addEventListener("click", e => {
        multiOn = !multiOn;
        e.currentTarget.classList.toggle("active", multiOn);
        const row = document.getElementById("otbMultiRow");
        if (row) row.style.display = multiOn ? "flex" : "none";
        render();
      });
      document.getElementById("otbApplyMulti")?.addEventListener("click", () => {
        stageMoves = Math.max(1, Math.min(100, Number(document.getElementById("otbStageMoves")?.value || 40)));
        stageBonusMs = Math.max(1, Math.min(120, Number(document.getElementById("otbStageBonus")?.value || 30))) * 60000;
        stageRepeat = !!document.getElementById("otbStageRepeat")?.checked;
        multiOn = true;
        document.getElementById("otbToggleMulti")?.classList.add("active");
        stageW = 1; stageB = 1;
        render();
        showGlobalToast?.(`Multi-Stage set: +${Math.round(stageBonusMs / 60000)}m after move ${stageMoves}${stageRepeat ? " (repeating)" : ""}!`, "ok");
      });

      document.addEventListener("keydown", e => {
        if (e.code !== "Space") return;
        const pane = document.getElementById("chessClockPane");
        if (!pane || pane.style.display === "none") return;
        const view = document.getElementById("view-chess");
        if (!view || !view.classList.contains("active")) return;
        if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
        e.preventDefault();
        press(active || "w");
      });

      render();
    }

    return { ensureInit, renderChessHub, recordGameMistakes, refreshPieces: () => { if (initialized) renderBoard(); } };
  })();

  /* ══════════════════════════════════════════════════════════════
     13. SETTINGS MODAL (Engine · Depth · Coach · Theme · Audio · Toggles)
     ══════════════════════════════════════════════════════════════ */
  const SETTINGS_KEY = "paperchess_settings_v1";
  const BOARD_THEMES = {
    charcoal:   { name: "Charcoal",    light: "#a8adb5", dark: "#4b5059", lastL: "#7fb07a", lastD: "#4a754c" },
    emerald:    { name: "Emerald",     light: "#b8ccb6", dark: "#3f6149", lastL: "#d4e07c", lastD: "#89a342" },
    tournament: { name: "Tournament",  light: "#eeeed2", dark: "#769656", lastL: "#f6f669", lastD: "#baca2b" },
    wood:       { name: "Wood",        light: "#e0c49a", dark: "#8f623d", lastL: "#e8cf6b", lastD: "#b5963e" },
    walnut:     { name: "Walnut",      light: "#d4b48c", dark: "#6f472b", lastL: "#e0c259", lastD: "#9e7c2f" },
    ice:        { name: "Ice",         light: "#a6b8cf", dark: "#3a4c66", lastL: "#78c2ad", lastD: "#438a85" },
    ocean:      { name: "Ocean",       light: "#dee3e6", dark: "#4e7fa8", lastL: "#9ad1f5", lastD: "#5ca2cf" },
    lapis:      { name: "Lapis (UZ)",  light: "#d9ecf2", dark: "#1d5b79", lastL: "#7ae5c5", lastD: "#2b9e84" },
    sage:       { name: "Sage",        light: "#dbe2d0", dark: "#6b7d60", lastL: "#d8db78", lastD: "#989e47" },
    forest:     { name: "Forest",      light: "#cde0cf", dark: "#2d5a3c", lastL: "#a7e87a", lastD: "#5a9c46" },
    slate:      { name: "Slate",       light: "#cbd5e1", dark: "#475569", lastL: "#93c5fd", lastD: "#3b82f6" },
    midnight:   { name: "Midnight",    light: "#7b8ba1", dark: "#253042", lastL: "#60a5fa", lastD: "#2563eb" },
    purple:     { name: "Twilight",    light: "#e4daf0", dark: "#6d4c9c", lastL: "#d8b4fe", lastD: "#9333ea" },
    sakura:     { name: "Sakura",      light: "#fde8ee", dark: "#c06c84", lastL: "#fcd34d", lastD: "#d97706" },
    pink:       { name: "Bubblegum",   light: "#f8dce5", dark: "#b55d7a", lastL: "#fde047", lastD: "#ca8a04" },
    coral:      { name: "Coral",       light: "#f7dfd4", dark: "#b85a4a", lastL: "#fde68a", lastD: "#d97706" },
    crimson:    { name: "Crimson",     light: "#d6c5c5", dark: "#7f1d1d", lastL: "#fca5a5", lastD: "#b91c1c" },
    sand:       { name: "Sandstone",   light: "#f0e1c6", dark: "#b89566", lastL: "#e8cf6b", lastD: "#b5963e" },
    parchment:  { name: "Parchment",   light: "#f3ecd8", dark: "#8c7a5b", lastL: "#e5d36d", lastD: "#a69238" },
    espresso:   { name: "Espresso",    light: "#c4a88f", dark: "#4a3222", lastL: "#c8a951", lastD: "#8a6d29" },
    gold:       { name: "Royal Gold",  light: "#ede0c4", dark: "#8a6d3b", lastL: "#fde047", lastD: "#ca8a04" },
    copper:     { name: "Copper",      light: "#e3c5b0", dark: "#8c4a2f", lastL: "#f5c451", lastD: "#b8861e" },
    sky:        { name: "Sky Glass",   light: "#e6f2fa", dark: "#6992b0", lastL: "#bae6fd", lastD: "#38bdf8" },
    monochrome: { name: "Mono",        light: "#e5e7eb", dark: "#374151", lastL: "#9ca3af", lastD: "#6b7280" }
  };

  const PIECE_SET_LIST = [
    { id: "classic",  name: "Classic" },
    { id: "maestro",  name: "Maestro" },
    { id: "cburnett", name: "cburnett" },
    { id: "kosal",    name: "Kosal" },
    { id: "cardinal", name: "Cardinal" },
    { id: "neo",      name: "Neo" },
    { id: "minimal",  name: "Minimal" },
    { id: "alpha",    name: "Alpha Bold" },
    { id: "neon",     name: "Cyber Neon" },
    { id: "vintage",  name: "Vintage" }
  ];

  const APP_BACKGROUNDS = {
    default:     { name: "Charcoal",      bg: "#0e1116" },
    midnight:    { name: "Midnight Navy", bg: "#0a1020" },
    emerald_bg:  { name: "Emerald Velvet",bg: "#091712" },
    tashkent:    { name: "Tashkent Lapis",bg: "#081724" },
    espresso_bg: { name: "Warm Espresso", bg: "#17110d" },
    arctic:      { name: "Arctic Slate",  bg: "#111824" },
    cyber:       { name: "Cyber Purple",  bg: "#140d21" },
    cherry:      { name: "Cherry Dusk",   bg: "#1a0e14" },
    forest_bg:   { name: "Forest Pine",   bg: "#0c140e" },
    oled:        { name: "OLED Black",    bg: "#000000" }
  };

  const THEME_PRESETS = [
    {
      id: "p_maestro_walnut",
      name: "Maestro Walnut",
      sub: "Walnut Grain · Maestro",
      theme: "walnut",
      pieceSet: "maestro",
      appBg: "espresso_bg",
      woodGrain: true
    },
    {
      id: "p_cardinal_walnut",
      name: "Cardinal Club",
      sub: "Walnut Grain · Cardinal",
      theme: "walnut",
      pieceSet: "cardinal",
      appBg: "espresso_bg",
      woodGrain: true
    },
    {
      id: "p_paper_approved",
      name: "Paper Approved",
      sub: "Custom Wood · Arcade",
      theme: "custom",
      pieceSet: "classic",
      appBg: "default",
      woodGrain: true,
      customBoard: { light: "#d6b495", dark: "#914e22", lastL: "#7fb07a", lastD: "#4a754c" },
      arrows: { green: "#ffea00", red: "#04ff00", amber: "#7c0085", blue: "#0062ff" },
      soundPack: "arcade"
    },
    {
      id: "p_goblin",
      name: "Goblin Fever Dream",
      sub: "Lime/Purple · Neon",
      theme: "custom",
      pieceSet: "neon",
      appBg: "cyber",
      customBoard: { light: "#c4ff00", dark: "#581c87", lastL: "#ff4dd2", lastD: "#9d174d" },
      arrows: { green: "#ff4dd2", red: "#00fff7", amber: "#ffe600", blue: "#ff6b00" },
      soundPack: "arcade"
    },
    { id: "p_tourney",  name: "Tournament Classic", sub: "Green · Classic",   theme: "tournament", pieceSet: "classic", appBg: "default" },
    { id: "p_paperpurr",name: "PaperPurr Emerald",  sub: "Emerald · Neo",     theme: "emerald",    pieceSet: "neo",     appBg: "emerald_bg" },
    { id: "p_walnut",   name: "GM Walnut",          sub: "Walnut · Vintage",  theme: "walnut",     pieceSet: "vintage", appBg: "espresso_bg" },
    { id: "p_uzbek",    name: "Tashkent Lapis",     sub: "Lapis · Neo",       theme: "lapis",      pieceSet: "neo",     appBg: "tashkent" },
    { id: "p_celtic",   name: "Celtic Moss",        sub: "Forest · Classic",  theme: "forest",     pieceSet: "classic", appBg: "forest_bg" },
    { id: "p_frost",    name: "Highland Frost",     sub: "Ice · Alpha",       theme: "ice",        pieceSet: "alpha",   appBg: "arctic" },
    { id: "p_neon",     name: "Midnight Neon",      sub: "Midnight · Neon",   theme: "midnight",   pieceSet: "neon",    appBg: "midnight" },
    { id: "p_sakura",   name: "Tokyo Sakura",       sub: "Sakura · Minimal",  theme: "sakura",     pieceSet: "minimal", appBg: "cherry" },
    { id: "p_cyber",    name: "Cyberpunk 2099",     sub: "Twilight · Neon",   theme: "purple",     pieceSet: "neon",    appBg: "cyber" },
    { id: "p_vintage",  name: "Vintage Newspaper",  sub: "Parchment · Vintage",theme: "parchment", pieceSet: "vintage", appBg: "espresso_bg" },
    { id: "p_lava",     name: "Lava Arena",         sub: "Crimson · Alpha",   theme: "crimson",    pieceSet: "alpha",   appBg: "oled" },
    { id: "p_oled",     name: "OLED Minimal",       sub: "Mono · Minimal",    theme: "monochrome", pieceSet: "minimal", appBg: "oled" }
  ];

  const DEFAULT_PREFS = {
    theme: "charcoal",
    pieceSet: "classic",
    appBg: "default",
    coords: true,
    coordPos: "inside",
    highlightLast: true,
    woodGrain: false,
    boardTexture: "flat",
    boardRadius: 10,
    pieceScale: 96,
    boardBadges: true,
    materialDiff: true,
    showOpening: true,
    confirmResign: true,
    reduceMotion: false,
    boldCoords: false,
    myopiaMode: false,
    autoQueen: false,
    anims: true,
    legal: true,
    sound: true,
    soundVol: 100,
    soundPack: "default",
    evalBar: true,
    largeCoords: false,
    highContrast: false,
    cbBadges: false,
    owiMode: false,
    streamerMode: false,
    desktopNotifs: false,
    ttsEnabled: false,
    ttsBackend: "browser",
    customBoard: { light: "#a8adb5", dark: "#4b5059", lastL: "#7fb07a", lastD: "#4a754c" },
    arrows: { green: "#22c55e", red: "#ef4444", amber: "#f59e0b", blue: "#3b82f6" },
    customSounds: {},
    badgeLabels: {},
    badgeColors: {}
  };
  let prefs = JSON.parse(JSON.stringify(DEFAULT_PREFS));
  try {
    const saved = JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null");
    if (saved) {
      prefs = {
        ...prefs,
        ...saved,
        customBoard: { ...DEFAULT_PREFS.customBoard, ...(saved.customBoard || {}) },
        arrows: { ...DEFAULT_PREFS.arrows, ...(saved.arrows || {}) },
        customSounds: { ...(saved.customSounds || {}) },
        badgeLabels: { ...(saved.badgeLabels || {}) },
        badgeColors: { ...(saved.badgeColors || {}) }
      };
    }
  } catch {}

  function showGlobalToast(msg, kind = "") {
    const el = document.getElementById("globalToast");
    if (!el) return;
    el.textContent = msg;
    el.className = `global-toast show${kind ? " " + kind : ""}`;
    clearTimeout(showGlobalToast._t);
    showGlobalToast._t = setTimeout(() => { el.classList.remove("show"); }, 3000);
  }

  function pushDesktopNotif(title, body, force = false, onClick = null) {
    if (!("Notification" in window)) return false;
    if (!force && !prefs.desktopNotifs) return false;
    if (Notification.permission !== "granted") return false;
    if (!force && !document.hidden && currentView === "bots") return false;
    try {
      const n = new Notification(title, {
        body: String(body || "").slice(0, 140),
        tag: `pc_${title.slice(0, 16)}`
      });
      n.onclick = () => {
        try { window.focus(); } catch {}
        if (onClick) onClick();
        n.close();
      };
      return true;
    } catch { return false; }
  }

  /* ───── Profile Picture Presets ───── */
  const USER_AVATAR_PRESETS = [
    ["paper",   "Paper",    () => COACH_AVATARS.paper],
    ["shrimp",  "Shrimp",   () => COACH_AVATARS.shrimp],
    ["levy",    "Levy",     () => COACH_AVATARS.levy],
    ["maggy",   "Maggy",    () => COACH_AVATARS.maggy],
    ["bezkitty","Bezkitty", () => (typeof BOT_AVATARS !== "undefined" && BOT_AVATARS.bezkitty) || "🐱"],
    ["king",    "King",     () => pieceSvg("K", "classic")],
    ["queen",   "Queen",    () => pieceSvg("Q", "classic")],
    ["knight",  "Knight",   () => pieceSvg("N", "classic")],
    ["rook",    "Rook",     () => pieceSvg("R", "classic")],
    ["bishop",  "Bishop",   () => pieceSvg("B", "classic")],
    ["crown",   "Crown",    () => "👑"],
    ["flame",   "Flame",    () => "🔥"],
    ["robot",   "Robot",    () => "🤖"],
    ["ghost",   "Ghost",    () => "👻"]
  ];

  function renderUserAvatarInner(avatar, fallbackName = "P") {
    const av = String(avatar || "").trim();
    if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(av)) {
      return `<img src="${av}" alt="" />`;
    }
    if (av.startsWith("preset:")) {
      const id = av.slice(7);
      const found = USER_AVATAR_PRESETS.find(x => x[0] === id);
      if (found) return found[2]();
    }
    return String(fallbackName || "P").trim().charAt(0).toUpperCase() || "P";
  }

  function renderUserAvatarBadge(avatar, username, size = 24) {
    return `<span class="user-av" style="width:${size}px;height:${size}px;font-size:${Math.round(size * 0.44)}px;">${renderUserAvatarInner(avatar, username)}</span>`;
  }

  /* ───── Shareable Theme Codes (PC1-...) ───── */
  function isValidHex6(s) { return typeof s === "string" && /^#[0-9a-fA-F]{6}$/.test(s); }

  function encodeThemeCode(p = prefs) {
    const th = p.theme === "custom" ? p.customBoard : (BOARD_THEMES[p.theme] || BOARD_THEMES.charcoal);
    const payload = {
      t: ["charcoal", "emerald", "wood", "ice", "custom"].includes(p.theme) ? p.theme : "charcoal",
      cb: { light: th.light, dark: th.dark, lastL: th.lastL, lastD: th.lastD },
      p: ["classic", "neo", "minimal"].includes(p.pieceSet) ? p.pieceSet : "classic",
      a: {
        green: p.arrows?.green || "#22c55e",
        red: p.arrows?.red || "#ef4444",
        amber: p.arrows?.amber || "#f59e0b",
        blue: p.arrows?.blue || "#3b82f6"
      },
      s: ["default", "arcade", "crisp", "soft"].includes(p.soundPack) ? p.soundPack : "default"
    };
    const json = JSON.stringify(payload);
    const b64 = btoa(json).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    return `PC1-${b64}`;
  }

  function decodeThemeCode(code) {
    const s = String(code || "").trim();
    if (!s.startsWith("PC1-")) return null;
    try {
      const b64 = s.slice(4).replace(/-/g, "+").replace(/_/g, "/");
      const pad = b64.length % 4 ? "=".repeat(4 - (b64.length % 4)) : "";
      const obj = JSON.parse(atob(b64 + pad));
      const t = ["charcoal", "emerald", "wood", "ice", "custom"].includes(obj.t) ? obj.t : "custom";
      const cb = obj.cb || {};
      const light = isValidHex6(cb.light) ? cb.light : "#a8adb5";
      const dark = isValidHex6(cb.dark) ? cb.dark : "#4b5059";
      const lastL = isValidHex6(cb.lastL) ? cb.lastL : "#7fb07a";
      const lastD = isValidHex6(cb.lastD) ? cb.lastD : "#4a754c";
      const pieceSet = ["classic", "neo", "minimal"].includes(obj.p) ? obj.p : "classic";
      const ar = obj.a || {};
      const arrows = {
        green: isValidHex6(ar.green) ? ar.green : "#22c55e",
        red: isValidHex6(ar.red) ? ar.red : "#ef4444",
        amber: isValidHex6(ar.amber) ? ar.amber : "#f59e0b",
        blue: isValidHex6(ar.blue) ? ar.blue : "#3b82f6"
      };
      const soundPack = ["default", "arcade", "crisp", "soft"].includes(obj.s) ? obj.s : "default";
      return { theme: t, customBoard: { light, dark, lastL, lastD }, pieceSet, arrows, soundPack };
    } catch { return null; }
  }

  function themeSummaryFromCode(code) {
    const d = decodeThemeCode(code) || {
      theme: prefs.theme,
      customBoard: prefs.theme === "custom" ? prefs.customBoard : (BOARD_THEMES[prefs.theme] || BOARD_THEMES.charcoal),
      pieceSet: prefs.pieceSet
    };
    const tName = d.theme.charAt(0).toUpperCase() + d.theme.slice(1);
    const pName = d.pieceSet.charAt(0).toUpperCase() + d.pieceSet.slice(1);
    return { label: `${tName} · ${pName}`, light: d.customBoard.light, dark: d.customBoard.dark, pieceSet: d.pieceSet };
  }

  function applyThemeCode(code) {
    const d = decodeThemeCode(code);
    if (!d) return false;
    prefs.theme = d.theme;
    prefs.customBoard = d.customBoard;
    prefs.pieceSet = d.pieceSet;
    prefs.arrows = d.arrows;
    prefs.soundPack = d.soundPack;
    savePrefs();
    applyPrefs();
    if (game) renderBoard();
    if (typeof BotsGame !== "undefined" && BotsGame.refreshPieces) BotsGame.refreshPieces();
    if (typeof PuzzlesApp !== "undefined" && PuzzlesApp.refreshPieces) PuzzlesApp.refreshPieces();
    if (typeof LearnApp !== "undefined" && LearnApp.refreshPieces) LearnApp.refreshPieces();
    return true;
  }

  let _themeSyncTimer = null;
  function scheduleThemeSync() {
    clearTimeout(_themeSyncTimer);
    _themeSyncTimer = setTimeout(() => {
      if (typeof AuthApp !== "undefined" && AuthApp.getUser()) {
        AuthApp.syncThemeCode(encodeThemeCode());
      }
    }, 800);
  }

  function savePrefs() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(prefs)); } catch {}
    const readout = document.getElementById("themeCodeReadout");
    if (readout) readout.value = encodeThemeCode();
    scheduleThemeSync();
  }

  function applyCustomBadges() {
    for (const k of BADGE_ORDER) {
      const def = DEFAULT_BADGES[k];
      BADGES[k].label = (prefs.badgeLabels && prefs.badgeLabels[k]) ? prefs.badgeLabels[k] : def.label;
      BADGES[k].color = (prefs.badgeColors && prefs.badgeColors[k]) ? prefs.badgeColors[k] : def.color;
    }
  }

  function refreshAllAfterBadgeEdit() {
    applyCustomBadges();
    if (game) {
      renderMoveList();
      renderSummary();
      goToPly(currentPly, false, false, true);
    }
  }

  function renderCustomSfxRows() {
    const box = document.getElementById("customSfxList");
    if (!box) return;
    const keys = [
      ["brilliant", "!! Brilliant"],
      ["great", "! Great"],
      ["tricky", "!? Tricky"],
      ["blunder", "?? Blunder"],
      ["worst", "W Worst"],
      ["checkmate", "# Checkmate"]
    ];
    box.innerHTML = keys.map(([k, lbl]) => {
      const has = !!prefs.customSounds[k];
      return `
        <div class="sfx-row">
          <span><strong>${lbl}</strong>${has ? ` <span class="utag green" style="margin-left:4px;">CUSTOM</span>` : ""}</span>
          <div class="sfx-row-btns">
            <button type="button" class="btn" data-sfx-test="${k}" style="padding:4px 7px;font-size:10.5px;">▶</button>
            <label class="sfx-file-btn">Upload<input type="file" accept="audio/*" data-sfx-file="${k}" style="display:none;" /></label>
            ${has ? `<button type="button" class="btn" data-sfx-clear="${k}" style="padding:4px 7px;font-size:10.5px;">✕</button>` : ""}
          </div>
        </div>
      `;
    }).join("");
    box.querySelectorAll("[data-sfx-test]").forEach(b => b.addEventListener("click", () => Sound.badge(b.dataset.sfxTest)));
    box.querySelectorAll("[data-sfx-clear]").forEach(b => b.addEventListener("click", () => {
      delete prefs.customSounds[b.dataset.sfxClear];
      savePrefs();
      Sound.setCustomSounds(prefs.customSounds);
      renderCustomSfxRows();
      showSettingsToast("Cleared custom sound.");
    }));
    box.querySelectorAll("[data-sfx-file]").forEach(inp => inp.addEventListener("change", () => {
      const file = inp.files?.[0]; if (!file) return;
      if (file.size > 460 * 1024) { showSettingsToast("Audio file too big (keep under 450 KB)."); inp.value = ""; return; }
      const reader = new FileReader();
      reader.onload = () => {
        prefs.customSounds[inp.dataset.sfxFile] = reader.result;
        savePrefs();
        Sound.setCustomSounds(prefs.customSounds);
        renderCustomSfxRows();
        Sound.badge(inp.dataset.sfxFile);
        showSettingsToast(`Saved custom sound for ${inp.dataset.sfxFile}!`);
      };
      reader.readAsDataURL(file);
    }));
  }

  function renderCustomLabelRows() {
    const box = document.getElementById("customLabelsList");
    if (!box) return;
    box.innerHTML = BADGE_ORDER.map(k => {
      const b = BADGES[k];
      return `
        <div class="lbl-edit-row">
          <span class="vc-mv-badge${b.darkText ? " dark-txt" : ""}" style="width:24px;height:24px;background:${b.color};">${badgeInnerHtml(k)}</span>
          <input type="text" maxlength="16" value="${String(b.label).replace(/"/g, "&quot;")}" data-lbl-key="${k}" placeholder="${DEFAULT_BADGES[k].label}" />
          <input type="color" value="${b.color}" data-lcol-key="${k}" title="Badge colour" />
        </div>
      `;
    }).join("");
    box.querySelectorAll("[data-lbl-key]").forEach(inp => inp.addEventListener("input", () => {
      const k = inp.dataset.lblKey;
      const v = inp.value.trim();
      if (v) prefs.badgeLabels[k] = v; else delete prefs.badgeLabels[k];
      savePrefs();
      refreshAllAfterBadgeEdit();
    }));
    box.querySelectorAll("[data-lcol-key]").forEach(inp => inp.addEventListener("input", () => {
      const k = inp.dataset.lcolKey;
      prefs.badgeColors[k] = inp.value;
      savePrefs();
      refreshAllAfterBadgeEdit();
      const dot = inp.parentElement.querySelector(".vc-mv-badge");
      if (dot) dot.style.background = inp.value;
    }));
  }

  function applyPrefs() {
    const th = prefs.theme === "custom" ? prefs.customBoard : (BOARD_THEMES[prefs.theme] || BOARD_THEMES.charcoal);
    const root = document.documentElement.style;
    root.setProperty("--sq-light", th.light);
    root.setProperty("--sq-dark", th.dark);
    root.setProperty("--sq-last-light", th.lastL);
    root.setProperty("--sq-last-dark", th.lastD);

    const cm = document.getElementById("customSwatchMini");
    if (cm && cm.children.length >= 2) {
      cm.children[0].style.background = prefs.customBoard.light;
      cm.children[1].style.background = prefs.customBoard.dark;
    }
    const cbL = document.getElementById("cbLight"), cbD = document.getElementById("cbDark"), cbLL = document.getElementById("cbLastL"), cbLD = document.getElementById("cbLastD");
    if (cbL) cbL.value = prefs.customBoard.light;
    if (cbD) cbD.value = prefs.customBoard.dark;
    if (cbLL) cbLL.value = prefs.customBoard.lastL;
    if (cbLD) cbLD.value = prefs.customBoard.lastD;

    const aG = document.getElementById("arrGreen"), aR = document.getElementById("arrRed"), aA = document.getElementById("arrAmber"), aB = document.getElementById("arrBlue");
    if (aG) aG.value = prefs.arrows.green;
    if (aR) aR.value = prefs.arrows.red;
    if (aA) aA.value = prefs.arrows.amber;
    if (aB) aB.value = prefs.arrows.blue;
    applyArrowColors(prefs.arrows);

    Sound.setPack(prefs.soundPack || "default");
    Sound.setCustomSounds(prefs.customSounds || {});
    const spEl = document.getElementById("setSoundPack");
    if (spEl) spEl.value = prefs.soundPack || "default";

    CoachTTS.setConfig(!!prefs.ttsEnabled, prefs.ttsBackend || "browser");
    const ttsEnEl = document.getElementById("setTtsEnabled");
    const ttsModeEl = document.getElementById("setTtsBackend");
    if (ttsEnEl) ttsEnEl.checked = !!prefs.ttsEnabled;
    if (ttsModeEl) ttsModeEl.value = prefs.ttsBackend || "browser";
    CoachTTS.checkLocalStatus();

    applyCustomBadges();

    document.body.classList.toggle("hide-coords", !prefs.coords);
    document.body.classList.toggle("no-piece-anim", !prefs.anims);
    document.body.classList.toggle("hide-legal", !prefs.legal);
    document.body.classList.toggle("streamer-mode", !!prefs.streamerMode);
    const smPill = document.getElementById("streamerPill");
    if (smPill) smPill.style.display = prefs.streamerMode ? "inline-flex" : "none";
    const smCheck = document.getElementById("setStreamer");
    if (smCheck) smCheck.checked = !!prefs.streamerMode;
    const dnCheck = document.getElementById("setDesktopNotifs");
    if (dnCheck) dnCheck.checked = !!prefs.desktopNotifs;
    document.body.classList.toggle("owi-mode", !!prefs.owiMode);
    const owiCheck = document.getElementById("setOwiMode");
    if (owiCheck) owiCheck.checked = !!prefs.owiMode;

    // Season 6 live visual & accessibility toggles
    document.body.classList.toggle("hide-last-move", prefs.highlightLast === false);
    const activeTex = prefs.boardTexture || (prefs.woodGrain ? "wood" : "flat");
    document.body.classList.remove("wood-grain", "tex-wood", "tex-marble", "tex-canvas", "tex-paper");
    if (activeTex === "wood") { document.body.classList.add("tex-wood"); document.body.classList.add("wood-grain"); }
    else if (["marble", "canvas", "paper"].includes(activeTex)) document.body.classList.add(`tex-${activeTex}`);
    const texEl = document.getElementById("setBoardTexture");
    if (texEl) texEl.value = activeTex;
    const wgEl = document.getElementById("setWoodGrain");
    if (wgEl) wgEl.checked = activeTex === "wood";

    const br = Number.isFinite(prefs.boardRadius) ? prefs.boardRadius : 10;
    root.setProperty("--board-radius", `${br}px`);
    const brEl = document.getElementById("setBoardRadius");
    const brLbl = document.getElementById("setBoardRadiusLbl");
    if (brEl) brEl.value = String(br);
    if (brLbl) brLbl.textContent = `${br}px`;

    const ps = Number.isFinite(prefs.pieceScale) ? prefs.pieceScale : 96;
    root.setProperty("--piece-scale", String(ps / 100));
    const psEl = document.getElementById("setPieceScale");
    const psLbl = document.getElementById("setPieceScaleLbl");
    if (psEl) psEl.value = String(ps);
    if (psLbl) psLbl.textContent = `${ps}%`;

    document.body.classList.toggle("hide-board-badges", prefs.boardBadges === false);
    document.body.classList.toggle("hide-mat-diff", prefs.materialDiff === false);
    document.body.classList.toggle("hide-opening-pill", prefs.showOpening === false);
    document.body.classList.toggle("reduce-motion", !!prefs.reduceMotion);
    document.body.classList.toggle("bold-coords", !!prefs.boldCoords);
    document.body.classList.toggle("myopia-mode", !!prefs.myopiaMode);
    const myEl = document.getElementById("setMyopiaMode"); if (myEl) myEl.checked = !!prefs.myopiaMode;
    const bbEl = document.getElementById("setBoardBadges"); if (bbEl) bbEl.checked = prefs.boardBadges !== false;
    const mdEl = document.getElementById("setMaterialDiff"); if (mdEl) mdEl.checked = prefs.materialDiff !== false;
    const soEl = document.getElementById("setShowOpening"); if (soEl) soEl.checked = prefs.showOpening !== false;
    const crEl = document.getElementById("setConfirmResign"); if (crEl) crEl.checked = prefs.confirmResign !== false;
    const rmEl = document.getElementById("setReduceMotion"); if (rmEl) rmEl.checked = !!prefs.reduceMotion;
    const bcEl = document.getElementById("setBoldCoords"); if (bcEl) bcEl.checked = !!prefs.boldCoords;
    const cmpEl = document.getElementById("setCompactRail");
    if (cmpEl) cmpEl.checked = document.body.classList.contains("rail-collapsed");
    document.body.classList.toggle("coords-outside", prefs.coordPos === "outside");
    document.body.classList.toggle("large-coords", !!prefs.largeCoords);
    document.body.classList.toggle("high-contrast", !!prefs.highContrast);
    document.body.classList.toggle("cb-badges", !!prefs.cbBadges);
    document.body.classList.toggle("hide-eval-bar", prefs.evalBar === false);
    const bgObj = APP_BACKGROUNDS[prefs.appBg] || APP_BACKGROUNDS.default;
    const tintHex = (hex, add) => {
      const m = String(hex || "#0e1116").match(/^#?([0-9a-f]{6})$/i);
      if (!m) return hex;
      const n = parseInt(m[1], 16);
      const r = Math.min(255, Math.max(0, ((n >> 16) & 255) + add));
      const g = Math.min(255, Math.max(0, ((n >> 8) & 255) + add));
      const b = Math.min(255, Math.max(0, (n & 255) + add));
      return "#" + [r, g, b].map(x => x.toString(16).padStart(2, "0")).join("");
    };
    document.body.style.background = bgObj.bg;
    root.setProperty("--bg", bgObj.bg);
    const tcMeta = document.querySelector('meta[name="theme-color"]');
    if (tcMeta) tcMeta.setAttribute("content", bgObj.bg);
    if (!prefs.appBg || prefs.appBg === "default") {
      root.setProperty("--bg-elev", "#131518");
      root.setProperty("--panel", "#17191d");
      root.setProperty("--panel-2", "#1e2126");
      root.setProperty("--border", "#2a2d34");
    } else if (prefs.appBg === "oled") {
      root.setProperty("--bg-elev", "#050506");
      root.setProperty("--panel", "#0a0a0c");
      root.setProperty("--panel-2", "#121216");
      root.setProperty("--border", "#24242b");
    } else {
      root.setProperty("--bg-elev", tintHex(bgObj.bg, 8));
      root.setProperty("--panel", tintHex(bgObj.bg, 14));
      root.setProperty("--panel-2", tintHex(bgObj.bg, 23));
      root.setProperty("--border", tintHex(bgObj.bg, 38));
    }

    const hlEl = document.getElementById("setHighlightLast");
    if (hlEl) hlEl.checked = prefs.highlightLast !== false;
    document.querySelectorAll('input[name="coordPos"]').forEach(r => { r.checked = r.value === (prefs.coordPos || "inside"); });
    const aqEl = document.getElementById("setAutoQueen");
    if (aqEl) aqEl.checked = !!prefs.autoQueen;
    const ebEl = document.getElementById("setEvalBar");
    if (ebEl) ebEl.checked = prefs.evalBar !== false;
    const lcEl = document.getElementById("setLargeCoords");
    if (lcEl) lcEl.checked = !!prefs.largeCoords;
    const hcEl = document.getElementById("setHighContrast");
    if (hcEl) hcEl.checked = !!prefs.highContrast;
    const cbEl = document.getElementById("setCbBadges");
    if (cbEl) cbEl.checked = !!prefs.cbBadges;
    const volEl = document.getElementById("setSoundVol");
    const volLbl = document.getElementById("setSoundVolLbl");
    if (volEl) volEl.value = String(prefs.soundVol ?? 100);
    if (volLbl) volLbl.textContent = `${prefs.soundVol ?? 100}%`;

    if (typeof BotsGame !== "undefined" && BotsGame.refreshHeaders) BotsGame.refreshHeaders();

    if (Sound.isEnabled() !== prefs.sound) {
      Sound.toggle();
      document.getElementById("btnSound").classList.toggle("on", prefs.sound);
    }

    activePieceSet = ALL_PIECE_SETS.includes(prefs.pieceSet) ? prefs.pieceSet : "classic";
    renderSettingsVisualGrids();
    renderSettingsPreview();
    window.HomeApp?.refreshBoards?.();
    window.ChessBuilder?.render?.();
    window.DownloadApp?.refreshBoard?.();
    document.getElementById("setSound").checked = prefs.sound;
    document.getElementById("setCoords").checked = prefs.coords;
    document.getElementById("setAnims").checked = prefs.anims;
    document.getElementById("setLegal").checked = prefs.legal;
    document.getElementById("setEngine").value = EngineHub.getPreferred();
    document.getElementById("setDepth").value = document.getElementById("depthSelect").value;
    renderCoachPickerGrid();
    renderCustomSfxRows();
    renderCustomLabelRows();
    const tcReadout = document.getElementById("themeCodeReadout");
    if (tcReadout) tcReadout.value = encodeThemeCode();
  }

  function refreshAllBoardsPieces() {
    if (game) goToPly(currentPly, false, false, true);
    if (typeof BotsGame !== "undefined" && currentView === "bots") BotsGame.refreshPieces?.();
    if (typeof PuzzlesApp !== "undefined" && currentView === "puzzles") PuzzlesApp.refreshPieces?.();
    if (typeof LearnApp !== "undefined" && currentView === "learn") LearnApp.refreshPieces?.();
  }

  function renderSettingsPreview() {
    const box = document.getElementById("settingsLivePreview");
    const lbl = document.getElementById("bpPreviewLabel");
    if (!box) return;
    const th = prefs.theme === "custom" ? prefs.customBoard : (BOARD_THEMES[prefs.theme] || BOARD_THEMES.charcoal);
    const thName = prefs.theme === "custom" ? "Custom" : (BOARD_THEMES[prefs.theme]?.name || "Charcoal");
    const psName = PIECE_SET_LIST.find(p => p.id === activePieceSet)?.name || "Classic";
    if (lbl) lbl.textContent = `${thName} · ${psName}`;
    const sample = ["b", "q", "p", "", "", "", "N", "K", "R"];
    box.innerHTML = sample.map((p, idx) => {
      const r = Math.floor(idx / 3), c = idx % 3;
      const isLast = idx === 4 || idx === 7;
      const bg = isLast && prefs.highlightLast !== false
        ? ((r + c) % 2 === 0 ? th.lastL : th.lastD)
        : ((r + c) % 2 === 0 ? th.light : th.dark);
      const coord = prefs.coords && c === 0
        ? `<span class="bp-prev-coord" style="color:${(r + c) % 2 === 0 ? th.dark : th.light}">${8 - r}</span>`
        : "";
      return `<div class="bp-prev-sq ${(r + c) % 2 === 0 ? "is-light" : "is-dark"}" style="background-color:${bg}">${coord}${p ? pieceSvg(p, activePieceSet) : ""}</div>`;
    }).join("");
  }

  let _gridsBuilt = false;
  function renderSettingsVisualGrids() {
    const swWrap = document.getElementById("themeSwatches");
    const psWrap = document.getElementById("pieceSetGrid");
    const bgWrap = document.getElementById("appBgGrid");
    const prWrap = document.getElementById("themePresetGrid");

    if (swWrap && (!_gridsBuilt || !swWrap.children.length)) {
      const entries = [...Object.entries(BOARD_THEMES), ["custom", { name: "Custom", ...prefs.customBoard }]];
      swWrap.innerHTML = entries.map(([key, th]) => `
        <button type="button" class="bp-swatch" data-theme="${key}" title="${th.name}">
          <div class="bp-swatch-box"${key === "custom" ? ' id="customSwatchMini"' : ""}>
            <div style="background:${th.light}"></div><div style="background:${th.dark}"></div>
            <div style="background:${th.dark}"></div><div style="background:${th.light}"></div>
          </div>
          <span>${th.name}</span>
        </button>
      `).join("");
      swWrap.querySelectorAll(".bp-swatch").forEach(btn => {
        btn.addEventListener("click", () => {
          prefs.theme = btn.dataset.theme;
          savePrefs();
          applyPrefs();
          showSettingsToast(`Board: ${btn.querySelector("span").textContent}`);
        });
      });
    }
    if (swWrap) {
      swWrap.querySelectorAll(".bp-swatch").forEach(b => b.classList.toggle("active", b.dataset.theme === prefs.theme));
    }

    if (psWrap && (!_gridsBuilt || !psWrap.children.length)) {
      psWrap.innerHTML = PIECE_SET_LIST.map(ps => `
        <button type="button" class="swatch-btn" data-pieceset="${ps.id}">
          <div class="pset-preview">${pieceSvg("N", ps.id)}</div>
          <span>${ps.name}</span>
        </button>
      `).join("");
      psWrap.querySelectorAll("[data-pieceset]").forEach(btn => {
        btn.addEventListener("click", () => {
          prefs.pieceSet = btn.dataset.pieceset;
          activePieceSet = prefs.pieceSet;
          savePrefs();
          applyPrefs();
          refreshAllBoardsPieces();
          showSettingsToast(`Piece set: ${btn.querySelector("span").textContent}`);
        });
      });
    }
    if (psWrap) {
      psWrap.querySelectorAll("[data-pieceset]").forEach(b => b.classList.toggle("active", b.dataset.pieceset === activePieceSet));
    }

    if (bgWrap && (!_gridsBuilt || !bgWrap.children.length)) {
      bgWrap.innerHTML = Object.entries(APP_BACKGROUNDS).map(([k, v]) => `
        <button type="button" class="bp-bg-btn" data-appbg="${k}">
          <span class="bp-bg-chip" style="background:${v.bg};"></span>
          <span>${v.name}</span>
        </button>
      `).join("");
      bgWrap.querySelectorAll("[data-appbg]").forEach(btn => {
        btn.addEventListener("click", () => {
          prefs.appBg = btn.dataset.appbg;
          savePrefs();
          applyPrefs();
          showSettingsToast(`Background: ${APP_BACKGROUNDS[prefs.appBg]?.name || prefs.appBg}`);
        });
      });
    }
    if (bgWrap) {
      bgWrap.querySelectorAll("[data-appbg]").forEach(b => b.classList.toggle("active", b.dataset.appbg === (prefs.appBg || "default")));
    }

    if (prWrap && (!_gridsBuilt || !prWrap.children.length)) {
      prWrap.innerHTML = THEME_PRESETS.map(p => {
        const th = p.customBoard || BOARD_THEMES[p.theme] || BOARD_THEMES.charcoal;
        return `
          <button type="button" class="bp-preset-btn" data-preset="${p.id}">
            <div class="bp-preset-mini">
              <div style="background:${th.light}"></div><div style="background:${th.dark}"></div>
              <div style="background:${th.dark}"></div><div style="background:${th.light}"></div>
            </div>
            <div class="bp-preset-meta"><strong>${p.name}</strong><small>${p.sub}</small></div>
          </button>`;
      }).join("");
      prWrap.querySelectorAll("[data-preset]").forEach(btn => {
        btn.addEventListener("click", () => {
          const p = THEME_PRESETS.find(x => x.id === btn.dataset.preset);
          if (!p) return;
          prefs.theme = p.theme;
          if (p.customBoard) prefs.customBoard = { ...p.customBoard };
          if (p.arrows) prefs.arrows = { ...p.arrows };
          if (p.soundPack) { prefs.soundPack = p.soundPack; Sound.setPack(p.soundPack); }
          prefs.pieceSet = p.pieceSet;
          prefs.appBg = p.appBg;
          if (typeof p.woodGrain === "boolean") {
            prefs.woodGrain = p.woodGrain;
            prefs.boardTexture = p.woodGrain ? "wood" : "flat";
          }
          activePieceSet = p.pieceSet;
          savePrefs();
          applyPrefs();
          refreshAllBoardsPieces();
          showSettingsToast(`Preset applied: ${p.name}`);
        });
      });
    }
    if (prWrap) {
      prWrap.querySelectorAll("[data-preset]").forEach(b => {
        const p = THEME_PRESETS.find(x => x.id === b.dataset.preset);
        b.classList.toggle("active", !!(p && p.theme === prefs.theme && p.pieceSet === activePieceSet && p.appBg === (prefs.appBg || "default")));
      });
    }
    _gridsBuilt = true;
  }

  if (window.PaperChessI18n?.onChange) {
    window.PaperChessI18n.onChange(() => {
      if (game) {
        updateCoachUI(currentPly > 0 ? game.moves[currentPly - 1] : null);
        renderSummary();
      } else {
        updateCoachUI(null);
      }
      window.__pcRefreshLearnCoach?.();
    });
  }
  const { COACH_QUOTES } = window.PaperChessLines;
  function renderCoachPickerGrid() {
    const grid = document.getElementById("coachPickerGrid");
    if (!grid) return;
    grid.innerHTML = ["paper", "shrimp", "levy", "maggy"].map(id => {
      const c = COACHES[id];
      if (!c) return "";
      const active = activeCoachId === id;
      return `
        <button type="button" class="coach-card ${active ? "active" : ""}" data-pick-coach="${id}" style="--coach-accent:${c.accent}">
          <div class="coach-card-top">
            <div class="coach-avatar has-svg" style="width:40px;height:40px;">${COACH_AVATARS[id] || c.avatar}</div>
            <div style="min-width:0;">
              <div style="font-size:13px;font-weight:800;color:var(--text);">${c.name}</div>
              <div style="font-size:10px;font-weight:700;color:var(--text-dim);">${c.role}</div>
            </div>
          </div>
          <div class="coach-card-quote">"${COACH_QUOTES[id] || ""}"</div>
        </button>
      `;
    }).join("");
    grid.querySelectorAll("[data-pick-coach]").forEach(btn => {
      btn.addEventListener("click", () => {
        activeCoachId = btn.dataset.pickCoach;
        localStorage.setItem(COACH_KEY, activeCoachId);
        renderCoachPickerGrid();
        const cardAv = btn.querySelector(".coach-avatar");
        if (cardAv) triggerCoachTalk(cardAv, (COACH_QUOTES[activeCoachId] || "").length);
        CoachTTS.speak(COACH_QUOTES[activeCoachId] || "", activeCoachId, cardAv, false);
        const move = game && currentPly > 0 ? game.moves[currentPly - 1] : null;
        updateCoachUI(move);
        showSettingsToast(`Coach set to ${COACHES[activeCoachId].name}!`);
      });
    });
  }

  function showSettingsToast(msg) {
    const el = document.getElementById("settingsToast");
    el.textContent = msg;
    clearTimeout(showSettingsToast._t);
    showSettingsToast._t = setTimeout(() => { el.textContent = ""; }, 2200);
  }

  const settingsModal = document.getElementById("settingsModal");
  function switchSettingsTab(tab) {
    document.querySelectorAll("#settingsTabs [data-settab]").forEach(b => b.classList.toggle("active", b.dataset.settab === tab));
    document.querySelectorAll("#settingsModal [data-setpane]").forEach(p => {
      p.style.display = p.dataset.setpane === tab ? "block" : "none";
    });
  }
  document.querySelectorAll("#settingsTabs [data-settab]").forEach(btn => {
    btn.addEventListener("click", () => switchSettingsTab(btn.dataset.settab));
  });
  const openSettings = () => { applyPrefs(); settingsModal.classList.add("open"); };
  const closeSettings = () => settingsModal.classList.remove("open");

  document.getElementById("btnSettings")?.addEventListener("click", openSettings);
  document.getElementById("enginePill")?.addEventListener("click", openSettings);
  document.getElementById("btnCloseSettings").addEventListener("click", closeSettings);
  settingsModal.addEventListener("click", e => { if (e.target === settingsModal) closeSettings(); });
  window.addEventListener("keydown", e => { if (e.key === "Escape" && settingsModal.classList.contains("open")) closeSettings(); });

  document.getElementById("setEngine").addEventListener("change", async e => {
    const mode = e.target.value;
    document.getElementById("engineSelect").value = mode;
    await EngineHub.ensureEngine(mode);
    if (game) loadAndAnalyze(game.pgn, null);
    showSettingsToast(`Switched engine to ${e.target.options[e.target.selectedIndex].text}`);
  });

  document.getElementById("setDepth").addEventListener("change", e => {
    document.getElementById("depthSelect").value = e.target.value;
    if (game && EngineHub.isWasmReady()) loadAndAnalyze(game.pgn, null);
    showSettingsToast(`Analysis depth set to ${e.target.value}`);
  });

  document.querySelectorAll("#themeSwatches .swatch-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      prefs.theme = btn.dataset.theme;
      savePrefs();
      applyPrefs();
      showSettingsToast(`Board theme: ${btn.querySelector("span").textContent}`);
    });
  });

  document.querySelectorAll("#pieceSetGrid .swatch-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      prefs.pieceSet = btn.dataset.pieceset;
      activePieceSet = prefs.pieceSet;
      savePrefs();
      applyPrefs();
      // Re-render current active view's pieces immediately
      if (game) goToPly(currentPly, false, false, true);
      if (typeof BotsGame !== "undefined" && currentView === "bots") BotsGame.refreshPieces?.();
      if (typeof PuzzlesApp !== "undefined" && currentView === "puzzles") PuzzlesApp.refreshPieces?.();
      if (typeof LearnApp !== "undefined" && currentView === "learn") LearnApp.refreshPieces?.();
      showSettingsToast(`Piece set: ${btn.querySelector("span").textContent}`);
    });
  });

  document.getElementById("setTtsEnabled")?.addEventListener("change", e => {
    prefs.ttsEnabled = e.target.checked;
    savePrefs();
    CoachTTS.setConfig(prefs.ttsEnabled, prefs.ttsBackend);
    showSettingsToast(prefs.ttsEnabled ? "Coach Voice enabled!" : "Coach Voice muted.");
  });
  document.getElementById("setTtsBackend")?.addEventListener("change", async e => {
    prefs.ttsBackend = e.target.value;
    savePrefs();
    CoachTTS.setConfig(prefs.ttsEnabled, prefs.ttsBackend);
    const st = await CoachTTS.checkLocalStatus();
    if (prefs.ttsBackend === "local" && !st.available) {
      showSettingsToast("Local Neural TTS not configured — will auto-fallback to Browser Speech.");
    } else {
      showSettingsToast(`TTS Engine: ${e.target.options[e.target.selectedIndex].text}`);
    }
  });
  document.getElementById("setSound").addEventListener("change", e => { prefs.sound = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setSoundPack")?.addEventListener("change", e => {
    prefs.soundPack = e.target.value;
    savePrefs();
    Sound.setPack(prefs.soundPack);
    Sound.badge("brilliant");
    showSettingsToast(`Sound pack: ${e.target.options[e.target.selectedIndex].text}`);
  });
  [["cbLight", "light"], ["cbDark", "dark"], ["cbLastL", "lastL"], ["cbLastD", "lastD"]].forEach(([id, key]) => {
    document.getElementById(id)?.addEventListener("input", e => {
      prefs.customBoard[key] = e.target.value;
      prefs.theme = "custom";
      savePrefs();
      applyPrefs();
    });
  });
  [["arrGreen", "green"], ["arrRed", "red"], ["arrAmber", "amber"], ["arrBlue", "blue"]].forEach(([id, key]) => {
    document.getElementById(id)?.addEventListener("input", e => {
      prefs.arrows[key] = e.target.value;
      savePrefs();
      applyArrowColors(prefs.arrows);
    });
  });
  document.getElementById("btnResetLabels")?.addEventListener("click", () => {
    prefs.badgeLabels = {};
    prefs.badgeColors = {};
    savePrefs();
    refreshAllAfterBadgeEdit();
    renderCustomLabelRows();
    showSettingsToast("Move labels & colours reset!");
  });
  document.getElementById("btnCopyThemeCode")?.addEventListener("click", async () => {
    const code = encodeThemeCode();
    try { await navigator.clipboard.writeText(code); } catch {}
    const inp = document.getElementById("themeCodeReadout");
    if (inp) { inp.value = code; inp.select(); }
    showSettingsToast("Theme code copied!");
    showGlobalToast("Theme code copied to clipboard!", "ok");
  });
  document.getElementById("btnApplyThemeCode")?.addEventListener("click", () => {
    const raw = document.getElementById("themeCodePaste")?.value || "";
    if (!applyThemeCode(raw)) {
      showSettingsToast("Invalid theme code (starts with PC1-).");
      return;
    }
    showSettingsToast("Theme applied!");
    showGlobalToast("Applied custom theme!", "ok");
  });
  // Board & Pieces sub-tabs (Boards / Pieces / Background / Presets)
  document.querySelectorAll("#bpSubTabs .bp-subtab").forEach(btn => {
    btn.addEventListener("click", () => {
      const target = btn.dataset.bptab;
      document.querySelectorAll("#bpSubTabs .bp-subtab").forEach(b => b.classList.toggle("active", b === btn));
      document.querySelectorAll(".bp-panel").forEach(p => p.classList.toggle("active", p.dataset.bppane === target));
    });
  });

  // Live Settings Search filter
  document.getElementById("settingsSearch")?.addEventListener("input", e => {
    const q = e.target.value.trim().toLowerCase();
    document.querySelectorAll("#settingsTabs [data-settab]").forEach(tabBtn => {
      const pane = document.querySelector(`[data-setpane="${tabBtn.dataset.settab}"]`);
      if (!q) { tabBtn.style.display = ""; return; }
      const hit = tabBtn.textContent.toLowerCase().includes(q) || (pane && pane.textContent.toLowerCase().includes(q));
      tabBtn.style.display = hit ? "" : "none";
    });
    if (q) {
      const firstVis = Array.from(document.querySelectorAll("#settingsTabs [data-settab]")).find(b => b.style.display !== "none");
      if (firstVis) firstVis.click();
    }
  });

  // New Season 6 preference listeners
  document.getElementById("setHighlightLast")?.addEventListener("change", e => { prefs.highlightLast = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setBoardTexture")?.addEventListener("change", e => {
    prefs.boardTexture = e.target.value;
    prefs.woodGrain = e.target.value === "wood";
    savePrefs(); applyPrefs();
    showSettingsToast(`Texture: ${e.target.options[e.target.selectedIndex].text}`);
  });
  document.getElementById("setWoodGrain")?.addEventListener("change", e => {
    prefs.woodGrain = e.target.checked;
    prefs.boardTexture = e.target.checked ? "wood" : "flat";
    savePrefs(); applyPrefs();
  });
  document.getElementById("setBoardRadius")?.addEventListener("input", e => {
    prefs.boardRadius = Number(e.target.value);
    savePrefs(); applyPrefs();
  });
  document.getElementById("setPieceScale")?.addEventListener("input", e => {
    prefs.pieceScale = Number(e.target.value);
    savePrefs(); applyPrefs();
  });
  document.getElementById("setBoardBadges")?.addEventListener("change", e => { prefs.boardBadges = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setMaterialDiff")?.addEventListener("change", e => { prefs.materialDiff = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setShowOpening")?.addEventListener("change", e => { prefs.showOpening = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setConfirmResign")?.addEventListener("change", e => { prefs.confirmResign = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setReduceMotion")?.addEventListener("change", e => { prefs.reduceMotion = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setBoldCoords")?.addEventListener("change", e => { prefs.boldCoords = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setMyopiaMode")?.addEventListener("change", e => {
    prefs.myopiaMode = e.target.checked;
    savePrefs(); applyPrefs();
    showSettingsToast(prefs.myopiaMode ? "Myopia Mode ON — crisp distance-friendly sizing!" : "Myopia Mode OFF.");
  });
  document.getElementById("setCompactRail")?.addEventListener("change", e => {
    document.body.classList.toggle("rail-collapsed", e.target.checked);
    try { localStorage.setItem("paperchess_rail_collapsed_v1", e.target.checked ? "1" : "0"); } catch {}
  });
  document.querySelectorAll('input[name="coordPos"]').forEach(r => {
    r.addEventListener("change", e => { if (e.target.checked) { prefs.coordPos = e.target.value; savePrefs(); applyPrefs(); } });
  });
  document.getElementById("setAutoQueen")?.addEventListener("change", e => { prefs.autoQueen = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setEvalBar")?.addEventListener("change", e => { prefs.evalBar = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setLargeCoords")?.addEventListener("change", e => { prefs.largeCoords = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setHighContrast")?.addEventListener("change", e => { prefs.highContrast = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setCbBadges")?.addEventListener("change", e => { prefs.cbBadges = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setSoundVol")?.addEventListener("input", e => {
    prefs.soundVol = Number(e.target.value);
    const lbl = document.getElementById("setSoundVolLbl");
    if (lbl) lbl.textContent = `${prefs.soundVol}%`;
    savePrefs();
  });

  document.getElementById("setCoords").addEventListener("change", e => { prefs.coords = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setAnims").addEventListener("change", e => { prefs.anims = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setLegal").addEventListener("change", e => { prefs.legal = e.target.checked; savePrefs(); applyPrefs(); });
  document.getElementById("setStreamer")?.addEventListener("change", e => {
    prefs.streamerMode = e.target.checked;
    savePrefs();
    applyPrefs();
    showSettingsToast(prefs.streamerMode ? "Streamer Mode ON — chat hidden & names censored." : "Streamer Mode OFF.");
  });
  document.getElementById("setOwiMode")?.addEventListener("change", e => {
    prefs.owiMode = e.target.checked;
    savePrefs();
    applyPrefs();
    showSettingsToast(prefs.owiMode ? "[OWI] Mode ON — collapse the sidebar to witness greatness." : "[OWI] Mode OFF — back to clean PFP.");
  });
  document.getElementById("setDesktopNotifs")?.addEventListener("change", async e => {
    if (!e.target.checked) {
      prefs.desktopNotifs = false;
      savePrefs();
      showSettingsToast("Desktop Notifications OFF.");
      return;
    }
    if (!("Notification" in window)) {
      e.target.checked = false;
      showSettingsToast("This browser does not support Desktop Notifications.");
      return;
    }
    const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (perm !== "granted") {
      e.target.checked = false;
      prefs.desktopNotifs = false;
      savePrefs();
      showSettingsToast("Permission denied — allow notifications in browser settings.");
      return;
    }
    prefs.desktopNotifs = true;
    savePrefs();
    pushDesktopNotif("PaperChess Notifications ON", "You'll get desktop alerts for challenges, follows & replies!", true);
    showSettingsToast("Desktop Notifications ON!");
  });
  document.getElementById("btnTestDesktopNotif")?.addEventListener("click", async () => {
    if (!("Notification" in window)) { showSettingsToast("Browser doesn't support notifications."); return; }
    const perm = Notification.permission === "granted" ? "granted" : await Notification.requestPermission();
    if (perm !== "granted") { showSettingsToast("Allow notifications in browser first."); return; }
    pushDesktopNotif("PaperChess Test Alert", "Working! SuperFrog still charges $6.92/mo.", true);
    showSettingsToast("Test notification sent!");
  });

  // Keep top-bar sound toggle synced with Settings
  document.getElementById("btnSound").addEventListener("click", () => {
    prefs.sound = Sound.isEnabled();
    savePrefs();
    document.getElementById("setSound").checked = prefs.sound;
  });

  document.getElementById("btnResetPuzzles").addEventListener("click", () => {
    localStorage.removeItem("paperchess_puzzles_v1");
    showSettingsToast("Puzzle stats cleared — reload Puzzles to refresh.");
  });

  document.getElementById("btnResetSettings").addEventListener("click", () => {
    prefs = JSON.parse(JSON.stringify(DEFAULT_PREFS));
    activePieceSet = "classic";
    savePrefs();
    activeCoachId = "paper";
    localStorage.setItem(COACH_KEY, "paper");
    document.getElementById("depthSelect").value = "10";
    applyPrefs();
    if (game) { renderMoveList(); renderSummary(); goToPly(currentPly, false, false, true); }
    updateCoachUI(game && currentPly > 0 ? game.moves[currentPly - 1] : null);
    showSettingsToast("All settings reset to defaults.");
  });

  applyPrefs();

  /* ══════════════════════════════════════════════════════════════
     15. SQLITE AUTH · ELOS · LEADERBOARD · ADMIN PANEL
     ══════════════════════════════════════════════════════════════ */
  const AuthApp = (() => {
    let user = null;
    let games = [];
    let lbMode = "rapid";
    let adminCache = [];

    const modal = document.getElementById("authModal");
    const msgEl = document.getElementById("authMsg");

    function setMsg(text, isErr = false) {
      msgEl.textContent = text || "";
      msgEl.style.color = isErr ? "#fca5a5" : "var(--green-bright)";
    }

    function escapeHtml(s) {
      return String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
    }

    function tagHtml(tag, color) {
      if (!tag) return "";
      const c = ["green","purple","gold","red","blue","grey"].includes(color) ? color : "green";
      const tip = getTitleTooltip(tag);
      return `<span class="utag ${c}"${tip ? ` title="${escapeHtml(tip)}"` : ""}>${escapeHtml(tag)}</span>`;
    }

    const BANNER_PRESETS = [
      ["emerald", "Emerald",  "linear-gradient(135deg,#064e3b 0%,#0f172a 55%,#16a34a 100%)"],
      ["crimson", "Crimson",  "linear-gradient(135deg,#450a0a 0%,#18181b 55%,#dc2626 100%)"],
      ["ocean",   "Ocean",    "linear-gradient(135deg,#0c4a6e 0%,#0f172a 55%,#0284c7 100%)"],
      ["sunset",  "Sunset",   "linear-gradient(135deg,#4c1d95 0%,#7c2d12 60%,#f59e0b 100%)"],
      ["royal",   "Royal",    "linear-gradient(135deg,#1e1b4b 0%,#3b0764 55%,#a855f7 100%)"],
      ["gold",    "Gold",     "linear-gradient(135deg,#27272a 0%,#713f12 55%,#eab308 100%)"],
      ["void",    "Void",     "linear-gradient(135deg,#09090b 0%,#1e293b 65%,#334155 100%)"]
    ];
    const FLAIR_PRESETS = ["🔥","👑","♟️","⚡","🐱","💀","😎","🎯","💎","🏆","🌟","🧠","👻","🤖","🍕","❤️"];

    function applyBannerToEl(el, banner) {
      if (!el) return;
      const b = String(banner || "").trim();
      el.innerHTML = el.id === "profBanner"
        ? `<button type="button" class="prof-banner-edit" id="btnProfBannerToggle" title="Change profile banner">🎨 Banner</button>`
        : "";
      if (/^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/.test(b)) {
        el.style.background = "#0f172a";
        const img = document.createElement("img");
        img.src = b; img.alt = "";
        el.insertBefore(img, el.firstChild);
      } else if (b.startsWith("preset:")) {
        const found = BANNER_PRESETS.find(x => x[0] === b.slice(7));
        el.style.background = found ? found[2] : BANNER_PRESETS[0][2];
      } else {
        el.style.background = BANNER_PRESETS[0][2];
      }
      if (el.id === "profBanner") {
        el.querySelector("#btnProfBannerToggle")?.addEventListener("click", () => {
          const box = document.getElementById("profBannerPicker");
          if (!box) return;
          const show = box.style.display === "none";
          box.style.display = show ? "block" : "none";
          if (show) renderBannerPicker();
        });
      }
    }

    function flairHtml(flair) {
      if (!flair) return "";
      return `<span class="user-flair">${escapeHtml(flair)}</span>`;
    }

    function renderBannerPicker() {
      const grid = document.getElementById("profBannerGrid");
      if (!grid || !user) return;
      grid.innerHTML = BANNER_PRESETS.map(([id, lbl, grad]) =>
        `<button type="button" class="banner-opt${user.banner === "preset:" + id ? " active" : ""}" data-bn-pick="preset:${id}" title="${lbl}" style="background:${grad};"></button>`
      ).join("");
      grid.querySelectorAll("[data-bn-pick]").forEach(btn => {
        btn.addEventListener("click", async () => {
          try {
            const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ banner: btn.dataset.bnPick }) });
            user = data.user;
            renderProfile();
            showGlobalToast("Banner updated!", "ok");
          } catch (err) { setMsg(err.message, true); }
        });
      });
    }

    function renderFlairPicker() {
      const grid = document.getElementById("profFlairGrid");
      if (!grid || !user) return;
      const plan = user.plan || "";
      const isLocked = em => {
        if (em === "😎") return plan !== "pro" && plan !== "diamond";
        if (em === "💎") return plan !== "diamond";
        return false;
      };
      grid.innerHTML = FLAIR_PRESETS.map(em => {
        const locked = isLocked(em);
        const title = em === "😎" && locked ? "Requires PaperChess Pro ($0.00/mo)" : (em === "💎" && locked ? "Requires PaperChess Diamond ($0.00/yr)" : "");
        return `<button type="button" class="flair-opt${user.flair === em ? " active" : ""}${locked ? " locked" : ""}" data-fl-pick="${em}" title="${title}">${em}</button>`;
      }).join("");
      grid.querySelectorAll("[data-fl-pick]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const em = btn.dataset.flPick;
          if (isLocked(em)) {
            openPlansModal();
            showGlobalToast(em === "😎" ? "Claim PaperChess Pro ($0.00/mo) to unlock 😎!" : "Claim PaperChess Diamond ($0.00/yr) to unlock 💎!", "ok");
            return;
          }
          try {
            const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ flair: em }) });
            user = data.user;
            renderAccountPill();
            renderProfile();
            showGlobalToast(`Flair set to ${em}!`, "ok");
          } catch (err) { setMsg(err.message, true); }
        });
      });
    }

    function openPlansModal() {
      const pm = document.getElementById("plansModal");
      if (!pm) return;
      const plan = user?.plan || "";
      document.getElementById("planCardPro")?.classList.toggle("active", plan === "pro");
      document.getElementById("planCardDiamond")?.classList.toggle("active", plan === "diamond");
      const proBtn = document.getElementById("btnSubPro");
      const diaBtn = document.getElementById("btnSubDiamond");
      const cancelBtn = document.getElementById("btnSubCancel");
      const statusEl = document.getElementById("plansCurStatus");
      if (proBtn) proBtn.textContent = plan === "pro" ? "✓ Active Plan" : "Claim Pro ($0.00/mo)";
      if (diaBtn) diaBtn.textContent = plan === "diamond" ? "✓ Active Plan" : "Claim Diamond ($0.00/yr)";
      if (cancelBtn) cancelBtn.style.display = plan ? "inline-flex" : "none";
      if (statusEl) statusEl.textContent = plan === "diamond" ? "Current plan: Diamond Subscriber ($0.00/yr)" : plan === "pro" ? "Current plan: Pro Subscriber ($0.00/mo)" : "Current plan: Free ($0.00)";
      pm.classList.add("open");
    }

    async function setPlan(plan) {
      if (!user) { showGlobalToast("Log in first to claim a $0.00 plan!", "err"); return; }
      try {
        const res = await api("/api/plans/subscribe", { method: "POST", body: JSON.stringify({ plan }) });
        user = res.user;
        renderAccountPill();
        renderProfile();
        openPlansModal();
        if (plan === "diamond") showGlobalToast("💎 Welcome to PaperChess Diamond ($0.00/yr)! 💎 & 😎 flairs unlocked!", "ok");
        else if (plan === "pro") showGlobalToast("⭐ Welcome to PaperChess Pro ($0.00/mo)! 😎 flair unlocked!", "ok");
        else showGlobalToast("Plan cancelled. $0.00 refunded instantly!", "ok");
        if (plan && typeof Sound !== "undefined") Sound.badge("brilliant");
      } catch (err) {
        showGlobalToast(err.message, "err");
      }
    }

    document.getElementById("btnOpenPlans")?.addEventListener("click", openPlansModal);
    document.getElementById("btnClosePlans")?.addEventListener("click", () => document.getElementById("plansModal")?.classList.remove("open"));
    // Parody FOMO Pro ad in desktop left rail
    const fomoAd = document.getElementById("fomoProAd");
    if (fomoAd) {
      try { if (sessionStorage.getItem("paperchess_fomo_closed") === "1") fomoAd.style.display = "none"; } catch {}
      document.getElementById("btnCloseFomoAd")?.addEventListener("click", () => {
        fomoAd.style.display = "none";
        try { sessionStorage.setItem("paperchess_fomo_closed", "1"); } catch {}
      });
      document.getElementById("btnFomoClaim")?.addEventListener("click", openPlansModal);
    }
    // Collapsible desktop left navigation rail — click the PaperChess logo to open/close!
    const brandBtn = document.getElementById("brandToggleRail");
    const applyRailState = collapsed => {
      document.body.classList.toggle("rail-collapsed", !!collapsed);
      if (brandBtn) {
        brandBtn.title = collapsed ? "Expand sidebar" : "Collapse sidebar";
        brandBtn.setAttribute("aria-label", brandBtn.title);
      }
    };
    if (brandBtn) {
      let startCollapsed = false;
      try { startCollapsed = localStorage.getItem("paperchess_rail_collapsed_v1") === "1"; } catch {}
      applyRailState(startCollapsed);
      brandBtn.addEventListener("click", e => {
        e.preventDefault();
        if (window.innerWidth < 1100) return;
        const next = !document.body.classList.contains("rail-collapsed");
        applyRailState(next);
        try { localStorage.setItem("paperchess_rail_collapsed_v1", next ? "1" : "0"); } catch {}
      });
    }
    document.getElementById("plansModal")?.addEventListener("click", e => { if (e.target.id === "plansModal") e.target.classList.remove("open"); });
    document.getElementById("btnSubPro")?.addEventListener("click", () => setPlan("pro"));
    document.getElementById("btnSubDiamond")?.addEventListener("click", () => setPlan("diamond"));
    document.getElementById("btnSubCancel")?.addEventListener("click", () => setPlan("free"));

    function ownerBadgeHtml(u) {
      if (!u || u.role !== "admin" || !u.show_owner) return "";
      if (String(u.tag || "").trim().toUpperCase() === "OWNER") return "";
      return `<span class="utag purple" title="${escapeHtml(getTitleTooltip("OWNER"))}">OWNER</span>`;
    }

    function renderAccountPill() {
      const btn = document.getElementById("btnAccount");
      if (!user) {
        btn.classList.remove("signed");
        btn.innerHTML = "👤 Sign In";
        window.HomeApp?.render?.();
        return;
      }
      btn.classList.add("signed");
      btn.innerHTML = `${renderUserAvatarBadge(user.avatar, user.username, 20)}${ownerBadgeHtml(user)}${tagHtml(user.tag, user.tag_color)}<span>${escapeHtml(user.username)}${flairHtml(user.flair)}</span><span style="color:var(--green-bright);font-variant-numeric:tabular-nums;">${user.elo_rapid}</span>`;
      window.HomeApp?.render?.();
    }

    function computeGameOutcomeBadge(g, ownerName) {
      if (g.result === "1/2-1/2") return `<span class="res-pill d">DRAW</span>`;
      const wm = (g.pgn || "").match(/\[White\s+"([^"]*)"\]/);
      const bm = (g.pgn || "").match(/\[Black\s+"([^"]*)"\]/);
      const ownerLower = String(ownerName || "").toLowerCase();
      if (wm && bm && (g.result === "1-0" || g.result === "0-1")) {
        const isW = wm[1].toLowerCase() === ownerLower;
        const isB = bm[1].toLowerCase() === ownerLower;
        if (isW || isB) {
          const won = (isW && g.result === "1-0") || (isB && g.result === "0-1");
          return `<span class="res-pill ${won ? "w" : "l"}">${won ? "WIN" : "LOSS"}</span>`;
        }
      }
      if (g.elo_change > 0) return `<span class="res-pill w">WIN</span>`;
      if (g.elo_change < 0) return `<span class="res-pill l">LOSS</span>`;
      return "";
    }

    function renderWldBar(el, w, l, d) {
      if (!el) return;
      const tot = Math.max(1, (w || 0) + (l || 0) + (d || 0));
      if ((w || 0) + (l || 0) + (d || 0) === 0) {
        el.innerHTML = `<span class="seg-d" style="width:100%;opacity:.25;"></span>`;
        return;
      }
      el.innerHTML = `<span class="seg-w" style="width:${(w / tot) * 100}%"></span><span class="seg-d" style="width:${(d / tot) * 100}%"></span><span class="seg-l" style="width:${(l / tot) * 100}%"></span>`;
    }

    let activeCollection = "all"; // "all" | "pinned" | "<collection name>"

    function renderGamesListWithMore(box, countEl, gamesArr, ownerName, expanded, onToggle, btnAttr, isOwner = false) {
      if (countEl) countEl.textContent = gamesArr.length ? `${gamesArr.length} ${isOwner && activeCollection !== "all" ? "matching" : "saved"}` : "";
      if (!gamesArr.length) {
        box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">${isOwner && activeCollection !== "all" ? "No games in this collection yet." : "No rated games saved yet."}</div>`;
        return;
      }
      const limit = expanded ? gamesArr.length : Math.min(4, gamesArr.length);
      const shown = gamesArr.slice(0, limit);
      const hidden = gamesArr.length - limit;
      box.innerHTML = shown.map(g => {
        const dStr = g.elo_change >= 0 ? `+${g.elo_change}` : `${g.elo_change}`;
        const dCol = g.elo_change > 0 ? "var(--green-bright)" : (g.elo_change < 0 ? "#fca5a5" : "var(--text-dim)");
        const pinned = !!g.is_pinned;
        const colBadge = g.collection ? `<span class="col-pill">📁 ${escapeHtml(g.collection)}</span>` : "";
        return `
          <div class="hist-row${pinned ? " is-pinned" : ""}">
            <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              ${pinned ? `<span title="Pinned" style="margin-right:3px;">📌</span>` : ""}${computeGameOutcomeBadge(g, ownerName)}<strong>vs. ${escapeHtml(g.opponent)}</strong>${colBadge}
              <span style="color:var(--text-muted);margin-left:5px;font-size:11px;">${escapeHtml(g.time_control)} · ${escapeHtml(g.result)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:5px;flex-shrink:0;">
              <strong style="color:${dCol};font-variant-numeric:tabular-nums;margin-right:2px;">${dStr}</strong>
              ${isOwner ? `<button type="button" class="pin-btn${pinned ? " active" : ""}" data-pin-gid="${g.id}" title="${pinned ? "Unpin game" : "Pin to top"}">📌</button><button type="button" class="col-btn" data-col-gid="${g.id}" title="Add to collection">📁</button>` : ""}
              <button class="btn" style="padding:4px 8px;font-size:11px;" ${btnAttr}="${g.id}">Analyse</button>
            </div>
          </div>
        `;
      }).join("") + (gamesArr.length > 4
        ? `<button type="button" class="btn hist-more-btn" data-toggle-more="1">${expanded ? "Show Less ▲" : `View More (${hidden} older) ▼`}</button>`
        : "");
      box.querySelector("[data-toggle-more]")?.addEventListener("click", onToggle);
      box.querySelectorAll("[data-pin-gid]").forEach(btn => {
        btn.addEventListener("click", async () => {
          try {
            const res = await api("/api/games/pin", { method: "POST", body: JSON.stringify({ gameId: btn.dataset.pinGid }) });
            const found = games.find(x => String(x.id) === btn.dataset.pinGid);
            if (found) found.is_pinned = res.is_pinned;
            games.sort((a, b) => (b.is_pinned ? 1 : 0) - (a.is_pinned ? 1 : 0) || b.id - a.id);
            renderProfile();
            showGlobalToast(res.is_pinned ? "Game pinned to top!" : "Game unpinned.", "ok");
          } catch (err) { showGlobalToast(err.message, "err"); }
        });
      });
      box.querySelectorAll("[data-col-gid]").forEach(btn => {
        btn.addEventListener("click", async () => {
          const found = games.find(x => String(x.id) === btn.dataset.colGid);
          if (!found) return;
          const existing = [...new Set(["Favourites", "Best Wins", "Insane Sacs", ...games.map(x => x.collection).filter(Boolean)])];
          const val = prompt(`Collection name (leave empty to remove):\nSuggestions: ${existing.join(", ")}`, found.collection || "Favourites");
          if (val === null) return;
          try {
            const res = await api("/api/games/collection", { method: "POST", body: JSON.stringify({ gameId: found.id, collection: val }) });
            found.collection = res.collection;
            renderProfile();
            showGlobalToast(res.collection ? `Saved to "${res.collection}"!` : "Removed from collection.", "ok");
          } catch (err) { showGlobalToast(err.message, "err"); }
        });
      });
      box.querySelectorAll(`[${btnAttr}]`).forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.getAttribute(btnAttr);
          const found = gamesArr.find(x => String(x.id) === id);
          if (!found?.pgn) return;
          document.getElementById("profileModal")?.classList.remove("open");
          modal.classList.remove("open");
          switchView("analyze");
          loadAndAnalyze(found.pgn, null);
        });
      });
    }

    let profGamesExpanded = false;
    let pubGamesExpanded = false;
    let profGameSrc = "paper"; // "paper" | "chesscom" | "lichess"
    let extGamesCache = { chesscom: null, lichess: null }; // { username, games, error }

    async function fetchExternalGames(site, username, force = false) {
      const clean = String(username || "").trim().replace(/^@/, "");
      if (!clean) { extGamesCache[site] = null; return null; }
      if (!force && extGamesCache[site] && extGamesCache[site].username.toLowerCase() === clean.toLowerCase()) {
        return extGamesCache[site];
      }
      const res = await api(`/api/external/games?site=${encodeURIComponent(site)}&username=${encodeURIComponent(clean)}`);
      extGamesCache[site] = { username: clean, games: res.games || [], error: "" };
      return extGamesCache[site];
    }

    function renderExternalGamesList(box, countEl, site, linkUser, expanded, onToggle) {
      const label = site === "chesscom" ? "Chess.com" : "Lichess";
      if (!linkUser) {
        if (countEl) countEl.textContent = "";
        box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">Link your ${label} username above to import &amp; analyse your games!</div>`;
        return;
      }
      const cached = extGamesCache[site];
      if (!cached || cached.username.toLowerCase() !== linkUser.toLowerCase()) {
        if (countEl) countEl.textContent = "Loading…";
        box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">Fetching ${label} games for <b>${escapeHtml(linkUser)}</b>…</div>`;
        fetchExternalGames(site, linkUser, false)
          .then(() => { if (profGameSrc === site) renderProfile(); })
          .catch(err => {
            extGamesCache[site] = { username: linkUser, games: [], error: err.message };
            if (profGameSrc === site) renderProfile();
          });
        return;
      }
      if (cached.error) {
        if (countEl) countEl.textContent = "";
        box.innerHTML = `<div style="font-size:12px;color:#fca5a5;padding:8px 0;">${escapeHtml(cached.error)}</div>`;
        return;
      }
      const arr = cached.games || [];
      if (countEl) countEl.textContent = arr.length ? `${arr.length} imported` : "";
      if (!arr.length) {
        box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">No recent ${label} games found for <b>${escapeHtml(linkUser)}</b>.</div>`;
        return;
      }
      const limit = expanded ? arr.length : Math.min(4, arr.length);
      const shown = arr.slice(0, limit);
      const hidden = arr.length - limit;
      box.innerHTML = shown.map(g => {
        const pillCls = g.outcome === "win" ? "w" : (g.outcome === "loss" ? "l" : "d");
        const pillTxt = g.outcome === "win" ? "WIN" : (g.outcome === "loss" ? "LOSS" : "DRAW");
        const safeUrl = g.url && /^https:\/\//.test(g.url) ? g.url : "";
        return `
          <div class="hist-row">
            <div style="min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">
              <span class="res-pill ${pillCls}">${pillTxt}</span><strong>vs. ${escapeHtml(g.opponent)}</strong>
              <span style="color:var(--text-muted);margin-left:5px;font-size:11px;">${escapeHtml(g.time_control)} · ${escapeHtml(g.result)}</span>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              ${safeUrl ? `<a class="btn" href="${escapeHtml(safeUrl)}" target="_blank" rel="noopener" title="Open on ${label}" style="padding:4px 6px;font-size:11px;text-decoration:none;">↗</a>` : ""}
              <button class="btn" style="padding:4px 8px;font-size:11px;" data-ext-az="${escapeHtml(g.id)}">Analyse</button>
            </div>
          </div>
        `;
      }).join("") + (arr.length > 4
        ? `<button type="button" class="btn hist-more-btn" data-toggle-more="1">${expanded ? "Show Less ▲" : `View More (${hidden} older) ▼`}</button>`
        : "");
      box.querySelector("[data-toggle-more]")?.addEventListener("click", onToggle);
      box.querySelectorAll("[data-ext-az]").forEach(btn => {
        btn.addEventListener("click", () => {
          const found = arr.find(x => String(x.id) === btn.dataset.extAz);
          if (!found?.pgn) return;
          modal.classList.remove("open");
          switchView("analyze");
          loadAndAnalyze(found.pgn, null);
        });
      });
    }

    function renderAvatarPicker() {
      const grid = document.getElementById("profAvatarGrid");
      if (!grid || !user) return;
      grid.innerHTML = USER_AVATAR_PRESETS.map(([id, label, fn]) => {
        const val = `preset:${id}`;
        const active = user.avatar === val;
        return `<button type="button" class="av-opt${active ? " active" : ""}" data-av-pick="${val}" title="${label}">${fn()}</button>`;
      }).join("");
      grid.querySelectorAll("[data-av-pick]").forEach(btn => {
        btn.addEventListener("click", async () => {
          try {
            const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ avatar: btn.dataset.avPick }) });
            user = data.user;
            renderAccountPill();
            renderProfile();
            showGlobalToast("Profile picture updated!", "ok");
          } catch (err) { setMsg(err.message, true); }
        });
      });
    }

    function switchAuthTab(tab) {
      document.querySelectorAll(".auth-tab").forEach(b => {
        const showLoggedIn = ["profile", "friends"].includes(b.dataset.authtab);
        const showLoggedOut = ["login", "signup"].includes(b.dataset.authtab);
        if (b.dataset.authtab === "admin") b.style.display = user && user.role === "admin" ? "" : "none";
        else if (showLoggedIn) b.style.display = user ? "" : "none";
        else if (showLoggedOut) b.style.display = user ? "none" : "";
        b.classList.toggle("active", b.dataset.authtab === tab);
      });
      document.querySelectorAll("[data-authpane]").forEach(p => {
        p.style.display = p.dataset.authpane === tab ? (p.tagName === "FORM" ? "flex" : "block") : "none";
      });
      setMsg("");
      if (tab === "leaderboard") loadLeaderboard(lbMode);
      if (tab === "friends" && user) loadFriends();
      if (tab === "admin" && user?.role === "admin") loadAdminUsers();
      if (tab === "profile") renderProfile();
    }

    function renderProfile() {
      if (!user) return;
      applyBannerToEl(document.getElementById("profBanner"), user.banner);
      const flBtn = document.getElementById("profFlairShow");
      if (flBtn) flBtn.textContent = user.flair || "＋";
      const avEl = document.getElementById("profAvatar");
      if (avEl) avEl.innerHTML = renderUserAvatarInner(user.avatar, user.username);
      document.getElementById("profName").textContent = user.username;
      const pFlagEl = document.getElementById("profFlag");
      if (pFlagEl) pFlagEl.innerHTML = window.PaperChessFlags?.getFlagSvg ? window.PaperChessFlags.getFlagSvg(user.country, 14) : "";
      const cSel = document.getElementById("profCountrySelect");
      const cPrev = document.getElementById("profCountryPreview");
      if (cSel && cSel.options.length === 0 && window.PaperChessFlags?.COUNTRIES) {
        cSel.innerHTML = `<option value="">— No Flag —</option>` +
          window.PaperChessFlags.COUNTRIES.map(c => `<option value="${c.code}">${c.name}</option>`).join("");
        cSel.addEventListener("change", () => {
          if (cPrev) cPrev.innerHTML = window.PaperChessFlags.getFlagSvg(cSel.value, 14) || "—";
        });
      }
      if (cSel && document.activeElement !== cSel) cSel.value = user.country || "";
      if (cPrev) cPrev.innerHTML = (window.PaperChessFlags?.getFlagSvg && window.PaperChessFlags.getFlagSvg(user.country, 14)) || "—";
      document.getElementById("profTag").innerHTML = `${ownerBadgeHtml(user)}${tagHtml(user.tag, user.tag_color)}`;
      document.getElementById("profRole").style.display = user.role === "admin" ? "inline-block" : "none";
      const bioShow = document.getElementById("profBioShow");
      if (bioShow) bioShow.textContent = user.bio || "No bio yet — add one below!";
      const bioInp = document.getElementById("profBioInput");
      if (bioInp && document.activeElement !== bioInp) bioInp.value = user.bio || "";
      document.getElementById("profRapid").textContent = user.elo_rapid;
      document.getElementById("profBlitz").textContent = user.elo_blitz;
      document.getElementById("profBullet").textContent = user.elo_bullet;
      document.getElementById("profPuzzle").textContent = user.elo_puzzle;
      const tot = (user.wins || 0) + (user.losses || 0) + (user.draws || 0);
      const wr = tot ? Math.round((user.wins / tot) * 100) : 0;
      document.getElementById("profWld").textContent = `Record: ${user.wins}W / ${user.losses}L / ${user.draws}D${tot ? ` (${wr}% win rate)` : ""}`;
      renderWldBar(document.getElementById("profWldBar"), user.wins, user.losses, user.draws);
      if (typeof SkillsApp !== "undefined") SkillsApp.renderBadges(document.getElementById("profBadgesRow"), user.brilliants_count, user.skills, user.plan);

      const myCode = encodeThemeCode();
      const thSum = themeSummaryFromCode(myCode);
      const pSw = document.getElementById("profThemeSwatch");
      if (pSw && pSw.children.length >= 2) {
        pSw.children[0].style.background = thSum.light;
        pSw.children[1].style.background = thSum.dark;
      }
      const pLbl = document.getElementById("profThemeLabel");
      if (pLbl) pLbl.textContent = thSum.label;
      renderAvatarPicker();
      renderBannerPicker();
      renderFlairPicker();

      // Sync linked Chess.com & Lichess inputs
      const ccInp = document.getElementById("profChesscomInp");
      const liInp = document.getElementById("profLichessInp");
      const ccBtn = document.getElementById("btnLinkChesscom");
      const liBtn = document.getElementById("btnLinkLichess");
      if (ccInp && document.activeElement !== ccInp) ccInp.value = user.chesscom_user || "";
      if (liInp && document.activeElement !== liInp) liInp.value = user.lichess_user || "";
      if (ccBtn) ccBtn.textContent = user.chesscom_user ? "Update" : "Link";
      if (liBtn) liBtn.textContent = user.lichess_user ? "Update" : "Link";

      document.querySelectorAll("#profGamesTabs [data-pggsrc]").forEach(b => b.classList.toggle("active", b.dataset.pggsrc === profGameSrc));
      const list = document.getElementById("profGames");
      const countEl = document.getElementById("profGamesCount");
      const colBar = document.getElementById("profCollectionBar");
      if (profGameSrc === "paper") {
        const colNames = [...new Set(games.map(g => g.collection).filter(Boolean))];
        const pinCount = games.filter(g => g.is_pinned).length;
        if (colBar) {
          colBar.style.display = games.length ? "flex" : "none";
          colBar.innerHTML = [
            `<button type="button" class="pz-chip${activeCollection === "all" ? " active" : ""}" data-cfilt="all">All</button>`,
            pinCount ? `<button type="button" class="pz-chip${activeCollection === "pinned" ? " active" : ""}" data-cfilt="pinned">📌 Pinned (${pinCount})</button>` : "",
            ...colNames.map(cn => `<button type="button" class="pz-chip${activeCollection === cn ? " active" : ""}" data-cfilt="${escapeHtml(cn)}">📁 ${escapeHtml(cn)}</button>`)
          ].join("");
          colBar.querySelectorAll("[data-cfilt]").forEach(b => b.addEventListener("click", () => {
            activeCollection = b.dataset.cfilt;
            profGamesExpanded = false;
            renderProfile();
          }));
        }
        const filtered = activeCollection === "all" ? games
          : activeCollection === "pinned" ? games.filter(g => g.is_pinned)
          : games.filter(g => g.collection === activeCollection);
        renderGamesListWithMore(list, countEl, filtered, user.username, profGamesExpanded, () => {
          profGamesExpanded = !profGamesExpanded;
          renderProfile();
        }, "data-analyze-gid", true);
      } else {
        if (colBar) colBar.style.display = "none";
        const linkUser = profGameSrc === "chesscom" ? user.chesscom_user : user.lichess_user;
        renderExternalGamesList(list, countEl, profGameSrc, linkUser, profGamesExpanded, () => {
          profGamesExpanded = !profGamesExpanded;
          renderProfile();
        });
      }
      loadNotes(user.username, document.getElementById("profNotesList"), true);
    }

    async function loadNotes(username, box, canDelete = false, wrapEl = null) {
      if (!box || !username) return;
      try {
        const data = await api(`/api/posts/${encodeURIComponent(username)}`);
        const posts = data.posts || [];
        if (wrapEl) wrapEl.style.display = posts.length ? "block" : "none";
        if (!posts.length) {
          box.innerHTML = `<div style="font-size:11.5px;color:var(--text-muted);">${canDelete ? "No notes yet — drop your first thought above!" : "No notes yet."}</div>`;
          return;
        }
        const fmtTime = iso => {
          if (!iso) return "";
          const d = new Date(iso.includes("T") ? iso : iso.replace(" ", "T") + "Z");
          return isNaN(d.getTime()) ? "" : d.toLocaleDateString((window.PaperChessI18n?.getLang() || "en-GB"), { month: "short", day: "numeric" });
        };
        box.innerHTML = posts.map(p => {
          const allowDel = canDelete || (user && user.role === "admin");
          const commentsHtml = (p.comments || []).length
            ? `<div class="note-comments">${p.comments.map(c => `
                <div class="note-comment-row">
                  ${renderUserAvatarBadge(c.avatar, c.username, 16)}
                  <div style="min-width:0;flex:1;"><strong>${escapeHtml(c.username)}${c.flair ? " " + escapeHtml(c.flair) : ""}</strong> ${escapeHtml(c.text)}</div>
                </div>`).join("")}</div>`
            : "";
          return `
            <div class="note-card" data-note-id="${p.id}">
              <div class="note-text">${escapeHtml(p.text)}</div>
              <div class="note-meta">
                <span>${fmtTime(p.created_at)}</span>
                <div class="note-actions">
                  <button type="button" class="note-act-btn note-like-btn${p.likedByMe ? " liked" : ""}" data-nlike="${p.id}">${p.likedByMe ? "❤️" : "🤍"} <span>${p.likeCount || 0}</span></button>
                  <button type="button" class="note-act-btn" data-nreply-toggle="${p.id}">💬 ${(p.comments || []).length}</button>
                  ${allowDel ? `<button type="button" class="note-act-btn" data-ndel="${p.id}" title="Delete note">🗑</button>` : ""}
                </div>
              </div>
              ${commentsHtml}
              <form class="note-reply-form" data-nreply-form="${p.id}" style="display:none;">
                <input class="auth-input" maxlength="140" placeholder="Write a reply…" style="padding:4px 8px;font-size:11px;flex:1;min-width:0;" required />
                <button type="submit" class="btn accent" style="padding:4px 9px;font-size:10.8px;">Send</button>
              </form>
            </div>`;
        }).join("");

        box.querySelectorAll("[data-nlike]").forEach(b => b.addEventListener("click", async () => {
          if (!user) { showGlobalToast("Sign in to like notes.", "err"); return; }
          try {
            const res = await api(`/api/posts/${b.dataset.nlike}/like`, { method: "POST" });
            b.classList.toggle("liked", !!res.liked);
            b.innerHTML = `${res.liked ? "❤️" : "🤍"} <span>${res.likeCount || 0}</span>`;
          } catch (err) { showGlobalToast(err.message, "err"); }
        }));
        box.querySelectorAll("[data-nreply-toggle]").forEach(b => b.addEventListener("click", () => {
          if (!user) { showGlobalToast("Sign in to reply to notes.", "err"); return; }
          const form = box.querySelector(`[data-nreply-form="${b.dataset.nreplyToggle}"]`);
          if (!form) return;
          const show = form.style.display === "none";
          form.style.display = show ? "flex" : "none";
          if (show) form.querySelector("input")?.focus();
        }));
        box.querySelectorAll("[data-nreply-form]").forEach(f => f.addEventListener("submit", async e => {
          e.preventDefault();
          const inp = f.querySelector("input");
          const txt = inp?.value.trim() || "";
          if (!txt) return;
          try {
            await api(`/api/posts/${f.dataset.nreplyForm}/comment`, { method: "POST", body: JSON.stringify({ text: txt }) });
            await loadNotes(username, box, canDelete, wrapEl);
          } catch (err) { showGlobalToast(err.message, "err"); }
        }));
        box.querySelectorAll("[data-ndel]").forEach(b => b.addEventListener("click", async () => {
          try {
            await api(`/api/posts/${b.dataset.ndel}`, { method: "DELETE" });
            await loadNotes(username, box, canDelete, wrapEl);
          } catch (err) { showGlobalToast(err.message, "err"); }
        }));
      } catch {
        if (wrapEl) wrapEl.style.display = "none";
      }
    }

    async function syncThemeCode(code) {
      if (!user || !code) return;
      if (user.theme_code === code) return;
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ theme_code: code }) });
        user = data.user;
      } catch {}
    }

    async function api(url, opts = {}) {
      const res = await fetch(url, {
        credentials: "same-origin",
        headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
        ...opts
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
      return data;
    }

    async function loadMe() {
      try {
        const data = await api("/api/auth/me");
        user = data.user;
        games = data.games || [];
      } catch {
        user = null;
        games = [];
      }
      renderAccountPill();
      if (user) {
        if (typeof BotsGame !== "undefined") BotsGame.ensureOnlineWs();
        if (typeof NotifsApp !== "undefined") NotifsApp.refreshFriendRequests();
        if (!user.theme_code) syncThemeCode(encodeThemeCode());
      }
    }

    async function loadLeaderboard(mode = "rapid") {
      lbMode = mode;
      document.querySelectorAll("[data-lbmode]").forEach(b => b.classList.toggle("active", b.dataset.lbmode === mode));
      const box = document.getElementById("lbList");
      box.innerHTML = `<div style="padding:12px;font-size:12px;color:var(--text-muted);">Loading…</div>`;
      try {
        const data = await api(`/api/leaderboard?mode=${encodeURIComponent(mode)}`);
        const key = `elo_${mode}`;
        if (!data.players.length) {
          box.innerHTML = `<div style="padding:12px;font-size:12px;color:var(--text-muted);">No players yet.</div>`;
          return;
        }
        box.innerHTML = data.players.map((p, i) => `
          <div class="lb-row">
            <strong style="color:${i===0?"#fde047":i===1?"#d1d5db":i===2?"#fb923c":"var(--text-muted)"}">#${i+1}</strong>
            <div style="display:flex;align-items:center;gap:6px;min-width:0;">
              ${renderUserAvatarBadge(p.avatar, p.username, 22)}
              ${ownerBadgeHtml(p)}${tagHtml(p.tag, p.tag_color)}
              <strong class="user-link" data-open-prof="${escapeHtml(p.username)}" style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${escapeHtml(p.username)}${flairHtml(p.flair)}</strong>
            </div>
            <span style="font-size:11px;color:var(--text-muted);text-align:right;">${p.wins}W/${p.losses}L</span>
            <strong style="text-align:right;color:var(--green-bright);font-variant-numeric:tabular-nums;">${p[key]}</strong>
          </div>
        `).join("");
        box.querySelectorAll("[data-open-prof]").forEach(el => {
          el.addEventListener("click", () => openPublicProfile(el.dataset.openProf));
        });
      } catch (err) {
        box.innerHTML = `<div style="padding:12px;font-size:12px;color:#fca5a5;">${escapeHtml(err.message)} (run node server.js)</div>`;
      }
    }

    async function loadAdminUsers() {
      const box = document.getElementById("adminUserList");
      box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);">Loading users…</div>`;
      try {
        const data = await api("/api/admin/users");
        adminCache = data.users || [];
        renderAdminUsers();
      } catch (err) {
        box.innerHTML = `<div style="font-size:12px;color:#fca5a5;">${escapeHtml(err.message)}</div>`;
      }
    }

    function renderAdminUsers() {
      const q = (document.getElementById("adminSearch").value || "").trim().toLowerCase();
      const box = document.getElementById("adminUserList");
      const filtered = adminCache.filter(u => !q || u.username.toLowerCase().includes(q) || (u.tag || "").toLowerCase().includes(q));
      if (!filtered.length) {
        box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);">No matching players.</div>`;
        return;
      }
      box.innerHTML = filtered.map(u => `
        <div class="admin-row ${u.is_banned ? "banned" : ""}" data-uid="${u.id}">
          <div class="admin-row-top">
            <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
              <strong>${escapeHtml(u.username)}</strong>
              ${tagHtml(u.tag, u.tag_color)}
              ${u.role === "admin" ? `<span class="utag gold">ADMIN</span>` : ""}
              ${u.is_banned ? `<span class="utag red">BANNED</span>` : ""}
            </div>
            <span style="font-size:11px;color:var(--text-dim);font-variant-numeric:tabular-nums;">R:${u.elo_rapid} · B:${u.elo_blitz} · Bu:${u.elo_bullet} · P:${u.elo_puzzle}</span>
          </div>
          <div class="admin-row-ctrls">
            <input class="adm-tag" placeholder="Tag (e.g. VIP, GM)" value="${escapeHtml(u.tag)}" maxlength="16" style="width:120px;" />
            <select class="adm-col">
              ${["green","purple","gold","red","blue","grey"].map(col => `<option value="${col}" ${u.tag_color===col?"selected":""}>${col}</option>`).join("")}
            </select>
            <button class="btn adm-save-tag" style="padding:5px 9px;font-size:11px;">Set Tag</button>
            <input class="adm-elo-val" type="number" value="${u.elo_rapid}" min="100" max="5000" style="width:74px;" title="Rapid Elo" />
            <button class="btn adm-save-elo" style="padding:5px 9px;font-size:11px;">Set Rapid</button>
            ${u.id !== user?.id ? `
              <input class="adm-reason" placeholder="Ban reason" value="${escapeHtml(u.ban_reason)}" style="width:120px;" />
              <button class="btn adm-ban-toggle" style="padding:5px 9px;font-size:11px;border-color:${u.is_banned?"rgba(74,222,128,.5)":"rgba(239,68,68,.55)"};color:${u.is_banned?"#86efac":"#fca5a5"};">${u.is_banned ? "Unban" : "Ban"}</button>
            ` : `<span style="font-size:11px;color:var(--text-muted);">(you)</span>`}
          </div>
        </div>
      `).join("");

      box.querySelectorAll(".admin-row").forEach(row => {
        const uid = Number(row.dataset.uid);
        row.querySelector(".adm-save-tag")?.addEventListener("click", async () => {
          try {
            const tag = row.querySelector(".adm-tag").value;
            const tagColor = row.querySelector(".adm-col").value;
            const res = await api("/api/admin/tag", { method: "POST", body: JSON.stringify({ userId: uid, tag, tagColor }) });
            const idx = adminCache.findIndex(x => x.id === uid);
            if (idx !== -1) adminCache[idx] = res.user;
            if (uid === user?.id) { user = res.user; renderAccountPill(); }
            setMsg(`Updated tag for ${res.user.username}!`);
            renderAdminUsers();
          } catch (err) { setMsg(err.message, true); }
        });
        row.querySelector(".adm-save-elo")?.addEventListener("click", async () => {
          try {
            const value = Number(row.querySelector(".adm-elo-val").value);
            const res = await api("/api/admin/elo", { method: "POST", body: JSON.stringify({ userId: uid, field: "elo_rapid", value }) });
            const idx = adminCache.findIndex(x => x.id === uid);
            if (idx !== -1) adminCache[idx] = res.user;
            if (uid === user?.id) { user = res.user; renderAccountPill(); }
            setMsg(`Set ${res.user.username}'s Rapid Elo to ${res.user.elo_rapid}.`);
            renderAdminUsers();
          } catch (err) { setMsg(err.message, true); }
        });
        row.querySelector(".adm-ban-toggle")?.addEventListener("click", async () => {
          const target = adminCache.find(x => x.id === uid);
          if (!target) return;
          try {
            const reason = row.querySelector(".adm-reason")?.value || "";
            const res = await api("/api/admin/ban", { method: "POST", body: JSON.stringify({ userId: uid, banned: !target.is_banned, reason }) });
            const idx = adminCache.findIndex(x => x.id === uid);
            if (idx !== -1) adminCache[idx] = res.user;
            setMsg(res.user.is_banned ? `Banned ${res.user.username}.` : `Unbanned ${res.user.username}.`, res.user.is_banned);
            renderAdminUsers();
          } catch (err) { setMsg(err.message, true); }
        });
      });
    }

    async function recordBotGame(payload) {
      if (!user || !["1-0", "0-1", "1/2-1/2"].includes(payload.result)) return;
      try {
        const res = await api("/api/games/record", { method: "POST", body: JSON.stringify(payload) });
        user = res.user;
        games = res.games || [];
        renderAccountPill();
        const deltaStr = res.eloDelta >= 0 ? `+${res.eloDelta}` : `${res.eloDelta}`;
        const lbl = document.getElementById("botGameStateLbl");
        if (lbl) lbl.textContent += ` · ${deltaStr} ${res.category} Elo`;
      } catch {}
    }

    let pzSyncTimer = null;
    function syncPuzzleRating(rating) {
      if (!user) return;
      clearTimeout(pzSyncTimer);
      pzSyncTimer = setTimeout(() => {
        api("/api/puzzles/rating", { method: "POST", body: JSON.stringify({ rating }) })
          .then(d => { if (user) user.elo_puzzle = d.elo_puzzle; })
          .catch(() => {});
      }, 300);
    }

    // Wire events
    document.getElementById("btnAccount").addEventListener("click", () => {
      modal.classList.add("open");
      switchAuthTab(user ? "profile" : "login");
    });
    document.getElementById("btnCloseAuth").addEventListener("click", () => modal.classList.remove("open"));
    modal.addEventListener("click", e => { if (e.target === modal) modal.classList.remove("open"); });
    window.addEventListener("keydown", e => { if (e.key === "Escape" && modal.classList.contains("open")) modal.classList.remove("open"); });

    document.querySelectorAll(".auth-tab").forEach(b => b.addEventListener("click", () => switchAuthTab(b.dataset.authtab)));
    document.querySelectorAll("[data-lbmode]").forEach(b => b.addEventListener("click", () => loadLeaderboard(b.dataset.lbmode)));
    document.getElementById("adminSearch").addEventListener("input", renderAdminUsers);
    async function loadBlockedPlayers() {
      const box = document.getElementById("blockedPlayersList");
      if (!box) return;
      if (!user) { box.innerHTML = `<span style="color:var(--text-muted);">Sign in to manage blocked players.</span>`; return; }
      try {
        const data = await api("/api/blocks");
        const list = data.blocked || [];
        if (!list.length) { box.innerHTML = `<span style="color:var(--text-muted);">No blocked players.</span>`; return; }
        box.innerHTML = list.map(p => `
          <div class="friend-row" style="margin-bottom:4px;">
            <div style="display:flex;align-items:center;gap:6px;">
              ${renderUserAvatarBadge(p.avatar, p.username, 22)}
              <strong>${escapeHtml(p.username)}${flairHtml(p.flair)}</strong>
            </div>
            <button type="button" class="btn" data-unblock-u="${escapeHtml(p.username)}" style="padding:3px 8px;font-size:10.5px;">Unblock</button>
          </div>
        `).join("");
        box.querySelectorAll("[data-unblock-u]").forEach(btn => btn.addEventListener("click", async () => {
          try {
            await api("/api/blocks/toggle", { method: "POST", body: JSON.stringify({ username: btn.dataset.unblockU }) });
            loadBlockedPlayers();
            showGlobalToast(`Unblocked ${btn.dataset.unblockU}.`, "ok");
          } catch (err) { showGlobalToast(err.message, "err"); }
        }));
      } catch {}
    }

    async function loadAdminReports() {
      const box = document.getElementById("adminReportsList");
      const badge = document.getElementById("adminReportBadge");
      if (!box) return;
      try {
        const data = await api("/api/admin/reports");
        const rows = data.reports || [];
        const openCount = rows.filter(r => r.status === "open").length;
        if (badge) { badge.style.display = openCount ? "inline-block" : "none"; badge.textContent = String(openCount); }
        if (!rows.length) { box.innerHTML = `<div style="font-size:12px;color:var(--text-muted);">No reports submitted.</div>`; return; }
        const STATUS_COLORS = {
          "open": "gold",
          "Working as Intended": "blue",
          "Clickbait": "purple",
          "Fixed": "green",
          "Not Fixed": "gold",
          "Go fix it yourself": "red",
          "resolved": "green",
          "dismissed": "grey"
        };
        const REPORT_OPTS = ["Working as Intended", "Clickbait", "Fixed", "Not Fixed", "Go fix it yourself"];
        box.innerHTML = rows.map(r => {
          const stCol = STATUS_COLORS[r.status] || "grey";
          const isBug = String(r.target_username || "").startsWith("BUG:");
          return `
          <div class="report-card ${r.status !== "open" ? "resolved" : ""}" data-rcard="${r.id}">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:6px;margin-bottom:4px;flex-wrap:wrap;">
              <div><strong>${escapeHtml(r.target_username)}</strong> <span class="utag ${isBug ? "gold" : "red"}">${escapeHtml(r.reason)}</span></div>
              <span class="utag ${stCol}">${escapeHtml(r.status)}</span>
            </div>
            <div style="color:var(--text-dim);margin-bottom:6px;">By <b>${escapeHtml(r.reporter || "Guest")}</b>${r.details ? ` — ${escapeHtml(r.details)}` : ""}</div>
            ${r.admin_note ? `<div style="font-size:11px;color:var(--green-bright);margin-bottom:6px;">Reply: ${escapeHtml(r.admin_note)}</div>` : ""}
            <div style="display:flex;gap:5px;flex-wrap:wrap;align-items:center;">
              <select class="tc-select" data-rep-sel="${r.id}" style="width:auto;padding:4px 7px;font-size:11px;">
                ${REPORT_OPTS.map(opt => `<option value="${opt}"${r.status === opt ? " selected" : ""}>${opt}</option>`).join("")}
              </select>
              <input class="auth-input" data-rep-note="${r.id}" placeholder="Optional note…" value="${escapeHtml(r.admin_note || "")}" maxlength="200" style="flex:1;min-width:110px;padding:4px 7px;font-size:11px;" />
              <button type="button" class="btn accent" data-rep-send="${r.id}" style="padding:4px 9px;font-size:11px;">Send</button>
            </div>
          </div>`;
        }).join("");
        box.querySelectorAll("[data-rep-send]").forEach(btn => btn.addEventListener("click", async () => {
          const id = btn.dataset.repSend;
          const st = box.querySelector(`[data-rep-sel="${id}"]`)?.value || "Fixed";
          const note = box.querySelector(`[data-rep-note="${id}"]`)?.value || "";
          try {
            const res = await api("/api/admin/reports/resolve", { method: "POST", body: JSON.stringify({ reportId: id, status: st, note }) });
            showGlobalToast(res.notified ? `Set "${st}" & notified reporter!` : `Set "${st}"! (Guest report)`, "ok");
            loadAdminReports();
          } catch (err) { setMsg(err.message, true); }
        }));
      } catch (err) {
        box.innerHTML = `<div style="font-size:12px;color:#fca5a5;">${escapeHtml(err.message)}</div>`;
      }
    }

    document.getElementById("btnAdminRefresh").addEventListener("click", loadAdminUsers);
    document.getElementById("btnAdminReportsRefresh")?.addEventListener("click", loadAdminReports);
    document.querySelectorAll("[data-admtab]").forEach(btn => btn.addEventListener("click", () => {
      document.querySelectorAll("[data-admtab]").forEach(b => b.classList.toggle("active", b === btn));
      const isRep = btn.dataset.admtab === "reports";
      document.getElementById("admPaneUsers").style.display = isRep ? "none" : "block";
      document.getElementById("admPaneReports").style.display = isRep ? "block" : "none";
      if (isRep) loadAdminReports();
    }));
    document.getElementById("btnSettings")?.addEventListener("click", () => {
      loadBlockedPlayers();
      const ownRow = document.getElementById("ownerBadgeSettingRow");
      const ownChk = document.getElementById("setShowOwner");
      if (ownRow) ownRow.style.display = (user && user.role === "admin") ? "flex" : "none";
      if (ownChk && user) ownChk.checked = !!user.show_owner;
    });
    document.getElementById("setShowOwner")?.addEventListener("change", async e => {
      if (!user || user.role !== "admin") return;
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ show_owner: e.target.checked }) });
        user = data.user;
        renderAccountPill();
        renderProfile();
        showSettingsToast(user.show_owner ? "Owner badge visible!" : "Owner badge hidden.");
      } catch (err) {
        e.target.checked = !e.target.checked;
        showGlobalToast(err.message, "err");
      }
    });

    // Banner & Flair pickers
    document.getElementById("btnProfBannerClear")?.addEventListener("click", async () => {
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ banner: "" }) });
        user = data.user; renderProfile(); showGlobalToast("Banner reset.", "ok");
      } catch (err) { setMsg(err.message, true); }
    });
    document.getElementById("profBannerFile")?.addEventListener("change", async e => {
      const file = e.target.files?.[0]; if (!file) return;
      try {
        const img = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => { const im = new Image(); im.onload = () => resolve(im); im.onerror = () => reject(new Error("Bad image.")); im.src = r.result; };
          r.onerror = () => reject(new Error("Read failed.")); r.readAsDataURL(file);
        });
        const cv = document.createElement("canvas");
        cv.width = 480; cv.height = 120;
        const ctx = cv.getContext("2d");
        const scale = Math.max(480 / img.width, 120 / img.height);
        const w = img.width * scale, h = img.height * scale;
        ctx.drawImage(img, (480 - w) / 2, (120 - h) / 2, w, h);
        const dataUrl = cv.toDataURL("image/jpeg", 0.78);
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ banner: dataUrl }) });
        user = data.user; renderProfile(); showGlobalToast("Banner uploaded!", "ok");
      } catch (err) { setMsg(err.message || "Banner upload failed.", true); }
      finally { e.target.value = ""; }
    });
    document.getElementById("btnProfFlairToggle")?.addEventListener("click", () => {
      const box = document.getElementById("profFlairPicker");
      if (!box) return;
      const show = box.style.display === "none";
      box.style.display = show ? "block" : "none";
      if (show) renderFlairPicker();
    });
    document.getElementById("btnProfFlairClear")?.addEventListener("click", async () => {
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ flair: "" }) });
        user = data.user; renderAccountPill(); renderProfile(); showGlobalToast("Flair cleared.", "ok");
      } catch (err) { setMsg(err.message, true); }
    });
    document.getElementById("btnProfFlairSave")?.addEventListener("click", async () => {
      const fl = (document.getElementById("profFlairCustom")?.value || "").trim();
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ flair: fl }) });
        user = data.user; renderAccountPill(); renderProfile(); showGlobalToast(fl ? `Flair set to ${fl}!` : "Flair cleared.", "ok");
      } catch (err) { setMsg(err.message, true); }
    });

    // Block & Report handlers
    const reportModal = document.getElementById("reportModal");
    let reportTarget = "";
    document.getElementById("btnPubBlock")?.addEventListener("click", async () => {
      if (!activePubProfile?.profile?.username) return;
      const uname = activePubProfile.profile.username;
      try {
        const res = await api("/api/blocks/toggle", { method: "POST", body: JSON.stringify({ username: uname }) });
        showGlobalToast(res.message, "ok");
        await openPublicProfile(uname);
        if (modal.classList.contains("open")) loadFriends();
      } catch (err) { showGlobalToast(err.message, "err"); }
    });
    document.getElementById("btnPubReport")?.addEventListener("click", () => {
      if (!activePubProfile?.profile?.username || !reportModal) return;
      reportTarget = activePubProfile.profile.username;
      document.getElementById("reportTargetName").textContent = reportTarget;
      document.getElementById("reportDetailsInput").value = "";
      document.getElementById("reportMsg").textContent = "";
      reportModal.classList.add("open");
    });
    document.getElementById("btnCloseReport")?.addEventListener("click", () => reportModal?.classList.remove("open"));
    reportModal?.addEventListener("click", e => { if (e.target === reportModal) reportModal.classList.remove("open"); });
    document.getElementById("formReportPlayer")?.addEventListener("submit", async e => {
      e.preventDefault();
      const msgEl = document.getElementById("reportMsg");
      try {
        const reason = document.getElementById("reportReasonSelect").value;
        const details = document.getElementById("reportDetailsInput").value.trim();
        await api("/api/reports", { method: "POST", body: JSON.stringify({ username: reportTarget, reason, details }) });
        reportModal.classList.remove("open");
        showGlobalToast(`Report submitted against ${reportTarget}.`, "ok");
      } catch (err) {
        msgEl.style.color = "#fca5a5";
        msgEl.textContent = err.message;
      }
    });

    document.getElementById("formLogin").addEventListener("submit", async e => {
      e.preventDefault();
      try {
        const data = await api("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ username: document.getElementById("loginUser").value, password: document.getElementById("loginPass").value })
        });
        user = data.user; games = data.games || [];
        renderAccountPill();
        if (typeof BotsGame !== "undefined") BotsGame.reconnectWs();
        if (typeof NotifsApp !== "undefined") NotifsApp.refreshFriendRequests();
        switchAuthTab("profile");
        setMsg(`Welcome back, ${user.username}!`);
      } catch (err) { setMsg(err.message, true); }
    });

    document.getElementById("formSignup").addEventListener("submit", async e => {
      e.preventDefault();
      try {
        const data = await api("/api/auth/signup", {
          method: "POST",
          body: JSON.stringify({ username: document.getElementById("signupUser").value, password: document.getElementById("signupPass").value })
        });
        user = data.user; games = data.games || [];
        renderAccountPill();
        if (typeof BotsGame !== "undefined") BotsGame.reconnectWs();
        if (typeof NotifsApp !== "undefined") NotifsApp.refreshFriendRequests();
        switchAuthTab("profile");
        setMsg(`Account created! Starting at 1200 Elo.`);
      } catch (err) { setMsg(err.message, true); }
    });

    document.getElementById("btnLogout").addEventListener("click", async () => {
      await api("/api/auth/logout", { method: "POST" }).catch(() => {});
      user = null; games = [];
      renderAccountPill();
      if (typeof BotsGame !== "undefined") BotsGame.reconnectWs();
      if (typeof NotifsApp !== "undefined") NotifsApp.reset();
      switchAuthTab("login");
      setMsg("Logged out.");
    });

    document.getElementById("formChangePass").addEventListener("submit", async e => {
      e.preventDefault();
      try {
        await api("/api/auth/password", {
          method: "POST",
          body: JSON.stringify({
            currentPassword: document.getElementById("curPassInput").value,
            newPassword: document.getElementById("newPassInput").value
          })
        });
        document.getElementById("curPassInput").value = "";
        document.getElementById("newPassInput").value = "";
        setMsg("Password updated! Other sessions signed out.");
      } catch (err) { setMsg(err.message, true); }
    });

    /* ── Public Profile Modal & Friends System ── */
    let activePubProfile = null;
    const pubModal = document.getElementById("profileModal");

    async function loadFriends() {
      const fList = document.getElementById("friendsList");
      const incWrap = document.getElementById("friendIncomingWrap");
      const incList = document.getElementById("friendIncomingList");
      const outWrap = document.getElementById("friendOutgoingWrap");
      const outList = document.getElementById("friendOutgoingList");
      if (!user || !fList) return;
      try {
        const data = await api("/api/friends");
        if (data.incoming.length) {
          incWrap.style.display = "block";
          incList.innerHTML = data.incoming.map(p => `
            <div class="friend-row">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                <span class="online-dot ${p.online ? "live" : ""}"></span>
                ${renderUserAvatarBadge(p.avatar, p.username, 24)}
                ${tagHtml(p.tag, p.tag_color)}
                <strong class="user-link" data-open-prof="${escapeHtml(p.username)}">${escapeHtml(p.username)}${flairHtml(p.flair)}</strong>
                <span style="color:var(--text-muted);">(${p.elo_rapid})</span>
              </div>
              <div style="display:flex;gap:5px;">
                <button class="btn accent" data-fr-act="accept" data-fr-u="${escapeHtml(p.username)}" style="padding:4px 8px;font-size:11px;">Accept</button>
                <button class="btn" data-fr-act="decline" data-fr-u="${escapeHtml(p.username)}" style="padding:4px 8px;font-size:11px;">Decline</button>
              </div>
            </div>
          `).join("");
        } else incWrap.style.display = "none";

        const onBadge = document.getElementById("friendsOnlineBadge");
        if (onBadge) {
          const onCount = data.friends.filter(f => f.online).length;
          onBadge.textContent = data.friends.length ? `· ${onCount} online` : "";
        }
        if (data.friends.length) {
          fList.innerHTML = data.friends.map(p => `
            <div class="friend-row">
              <div style="display:flex;align-items:center;gap:6px;min-width:0;">
                <span class="online-dot ${p.online ? "live" : ""}" title="${p.online ? "Online" : "Offline"}"></span>
                ${renderUserAvatarBadge(p.avatar, p.username, 26)}
                ${tagHtml(p.tag, p.tag_color)}
                <strong class="user-link" data-open-prof="${escapeHtml(p.username)}">${escapeHtml(p.username)}${flairHtml(p.flair)}</strong>
                <span style="color:var(--text-muted);">(${p.elo_rapid})</span>
              </div>
              <div style="display:flex;gap:5px;">
                ${p.liveRoomCode ? `<button class="btn" data-watch-room="${escapeHtml(p.liveRoomCode)}" style="padding:4px 8px;font-size:11px;color:#93c5fd;">👁</button>` : ""}
                <button class="btn" data-chal-u="${escapeHtml(p.username)}" style="padding:4px 8px;font-size:11px;color:var(--green-bright);" ${p.online ? "" : "disabled title='Offline'"}>⚔</button>
                <button class="btn" data-fr-act="remove" data-fr-u="${escapeHtml(p.username)}" style="padding:4px 7px;font-size:11px;">✕</button>
              </div>
            </div>
          `).join("");
        } else {
          fList.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:6px 0;">No friends yet. Search a username or click anyone on the leaderboard!</div>`;
        }

        if (data.outgoing.length) {
          outWrap.style.display = "block";
          outList.innerHTML = data.outgoing.map(p => `
            <div class="friend-row">
              <div><strong class="user-link" data-open-prof="${escapeHtml(p.username)}">${escapeHtml(p.username)}</strong> <span style="color:var(--text-muted);">Pending…</span></div>
              <button class="btn" data-fr-act="remove" data-fr-u="${escapeHtml(p.username)}" style="padding:3px 7px;font-size:11px;">Cancel</button>
            </div>
          `).join("");
        } else outWrap.style.display = "none";

        [incList, fList, outList].forEach(el => {
          el.querySelectorAll("[data-open-prof]").forEach(b => b.addEventListener("click", () => openPublicProfile(b.dataset.openProf)));
          el.querySelectorAll("[data-fr-act]").forEach(b => b.addEventListener("click", async () => {
            try {
              await api("/api/friends/respond", { method: "POST", body: JSON.stringify({ username: b.dataset.frU, action: b.dataset.frAct }) });
              loadFriends();
            } catch (err) { setMsg(err.message, true); }
          }));
          el.querySelectorAll("[data-chal-u]").forEach(b => b.addEventListener("click", () => {
            const tc = document.getElementById("friendChallengeTc")?.value || "300+0";
            if (typeof BotsGame !== "undefined") BotsGame.sendChallenge(b.dataset.chalU, tc);
            setMsg(`Sending challenge to ${b.dataset.chalU} (${tc})…`);
          }));
          el.querySelectorAll("[data-watch-room]").forEach(b => b.addEventListener("click", () => {
            modal.classList.remove("open");
            if (typeof BotsGame !== "undefined") BotsGame.spectateRoom(b.dataset.watchRoom);
          }));
        });
      } catch (err) {
        fList.innerHTML = `<div style="font-size:12px;color:#fca5a5;">${escapeHtml(err.message)}</div>`;
      }
    }

    async function searchPlayersForFriends() {
      const q = (document.getElementById("friendSearchInput")?.value || "").trim();
      const box = document.getElementById("friendSearchResults");
      if (!box) return;
      if (!q) { box.innerHTML = ""; return; }
      try {
        const data = await api(`/api/users/search?q=${encodeURIComponent(q)}`);
        if (!data.users.length) {
          box.innerHTML = `<div style="font-size:11.5px;color:var(--text-muted);">No players found.</div>`;
          return;
        }
        box.innerHTML = data.users.map(p => `
          <div class="friend-row">
            <div style="display:flex;align-items:center;gap:6px;">
              <span class="online-dot ${p.online ? "live" : ""}"></span>
              ${tagHtml(p.tag, p.tag_color)}
              <strong class="user-link" data-open-prof="${escapeHtml(p.username)}">${escapeHtml(p.username)}${flairHtml(p.flair)}</strong>
              <span style="color:var(--text-muted);">(${p.elo_rapid})</span>
            </div>
            <div style="display:flex;gap:5px;">
              <button class="btn" data-open-prof="${escapeHtml(p.username)}" style="padding:4px 8px;font-size:11px;">Profile</button>
              ${user && p.id !== user.id ? `<button class="btn accent" data-add-u="${escapeHtml(p.username)}" style="padding:4px 8px;font-size:11px;">+ Add</button>` : ""}
            </div>
          </div>
        `).join("");
        box.querySelectorAll("[data-open-prof]").forEach(el => el.addEventListener("click", () => openPublicProfile(el.dataset.openProf)));
        box.querySelectorAll("[data-add-u]").forEach(el => el.addEventListener("click", async () => {
          try {
            const res = await api("/api/friends/request", { method: "POST", body: JSON.stringify({ username: el.dataset.addU }) });
            setMsg(res.message || "Request sent!");
            loadFriends();
          } catch (err) { setMsg(err.message, true); }
        }));
      } catch (err) {
        box.innerHTML = `<div style="font-size:11.5px;color:#fca5a5;">${escapeHtml(err.message)}</div>`;
      }
    }

    async function openPublicProfile(username) {
      if (!pubModal || !username) return;
      const msg = document.getElementById("pubProfMsg");
      msg.textContent = "Loading…"; msg.style.color = "var(--text-dim)";
      pubGamesExpanded = false;
      pubModal.classList.add("open");
      try {
        const data = await api(`/api/users/${encodeURIComponent(username)}`);
        activePubProfile = data;
        const p = data.profile;
        msg.textContent = "";
        if (data.profile?.banner !== undefined) applyBannerToEl(document.getElementById("pubProfBanner"), p.banner);
        const pubFl = document.getElementById("pubProfFlair");
        if (pubFl) pubFl.textContent = p.flair || "";
        const blkBtn = document.getElementById("btnPubBlock");
        const repBtn = document.getElementById("btnPubReport");
        if (blkBtn && repBtn) {
          const showSafety = data.friendStatus !== "self" && !!user;
          blkBtn.style.display = showSafety ? "" : "none";
          repBtn.style.display = showSafety ? "" : "none";
          blkBtn.textContent = data.isBlocked ? "Unblock" : "🚫";
          blkBtn.title = data.isBlocked ? "Unblock player" : "Block player";
        }
        document.getElementById("pubProfAvatar").innerHTML = renderUserAvatarInner(p.avatar, p.username);
        document.getElementById("pubProfName").textContent = p.username;
        const pubFlagEl = document.getElementById("pubProfFlag");
        if (pubFlagEl) pubFlagEl.innerHTML = window.PaperChessFlags?.getFlagSvg ? window.PaperChessFlags.getFlagSvg(p.country, 14) : "";
        document.getElementById("pubProfTag").innerHTML = `${ownerBadgeHtml(p)}${tagHtml(p.tag, p.tag_color)}`;
        const dot = document.getElementById("pubProfOnline");
        dot.classList.toggle("live", !!p.online);
        dot.title = p.online ? "Online now" : "Offline";
        const bioEl = document.getElementById("pubProfBio");
        if (bioEl) bioEl.textContent = p.bio || "";
        const lnkEl = document.getElementById("pubProfLinked");
        if (lnkEl) {
          const chips = [];
          if (p.chesscom_user) chips.push(`<a class="linked-chip cc" href="https://www.chess.com/member/${encodeURIComponent(p.chesscom_user)}" target="_blank" rel="noopener">♟ ${escapeHtml(p.chesscom_user)} ↗</a>`);
          if (p.lichess_user) chips.push(`<a class="linked-chip li" href="https://lichess.org/@/${encodeURIComponent(p.lichess_user)}" target="_blank" rel="noopener">♞ ${escapeHtml(p.lichess_user)} ↗</a>`);
          lnkEl.innerHTML = chips.join("");
        }
        const tot = (p.wins || 0) + (p.losses || 0) + (p.draws || 0);
        const wr = tot ? Math.round((p.wins / tot) * 100) : 0;
        document.getElementById("pubProfWld").textContent = `${p.wins}W / ${p.losses}L / ${p.draws}D${tot ? ` (${wr}% win rate)` : ""}`;
        const fStats = document.getElementById("pubProfFollowStats");
        if (fStats) fStats.textContent = `${data.followerCount || 0} follower${(data.followerCount || 0) === 1 ? "" : "s"} · ${data.followingCount || 0} following`;
        renderWldBar(document.getElementById("pubProfWldBar"), p.wins, p.losses, p.draws);
        if (typeof SkillsApp !== "undefined") SkillsApp.renderBadges(document.getElementById("pubProfBadgesRow"), p.brilliants_count, p.skills, p.plan);
        document.getElementById("pubProfRapid").textContent = p.elo_rapid;
        document.getElementById("pubProfBlitz").textContent = p.elo_blitz;
        document.getElementById("pubProfBullet").textContent = p.elo_bullet;
        document.getElementById("pubProfPuzzle").textContent = p.elo_puzzle;

        // Player's Theme Card
        const thCard = document.getElementById("pubProfThemeCard");
        const pThemeCode = p.theme_code || "";
        if (thCard && pThemeCode && decodeThemeCode(pThemeCode)) {
          const sum = themeSummaryFromCode(pThemeCode);
          thCard.style.display = "flex";
          const sw = document.getElementById("pubProfThemeSwatch");
          if (sw && sw.children.length >= 2) { sw.children[0].style.background = sum.light; sw.children[1].style.background = sum.dark; }
          document.getElementById("pubProfThemeLabel").textContent = sum.label;
        } else if (thCard) {
          thCard.style.display = "none";
        }

        const addBtn = document.getElementById("btnPubAddFriend");
        const followBtn = document.getElementById("btnPubFollow");
        const bellBtn = document.getElementById("btnPubFollowBell");
        const chalBtn = document.getElementById("btnPubChallenge");
        const watchBtn = document.getElementById("btnPubWatch");
        const tcSel = document.getElementById("pubChallengeTc");

        if (data.friendStatus === "self") {
          addBtn.style.display = "none"; chalBtn.style.display = "none"; tcSel.style.display = "none";
          if (followBtn) followBtn.style.display = "none";
          if (bellBtn) bellBtn.style.display = "none";
        } else {
          addBtn.style.display = ""; chalBtn.style.display = ""; tcSel.style.display = "";
          if (followBtn) {
            followBtn.style.display = "";
            followBtn.textContent = data.isFollowing ? "✓ Following" : "+ Follow";
            followBtn.classList.toggle("accent", false);
          }
          if (bellBtn) {
            bellBtn.style.display = data.isFollowing ? "" : "none";
            bellBtn.classList.toggle("active", !!data.notifyLive);
            bellBtn.textContent = data.notifyLive ? "🔔" : "🔕";
            bellBtn.title = data.notifyLive ? "Live game alerts ON (click to mute)" : "Live game alerts OFF (click to enable)";
          }
          if (data.friendStatus === "friends") { addBtn.textContent = "✓ Friends (Remove)"; addBtn.classList.remove("accent"); }
          else if (data.friendStatus === "outgoing") { addBtn.textContent = "Pending (Cancel)"; addBtn.classList.remove("accent"); }
          else if (data.friendStatus === "incoming") { addBtn.textContent = "Accept Request"; addBtn.classList.add("accent"); }
          else { addBtn.textContent = "+ Add Friend"; addBtn.classList.add("accent"); }
          chalBtn.disabled = !p.online || !user;
          chalBtn.title = !user ? "Sign in to challenge" : (!p.online ? "Player is offline" : "Send direct challenge");
        }
        if (p.liveRoomCode) {
          watchBtn.style.display = "";
          watchBtn.dataset.watchCode = p.liveRoomCode;
        } else watchBtn.style.display = "none";

        loadNotes(p.username, document.getElementById("pubProfNotesList"), data.friendStatus === "self", document.getElementById("pubProfNotesWrap"));

        const gBox = document.getElementById("pubProfGames");
        const gCount = document.getElementById("pubProfGamesCount");
        const drawPubGames = () => renderGamesListWithMore(gBox, gCount, data.games || [], p.username, pubGamesExpanded, () => {
          pubGamesExpanded = !pubGamesExpanded;
          drawPubGames();
        }, "data-pub-az");
        drawPubGames();
      } catch (err) {
        msg.style.color = "#fca5a5";
        msg.textContent = err.message;
      }
    }

    document.getElementById("btnClosePubProf")?.addEventListener("click", () => pubModal.classList.remove("open"));
    pubModal?.addEventListener("click", e => { if (e.target === pubModal) pubModal.classList.remove("open"); });
    document.getElementById("btnFriendSearch")?.addEventListener("click", searchPlayersForFriends);
    document.getElementById("friendSearchInput")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); searchPlayersForFriends(); } });
    document.getElementById("btnPubAddFriend")?.addEventListener("click", async () => {
      if (!activePubProfile) return;
      if (!user) { document.getElementById("pubProfMsg").style.color = "#fca5a5"; document.getElementById("pubProfMsg").textContent = "Sign in first to add friends."; return; }
      const uname = activePubProfile.profile.username;
      const st = activePubProfile.friendStatus;
      try {
        if (st === "none") await api("/api/friends/request", { method: "POST", body: JSON.stringify({ username: uname }) });
        else if (st === "incoming") await api("/api/friends/respond", { method: "POST", body: JSON.stringify({ username: uname, action: "accept" }) });
        else await api("/api/friends/respond", { method: "POST", body: JSON.stringify({ username: uname, action: "remove" }) });
        await openPublicProfile(uname);
        if (modal.classList.contains("open")) loadFriends();
      } catch (err) {
        document.getElementById("pubProfMsg").style.color = "#fca5a5";
        document.getElementById("pubProfMsg").textContent = err.message;
      }
    });
    document.getElementById("btnPubChallenge")?.addEventListener("click", () => {
      if (!activePubProfile || typeof BotsGame === "undefined") return;
      const uname = activePubProfile.profile.username;
      const tc = document.getElementById("pubChallengeTc").value || "300+0";
      BotsGame.sendChallenge(uname, tc);
    });
    document.getElementById("btnPubFollow")?.addEventListener("click", async () => {
      if (!activePubProfile) return;
      const msgEl = document.getElementById("pubProfMsg");
      if (!user) { msgEl.style.color = "#fca5a5"; msgEl.textContent = "Sign in first to follow players."; return; }
      const uname = activePubProfile.profile.username;
      try {
        const res = await api("/api/follows/toggle", { method: "POST", body: JSON.stringify({ username: uname }) });
        activePubProfile.isFollowing = res.following;
        activePubProfile.notifyLive = res.notifyLive;
        activePubProfile.followerCount = res.followerCount;
        const followBtn = document.getElementById("btnPubFollow");
        const bellBtn = document.getElementById("btnPubFollowBell");
        const fStats = document.getElementById("pubProfFollowStats");
        if (followBtn) followBtn.textContent = res.following ? "✓ Following" : "+ Follow";
        if (bellBtn) {
          bellBtn.style.display = res.following ? "" : "none";
          bellBtn.classList.toggle("active", !!res.notifyLive);
          bellBtn.textContent = res.notifyLive ? "🔔" : "🔕";
        }
        if (fStats) fStats.textContent = `${res.followerCount || 0} follower${(res.followerCount || 0) === 1 ? "" : "s"} · ${activePubProfile.followingCount || 0} following`;
        showGlobalToast(res.following ? `Following ${uname}! Live alerts ON.` : `Unfollowed ${uname}.`, "ok");
      } catch (err) {
        msgEl.style.color = "#fca5a5"; msgEl.textContent = err.message;
      }
    });
    document.getElementById("btnPubFollowBell")?.addEventListener("click", async () => {
      if (!activePubProfile || !user) return;
      const uname = activePubProfile.profile.username;
      const next = !activePubProfile.notifyLive;
      try {
        const res = await api("/api/follows/notify", { method: "POST", body: JSON.stringify({ username: uname, notify: next }) });
        activePubProfile.notifyLive = !!res.notifyLive;
        const bellBtn = document.getElementById("btnPubFollowBell");
        if (bellBtn) {
          bellBtn.classList.toggle("active", !!res.notifyLive);
          bellBtn.textContent = res.notifyLive ? "🔔" : "🔕";
          bellBtn.title = res.notifyLive ? "Live game alerts ON (click to mute)" : "Live game alerts OFF (click to enable)";
        }
        showGlobalToast(res.notifyLive ? `🔔 Live game alerts ON for ${uname}` : `🔕 Live game alerts muted for ${uname}`, "ok");
      } catch (err) { showGlobalToast(err.message, "err"); }
    });
    async function submitMyNote() {
      const inp = document.getElementById("profNoteInput");
      const msgEl = document.getElementById("profNoteMsg");
      if (!inp || !user) return;
      const text = inp.value.trim();
      if (!text) return;
      try {
        await api("/api/posts", { method: "POST", body: JSON.stringify({ text }) });
        inp.value = "";
        if (msgEl) { msgEl.style.color = "var(--green-bright)"; msgEl.textContent = "Note posted!"; setTimeout(() => { if (msgEl.textContent === "Note posted!") msgEl.textContent = ""; }, 2200); }
        await loadNotes(user.username, document.getElementById("profNotesList"), true);
      } catch (err) {
        if (msgEl) { msgEl.style.color = "#fca5a5"; msgEl.textContent = err.message; }
      }
    }
    document.getElementById("btnPostNote")?.addEventListener("click", submitMyNote);
    document.getElementById("profNoteInput")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); submitMyNote(); } });
    document.getElementById("profAvatarBtn")?.addEventListener("click", () => {
      const box = document.getElementById("profAvatarPicker");
      if (!box) return;
      const show = box.style.display === "none";
      box.style.display = show ? "block" : "none";
      if (show) renderAvatarPicker();
    });
    document.getElementById("btnProfAvatarClear")?.addEventListener("click", async () => {
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ avatar: "" }) });
        user = data.user;
        renderAccountPill();
        renderProfile();
        showGlobalToast("Profile picture reset.", "ok");
      } catch (err) { setMsg(err.message, true); }
    });
    document.getElementById("profAvatarFile")?.addEventListener("change", async e => {
      const file = e.target.files?.[0];
      if (!file) return;
      try {
        const img = await new Promise((resolve, reject) => {
          const r = new FileReader();
          r.onload = () => {
            const im = new Image();
            im.onload = () => resolve(im);
            im.onerror = () => reject(new Error("Could not read image."));
            im.src = r.result;
          };
          r.onerror = () => reject(new Error("Could not read file."));
          r.readAsDataURL(file);
        });
        const cv = document.createElement("canvas");
        cv.width = 128; cv.height = 128;
        const ctx = cv.getContext("2d");
        const side = Math.min(img.width, img.height);
        const sx = (img.width - side) / 2, sy = (img.height - side) / 2;
        ctx.drawImage(img, sx, sy, side, side, 0, 0, 128, 128);
        const dataUrl = cv.toDataURL("image/jpeg", 0.82);
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ avatar: dataUrl }) });
        user = data.user;
        renderAccountPill();
        renderProfile();
        showGlobalToast("Profile photo uploaded!", "ok");
      } catch (err) {
        setMsg(err.message || "Image upload failed.", true);
      } finally {
        e.target.value = "";
      }
    });
    document.getElementById("btnSaveBio")?.addEventListener("click", async () => {
      const bio = (document.getElementById("profBioInput")?.value || "").trim();
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ bio }) });
        user = data.user;
        renderProfile();
        showGlobalToast("Bio saved!", "ok");
      } catch (err) { setMsg(err.message, true); }
    });
    document.getElementById("btnSaveCountry")?.addEventListener("click", async () => {
      const country = document.getElementById("profCountrySelect")?.value || "";
      try {
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ country }) });
        user = data.user;
        renderProfile();
        showGlobalToast(country ? `Flag saved: ${window.PaperChessFlags?.getCountryLabel?.(country) || country}` : "Flag cleared!", "ok");
      } catch (err) { setMsg(err.message, true); }
    });

    // Linked Chess.com / Lichess account handlers + Refresh button
    const linkExternalAccount = async (site, inputId, btnId) => {
      if (!user) return;
      const inp = document.getElementById(inputId);
      const btn = document.getElementById(btnId);
      const label = site === "chesscom" ? "Chess.com" : "Lichess";
      const val = (inp?.value || "").trim().replace(/^@/, "");
      const field = site === "chesscom" ? "chesscom_user" : "lichess_user";
      if (btn) { btn.disabled = true; btn.textContent = "…"; }
      try {
        if (val) {
          // Verify account exists and fetch games immediately
          await fetchExternalGames(site, val, true);
        } else {
          extGamesCache[site] = null;
        }
        const data = await api("/api/profile/update", { method: "POST", body: JSON.stringify({ [field]: val }) });
        user = data.user;
        if (val) { profGameSrc = site; profGamesExpanded = false; }
        renderProfile();
        showGlobalToast(val ? `Linked ${label}: ${val}!` : `Unlinked ${label}.`, "ok");
      } catch (err) {
        showGlobalToast(err.message, "err");
        setMsg(err.message, true);
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = user?.[field] ? "Update" : "Link"; }
      }
    };
    document.getElementById("btnLinkChesscom")?.addEventListener("click", () => linkExternalAccount("chesscom", "profChesscomInp", "btnLinkChesscom"));
    document.getElementById("btnLinkLichess")?.addEventListener("click", () => linkExternalAccount("lichess", "profLichessInp", "btnLinkLichess"));
    document.getElementById("profChesscomInp")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); linkExternalAccount("chesscom", "profChesscomInp", "btnLinkChesscom"); } });
    document.getElementById("profLichessInp")?.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); linkExternalAccount("lichess", "profLichessInp", "btnLinkLichess"); } });
    document.querySelectorAll("#profGamesTabs [data-pggsrc]").forEach(btn => {
      btn.addEventListener("click", () => {
        profGameSrc = btn.dataset.pggsrc;
        profGamesExpanded = false;
        renderProfile();
      });
    });
    document.getElementById("btnRefreshGames")?.addEventListener("click", async e => {
      if (!user) return;
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.innerHTML = `<span class="spin-txt">↻</span> Refresh`;
      try {
        const jobs = [loadMe()];
        if (user.chesscom_user) jobs.push(fetchExternalGames("chesscom", user.chesscom_user, true).catch(() => {}));
        if (user.lichess_user) jobs.push(fetchExternalGames("lichess", user.lichess_user, true).catch(() => {}));
        await Promise.all(jobs);
        renderProfile();
        showGlobalToast("Game history refreshed!", "ok");
      } finally {
        btn.disabled = false;
        btn.textContent = "↻ Refresh";
      }
    });
    document.getElementById("btnCopyMyTheme")?.addEventListener("click", async () => {
      const code = encodeThemeCode();
      try { await navigator.clipboard.writeText(code); } catch {}
      showGlobalToast("Theme code copied!", "ok");
      if (user) syncThemeCode(code);
    });
    document.getElementById("btnShareMyProf")?.addEventListener("click", async () => {
      if (!user) return;
      const url = `${location.origin}${location.pathname}?profile=${encodeURIComponent(user.username)}`;
      try { await navigator.clipboard.writeText(url); } catch {}
      showGlobalToast("Profile link copied!", "ok");
    });
    document.getElementById("btnSharePubProf")?.addEventListener("click", async () => {
      const uname = activePubProfile?.profile?.username;
      if (!uname) return;
      const url = `${location.origin}${location.pathname}?profile=${encodeURIComponent(uname)}`;
      try { await navigator.clipboard.writeText(url); } catch {}
      showGlobalToast("Profile link copied!", "ok");
    });
    document.getElementById("btnPubCopyTheme")?.addEventListener("click", async () => {
      const code = activePubProfile?.profile?.theme_code;
      if (!code) return;
      try { await navigator.clipboard.writeText(code); } catch {}
      showGlobalToast("Copied player's theme code!", "ok");
    });
    document.getElementById("btnPubApplyTheme")?.addEventListener("click", () => {
      const code = activePubProfile?.profile?.theme_code;
      if (!code || !applyThemeCode(code)) { showGlobalToast("Invalid theme code.", "err"); return; }
      showGlobalToast(`Applied ${activePubProfile.profile.username}'s theme!`, "ok");
    });

    document.getElementById("btnPubWatch")?.addEventListener("click", e => {
      const code = e.currentTarget.dataset.watchCode;
      if (!code || typeof BotsGame === "undefined") return;
      pubModal.classList.remove("open");
      modal.classList.remove("open");
      BotsGame.spectateRoom(code);
    });

    loadMe();
    return {
      recordBotGame,
      syncPuzzleRating,
      syncThemeCode,
      getUser: () => user,
      getGames: () => games,
      refreshMe: loadMe,
      setUser: u => { user = u; renderAccountPill(); },
      openPublicProfile,
      openTab: tab => switchAuthTab(tab),
      refreshFriendsIfOpen: () => { if (user && modal.classList.contains("open")) loadFriends(); }
    };
  })();

  // Flip board re-renders explore board if currently exploring a what-if line
  let azExplore = { active: false, state: null, moves: [], sel: null, legal: [], evalTok: 0 };

  function exitExploreQuiet() {
    azExplore.active = false;
    azExplore.state = null;
    azExplore.moves = [];
    azExplore.sel = null;
    azExplore.legal = [];
    azExplore.evalTok++;
    const bar = document.getElementById("exploreBar");
    if (bar) bar.classList.remove("show");
    const pm = document.getElementById("azPromoBackdrop");
    if (pm) pm.classList.remove("show");
    squareEls.forEach(el => el.classList.remove("selected", "legal-dot", "legal-cap"));
  }

  function getAzActiveState() {
    if (azExplore.active && azExplore.state) return azExplore.state;
    const mv = game && currentPly > 0 ? game.moves[currentPly - 1] : null;
    return mv ? mv.nextState : (game?.startState || createStartState());
  }

  function updateAzSelectionHighlights() {
    squareEls.forEach(el => el.classList.remove("selected", "legal-dot", "legal-cap"));
    if (!azExplore.sel) return;
    const [sr, sc] = rcToVis(azExplore.sel[0], azExplore.sel[1]);
    squareEls[sr * 8 + sc].classList.add("selected");
    azExplore.legal.forEach(m => {
      const [vr, vc] = rcToVis(m.tr, m.tc);
      squareEls[vr * 8 + vc].classList.add((m.captured || m.isEP) ? "legal-cap" : "legal-dot");
    });
  }

  async function evaluateExplorePosition(st) {
    const tok = ++azExplore.evalTok;
    const nextLegal = generateLegalMoves(st);
    if (!nextLegal.length) {
      const chk = inCheck(st.board, st.turn);
      const ev = chk ? (st.turn === "w" ? -29998 : 29998) : 0;
      updateEvalBar(ev, chk, chk ? 1 : null);
      document.getElementById("bannerEval").textContent = chk ? (ev > 0 ? "M1" : "-M1") : "0.0";
      const lastEnd = azExplore.moves[azExplore.moves.length - 1];
      if (lastEnd) {
        const badge = chk ? "best" : "good";
        const bInfo = BADGES[badge];
        const badgeEl = document.getElementById("bannerBadge");
        badgeEl.style.background = bInfo.color;
        badgeEl.style.color = bInfo.darkText ? "#111316" : "#fff";
        badgeEl.innerHTML = badgeInnerHtml(badge);
        document.getElementById("bannerLabel").textContent = chk ? "Checkmate" : "Stalemate";
        document.getElementById("bannerSan").textContent = lastEnd.san;
        document.getElementById("bannerDesc").textContent = chk ? "Checkmate in Sandbox line!" : "Draw by stalemate in Sandbox line.";
        showCompactBadge(lastEnd.move.tr, lastEnd.move.tc, badge);
        if (chk) Sound.badge("checkmate");
        updateCoachUI({
          ...lastEnd.move, color: lastEnd.prevState.turn, san: lastEnd.san,
          ply: currentPly + azExplore.moves.length, evalWhite: ev, prevEvalWhite: 0,
          evalLoss: 0, isBest: true, bestMoveSan: lastEnd.san, badge,
          isMate: chk, mateIn: chk ? 1 : null, prevState: lastEnd.prevState, nextState: st
        });
      }
      return;
    }

    const pvUcisToSans = (startSt, ucis) => {
      let cur = startSt;
      const out = [];
      for (const u of (ucis || []).slice(0, 6)) {
        const leg = generateLegalMoves(cur);
        const mv = uciToMove(leg, u);
        if (!mv) break;
        out.push(moveToSan(cur, mv, leg));
        cur = applyMoveFast(cur, mv);
      }
      return out;
    };

    let topLines = [];
    let evWhite = 0, isMate = false, mateIn = null;

    if (EngineHub.isWasmReady()) {
      try {
        const depth = Math.min(10, Number(document.getElementById("depthSelect")?.value) || 10);
        const res = await EngineHub.searchPosition(stateToFen(st), depth, Math.min(3, nextLegal.length));
        if (tok !== azExplore.evalTok || !azExplore.active) return;
        const pv1 = res.pvs[0];
        if (pv1) {
          evWhite = scoreFromWhite(pv1.scoreCp, st.turn);
          isMate = pv1.isMate;
          mateIn = pv1.mateIn;
          topLines = res.pvs.slice(0, 3).map(pv => ({
            evalWhite: scoreFromWhite(pv.scoreCp, st.turn),
            isMate: pv.isMate,
            mateIn: pv.mateIn,
            firstUci: pv.moveUci,
            sans: pvUcisToSans(st, pv.pvMoves || [pv.moveUci])
          }));
        }
      } catch {}
    } else {
      const scored = nextLegal.map(c => ({ c, s: -negamax(applyMoveFast(st, c), 1, -30000, 30000, 1) }))
        .sort((a, b) => b.s - a.s);
      if (tok !== azExplore.evalTok || !azExplore.active) return;
      evWhite = scoreFromWhite(scored[0].s, st.turn);
      isMate = Math.abs(evWhite) > 25000;
      mateIn = isMate ? Math.max(1, Math.round((30000 - Math.abs(evWhite)) / 2)) : null;
      topLines = scored.slice(0, 3).map(e => ({
        evalWhite: scoreFromWhite(e.s, st.turn),
        isMate: Math.abs(e.s) > 25000,
        mateIn: Math.abs(e.s) > 25000 ? Math.max(1, Math.round((30000 - Math.abs(e.s)) / 2)) : null,
        firstUci: moveToUci(e.c),
        sans: [moveToSan(st, e.c, nextLegal)]
      }));
    }

    updateEvalBar(evWhite, isMate, mateIn);
    document.getElementById("bannerEval").textContent = formatEval(evWhite, isMate, mateIn);
    renderTopLines({ topLines });

    // Rate the Sandbox / Explore move and trigger full Coach + Principle + TTS + badge!
    const last = azExplore.moves[azExplore.moves.length - 1];
    if (!last) return;
    last.evalWhite = evWhite;
    last.isMate = isMate;
    last.mateIn = mateIn;
    last.topLines = topLines;

    const prevStep = azExplore.moves.length > 1 ? azExplore.moves[azExplore.moves.length - 2] : null;
    const baseMove = !prevStep && game && currentPly > 0 ? game.moves[currentPly - 1] : null;
    const prevSt = last.prevState;
    const mover = prevSt.turn;
    const prevLegal = generateLegalMoves(prevSt);
    const playedUci = moveToUci(last.move);

    let prevEvalWhite = prevStep ? prevStep.evalWhite : (baseMove ? baseMove.evalWhite : 15);
    let bestUci = prevStep?.topLines?.[0]?.firstUci || baseMove?.topLines?.[0]?.firstUci || "";
    let bestEvalWhite = prevStep?.topLines?.[0]?.evalWhite ?? (baseMove?.topLines?.[0]?.evalWhite ?? prevEvalWhite);
    let secondEvalWhite = prevStep?.topLines?.[1]?.evalWhite ?? (baseMove?.topLines?.[1]?.evalWhite ?? null);

    // If we don't already have the pre-move best line cached, do a quick search on prevSt
    if (!bestUci && prevLegal.length > 1) {
      try {
        if (EngineHub.isWasmReady()) {
          const pRes = await EngineHub.searchPosition(stateToFen(prevSt), 7, Math.min(2, prevLegal.length));
          if (tok !== azExplore.evalTok || !azExplore.active) return;
          if (pRes?.pvs?.[0]) {
            bestUci = pRes.pvs[0].moveUci;
            bestEvalWhite = scoreFromWhite(pRes.pvs[0].scoreCp, mover);
            prevEvalWhite = bestEvalWhite;
            if (pRes.pvs[1]) secondEvalWhite = scoreFromWhite(pRes.pvs[1].scoreCp, mover);
          }
        }
      } catch {}
    }
    if (tok !== azExplore.evalTok || !azExplore.active) return;

    const playedTurn = mover === "w" ? evWhite : -evWhite;
    const bestTurn = mover === "w" ? bestEvalWhite : -bestEvalWhite;
    const secondTurn = secondEvalWhite !== null ? (mover === "w" ? secondEvalWhite : -secondEvalWhite) : bestTurn - 80;
    const lossCp = Math.max(0, Math.round(bestTurn - playedTurn));
    const isBest = !bestUci || bestUci === playedUci || lossCp <= 5;
    const gap2 = Math.max(0, Math.round(bestTurn - secondTurn));

    // Check if the move offers a piece sacrifice (same logic as Analyze)
    const pieceVals = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 0 };
    const movedVal = pieceVals[(last.move.piece || "").toLowerCase()] || 0;
    const capVal = last.move.captured ? (pieceVals[last.move.captured.toLowerCase()] || 0) : 0;
    let isSacOffer = false;
    if (movedVal >= 320 && nextLegal.length) {
      for (const oppMv of nextLegal) {
        if (oppMv.tr === last.move.tr && oppMv.tc === last.move.tc) {
          const oppAttVal = pieceVals[(oppMv.piece || "").toLowerCase()] || 0;
          if (oppAttVal < movedVal || !isSquareAttacked(st.board, last.move.tr, last.move.tc, mover)) {
            isSacOffer = true; break;
          }
        }
      }
    }

    let badge = "good";
    if (prevLegal.length === 1 && !last.san.endsWith("#")) badge = "forced";
    else if (last.san.endsWith("#")) badge = "best";
    else if (isSacOffer && (playedTurn >= 30 || isMate) && (isBest || lossCp <= 65) && (last.san.includes("+") || capVal === 0 || movedVal > capVal)) badge = "brilliant";
    else if (isBest && gap2 >= 160 && playedTurn >= 80) badge = "great";
    else if (isBest || lossCp <= 12) badge = "best";
    else if (lossCp <= 30) badge = "excellent";
    else if (lossCp <= 65) badge = "good";
    else if (lossCp <= 115) badge = "inaccuracy";
    else if (lossCp <= 230) badge = "mistake";
    else if (lossCp <= 450) badge = "blunder";
    else badge = "worst";

    const bestMoveObj = bestUci ? uciToMove(prevLegal, bestUci) : null;
    const bestMoveSan = bestMoveObj ? moveToSan(prevSt, bestMoveObj, prevLegal) : "";

    // Stamp badge on destination square + update banner + trigger full Coach + Principle + TTS!
    const bInfo = BADGES[badge] || BADGES.good;
    const badgeEl = document.getElementById("bannerBadge");
    badgeEl.style.background = bInfo.color;
    badgeEl.style.color = bInfo.darkText ? "#111316" : "#fff";
    badgeEl.innerHTML = badgeInnerHtml(badge);
    document.getElementById("bannerLabel").textContent = bInfo.label;
    document.getElementById("bannerSan").textContent = last.san;
    document.getElementById("bannerDesc").textContent = `Sandbox what-if line (from move ${currentPly})${bestMoveSan && bestMoveSan !== last.san && ["inaccuracy","mistake","blunder","worst"].includes(badge) ? ` · Better: ${bestMoveSan}` : ""}.`;

    showCompactBadge(last.move.tr, last.move.tc, badge);
    if (last.san.endsWith("#")) {
      Sound.badge("checkmate");
    } else if (badge === "brilliant" || badge === "great" || badge === "blunder" || badge === "worst") {
      Sound.badge(badge);
    }

    const coachMove = {
      ...last.move,
      color: mover,
      san: last.san,
      ply: currentPly + azExplore.moves.length,
      evalWhite,
      prevEvalWhite,
      evalLoss: lossCp,
      isBest,
      bestMoveSan,
      badge,
      isMate,
      mateIn,
      prevState: prevSt,
      nextState: st
    };
    updateCoachUI(coachMove);
  }

  function renderExploreState(playAudioMove = null) {
    if (!azExplore.active) return;
    clearFxLayer();
    const last = azExplore.moves[azExplore.moves.length - 1];
    syncPieces(azExplore.state.board, true);
    highlightSquares(last ? last.move : null, azExplore.state);
    updateAzSelectionHighlights();
    updateCaptured(azExplore.state.board);

    const bar = document.getElementById("exploreBar");
    bar.classList.add("show");
    document.getElementById("exploreLineTxt").textContent = azExplore.moves.map(x => x.san).join(" → ");

    const badgeEl = document.getElementById("bannerBadge");
    badgeEl.style.background = "#f59e0b";
    badgeEl.style.color = "#111316";
    badgeEl.innerHTML = `<span class="glyph">?</span>`;
    document.getElementById("bannerLabel").textContent = "Exploring Line";
    document.getElementById("bannerSan").textContent = last ? last.san : "";
    document.getElementById("bannerDesc").textContent = `What-if branch from move ${currentPly}. Click "Back to Game" anytime.`;
    const bubble = document.getElementById("coachBubble");
    if (bubble) {
      bubble.innerHTML = `<b>Sandbox mode!</b> Evaluating <b>${last ? last.san : ""}</b>…`;
    }

    if (playAudioMove) {
      if (inCheck(azExplore.state.board, azExplore.state.turn)) Sound.check();
      else if (playAudioMove.castle) Sound.castle();
      else if (playAudioMove.captured) Sound.capture();
      else Sound.move();
    }
    evaluateExplorePosition(azExplore.state);
  }

  function commitExploreMove(mv) {
    stopAutoPlay();
    const curState = getAzActiveState();
    const legal = generateLegalMoves(curState);
    const san = moveToSan(curState, mv, legal);
    const next = applyMoveFast(curState, mv);
    azExplore.active = true;
    azExplore.state = next;
    azExplore.moves.push({ move: mv, san, prevState: curState, nextState: next });
    azExplore.sel = null;
    azExplore.legal = [];
    renderExploreState(mv);
  }

  function attemptExploreMove(matches) {
    if (matches.length > 1 && matches[0].promo) {
      const ch = document.getElementById("azPromoChoices");
      ch.innerHTML = "";
      const col = getAzActiveState().turn;
      for (const pr of ["q", "r", "b", "n"]) {
        const mv = matches.find(m => m.promo === pr);
        if (!mv) continue;
        const btn = document.createElement("button");
        btn.className = "promo-btn";
        btn.innerHTML = pieceSvg(col === "w" ? pr.toUpperCase() : pr);
        btn.addEventListener("click", () => {
          document.getElementById("azPromoBackdrop").classList.remove("show");
          commitExploreMove(mv);
        });
        ch.appendChild(btn);
      }
      document.getElementById("azPromoBackdrop").classList.add("show");
      return;
    }
    commitExploreMove(matches[0]);
  }

  // Click-to-move & Drag-and-drop directly on the Analyze board (#boardWrap)
  (() => {
    const bw = document.getElementById("boardWrap");
    if (!bw) return;
    let drag = null;

    function clientToRC(e) {
      const rect = bw.getBoundingClientRect();
      const vc = Math.floor(((e.clientX - rect.left) / rect.width) * 8);
      const vr = Math.floor(((e.clientY - rect.top) / rect.height) * 8);
      if (vr < 0 || vr > 7 || vc < 0 || vc > 7) return null;
      return flipped ? [7 - vr, 7 - vc] : [vr, vc];
    }

    bw.addEventListener("pointerdown", e => {
      if (e.button !== 0 || !game) return;
      if (e.target.closest("#azPromoBackdrop")) return;
      const rc = clientToRC(e);
      if (!rc) return;
      const [r, c] = rc;
      const st = getAzActiveState();

      // Click-to-move onto an already highlighted destination
      if (azExplore.sel) {
        const matches = azExplore.legal.filter(m => m.tr === r && m.tc === c);
        if (matches.length) {
          attemptExploreMove(matches);
          return;
        }
      }

      const p = st.board[r][c];
      if (!p || pieceColor(p) !== st.turn) {
        azExplore.sel = null;
        azExplore.legal = [];
        updateAzSelectionHighlights();
        return;
      }

      azExplore.sel = [r, c];
      azExplore.legal = generateLegalMoves(st).filter(m => m.fr === r && m.fc === c);
      updateAzSelectionHighlights();

      // Start smooth drag ghost
      const rect = bw.getBoundingClientRect();
      const sqSize = rect.width / 8;
      const ghost = document.createElement("div");
      ghost.className = "drag-ghost";
      ghost.innerHTML = pieceSvg(p);
      ghost.style.left = `${e.clientX - rect.left - sqSize / 2}px`;
      ghost.style.top = `${e.clientY - rect.top - sqSize / 2}px`;
      bw.appendChild(ghost);
      drag = { ghost, rect, sqSize, startX: e.clientX, startY: e.clientY, moved: false };
    });

    window.addEventListener("pointermove", e => {
      if (!drag) return;
      if (Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 4) drag.moved = true;
      drag.ghost.style.left = `${e.clientX - drag.rect.left - drag.sqSize / 2}px`;
      drag.ghost.style.top = `${e.clientY - drag.rect.top - drag.sqSize / 2}px`;
    });

    window.addEventListener("pointerup", e => {
      if (!drag) return;
      const d = drag;
      drag = null;
      d.ghost.remove();
      if (!d.moved) return;
      const rc = clientToRC(e);
      if (!rc) return;
      const matches = azExplore.legal.filter(m => m.tr === rc[0] && m.tc === rc[1]);
      if (matches.length) attemptExploreMove(matches);
    });

    document.getElementById("btnBackToGame").addEventListener("click", () => {
      if (!azExplore.active) return;
      goToPly(currentPly, false, true);
    });

    document.getElementById("btnExploreUndo").addEventListener("click", () => {
      if (!azExplore.active) return;
      azExplore.moves.pop();
      if (!azExplore.moves.length) {
        goToPly(currentPly, false, true);
      } else {
        azExplore.state = azExplore.moves[azExplore.moves.length - 1].nextState;
        azExplore.sel = null;
        azExplore.legal = [];
        renderExploreState(null);
      }
    });
  })();

  // Mobile slide-out sidebar drawer
  const mobileSidebar = document.getElementById("mobileSidebar");
  const sidebarBackdrop = document.getElementById("sidebarBackdrop");
  const btnMenuOpen = document.getElementById("btnMenuOpen");

  function syncSidebarMeta() {
    const modeMap = { sf19: "SF19 NNUE", sf12: "SF12 WASM", sf10: "SF10 Lichess", js: "JS Fallback" };
    const eTxt = document.getElementById("enginePillText")?.textContent || modeMap[EngineHub.getActiveMode()] || "Engine";
    const msbETxt = document.getElementById("msbEngineTxt");
    const msbEDot = document.getElementById("msbEngineDot");
    const ePill = document.getElementById("enginePill");
    if (msbETxt) msbETxt.textContent = `Engine: ${eTxt}`;
    if (msbEDot && ePill) {
      const col = ePill.classList.contains("sf12") ? "#4ade80" : ePill.classList.contains("sf10") ? "#38bdf8" : "#f59e0b";
      msbEDot.style.background = col;
      msbEDot.style.boxShadow = `0 0 8px ${col}`;
    }
    const msbSTxt = document.getElementById("msbSoundTxt");
    if (msbSTxt) msbSTxt.textContent = `Sound: ${Sound.isEnabled() ? "On" : "Off"}`;
    document.querySelectorAll("[data-msb-view]").forEach(b => b.classList.toggle("active", b.dataset.msbView === currentView));
  }

  function openSidebar() {
    syncSidebarMeta();
    mobileSidebar.classList.add("open");
    sidebarBackdrop.classList.add("open");
    btnMenuOpen.setAttribute("aria-expanded", "true");
    document.body.style.overflow = "hidden";
  }

  function closeSidebar() {
    mobileSidebar.classList.remove("open");
    sidebarBackdrop.classList.remove("open");
    btnMenuOpen.setAttribute("aria-expanded", "false");
    document.body.style.overflow = "";
  }

  btnMenuOpen?.addEventListener("click", openSidebar);
  document.getElementById("btnMenuClose")?.addEventListener("click", closeSidebar);
  sidebarBackdrop?.addEventListener("click", closeSidebar);
  window.addEventListener("keydown", e => { if (e.key === "Escape" && mobileSidebar.classList.contains("open")) closeSidebar(); });

  document.querySelectorAll("[data-msb-view]").forEach(btn => {
    btn.addEventListener("click", () => {
      switchView(btn.dataset.msbView);
      syncSidebarMeta();
      closeSidebar();
    });
  });

  document.getElementById("msbEngineBtn")?.addEventListener("click", () => { closeSidebar(); openSettings(); });
  document.getElementById("msbSettingsBtn")?.addEventListener("click", () => { closeSidebar(); openSettings(); });
  document.getElementById("msbAccountBtn")?.addEventListener("click", () => { closeSidebar(); document.getElementById("btnAccount").click(); });
  document.getElementById("msbSoundBtn")?.addEventListener("click", () => { document.getElementById("btnSound").click(); syncSidebarMeta(); });
  document.getElementById("msbFlipBtn")?.addEventListener("click", () => {
    if (currentView === "bots") document.getElementById("btnBotFlip").click();
    else if (currentView === "puzzles") document.getElementById("btnPzFlip").click();
    else if (currentView === "learn") document.getElementById("btnLnFlip").click();
    else document.getElementById("btnFlip").click();
    closeSidebar();
  });

  /* ══════════════════════════════════════════════════════════════
     15b. YELLOW STAR SKILLS & BRILLIANTS MADE BADGES
     ══════════════════════════════════════════════════════════════ */
  const SkillsApp = (() => {
    const STORE = "paperchess_skills_v1";
    const DEFS = [
      { id: "castles",    icon: "🏰", name: "Royal Bunker",    target: 5,  desc: "Castle 5 times",              guide: "Castle early to tuck your king behind pawns and connect both rooks on the back rank." },
      { id: "captures",   icon: "⚔",  name: "Piece Collector", target: 25, desc: "Make 25 captures",            guide: "Before taking, count attackers vs. defenders and watch for intermediate checks (zwischenzug!)." },
      { id: "checks",     icon: "➕", name: "Check Hunter",    target: 15, desc: "Deliver 15 checks",           guide: "Checks are forcing — always calculate them first, but skip pointless checks that improve their king." },
      { id: "forks",      icon: "🔱", name: "Fork Master",     target: 3,  desc: "Land 3 tactical forks",       guide: "Knights shine on forks because they can't be blocked — scan for loose pieces sharing a knight jump." },
      { id: "enpassant",  icon: "⚡", name: "Holy Hell",       target: 1,  desc: "Play en passant once",        guide: "En passant is ONLY legal on the exact turn after an enemy pawn pushes two squares past yours." },
      { id: "sacrifices", icon: "🔥", name: "Chaos Artist",    target: 2,  desc: "Find 2 Brilliant moves (!!)", guide: "Real sacrifices aren't hope chess — verify the king attack or material comeback before pulling the trigger." },
      { id: "promotions", icon: "👑", name: "Glow Up",         target: 2,  desc: "Promote 2 pawns",             guide: "Push passed pawns relentlessly — and check if a knight underpromotion avoids stalemate or forks the king!" },
      { id: "checkmates", icon: "☠",  name: "Closer",          target: 3,  desc: "Deliver 3 checkmates",        guide: "Cut off escape squares first, then bring the final attacker — zero rush, zero stalemate gifts." }
    ];

    let data = { brilliants: 0, counts: {}, seen: [] };
    try {
      const raw = JSON.parse(localStorage.getItem(STORE) || "null");
      if (raw && typeof raw === "object") data = { brilliants: Number(raw.brilliants || 0), counts: raw.counts || {}, seen: Array.isArray(raw.seen) ? raw.seen : [] };
    } catch {}
    const save = () => { try { localStorage.setItem(STORE, JSON.stringify(data)); } catch {} };

    function hashStr(s) {
      let h = 2166136261;
      const t = String(s || "");
      for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619); }
      return (h >>> 0).toString(36);
    }

    function isForkMove(m) {
      if (!m || !m.nextState || !m.piece) return false;
      const b = m.nextState.board;
      const me = m.color;
      const opp = me === "w" ? "b" : "w";
      const pieceLow = m.piece.toLowerCase();
      if (!["n", "p", "q", "b", "r"].includes(pieceLow)) return false;
      let targets = 0;
      const rays = {
        n: [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]],
        b: [[1,1],[1,-1],[-1,1],[-1,-1]],
        r: [[1,0],[-1,0],[0,1],[0,-1]],
        q: [[1,1],[1,-1],[-1,1],[-1,-1],[1,0],[-1,0],[0,1],[0,-1]]
      };
      const checkSq = (rr, cc) => {
        const tp = b[rr]?.[cc];
        if (!tp || pieceColor(tp) !== opp) return false;
        const tl = tp.toLowerCase();
        if (tl === "k" || tl === "q" || tl === "r" || ((tl === "b" || tl === "n") && pieceLow === "p")) targets++;
      };
      if (pieceLow === "p") {
        const dr = me === "w" ? -1 : 1;
        checkSq(m.tr + dr, m.tc - 1);
        checkSq(m.tr + dr, m.tc + 1);
      } else if (pieceLow === "n") {
        for (const [dr, dc] of rays.n) checkSq(m.tr + dr, m.tc + dc);
      } else {
        for (const [dr, dc] of rays[pieceLow]) {
          let rr = m.tr + dr, cc = m.tc + dc;
          while (rr >= 0 && rr < 8 && cc >= 0 && cc < 8) {
            if (b[rr][cc]) { checkSq(rr, cc); break; }
            rr += dr; cc += dc;
          }
        }
      }
      if (targets < 2) return false;
      const myVal = VAL[pieceLow] || 0;
      const def = isSquareAttacked(b, m.tr, m.tc, me);
      const canGrab = generateLegalMoves(m.nextState).some(rm =>
        rm.tr === m.tr && rm.tc === m.tc && (!def || (VAL[rm.piece.toLowerCase()] || 0) <= myVal)
      );
      return !canGrab;
    }

    function recordGame(result) {
      if (!result || !Array.isArray(result.moves) || !result.moves.length) return;
      const sig = hashStr(result.pgn || result.moves.map(x => x.san).join(" "));
      if (data.seen.includes(sig)) return;
      data.seen.unshift(sig);
      if (data.seen.length > 150) data.seen = data.seen.slice(0, 150);

      const prevCounts = { ...data.counts };
      let addBril = 0;
      const bump = (id, n = 1) => { data.counts[id] = (data.counts[id] || 0) + n; };
      for (const m of result.moves) {
        if (m.badge === "brilliant") { addBril++; bump("sacrifices", 1); }
        if (m.castle) bump("castles", 1);
        if (m.captured) bump("captures", 1);
        if (m.san && m.san.includes("+")) bump("checks", 1);
        if (m.isEP) bump("enpassant", 1);
        if (m.promo) bump("promotions", 1);
        if (m.san && m.san.endsWith("#")) bump("checkmates", 1);
        if (isForkMove(m)) bump("forks", 1);
      }
      data.brilliants = (data.brilliants || 0) + addBril;
      save();

      // Pop Yellow-Star toast for every newly unlocked skill!
      const unlocked = DEFS.filter(d => (prevCounts[d.id] || 0) < d.target && (data.counts[d.id] || 0) >= d.target);
      unlocked.forEach((d, idx) => {
        setTimeout(() => {
          if (typeof showGlobalToast === "function") showGlobalToast(`⭐ Skill Unlocked: ${d.icon} ${d.name}! Badge & Learn guide unlocked.`, "ok");
          if (typeof Sound !== "undefined") Sound.badge("brilliant");
        }, idx * 900);
      });

      // Sync to logged-in profile DB
      const u = typeof AuthApp !== "undefined" ? AuthApp.getUser() : null;
      if (u) {
        fetch("/api/stats/skills", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ addBrilliants: addBril, skills: data.counts })
        }).then(r => r.json()).then(res => {
          if (res?.user && typeof AuthApp !== "undefined") AuthApp.setUser(res.user);
        }).catch(() => {});
      }
      renderVault();
    }

    function renderBadges(container, brilCount, skillCounts, plan = "") {
      if (!container) return;
      const b = Math.max(Number(brilCount || 0), container.id === "profBadgesRow" ? data.brilliants : 0);
      const sc = skillCounts && Object.keys(skillCounts).length ? skillCounts : (container.id === "profBadgesRow" ? data.counts : {});
      const chips = [];
      if (plan === "diamond") chips.push(`<span class="plan-badge diamond" title="PaperChess Diamond ($0.00/yr — no card required)">💎 Diamond Subscriber</span>`);
      else if (plan === "pro") chips.push(`<span class="plan-badge pro" title="PaperChess Pro ($0.00/mo — no card required)">⭐ Pro Subscriber</span>`);
      chips.push(`<span class="brilliant-badge" title="Brilliants found in analysed games">!! ${b} Brilliant${b === 1 ? "" : "s"}</span>`);
      for (const d of DEFS) {
        if ((Number(sc[d.id] || 0)) >= d.target) {
          chips.push(`<span class="skill-badge" title="${d.name}: ${d.desc} (Unlocked in Learn → ⭐ Skills)">⭐ ${d.icon} ${d.name}</span>`);
        }
      }
      container.innerHTML = chips.join("");
    }

    function renderVault() {
      const box = document.getElementById("lnSkillsVault");
      if (!box) return;
      const u = typeof AuthApp !== "undefined" ? AuthApp.getUser() : null;
      const merged = { ...data.counts };
      if (u?.skills) for (const k of Object.keys(u.skills)) merged[k] = Math.max(merged[k] || 0, Number(u.skills[k] || 0));
      const bril = Math.max(data.brilliants || 0, Number(u?.brilliants_count || 0));
      box.innerHTML = `<div class="brilliant-badge" style="margin-bottom:4px;">!! ${bril} Brilliant${bril === 1 ? "" : "s"} Made</div>` +
        DEFS.map(d => {
          const cur = Math.min(d.target, Number(merged[d.id] || 0));
          const done = cur >= d.target;
          const pct = Math.round((cur / d.target) * 100);
          return `
            <div class="skill-card${done ? " unlocked" : ""}">
              <div class="skill-card-head">
                <span>${done ? "⭐" : "☆"} ${d.icon} ${d.name}</span>
                <span style="font-size:10.5px;color:${done ? "#fde047" : "var(--text-muted)"};">${done ? "UNLOCKED" : `${cur}/${d.target}`}</span>
              </div>
              <div style="font-size:11px;color:${done ? "var(--text-dim)" : "var(--text-muted)"};margin-top:3px;line-height:1.38;">${done ? d.guide : `${d.desc} to unlock this badge &amp; guide.`}</div>
              ${done ? "" : `<div class="skill-prog"><div class="skill-prog-fill" style="width:${pct}%;"></div></div>`}
            </div>`;
        }).join("");
    }

    return { recordGame, renderBadges, renderVault, DEFS };
  })();

  /* ══════════════════════════════════════════════════════════════
     15c. NOTIFICATIONS CENTER (Live Challenges · Friend Requests · Alerts)
     ══════════════════════════════════════════════════════════════ */
  const NotifsApp = (() => {
    const btn = document.getElementById("btnNotifs");
    const badge = document.getElementById("notifBadge");
    const panel = document.getElementById("notifPanel");
    const listEl = document.getElementById("notifList");

    let challenges = []; // [{ from: { username, elo, tag, tagColor }, tc, ts }]
    let friendReqs = []; // [{ username, elo_rapid, tag, tag_color }]
    let alerts = [];     // [{ id, text, ts }]

    function esc(s) {
      return String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
    }

    function render() {
      const total = challenges.length + friendReqs.length + alerts.length;
      if (badge) {
        badge.style.display = total > 0 ? "inline-flex" : "none";
        badge.textContent = total > 99 ? "99+" : String(total);
      }
      if (!listEl) return;
      if (total === 0) {
        listEl.innerHTML = `<div class="notif-empty">All caught up — no notifications.</div>`;
        return;
      }
      const parts = [];
      challenges.forEach(ch => {
        const name = esc(ch.from.username);
        parts.push(`
          <div class="notif-item challenge">
            <div class="notif-item-top">
              <strong>⚔ ${name}</strong>
              <span class="utag green">${esc(ch.tc)}</span>
            </div>
            <div class="notif-item-sub">Challenged you to a match (${ch.from.elo || 1200} Elo)</div>
            <div class="notif-actions">
              <button class="btn accent" data-nc-acc="${name}" style="flex:1;padding:5px 8px;font-size:11.5px;">Accept</button>
              <button class="btn" data-nc-dec="${name}" style="flex:1;padding:5px 8px;font-size:11.5px;">Decline</button>
            </div>
          </div>
        `);
      });
      friendReqs.forEach(fr => {
        const name = esc(fr.username);
        parts.push(`
          <div class="notif-item friend">
            <div class="notif-item-top">
              <strong>👋 ${name}</strong>
              <span class="utag blue">FRIEND</span>
            </div>
            <div class="notif-item-sub">Sent you a friend request (${fr.elo_rapid || 1200} Rapid)</div>
            <div class="notif-actions">
              <button class="btn accent" data-nf-acc="${name}" style="flex:1;padding:5px 8px;font-size:11.5px;">Accept</button>
              <button class="btn" data-nf-dec="${name}" style="flex:1;padding:5px 8px;font-size:11.5px;">Decline</button>
            </div>
          </div>
        `);
      });
      alerts.forEach(al => {
        parts.push(`
          <div class="notif-item">
            <div class="notif-item-sub" style="color:var(--text);">${esc(al.text)}</div>
          </div>
        `);
      });
      listEl.innerHTML = parts.join("");

      listEl.querySelectorAll("[data-nc-acc]").forEach(b => b.addEventListener("click", () => {
        if (typeof BotsGame !== "undefined") BotsGame.respondChallenge(b.dataset.ncAcc, true);
        panel?.classList.remove("open");
      }));
      listEl.querySelectorAll("[data-nc-dec]").forEach(b => b.addEventListener("click", () => {
        if (typeof BotsGame !== "undefined") BotsGame.respondChallenge(b.dataset.ncDec, false);
      }));
      listEl.querySelectorAll("[data-nf-acc]").forEach(b => b.addEventListener("click", async () => {
        const uname = b.dataset.nfAcc;
        await fetch("/api/friends/respond", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: uname, action: "accept" }) }).catch(() => {});
        friendReqs = friendReqs.filter(x => x.username !== uname);
        alerts.unshift({ id: Date.now(), text: `🤝 You and ${uname} are now friends!`, ts: Date.now() });
        render();
        if (typeof AuthApp !== "undefined") AuthApp.refreshFriendsIfOpen();
      }));
      listEl.querySelectorAll("[data-nf-dec]").forEach(b => b.addEventListener("click", async () => {
        const uname = b.dataset.nfDec;
        await fetch("/api/friends/respond", { method: "POST", credentials: "same-origin", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username: uname, action: "decline" }) }).catch(() => {});
        friendReqs = friendReqs.filter(x => x.username !== uname);
        render();
        if (typeof AuthApp !== "undefined") AuthApp.refreshFriendsIfOpen();
      }));
    }

    function addChallenge(from, tc) {
      challenges = challenges.filter(c => c.from.username.toLowerCase() !== from.username.toLowerCase());
      challenges.unshift({ from, tc, ts: Date.now() });
      render();
    }

    function clearChallenge(username) {
      if (!username) return;
      challenges = challenges.filter(c => c.from.username.toLowerCase() !== String(username).toLowerCase());
      render();
    }

    function addAlert(text) {
      alerts.unshift({ id: Date.now() + Math.random(), text, ts: Date.now() });
      alerts = alerts.slice(0, 12);
      render();
    }

    async function refreshFriendRequests() {
      try {
        const res = await fetch("/api/friends", { credentials: "same-origin" });
        if (res.ok) {
          const data = await res.json();
          friendReqs = data.incoming || [];
        }
        const nRes = await fetch("/api/notifications", { credentials: "same-origin" });
        if (nRes.ok) {
          const nData = await nRes.json();
          const saved = (nData.notifications || []).map(n => ({ id: `db_${n.id}`, text: n.text, ts: Date.now() }));
          const seenTxt = new Set(saved.map(x => x.text));
          const liveOnly = alerts.filter(a => !String(a.id).startsWith("db_") && !seenTxt.has(a.text));
          alerts = [...liveOnly, ...saved].slice(0, 15);
        }
        render();
      } catch {}
    }

    function reset() {
      challenges = []; friendReqs = []; alerts = [];
      render();
    }

    btn?.addEventListener("click", e => {
      e.stopPropagation();
      const willOpen = !panel.classList.contains("open");
      panel.classList.toggle("open", willOpen);
      btn.setAttribute("aria-expanded", String(willOpen));
      if (willOpen && typeof AuthApp !== "undefined" && AuthApp.getUser()) refreshFriendRequests();
    });
    document.getElementById("btnClearNotifs")?.addEventListener("click", e => {
      e.stopPropagation();
      alerts = [];
      fetch("/api/notifications/clear", { method: "POST", credentials: "same-origin" }).catch(() => {});
      render();
    });
    document.addEventListener("click", e => {
      if (panel?.classList.contains("open") && !e.target.closest("#notifWrap")) {
        panel.classList.remove("open");
        btn?.setAttribute("aria-expanded", "false");
      }
    });
    window.addEventListener("keydown", e => {
      if (e.key === "Escape" && panel?.classList.contains("open")) {
        panel.classList.remove("open");
        btn?.setAttribute("aria-expanded", "false");
      }
    });

    render();
    return { addChallenge, clearChallenge, addAlert, refreshFriendRequests, reset };
  })();

  /* ══════════════════════════════════════════════════════════════
     15. SAVED ANALYSES & SHAREABLE REVIEW LINKS
     ══════════════════════════════════════════════════════════════ */
  const SavedAnalyses = (() => {
    const LOCAL_KEY = "paperchess_saved_analyses_v1";
    const msgEl = document.getElementById("savedAnalysisMsg");
    const listEl = document.getElementById("savedAnalysesList");

    function setMsg(txt, isErr = false) {
      if (!msgEl) return;
      msgEl.style.color = isErr ? "#fca5a5" : "var(--green-bright)";
      msgEl.textContent = txt || "";
    }
    function esc(s) { return String(s || "").replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c])); }
    function readLocal() { try { return JSON.parse(localStorage.getItem(LOCAL_KEY) || "[]") || []; } catch { return []; } }
    function writeLocal(arr) { try { localStorage.setItem(LOCAL_KEY, JSON.stringify(arr.slice(0, 40))); } catch {} }

    async function renderList() {
      if (!listEl) return;
      let serverItems = [];
      try {
        const res = await fetch("/api/analyses", { credentials: "same-origin" });
        if (res.ok) { const d = await res.json(); serverItems = (d.analyses || []).map(x => ({ ...x, remote: true })); }
      } catch {}
      const localItems = readLocal().map(x => ({ ...x, remote: false }));
      const combined = [...serverItems, ...localItems.filter(l => !serverItems.some(s => s.id === l.id))];
      if (!combined.length) {
        listEl.innerHTML = `<div style="font-size:12px;color:var(--text-muted);padding:8px 0;">No saved analyses yet. Hit Save to store a game and get a shareable link!</div>`;
        return;
      }
      listEl.innerHTML = combined.map(a => `
        <div class="saved-item">
          <div class="saved-item-top">
            <strong style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc(a.title)}</strong>
            <span class="utag ${a.remote ? "green" : "grey"}">${a.remote ? "LINK" : "LOCAL"}</span>
          </div>
          <div class="saved-item-meta">${esc(a.white_name || "White")} vs ${esc(a.black_name || "Black")} · ${esc(a.result || "*")}${a.opening ? ` · ${esc(a.opening)}` : ""}</div>
          <div style="display:flex;gap:6px;">
            <button class="btn accent" data-sa-load="${esc(a.id)}" style="flex:1;padding:4px 8px;font-size:11px;">Load</button>
            ${a.remote ? `<button class="btn" data-sa-copy="${esc(a.id)}" style="padding:4px 8px;font-size:11px;">Copy Link</button>` : ""}
            <button class="btn" data-sa-del="${esc(a.id)}" data-sa-rem="${a.remote ? "1" : "0"}" style="padding:4px 8px;font-size:11px;">Delete</button>
          </div>
        </div>
      `).join("");

      listEl.querySelectorAll("[data-sa-load]").forEach(btn => btn.addEventListener("click", () => {
        const found = combined.find(x => x.id === btn.dataset.saLoad);
        if (!found) return;
        loadAndAnalyze(found.pgn, null);
        document.querySelector('.side-tab[data-side="moves"]')?.click();
      }));
      listEl.querySelectorAll("[data-sa-copy]").forEach(btn => btn.addEventListener("click", () => {
        const url = `${location.origin}/?analysis=${btn.dataset.saCopy}`;
        navigator.clipboard?.writeText(url).catch(() => {});
        btn.textContent = "Copied!";
        setTimeout(() => { btn.textContent = "Copy Link"; }, 1200);
      }));
      listEl.querySelectorAll("[data-sa-del]").forEach(btn => btn.addEventListener("click", async () => {
        const id = btn.dataset.saDel;
        if (btn.dataset.saRem === "1") {
          await fetch(`/api/analyses/${encodeURIComponent(id)}`, { method: "DELETE", credentials: "same-origin" }).catch(() => {});
        }
        writeLocal(readLocal().filter(x => x.id !== id));
        renderList();
      }));
    }

    async function saveCurrent(copyShare = false) {
      if (!game || !game.pgn) { setMsg("Load a game first.", true); return null; }
      const rawTitle = (document.getElementById("saveAnalysisTitle")?.value || "").trim();
      const title = rawTitle || `${game.white || "White"} vs ${game.black || "Black"} (${game.result || "*"})`;
      const payload = {
        title,
        pgn: game.pgn,
        opening: game.opening?.name || "",
        whiteName: game.white || "White",
        blackName: game.black || "Black",
        result: game.result || "*"
      };
      try {
        const res = await fetch("/api/analyses", {
          method: "POST",
          credentials: "same-origin",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        if (!res.ok) throw new Error((await res.json().catch(() => ({}))).error || "Failed to save");
        const data = await res.json();
        const url = `${location.origin}/?analysis=${data.analysis.id}`;
        if (copyShare) navigator.clipboard?.writeText(url).catch(() => {});
        setMsg(copyShare ? `Link copied! ${url}` : `Saved! Share link ready.`);
        // Also cache locally if logged out so it shows up in their list immediately
        if (typeof AuthApp === "undefined" || !AuthApp.getUser()) {
          const cur = readLocal();
          cur.unshift(data.analysis);
          writeLocal(cur);
        }
        renderList();
        return url;
      } catch (err) {
        const localObj = { id: "loc_" + Date.now().toString(36), title, pgn: payload.pgn, opening: payload.opening, white_name: payload.whiteName, black_name: payload.blackName, result: payload.result };
        const cur = readLocal();
        cur.unshift(localObj);
        writeLocal(cur);
        setMsg(copyShare ? "Saved locally (start server.js for share links)." : "Saved locally!", !copyShare);
        renderList();
        return null;
      }
    }

    document.getElementById("btnSaveAnalysis")?.addEventListener("click", () => {
      document.querySelector('.side-tab[data-side="saved"]')?.click();
      saveCurrent(false);
    });
    document.getElementById("btnSaveAnalysisPane")?.addEventListener("click", () => saveCurrent(false));
    document.getElementById("btnShareAnalysis")?.addEventListener("click", async () => {
      const btn = document.getElementById("btnShareAnalysis");
      const url = await saveCurrent(true);
      if (url && btn) {
        const old = btn.innerHTML;
        btn.innerHTML = `✓ <span class="ctrl-label">Copied!</span>`;
        setTimeout(() => { btn.innerHTML = old; }, 1600);
      }
    });
    document.querySelector('.side-tab[data-side="saved"]')?.addEventListener("click", renderList);

    async function loadById(id) {
      try {
        const res = await fetch(`/api/analyses/${encodeURIComponent(id)}`);
        if (!res.ok) return false;
        const data = await res.json();
        if (data.analysis?.pgn) {
          switchView("analyze");
          await loadAndAnalyze(data.analysis.pgn, null);
          goToPly(0, false, false);
          return true;
        }
      } catch {}
      return false;
    }

    return { renderList, saveCurrent, loadById };
  })();

  // Boot!
  let botAnnots = null;
  const analyzeAnnots = createBoardAnnotations(document.getElementById("boardWrap"), () => flipped);
  initBoardSquares();

  // Wire Season 6 Board Diagram Scanner (100% client-side)
  if (window.PaperChessScanner?.init) {
    window.PaperChessScanner.init({
      pieceSvg,
      toast: showGlobalToast,
      loadToBuilder: fen => {
        switchView("chess");
        setTimeout(() => {
          document.querySelector('#chessSubTabs [data-chtab="builder"]')?.click();
          window.ChessBuilder?.loadFen?.(fen);
          showGlobalToast("Scanned diagram loaded into Position Builder!", "ok");
        }, 40);
      },
      loadToAnalyze: async fen => {
        document.querySelector('.nav-tab[data-view="analyze"]')?.click();
        try {
          const st = fenToState(fen);
          const pgn = `[Event "Scanned Diagram"]\n[Site "PaperChess Scanner"]\n[SetUp "1"]\n[FEN "${fen}"]\n[Result "*"]\n\n*`;
          const pgnEl = document.getElementById("pgnInput");
          if (pgnEl) pgnEl.value = pgn;
          const activeEng = await EngineHub.ensureEngine(EngineHub.getPreferred());
          const sfDepth = Number(document.getElementById("depthSelect")?.value) || 10;
          let evalWhite = 0, isMate = false, mateIn = null, topLines = [];
          if (activeEng !== "js") {
            const res = await EngineHub.searchPosition(fen, sfDepth, 3);
            const pv0 = res?.pvs?.[0];
            if (pv0) {
              evalWhite = scoreFromWhite(pv0.scoreCp, st.turn);
              isMate = pv0.isMate;
              mateIn = pv0.mateIn;
              topLines = res.pvs.slice(0, 3).map(pv => {
                let cur = st;
                const sans = [];
                for (const u of (pv.pvMoves || [pv.moveUci]).slice(0, 6)) {
                  const leg = generateLegalMoves(cur);
                  const mv = uciToMove(leg, u);
                  if (!mv) break;
                  sans.push(moveToSan(cur, mv, leg));
                  cur = applyMoveFast(cur, mv);
                }
                return { evalWhite: scoreFromWhite(pv.scoreCp, st.turn), isMate: pv.isMate, mateIn: pv.mateIn, firstUci: pv.moveUci, sans };
              });
            }
          }
          game = {
            pgn,
            headers: { Event: "Scanned Diagram", White: "White", Black: "Black", Result: "*" },
            startState: st,
            startFen: fen,
            moves: [],
            opening: { name: "Scanned Diagram", bookPlies: 0 },
            accW: 100, accB: 100,
            estEloW: 0, estEloB: 0,
            countsW: {}, countsB: {},
            topLines,
            evalWhite,
            isMate,
            mateIn,
            ending: null,
            engineLabel: activeEng === "sf19" ? `Stockfish 19 Lite NNUE (Depth ${sfDepth})` : activeEng === "sf12" ? `Stockfish 12 WASM (Depth ${sfDepth})` : activeEng === "sf10" ? `Stockfish 10 Lichess (Depth ${sfDepth})` : "offline (JS Fallback)"
          };
          renderPlayers();
          renderMoveList();
          renderSummary();
          goToPly(0, false, false);
          updateEvalBar(evalWhite, isMate, mateIn);
          showGlobalToast("Scanned position evaluated with " + game.engineLabel + "!", "ok");
        } catch (err) {
          showGlobalToast("Invalid FEN from scan: " + (err?.message || "check pieces"), "bad");
        }
      }
    });
  }

  // ── Season 6.1: Chess Hub → Dedicated Position Builder (+ Scan Board) ──
  const ChessBuilder = (() => {
    const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    const PALETTE = ["K", "Q", "R", "B", "N", "P", "move", "k", "q", "r", "b", "n", "p", "erase"];
    const PIECE_LABELS = { K: "White King", Q: "White Queen", R: "White Rook", B: "White Bishop", N: "White Knight", P: "White Pawn", k: "Black King", q: "Black Queen", r: "Black Rook", b: "Black Bishop", n: "Black Knight", p: "Black Pawn" };
    let state = createStartState();
    let tool = "Q"; // single-letter FEN code | "move" | "erase"
    let flipped = false;
    let moveSel = null; // [r, c]
    let wired = false;

    function getCastlingStr() {
      let c = "";
      if (document.getElementById("cbCastleK")?.checked) c += "K";
      if (document.getElementById("cbCastleQ")?.checked) c += "Q";
      if (document.getElementById("cbCastlek")?.checked) c += "k";
      if (document.getElementById("cbCastleq")?.checked) c += "q";
      return c || "-";
    }

    function computeFen() {
      const rows = [];
      for (let r = 0; r < 8; r++) {
        let empty = 0, s = "";
        for (let c = 0; c < 8; c++) {
          const p = state.board[r][c];
          if (!p) { empty++; continue; }
          if (empty) { s += empty; empty = 0; }
          s += p;
        }
        if (empty) s += empty;
        rows.push(s);
      }
      return `${rows.join("/")} ${state.turn || "w"} ${getCastlingStr()} - 0 1`;
    }

    function syncFenInput() {
      const inp = document.getElementById("cbFenInput");
      if (inp) inp.value = computeFen();
      const err = document.getElementById("cbFenErr");
      if (err) err.textContent = "";
    }

    function renderPalette() {
      const el = document.getElementById("cbPalette");
      if (!el) return;
      el.innerHTML = PALETTE.map(t => {
        const active = tool === t ? " active" : "";
        if (t === "move") return `<button type="button" class="cb-pal-btn${active}" data-cbtool="move" title="Move pieces">✋</button>`;
        if (t === "erase") return `<button type="button" class="cb-pal-btn${active}" data-cbtool="erase" title="Erase pieces">⌫</button>`;
        return `<button type="button" class="cb-pal-btn${active}" data-cbtool="${t}" title="Place ${PIECE_LABELS[t] || t}">${pieceSvg(t)}</button>`;
      }).join("");
      el.querySelectorAll("[data-cbtool]").forEach(btn => {
        btn.addEventListener("click", () => {
          tool = btn.dataset.cbtool;
          moveSel = null;
          renderPalette();
          renderBoard();
        });
      });
    }

    function renderBoard() {
      const el = document.getElementById("cbBoard");
      if (!el) return;
      const html = [];
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const r = flipped ? 7 - vr : vr;
          const c = flipped ? 7 - vc : vc;
          const isLight = (r + c) % 2 === 0;
          const p = state.board[r][c];
          const sel = moveSel && moveSel[0] === r && moveSel[1] === c ? " cb-sel" : "";
          html.push(`<div class="home-mini-sq ${isLight ? "l" : "d"}${sel}" data-cbr="${r}" data-cbc="${c}">${p ? pieceSvg(p) : ""}</div>`);
        }
      }
      el.innerHTML = html.join("");
      el.querySelectorAll("[data-cbr]").forEach(sq => {
        const r = Number(sq.dataset.cbr), c = Number(sq.dataset.cbc);
        sq.addEventListener("click", () => {
          if (tool === "erase") {
            state.board[r][c] = null;
          } else if (tool === "move") {
            if (!moveSel) {
              if (state.board[r][c]) moveSel = [r, c];
            } else {
              const [fr, fc] = moveSel;
              if (fr !== r || fc !== c) {
                state.board[r][c] = state.board[fr][fc];
                state.board[fr][fc] = null;
              }
              moveSel = null;
            }
          } else {
            state.board[r][c] = state.board[r][c] === tool ? null : tool;
          }
          renderBoard();
          syncFenInput();
        });
        sq.addEventListener("contextmenu", e => {
          e.preventDefault();
          state.board[r][c] = null;
          moveSel = null;
          renderBoard();
          syncFenInput();
        });
      });
    }

    function loadFen(fen) {
      const err = document.getElementById("cbFenErr");
      try {
        const st = fenToState(String(fen || "").trim());
        state = st;
        moveSel = null;
        const cas = String(fen || "").split(/\s+/)[2] || "-";
        const setChk = (id, v) => { const x = document.getElementById(id); if (x) x.checked = v; };
        setChk("cbCastleK", cas.includes("K"));
        setChk("cbCastleQ", cas.includes("Q"));
        setChk("cbCastlek", cas.includes("k"));
        setChk("cbCastleq", cas.includes("q"));
        document.querySelectorAll("[data-cbturn]").forEach(b => b.classList.toggle("active", b.dataset.cbturn === st.turn));
        renderBoard();
        syncFenInput();
        return true;
      } catch (e) {
        if (err) err.textContent = e?.message || "Invalid FEN string.";
        return false;
      }
    }

    function wireOnce() {
      if (wired) return;
      wired = true;
      document.getElementById("cbBtnStart")?.addEventListener("click", () => loadFen(START_FEN));
      document.getElementById("cbBtnClear")?.addEventListener("click", () => {
        state.board = Array.from({ length: 8 }, () => new Array(8).fill(null));
        moveSel = null;
        renderBoard();
        syncFenInput();
      });
      document.getElementById("cbBtnFlip")?.addEventListener("click", () => { flipped = !flipped; renderBoard(); });
      document.getElementById("cbBtnScan")?.addEventListener("click", () => {
        document.getElementById("btnOpenScanImport")?.click();
      });
      document.getElementById("cbBtnLoadFen")?.addEventListener("click", () => {
        loadFen(document.getElementById("cbFenInput")?.value || "");
      });
      document.getElementById("cbBtnCopyFen")?.addEventListener("click", () => {
        const fen = computeFen();
        navigator.clipboard?.writeText(fen).catch(() => {});
        showGlobalToast?.("FEN copied!", "ok");
      });
      document.querySelectorAll("[data-cbturn]").forEach(btn => {
        btn.addEventListener("click", () => {
          state.turn = btn.dataset.cbturn === "b" ? "b" : "w";
          document.querySelectorAll("[data-cbturn]").forEach(b => b.classList.toggle("active", b === btn));
          syncFenInput();
        });
      });
      ["cbCastleK", "cbCastleQ", "cbCastlek", "cbCastleq"].forEach(id => {
        document.getElementById(id)?.addEventListener("change", syncFenInput);
      });
      document.querySelectorAll("[data-cbfen]").forEach(chip => {
        chip.addEventListener("click", () => loadFen(chip.dataset.cbfen));
      });
      document.getElementById("cbBtnAnalyze")?.addEventListener("click", async () => {
        const fen = computeFen();
        const err = document.getElementById("cbFenErr");
        const hasWK = state.board.flat().includes("K");
        const hasBK = state.board.flat().includes("k");
        if (!hasWK || !hasBK) {
          if (err) err.textContent = "Place both a White King and a Black King before analysing!";
          return;
        }
        try {
          const st = fenToState(fen);
          const pgn = `[Event "Custom Position"]\n[Site "PaperChess Position Builder"]\n[SetUp "1"]\n[FEN "${fen}"]\n[Result "*"]\n\n*`;
          const pgnEl = document.getElementById("pgnInput");
          if (pgnEl) pgnEl.value = pgn;
          switchView("analyze");
          const activeEng = await EngineHub.ensureEngine(EngineHub.getPreferred());
          const sfDepth = Number(document.getElementById("depthSelect")?.value) || 10;
          let evalWhite = 0, isMate = false, mateIn = null, topLines = [];
          if (activeEng !== "js") {
            const res = await EngineHub.searchPosition(fen, sfDepth, 3);
            const pv0 = res?.pvs?.[0];
            if (pv0) {
              evalWhite = scoreFromWhite(pv0.scoreCp, st.turn);
              isMate = pv0.isMate;
              mateIn = pv0.mateIn;
              topLines = res.pvs.slice(0, 3).map(pv => {
                let cur = st;
                const sans = [];
                for (const u of (pv.pvMoves || [pv.moveUci]).slice(0, 6)) {
                  const leg = generateLegalMoves(cur);
                  const mv = uciToMove(leg, u);
                  if (!mv) break;
                  sans.push(moveToSan(cur, mv, leg));
                  cur = applyMoveFast(cur, mv);
                }
                return { evalWhite: scoreFromWhite(pv.scoreCp, st.turn), isMate: pv.isMate, mateIn: pv.mateIn, firstUci: pv.moveUci, sans };
              });
            }
          }
          game = {
            pgn,
            headers: { Event: "Custom Position", White: "White", Black: "Black", Result: "*" },
            startState: st,
            startFen: fen,
            moves: [],
            opening: { name: "Custom Position", bookPlies: 0 },
            accW: 100, accB: 100,
            estEloW: 0, estEloB: 0,
            countsW: {}, countsB: {},
            topLines,
            evalWhite,
            isMate,
            mateIn,
            ending: null,
            engineLabel: EngineHub.getLabel(activeEng)
          };
          renderPlayers();
          renderMoveList();
          renderSummary();
          goToPly(0, false, false);
          updateEvalBar(evalWhite, isMate, mateIn);
          showGlobalToast?.("Custom position evaluated with " + game.engineLabel + "!", "ok");
        } catch (e) {
          if (err) err.textContent = e?.message || "Invalid position.";
        }
      });
      document.getElementById("cbBtnPlayBot")?.addEventListener("click", () => {
        const fen = computeFen();
        const err = document.getElementById("cbFenErr");
        const hasWK = state.board.flat().includes("K");
        const hasBK = state.board.flat().includes("k");
        if (!hasWK || !hasBK) {
          if (err) err.textContent = "Place both a White King and a Black King before playing!";
          return;
        }
        switchView("bots");
        setTimeout(() => {
          document.querySelector('[data-playmode="bots"]')?.click();
          const bInp = document.getElementById("botFenInput");
          if (bInp) bInp.value = fen;
          document.querySelector('[data-botvar="custom"]')?.click();
          document.getElementById("btnBotLoadFen")?.click();
          showGlobalToast?.("Custom position ready vs. bot!", "ok");
        }, 50);
      });
      document.getElementById("cbBtnPassPlay")?.addEventListener("click", () => {
        const fen = computeFen();
        switchView("bots");
        setTimeout(() => {
          document.querySelector('[data-playmode="pass"]')?.click();
          document.querySelector('[data-passvar="custom"]')?.click();
          const inp = document.getElementById("passFenInput");
          if (inp) inp.value = fen;
          document.getElementById("btnPassLoadFen")?.click();
        }, 50);
      });
    }

    function render() {
      wireOnce();
      renderPalette();
      renderBoard();
      syncFenInput();
    }

    return { render, loadFen, getFen: computeFen };
  })();
  window.ChessBuilder = ChessBuilder;
  // ── Season 6: Default Start Page Setting & Home Dashboard ──
  const START_PAGE_KEY = "paperchess_start_page_v1";
  const VALID_START_PAGES = ["home", "bots", "analyze"];
  function getSavedStartPage() {
    try {
      const v = localStorage.getItem(START_PAGE_KEY);
      if (VALID_START_PAGES.includes(v)) return v;
    } catch {}
    return "analyze";
  }
  const startPageSel = document.getElementById("setStartPage");
  if (startPageSel) {
    startPageSel.value = getSavedStartPage();
    startPageSel.addEventListener("change", e => {
      const val = VALID_START_PAGES.includes(e.target.value) ? e.target.value : "analyze";
      try { localStorage.setItem(START_PAGE_KEY, val); } catch {}
      const lbl = val === "home" ? "Home" : (val === "bots" ? "Play" : "Analyse");
      if (typeof showSettingsToast === "function") showSettingsToast(`Default start page set to ${lbl}!`);
    });
  }

  const HomeApp = (() => {
    const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#39;" }[c]));
    const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    let srcFilter = "all"; // "all" | "chesscom" | "lichess"
    let selectedTc = "600+0";
    let recDismissed = false;
    let recBot = null;
    let featBot = null;
    const cache = { chesscom: null, lichess: null }; // { username, games, error }
    const fetching = { chesscom: false, lichess: false };
    let wired = false;

    function getDailyPuzzle() {
      if (!Array.isArray(CURATED_PUZZLES) || !CURATED_PUZZLES.length) return null;
      const d = new Date();
      const seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
      return { puzzle: CURATED_PUZZLES[seed % CURATED_PUZZLES.length], level: (seed % CURATED_PUZZLES.length) + 1 };
    }

    function renderMiniBoard(el, fen, flipped = false) {
      if (!el) return;
      let st;
      try { st = fenToState(fen || START_FEN); } catch { st = createStartState(); }
      const html = [];
      for (let vr = 0; vr < 8; vr++) {
        for (let vc = 0; vc < 8; vc++) {
          const r = flipped ? 7 - vr : vr;
          const c = flipped ? 7 - vc : vc;
          const isLight = (r + c) % 2 === 0;
          const p = st.board[r]?.[c];
          html.push(`<div class="home-mini-sq ${isLight ? "l" : "d"}">${p ? pieceSvg(p) : ""}</div>`);
        }
      }
      el.innerHTML = html.join("");
    }

    function pickBotAvatarHtml(bot) {
      if (!bot) return "🤖";
      return (typeof BOT_AVATARS !== "undefined" && BOT_AVATARS[bot.id]) ? BOT_AVATARS[bot.id] : esc(bot.avatar || "🤖");
    }

    function pickFeaturedAndRecBots(user) {
      const roster = Array.isArray(BOT_ROSTER) ? BOT_ROSTER.filter(b => !b.isCustom) : [];
      if (!roster.length) return { feat: null, rec: null };
      const feat = roster.find(b => b.id === "maggy") || roster.find(b => b.id === "hans_chessmann") || roster[0];
      const userElo = Number(user?.elo_rapid || 1000);
      const near = roster.slice().sort((a, b) => Math.abs((a.elo || 1000) - userElo) - Math.abs((b.elo || 1000) - userElo));
      const rec = near.find(b => b.id !== feat.id && (b.elo || 0) <= 3200) || near[0] || feat;
      return { feat, rec };
    }

    function launchBot(bot) {
      switchView("bots");
      document.querySelector('[data-playmode="bots"]')?.click();
      if (bot?.id) {
        setTimeout(() => {
          document.querySelector(`.bot-card[data-bot-id="${bot.id}"]`)?.click();
        }, 40);
      }
    }

    function openConnectPrompt() {
      const user = (typeof AuthApp !== "undefined" && AuthApp.getUser) ? AuthApp.getUser() : null;
      document.getElementById("btnAccount")?.click();
      if (typeof AuthApp !== "undefined" && AuthApp.openTab) {
        AuthApp.openTab(user ? "profile" : "login");
      }
      if (user) {
        setTimeout(() => {
          document.getElementById("profChesscomInput")?.focus();
        }, 80);
      }
    }

    async function fetchSite(site, username, force = false) {
      const clean = String(username || "").trim().replace(/^@/, "");
      if (!clean) { cache[site] = null; return; }
      if (!force && cache[site] && cache[site].username.toLowerCase() === clean.toLowerCase()) return;
      if (fetching[site]) return;
      fetching[site] = true;
      try {
        const res = await fetch(`/api/external/games?site=${encodeURIComponent(site)}&username=${encodeURIComponent(clean)}`, {
          credentials: "same-origin"
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
        cache[site] = { username: clean, games: Array.isArray(data.games) ? data.games : [], error: "" };
      } catch (err) {
        cache[site] = { username: clean, games: [], error: err?.message || "Failed to load games." };
      } finally {
        fetching[site] = false;
        if (currentView === "home") renderExternalGames(false);
      }
    }

    function renderExternalGames(force = false) {
      const list = document.getElementById("homeExtGamesList");
      if (!list) return;
      const user = (typeof AuthApp !== "undefined" && AuthApp.getUser) ? AuthApp.getUser() : null;
      const cc = String(user?.chesscom_user || "").trim();
      const lc = String(user?.lichess_user || "").trim();

      if (!user) {
        list.innerHTML = `<div class="home-ext-empty"><div>Sign in to link your Chess.com or Lichess account and pull recent games in 1 click!</div><button type="button" class="btn accent" id="homeBtnConnectExt">Connect Chess.com / Lichess</button></div>`;
        list.querySelector("#homeBtnConnectExt")?.addEventListener("click", openConnectPrompt);
        return;
      }

      const wantCc = (srcFilter === "all" || srcFilter === "chesscom") && !!cc;
      const wantLc = (srcFilter === "all" || srcFilter === "lichess") && !!lc;

      if (!wantCc && !wantLc) {
        const msg = srcFilter === "chesscom"
          ? "Link your Chess.com username to pull recent games in 1 click!"
          : (srcFilter === "lichess"
            ? "Link your Lichess username to pull recent games in 1 click!"
            : "Link your Chess.com or Lichess account to pull recent games in 1 click!");
        list.innerHTML = `<div class="home-ext-empty"><div>${esc(msg)}</div><button type="button" class="btn accent" id="homeBtnConnectExt">Connect Chess.com / Lichess</button></div>`;
        list.querySelector("#homeBtnConnectExt")?.addEventListener("click", openConnectPrompt);
        return;
      }

      let kicked = false;
      if (wantCc && (force || !cache.chesscom || cache.chesscom.username.toLowerCase() !== cc.toLowerCase())) {
        fetchSite("chesscom", cc, force);
        kicked = true;
      }
      if (wantLc && (force || !cache.lichess || cache.lichess.username.toLowerCase() !== lc.toLowerCase())) {
        fetchSite("lichess", lc, force);
        kicked = true;
      }

      const ccGames = wantCc && cache.chesscom && cache.chesscom.username.toLowerCase() === cc.toLowerCase() ? (cache.chesscom.games || []) : [];
      const lcGames = wantLc && cache.lichess && cache.lichess.username.toLowerCase() === lc.toLowerCase() ? (cache.lichess.games || []) : [];
      const combined = [];
      const maxLen = Math.max(ccGames.length, lcGames.length);
      for (let i = 0; i < maxLen && combined.length < 10; i++) {
        if (ccGames[i]) combined.push(ccGames[i]);
        if (combined.length < 10 && lcGames[i]) combined.push(lcGames[i]);
      }

      if (!combined.length) {
        if (kicked || fetching.chesscom || fetching.lichess) {
          list.innerHTML = `<div class="home-ext-empty"><div>Loading recent games…</div></div>`;
          return;
        }
        const errs = [];
        if (wantCc && cache.chesscom?.error) errs.push(`Chess.com: ${cache.chesscom.error}`);
        if (wantLc && cache.lichess?.error) errs.push(`Lichess: ${cache.lichess.error}`);
        list.innerHTML = `<div class="home-ext-empty"><div>${esc(errs.length ? errs.join(" · ") : "No recent games found yet.")}</div><button type="button" class="btn accent" id="homeBtnConnectExt">Connect Chess.com / Lichess</button></div>`;
        list.querySelector("#homeBtnConnectExt")?.addEventListener("click", openConnectPrompt);
        return;
      }

      list.innerHTML = combined.map((g, idx) => {
        const pillCls = g.outcome === "win" ? "w" : (g.outcome === "loss" ? "l" : "d");
        const pillTxt = g.outcome === "win" ? "WIN" : (g.outcome === "loss" ? "LOSS" : "DRAW");
        const srcLbl = g.source === "chesscom" ? "Chess.com" : "Lichess";
        const safeUrl = g.url && /^https:\/\//.test(g.url) ? g.url : "";
        return `
          <div class="home-ext-row">
            <div class="home-ext-row-meta">
              <div class="home-ext-row-title">
                <span class="res-pill ${pillCls}">${pillTxt}</span>
                <strong>vs. ${esc(g.opponent)}</strong>
              </div>
              <div class="home-ext-row-sub">${srcLbl} · ${esc(g.time_control)} · ${esc(g.result)}</div>
            </div>
            <div style="display:flex;align-items:center;gap:6px;flex-shrink:0;">
              ${safeUrl ? `<a class="btn" href="${esc(safeUrl)}" target="_blank" rel="noopener" title="Open on ${srcLbl}" style="padding:4px 7px;font-size:11px;text-decoration:none;">↗</a>` : ""}
              <button type="button" class="btn accent" data-home-az="${idx}" style="padding:5px 10px;font-size:11.5px;">Analyse →</button>
            </div>
          </div>
        `;
      }).join("");

      list.querySelectorAll("[data-home-az]").forEach(btn => {
        btn.addEventListener("click", () => {
          const g = combined[Number(btn.dataset.homeAz)];
          if (!g?.pgn) return;
          switchView("analyze");
          loadAndAnalyze(g.pgn, null);
        });
      });
    }

    function refreshBoards() {
      let pzStats = { solved: [] };
      try { const s = JSON.parse(localStorage.getItem("paperchess_puzzles_v1") || "null"); if (s) pzStats = s; } catch {}
      const solvedArr = Array.isArray(pzStats.solved) ? pzStats.solved : [];
      const nextPzIdx = Array.isArray(CURATED_PUZZLES) ? CURATED_PUZZLES.findIndex((_, i) => !solvedArr.includes(i + 1)) : -1;
      const previewPz = Array.isArray(CURATED_PUZZLES) && CURATED_PUZZLES.length ? CURATED_PUZZLES[nextPzIdx >= 0 ? nextPzIdx : 0] : null;
      const pzTurn = (previewPz?.fen || "").split(" ")[1];
      renderMiniBoard(document.getElementById("homeBoardPuzzle"), previewPz?.fen || START_FEN, pzTurn === "b");

      let doneLessons = [];
      try { const d = JSON.parse(localStorage.getItem("paperchess_lessons_v1") || "[]"); if (Array.isArray(d)) doneLessons = d; } catch {}
      const nextLesson = Array.isArray(LESSONS) ? (LESSONS.find(l => !doneLessons.includes(l.id)) || LESSONS[0]) : null;
      renderMiniBoard(document.getElementById("homeBoardLesson"), nextLesson?.startFen || START_FEN, !!nextLesson?.flip);

      renderMiniBoard(document.getElementById("homeBoardBot"), START_FEN, false);
      renderMiniBoard(document.getElementById("homeBoardRec"), "r1bqk2r/pppp1ppp/2n2n2/2b1p3/2B1P3/5N2/PPPP1PPP/RNBQK2R w KQkq - 4 4", false);

      const daily = getDailyPuzzle();
      const dTurn = (daily?.puzzle?.fen || "").split(" ")[1];
      renderMiniBoard(document.getElementById("homeBoardDaily"), daily?.puzzle?.fen || START_FEN, dTurn === "b");
    }

    function wireOnce() {
      if (wired) return;
      wired = true;
      const goDaily = () => {
        switchView("puzzles");
        document.querySelector('[data-pzside="play"]')?.click();
        document.getElementById("btnPzDaily")?.click();
      };
      const goPuzzles = () => {
        switchView("puzzles");
        document.querySelector('[data-pzside="play"]')?.click();
      };
      const goLesson = () => {
        switchView("learn");
        document.querySelector('[data-lnside="lessons"]')?.click();
      };
      const goOnline = () => {
        switchView("bots");
        document.querySelector('[data-playmode="online"]')?.click();
        const tcSel = document.getElementById("timeControlSelect");
        if (tcSel) tcSel.value = selectedTc;
      };

      document.querySelectorAll("[data-hometc]").forEach(pill => {
        pill.addEventListener("click", () => {
          selectedTc = pill.dataset.hometc || "600+0";
          document.querySelectorAll("[data-hometc]").forEach(p => p.classList.toggle("active", p === pill));
        });
      });

      document.getElementById("homeBtnStartGame")?.addEventListener("click", () => {
        goOnline();
        setTimeout(() => document.getElementById("btnQuickMatch")?.click(), 60);
      });
      document.getElementById("homeBtnPlayOnline")?.addEventListener("click", goOnline);
      document.getElementById("homeBtnFriend")?.addEventListener("click", () => {
        goOnline();
        setTimeout(() => document.getElementById("btnCreateRoom")?.scrollIntoView?.({ block: "nearest" }), 60);
      });
      document.getElementById("homeBtnCoach")?.addEventListener("click", () => {
        switchView("learn");
        document.querySelector('[data-lnside="vscoach"]')?.click();
      });
      document.getElementById("homeBtnBlunder")?.addEventListener("click", () => {
        switchView("learn");
        document.querySelector('[data-lnside="mistakes"]')?.click();
      });

      document.getElementById("homeBtnDaily")?.addEventListener("click", goDaily);
      document.getElementById("homeBoardDaily")?.addEventListener("click", goDaily);
      document.getElementById("homeBtnPuzzles")?.addEventListener("click", goPuzzles);
      document.getElementById("homeBoardPuzzle")?.addEventListener("click", goPuzzles);
      document.getElementById("homeBtnLesson")?.addEventListener("click", goLesson);
      document.getElementById("homeBoardLesson")?.addEventListener("click", goLesson);
      document.getElementById("homeBtnPlayBots")?.addEventListener("click", () => launchBot(featBot));
      document.getElementById("homeBoardBot")?.addEventListener("click", () => launchBot(featBot));
      document.getElementById("homeBtnChallenge")?.addEventListener("click", () => launchBot(recBot));
      document.getElementById("homeRecClose")?.addEventListener("click", () => {
        recDismissed = true;
        const card = document.getElementById("homeRecCard");
        if (card) card.style.display = "none";
      });

      document.getElementById("homeBtnReview")?.addEventListener("click", () => {
        switchView("analyze");
        document.querySelector('.side-tab[data-side="import"]')?.click();
      });
      document.getElementById("homeBtnConnectExt")?.addEventListener("click", openConnectPrompt);
      document.getElementById("homeBtnRefreshGames")?.addEventListener("click", () => renderExternalGames(true));
      document.querySelectorAll("[data-homesrc]").forEach(chip => {
        chip.addEventListener("click", () => {
          srcFilter = chip.dataset.homesrc || "all";
          document.querySelectorAll("[data-homesrc]").forEach(c => c.classList.toggle("active", c === chip));
          renderExternalGames(false);
        });
      });
    }

    function render() {
      wireOnce();
      const user = (typeof AuthApp !== "undefined" && AuthApp.getUser) ? AuthApp.getUser() : null;
      const avEl = document.getElementById("homeAvatar");
      const grEl = document.getElementById("homeGreeting");
      const flEl = document.getElementById("homeFlag");
      const flairEl = document.getElementById("homeFlair");
      if (avEl) avEl.innerHTML = user ? renderUserAvatarBadge(user.avatar, user.username, 32) : "♟";
      if (grEl) grEl.textContent = user ? user.username : "Welcome back!";
      if (flEl) flEl.innerHTML = (user?.country && window.PaperChessFlags?.getFlagSvg) ? window.PaperChessFlags.getFlagSvg(user.country, 20) : "";
      if (flairEl) flairEl.textContent = user?.flair || "";

      let pzStats = { rating: 1000, streak: 0, solved: [] };
      try {
        const s = JSON.parse(localStorage.getItem("paperchess_puzzles_v1") || "null");
        if (s && typeof s === "object") pzStats = { ...pzStats, ...s };
      } catch {}
      const streak = Number(pzStats.streak || 0);
      const solvedCount = Array.isArray(pzStats.solved) ? pzStats.solved.length : 0;

      const setTxt = (id, val) => { const el = document.getElementById(id); if (el) el.textContent = String(val); };
      setTxt("homeStreakNum", streak);
      setTxt("homeStreak", `${streak} Day Streak`);
      setTxt("homePzRating", user?.elo_puzzle ?? pzStats.rating ?? 1000);
      setTxt("homePzStreak", `🔥 ${streak}`);
      const pzFill = document.getElementById("homePzBarFill");
      if (pzFill) pzFill.style.width = `${Math.min(100, Math.max(8, Math.round((solvedCount / Math.max(1, CURATED_PUZZLES.length)) * 100)))}%`;

      // Highlight today in weekday strip (M T W T F S S)
      const wk = document.getElementById("homeWeekRow");
      if (wk) {
        const jsDay = new Date().getDay(); // 0=Sun..6=Sat
        const monIdx = (jsDay + 6) % 7;
        Array.from(wk.children).forEach((sp, i) => sp.classList.toggle("today", i === monIdx));
      }

      setTxt("homeEloRapid", user?.elo_rapid ?? 1000);
      setTxt("homeEloBlitz", user?.elo_blitz ?? 1000);
      setTxt("homeEloBullet", user?.elo_bullet ?? 1000);
      setTxt("homeEloPuzzle", user?.elo_puzzle ?? pzStats.rating ?? 1000);

      let unsolved = 0;
      try {
        const ms = JSON.parse(localStorage.getItem("paperchess_mistakes_v1") || "[]");
        if (Array.isArray(ms)) unsolved = ms.filter(m => !m?.solved).length;
      } catch {}
      setTxt("homeMistakeCount", `${unsolved} Unsolved Mistakes`);
      const badge = document.getElementById("homeMistakeBadge");
      if (badge) {
        badge.textContent = String(unsolved);
        badge.classList.toggle("zero", unsolved === 0);
      }

      let doneLessons = [];
      try {
        const d = JSON.parse(localStorage.getItem("paperchess_lessons_v1") || "[]");
        if (Array.isArray(d)) doneLessons = d;
      } catch {}
      const totalLessons = Array.isArray(LESSONS) ? LESSONS.length : 0;
      const nextLesson = Array.isArray(LESSONS) ? LESSONS.find(l => !doneLessons.includes(l.id)) : null;
      setTxt("homeNextLessonName", nextLesson ? nextLesson.title : (totalLessons ? `All ${totalLessons} lessons completed!` : "Playable lessons"));
      const lnIco = document.getElementById("homeLessonIco");
      if (lnIco) lnIco.textContent = nextLesson?.icon || "🎓";

      const daily = getDailyPuzzle();
      if (daily?.puzzle) {
        setTxt("homeDailyTitle", daily.puzzle.n || "Daily Tactic");
        setTxt("homeDailySub", `${daily.puzzle.t || "Tactic"} · Est. ${daily.puzzle.r || 1000}`);
      }

      const picks = pickFeaturedAndRecBots(user);
      featBot = picks.feat;
      recBot = picks.rec;
      if (featBot) {
        const av = document.getElementById("homeFeatBotAvatar");
        if (av) av.innerHTML = pickBotAvatarHtml(featBot);
        setTxt("homeFeatBotMeta", `${featBot.name} (${featBot.eloDisplay || featBot.elo})`);
      }
      const recCard = document.getElementById("homeRecCard");
      if (recCard && !recDismissed && recBot) {
        recCard.style.display = "";
        const rav = document.getElementById("homeRecAvatar");
        if (rav) rav.innerHTML = pickBotAvatarHtml(recBot);
        setTxt("homeRecName", recBot.name);
        setTxt("homeRecSub", `${recBot.tier || "Bot"} · Est. ${recBot.eloDisplay || recBot.elo}`);
        setTxt("homeRecQuote", `“${recBot.bio || "Ready for a match!"}”`);
      }

      refreshBoards();
      renderExternalGames(false);
    }

    return { render, refreshBoards, refreshGames: () => renderExternalGames(true) };
  })();
  window.HomeApp = HomeApp;

  // ── Season 6.1: Download Hub & Real Android/Desktop PWA Install Flow ──
  const DownloadApp = (() => {
    const START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1";
    let deferredPrompt = null;
    let wired = false;

    if ("serviceWorker" in navigator) {
      window.addEventListener("load", () => {
        navigator.serviceWorker.register("/sw.js").catch(() => {});
      });
    }
    window.addEventListener("beforeinstallprompt", e => {
      e.preventDefault();
      deferredPrompt = e;
      const msg = document.getElementById("dlInstallMsg");
      if (msg) msg.textContent = "✓ Ready to install directly on your device!";
    });
    window.addEventListener("appinstalled", () => {
      deferredPrompt = null;
      const msg = document.getElementById("dlInstallMsg");
      if (msg) msg.textContent = "✓ PaperChess is installed! Look for the crown icon on your home screen.";
      showGlobalToast?.("PaperChess installed!", "ok");
    });

    function refreshBoard() {
      const el = document.getElementById("dlMiniBoard");
      if (!el) return;
      let st;
      try { st = fenToState(START_FEN); } catch { st = createStartState(); }
      const html = [];
      for (let r = 0; r < 8; r++) {
        for (let c = 0; c < 8; c++) {
          const isLight = (r + c) % 2 === 0;
          const p = st.board[r]?.[c];
          html.push(`<div class="home-mini-sq ${isLight ? "l" : "d"}">${p ? pieceSvg(p) : ""}</div>`);
        }
      }
      el.innerHTML = html.join("");
    }

    function showSteps(mode) {
      const box = document.getElementById("dlInstallSteps");
      if (!box) return;
      box.style.display = "flex";
      if (mode === "ios") {
        box.innerHTML = `
          <div class="dl-step"><strong>1</strong><span>Open <b>paperchess.onrender.com</b> in <b>Safari</b> on your iPhone or iPad.</span></div>
          <div class="dl-step"><strong>2</strong><span>Tap the <b>Share</b> button at the bottom of Safari.</span></div>
          <div class="dl-step"><strong>3</strong><span>Scroll and tap <b>Add to Home Screen</b> — done!</span></div>
        `;
      } else if (mode === "desktop") {
        box.innerHTML = `
          <div class="dl-step"><strong>1</strong><span>Open <b>paperchess.onrender.com</b> in <b>Chrome</b> or <b>Edge</b>.</span></div>
          <div class="dl-step"><strong>2</strong><span>Click the <b>Install</b> icon on the right side of the address bar.</span></div>
          <div class="dl-step"><strong>3</strong><span>Confirm <b>Install</b> to launch PaperChess in its own app window!</span></div>
        `;
      } else {
        box.innerHTML = `
          <div class="dl-step"><strong>1</strong><span>Open <b>paperchess.onrender.com</b> in <b>Chrome</b> on your Android phone.</span></div>
          <div class="dl-step"><strong>2</strong><span>Tap the <b>⋮</b> menu in the top-right corner.</span></div>
          <div class="dl-step"><strong>3</strong><span>Tap <b>Install app</b> or <b>Add to Home screen</b> — done!</span></div>
        `;
      }
    }

    async function triggerInstall(fallbackMode = "android") {
      if (deferredPrompt) {
        try {
          deferredPrompt.prompt();
          const res = await deferredPrompt.userChoice;
          if (res?.outcome === "accepted") {
            const msg = document.getElementById("dlInstallMsg");
            if (msg) msg.textContent = "✓ Installing PaperChess…";
            deferredPrompt = null;
            return;
          }
        } catch {}
      }
      showSteps(fallbackMode);
      const msg = document.getElementById("dlInstallMsg");
      if (msg) msg.textContent = "Follow the 3 quick steps below to add PaperChess to your home screen!";
    }

    function wireOnce() {
      if (wired) return;
      wired = true;
      document.getElementById("btnInstallAndroid")?.addEventListener("click", () => triggerInstall("android"));
      document.getElementById("btnDlAndroidCard")?.addEventListener("click", () => triggerInstall("android"));
      document.getElementById("btnDlDesktopCard")?.addEventListener("click", () => triggerInstall("desktop"));
      document.getElementById("btnDlIosCard")?.addEventListener("click", () => showSteps("ios"));
      document.getElementById("btnShowInstallSteps")?.addEventListener("click", () => {
        const box = document.getElementById("dlInstallSteps");
        if (!box) return;
        if (box.style.display === "none") showSteps("android");
        else box.style.display = "none";
      });
    }

    function render() {
      wireOnce();
      refreshBoard();
    }

    return { render, refreshBoard };
  })();
  window.DownloadApp = DownloadApp;

  // ── Season 6.2: Chess Mini Games (Coord Rush · Light/Dark · Knight's Tour · Piece Catch) ──
  const MiniGamesApp = (() => {
    const STORE = "paperchess_minigames_v1";
    const FILES = "abcdefgh";
    let best = { coord: 0, colour: 0, knight: 1, catch: 0 };
    try {
      const s = JSON.parse(localStorage.getItem(STORE) || "null");
      if (s && typeof s === "object") best = { ...best, ...s };
    } catch {}
    const saveBest = () => { try { localStorage.setItem(STORE, JSON.stringify(best)); } catch {} };
    let wired = false;

    const sqName = (r, c) => FILES[c] + (8 - r);
    const randSq = () => [Math.floor(Math.random() * 8), Math.floor(Math.random() * 8)];
    const isLightSq = (r, c) => (r + c) % 2 === 0;

    // 1. Coordinate Rush
    let coord = { target: [4, 4], score: 0, streak: 0, time: 30, running: false, chill: false, labels: true, flipped: false, timer: null };
    function pickCoordTarget() {
      let nr, nc;
      do { [nr, nc] = randSq(); } while (nr === coord.target[0] && nc === coord.target[1]);
      coord.target = [nr, nc];
      const el = document.getElementById("mgCoordTarget");
      if (el) el.textContent = sqName(nr, nc);
    }
    function renderCoordStats() {
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = String(v); };
      set("mgCoordScore", coord.score);
      set("mgCoordStreak", `${coord.streak} 🔥`);
      set("mgCoordTime", coord.chill ? "∞" : `${coord.time}s`);
      set("mgCoordBest", best.coord);
    }
    function renderCoordBoard() {
      const el = document.getElementById("mgCoordBoard");
      if (!el) return;
      const html = [];
      for (let vr = 0; vr < 8; vr++) for (let vc = 0; vc < 8; vc++) {
        const r = coord.flipped ? 7 - vr : vr;
        const c = coord.flipped ? 7 - vc : vc;
        const lbl = coord.labels ? `<span class="mg-sq-lbl">${sqName(r, c)}</span>` : "";
        html.push(`<div class="home-mini-sq ${isLightSq(r, c) ? "l" : "d"}" data-mgcr="${r}" data-mgcc="${c}">${lbl}</div>`);
      }
      el.innerHTML = html.join("");
      if (!window.__mgCoordAnn) window.__mgCoordAnn = { arrows: new Map(), highlights: new Map(), drag: null };
      bindMgBoardAnn(el, "mgCoordArrowSvg", window.__mgCoordAnn, () => !!coord.flipped);
      el.querySelectorAll("[data-mgcr]").forEach(sq => {
        sq.addEventListener("click", () => {
          const r = Number(sq.dataset.mgcr), c = Number(sq.dataset.mgcc);
          const msg = document.getElementById("mgCoordMsg");
          if (r === coord.target[0] && c === coord.target[1]) {
            coord.score++; coord.streak++;
            if (coord.score > best.coord) { best.coord = coord.score; saveBest(); }
            try { Sound.move(); } catch {}
            sq.classList.add("mg-flash-ok");
            if (msg) { msg.className = "mg-feedback ok"; msg.textContent = `✓ Nice! ${sqName(r, c)}!`; }
            pickCoordTarget();
          } else {
            coord.streak = 0;
            try { Sound.badge("blunder"); } catch {}
            sq.classList.add("mg-flash-bad");
            if (msg) { msg.className = "mg-feedback bad"; msg.textContent = `That was ${sqName(r, c)} — find ${sqName(coord.target[0], coord.target[1])}!`; }
          }
          setTimeout(() => sq.classList.remove("mg-flash-ok", "mg-flash-bad"), 220);
          renderCoordStats();
        });
      });
    }
    function startCoord(chill = false) {
      clearInterval(coord.timer);
      coord.score = 0; coord.streak = 0; coord.time = 30; coord.chill = chill; coord.running = !chill;
      pickCoordTarget();
      renderCoordStats();
      if (!chill) {
        coord.timer = setInterval(() => {
          coord.time--;
          renderCoordStats();
          if (coord.time <= 0) {
            clearInterval(coord.timer); coord.running = false;
            const msg = document.getElementById("mgCoordMsg");
            if (msg) { msg.className = "mg-feedback ok"; msg.textContent = `Time's up! Final score: ${coord.score}!`; }
            try { Sound.badge("great"); } catch {}
          }
        }, 1000);
      }
    }

    // 2. Light or Dark Square Colour Quiz
    let col = { target: [3, 3], score: 0, streak: 0 };
    function pickColTarget() {
      col.target = randSq();
      const el = document.getElementById("mgColTarget");
      if (el) el.textContent = sqName(col.target[0], col.target[1]);
    }
    function renderColStats() {
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = String(v); };
      set("mgColScore", col.score);
      set("mgColStreak", `${col.streak} 🔥`);
      set("mgColBest", best.colour);
    }
    function guessCol(guessLight) {
      const actual = isLightSq(col.target[0], col.target[1]);
      const name = sqName(col.target[0], col.target[1]);
      const msg = document.getElementById("mgColMsg");
      if (guessLight === actual) {
        col.score++; col.streak++;
        if (col.score > best.colour) { best.colour = col.score; saveBest(); }
        try { Sound.move(); } catch {}
        if (msg) { msg.className = "mg-feedback ok"; msg.textContent = `✓ Yes! ${name} is ${actual ? "Light" : "Dark"}!`; }
      } else {
        col.streak = 0;
        try { Sound.badge("blunder"); } catch {}
        if (msg) { msg.className = "mg-feedback bad"; msg.textContent = `✗ ${name} is actually ${actual ? "Light" : "Dark"}!`; }
      }
      pickColTarget();
      renderColStats();
    }

    function bindMgBoardAnn(boardEl, svgId, st, getFlipped) {
      const flipped = () => (typeof getFlipped === "function" ? !!getFlipped() : false);
      const rcVis = (r, c) => (flipped() ? [7 - r, 7 - c] : [r, c]);
      const paintHl = () => {
        boardEl.querySelectorAll(".home-mini-sq").forEach(sq => {
          const r = Number(sq.dataset.mgcr ?? sq.dataset.mgmr);
          const c = Number(sq.dataset.mgcc ?? sq.dataset.mgmc);
          const col = st.highlights.get(`${r},${c}`);
          sq.style.boxShadow = col ? `inset 0 0 0 999px ${(ANNOT_COLORS[col] || ANNOT_COLORS.amber).hl}` : "";
        });
      };
      const paintArr = () => {
        const svg = document.getElementById(svgId);
        if (!svg) return;
        const items = [];
        for (const a of st.arrows.values()) {
          const [fr, fc] = rcVis(a.fr, a.fc), [tr, tc] = rcVis(a.tr, a.tc);
          items.push(buildKtArrowSvg(fr, fc, tr, tc, a.color || "green", false));
        }
        if (st.drag && (st.drag.fr !== st.drag.tr || st.drag.fc !== st.drag.tc)) {
          const [fr, fc] = rcVis(st.drag.fr, st.drag.fc), [tr, tc] = rcVis(st.drag.tr, st.drag.tc);
          items.push(buildKtArrowSvg(fr, fc, tr, tc, st.drag.color, true));
        }
        svg.innerHTML = `<defs><filter id="${svgId}Shadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#000" flood-opacity="0.45"/></filter></defs><g filter="url(#${svgId}Shadow)">${items.join("")}</g>`;
      };
      boardEl.querySelectorAll(".home-mini-sq").forEach(sq => {
        const r = Number(sq.dataset.mgcr ?? sq.dataset.mgmr);
        const c = Number(sq.dataset.mgcc ?? sq.dataset.mgmc);
        sq.addEventListener("contextmenu", e => e.preventDefault());
        sq.addEventListener("mousedown", e => {
          if (e.button === 2) { st.drag = { fr: r, fc: c, tr: r, tc: c, color: getAnnotColor(e) }; paintArr(); }
        });
        sq.addEventListener("mouseenter", e => {
          if (st.drag && (e.buttons & 2)) { st.drag.tr = r; st.drag.tc = c; st.drag.color = getAnnotColor(e); paintArr(); }
        });
        sq.addEventListener("mouseup", e => {
          if (e.button !== 2 || !st.drag) return;
          const { fr, fc } = st.drag;
          const color = getAnnotColor(e);
          st.drag = null;
          if (fr === r && fc === c) {
            const k = `${r},${c}`;
            if (st.highlights.get(k) === color) st.highlights.delete(k);
            else st.highlights.set(k, color);
            paintHl();
          } else {
            const k = `${fr},${fc}-${r},${c}`;
            const prev = st.arrows.get(k);
            if (prev && prev.color === color) st.arrows.delete(k);
            else st.arrows.set(k, { fr, fc, tr: r, tc: c, color });
            paintArr();
          }
        });
      });
      paintHl();
      paintArr();
    }
    // 3. Knight's Tour (+ Full Board-Parity Right-Click Arrows & Highlights!)
    const KNIGHT_DIRS = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
    let kt = { path: [[4, 4]], arrows: new Map(), highlights: new Map(), drag: null };
    function buildKtArrowSvg(fr, fc, tr, tc, colorKey, isPreview = false) {
      const cVal = (ANNOT_COLORS[colorKey] || ANNOT_COLORS.green).arrow;
      const op = isPreview ? ` opacity="0.72"` : "";
      const dr = tr - fr, dc = tc - fc;
      const isKnight = (Math.abs(dr) === 2 && Math.abs(dc) === 1) || (Math.abs(dr) === 1 && Math.abs(dc) === 2);
      const shaftW = 19, headLen = 36, headHalfW = 25, startOffset = 28, tipBack = 8;
      const sx = fc * 100 + 50, sy = fr * 100 + 50;
      const tx = tc * 100 + 50, ty = tr * 100 + 50;
      if (isKnight) {
        const er = Math.abs(dr) === 2 ? tr : fr;
        const ec = Math.abs(dc) === 2 ? tc : fc;
        const ex = ec * 100 + 50, ey = er * 100 + 50;
        const u1x = Math.sign(ex - sx), u1y = Math.sign(ey - sy);
        const p1x = sx + u1x * startOffset, p1y = sy + u1y * startOffset;
        const u2x = Math.sign(tx - ex), u2y = Math.sign(ty - ey);
        const tipX = tx - u2x * tipBack, tipY = ty - u2y * tipBack;
        const baseX = tipX - u2x * headLen, baseY = tipY - u2y * headLen;
        const px = -u2y, py = u2x;
        return `<g${op}><polyline points="${p1x},${p1y} ${ex},${ey} ${baseX},${baseY}" fill="none" stroke="${cVal}" stroke-width="${shaftW}" stroke-linejoin="round" stroke-linecap="butt"/><polygon points="${tipX},${tipY} ${baseX + px * headHalfW},${baseY + py * headHalfW} ${baseX - px * headHalfW},${baseY - py * headHalfW}" fill="${cVal}"/></g>`;
      }
      const dx = tx - sx, dy = ty - sy;
      const len = Math.hypot(dx, dy);
      if (len < 10) return "";
      const ux = dx / len, uy = dy / len;
      const p1x = sx + ux * startOffset, p1y = sy + uy * startOffset;
      const tipX = tx - ux * tipBack, tipY = ty - uy * tipBack;
      const baseX = tipX - ux * headLen, baseY = tipY - uy * headLen;
      const px = -uy, py = ux;
      return `<g${op}><line x1="${p1x}" y1="${p1y}" x2="${baseX}" y2="${baseY}" stroke="${cVal}" stroke-width="${shaftW}" stroke-linecap="butt"/><polygon points="${tipX},${tipY} ${baseX + px * headHalfW},${baseY + py * headHalfW} ${baseX - px * headHalfW},${baseY - py * headHalfW}" fill="${cVal}"/></g>`;
    }
    function renderKtArrows() {
      const svg = document.getElementById("mgKtArrowSvg");
      if (!svg) return;
      const items = [];
      for (const { fr, fc, tr, tc, color } of kt.arrows.values()) {
        items.push(buildKtArrowSvg(fr, fc, tr, tc, color || "green", false));
      }
      if (kt.drag && (kt.drag.fr !== kt.drag.tr || kt.drag.fc !== kt.drag.tc)) {
        items.push(buildKtArrowSvg(kt.drag.fr, kt.drag.fc, kt.drag.tr, kt.drag.tc, kt.drag.color, true));
      }
      svg.innerHTML = `<defs><filter id="mgKtArrShadow" x="-15%" y="-15%" width="130%" height="130%"><feDropShadow dx="0" dy="2" stdDeviation="2.4" flood-color="#000" flood-opacity="0.45"/></filter></defs><g filter="url(#mgKtArrShadow)">${items.join("")}</g>`;
    }
    function ktLegal(r, c) {
      const visited = new Set(kt.path.map(([pr, pc]) => `${pr},${pc}`));
      return KNIGHT_DIRS.map(([dr, dc]) => [r + dr, c + dc])
        .filter(([nr, nc]) => nr >= 0 && nr < 8 && nc >= 0 && nc < 8 && !visited.has(`${nr},${nc}`));
    }
    function renderKnightBoard() {
      const el = document.getElementById("mgKnightBoard");
      if (!el) return;
      const [cr, cc] = kt.path[kt.path.length - 1];
      const legal = ktLegal(cr, cc);
      const legalSet = new Set(legal.map(([r, c]) => `${r},${c}`));
      const visitMap = new Map(kt.path.map(([r, c], i) => [`${r},${c}`, i + 1]));
      const html = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const key = `${r},${c}`;
        const vNum = visitMap.get(key);
        const isCur = r === cr && c === cc;
        const isLeg = legalSet.has(key);
        const hlColor = kt.highlights.get(key);
        const hlStyle = hlColor ? ` style="box-shadow:inset 0 0 0 999px ${(ANNOT_COLORS[hlColor] || ANNOT_COLORS.amber).hl}"` : "";
        let inner = "";
        if (isCur) inner = pieceSvg("N");
        else if (isLeg) inner = `<span class="mg-dot"></span>`;
        const numBadge = vNum ? `<span class="mg-sq-num">${vNum}</span>` : "";
        html.push(`<div class="home-mini-sq ${isLightSq(r, c) ? "l" : "d"}${vNum && !isCur ? " mg-sq-visited" : ""}" data-mgkr="${r}" data-mgkc="${c}"${hlStyle}>${numBadge}${inner}</div>`);
      }
      el.innerHTML = html.join("");
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = String(v); };
      set("mgKtCount", `${kt.path.length} / 64`);
      set("mgKtMoves", legal.length);
      set("mgKtBest", best.knight);
      const msg = document.getElementById("mgKtMsg");
      if (msg) {
        if (kt.path.length === 64) { msg.className = "mg-feedback ok"; msg.textContent = "👑 FULL 64-SQUARE KNIGHT'S TOUR!! LEGENDARY!"; }
        else if (!legal.length) { msg.className = "mg-feedback bad"; msg.textContent = `No jumps left at ${kt.path.length} squares — hit Undo or New Tour!`; }
        else { msg.className = "mg-feedback"; msg.textContent = "Tap a green dot to jump · Right-click drag to draw arrows!"; }
      }
      el.querySelectorAll("[data-mgkr]").forEach(sq => {
        const r = Number(sq.dataset.mgkr), c = Number(sq.dataset.mgkc);
        sq.addEventListener("contextmenu", e => e.preventDefault());
        sq.addEventListener("mousedown", e => {
          if (e.button === 2) {
            kt.drag = { fr: r, fc: c, tr: r, tc: c, color: getAnnotColor(e) };
            renderKtArrows();
          }
        });
        sq.addEventListener("mouseenter", e => {
          if (kt.drag && (e.buttons & 2)) {
            kt.drag.tr = r;
            kt.drag.tc = c;
            kt.drag.color = getAnnotColor(e);
            renderKtArrows();
          }
        });
        sq.addEventListener("mouseup", e => {
          if (e.button !== 2 || !kt.drag) return;
          const { fr, fc } = kt.drag;
          const color = getAnnotColor(e);
          kt.drag = null;
          if (fr === r && fc === c) {
            const k = `${r},${c}`;
            if (kt.highlights.get(k) === color) kt.highlights.delete(k);
            else kt.highlights.set(k, color);
            renderKnightBoard();
          } else {
            const k = `${fr},${fc}-${r},${c}`;
            const prev = kt.arrows.get(k);
            if (prev && prev.color === color) kt.arrows.delete(k);
            else kt.arrows.set(k, { fr, fc, tr: r, tc: c, color });
            renderKtArrows();
          }
        });
        sq.addEventListener("click", () => {
          if (!legalSet.has(`${r},${c}`)) return;
          kt.path.push([r, c]);
          if (kt.path.length > best.knight) { best.knight = kt.path.length; saveBest(); }
          try { Sound.move(); } catch {}
          renderKnightBoard();
        });
      });
      renderKtArrows();
    }

    // 4. Piece Catch (Kids' Mode!)
    let mc = { piece: "Q", pos: [4, 3], star: [1, 6], score: 0, time: 30, chill: true, timer: null };
    function canReach(piece, r1, c1, r2, c2) {
      if (r1 === r2 && c1 === c2) return false;
      const dr = Math.abs(r2 - r1), dc = Math.abs(c2 - c1);
      if (piece === "R") return r1 === r2 || c1 === c2;
      if (piece === "B") return dr === dc;
      if (piece === "Q") return r1 === r2 || c1 === c2 || dr === dc;
      if (piece === "N") return (dr === 2 && dc === 1) || (dr === 1 && dc === 2);
      return false;
    }
    function spawnStar() {
      const [pr, pc] = mc.pos;
      const reachable = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        if (canReach(mc.piece, pr, pc, r, c)) reachable.push([r, c]);
      }
      mc.star = reachable.length ? reachable[Math.floor(Math.random() * reachable.length)] : randSq();
    }
    function renderCatchStats() {
      const set = (id, v) => { const e = document.getElementById(id); if (e) e.textContent = String(v); };
      set("mgCatchScore", `${mc.score} ⭐`);
      set("mgCatchTime", mc.chill ? "∞" : `${mc.time}s`);
      set("mgCatchBest", best.catch);
    }
    function renderCatchBoard() {
      const el = document.getElementById("mgCatchBoard");
      if (!el) return;
      const [pr, pc] = mc.pos;
      const [sr, sc] = mc.star;
      const html = [];
      for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
        const isPiece = r === pr && c === pc;
        const isStar = r === sr && c === sc;
        const reach = canReach(mc.piece, pr, pc, r, c);
        let inner = "";
        if (isPiece) inner = pieceSvg(mc.piece);
        else if (isStar) inner = `<span class="mg-star">⭐</span>`;
        else if (reach) inner = `<span class="mg-dot"></span>`;
        html.push(`<div class="home-mini-sq ${isLightSq(r, c) ? "l" : "d"}" data-mgmr="${r}" data-mgmc="${c}">${inner}</div>`);
      }
      el.innerHTML = html.join("");
      if (!window.__mgCatchAnn) window.__mgCatchAnn = { arrows: new Map(), highlights: new Map(), drag: null };
      bindMgBoardAnn(el, "mgCatchArrowSvg", window.__mgCatchAnn, () => false);
      el.querySelectorAll("[data-mgmr]").forEach(sq => {
        sq.addEventListener("click", () => {
          const r = Number(sq.dataset.mgmr), c = Number(sq.dataset.mgmc);
          if (!canReach(mc.piece, mc.pos[0], mc.pos[1], r, c)) return;
          mc.pos = [r, c];
          if (r === mc.star[0] && c === mc.star[1]) {
            mc.score++;
            if (mc.score > best.catch) { best.catch = mc.score; saveBest(); }
            try { Sound.badge("great"); } catch {}
            spawnStar();
            const msg = document.getElementById("mgCatchMsg");
            if (msg) { msg.className = "mg-feedback ok"; msg.textContent = `⭐ Awesome catch! ${mc.score} stars!`; }
          } else {
            try { Sound.move(); } catch {}
          }
          renderCatchStats();
          renderCatchBoard();
        });
      });
    }
    function startCatch(chill = false) {
      clearInterval(mc.timer);
      mc.score = 0; mc.time = 30; mc.chill = chill;
      mc.pos = randSq(); spawnStar();
      renderCatchStats(); renderCatchBoard();
      if (!chill) {
        mc.timer = setInterval(() => {
          mc.time--;
          renderCatchStats();
          if (mc.time <= 0) {
            clearInterval(mc.timer);
            const msg = document.getElementById("mgCatchMsg");
            if (msg) { msg.className = "mg-feedback ok"; msg.textContent = `Time's up! You caught ${mc.score} ⭐ stars!`; }
            try { Sound.badge("brilliant"); } catch {}
          }
        }, 1000);
      }
    }

    function wireOnce() {
      if (wired) return;
      wired = true;
      document.querySelectorAll("#mgTabs [data-mg]").forEach(btn => {
        btn.addEventListener("click", () => {
          const id = btn.dataset.mg;
          document.querySelectorAll("#mgTabs [data-mg]").forEach(b => b.classList.toggle("active", b === btn));
          document.querySelectorAll(".mg-pane").forEach(p => { p.style.display = p.id === `mgPane-${id}` ? "block" : "none"; });
          if (id === "coords") { renderCoordBoard(); renderCoordStats(); }
          if (id === "colour") { pickColTarget(); renderColStats(); }
          if (id === "knight") renderKnightBoard();
          if (id === "catch") { spawnStar(); renderCatchStats(); renderCatchBoard(); }
        });
      });
      document.getElementById("mgCoordStart")?.addEventListener("click", () => startCoord(false));
      document.getElementById("mgCoordChill")?.addEventListener("click", () => startCoord(true));
      document.getElementById("mgCoordLabels")?.addEventListener("click", e => {
        coord.labels = !coord.labels;
        e.currentTarget.classList.toggle("active", coord.labels);
        e.currentTarget.textContent = `Labels: ${coord.labels ? "ON" : "OFF"}`;
        renderCoordBoard();
      });
      document.getElementById("mgCoordFlip")?.addEventListener("click", e => {
        coord.flipped = !coord.flipped;
        e.currentTarget.classList.toggle("active", coord.flipped);
        e.currentTarget.textContent = coord.flipped ? "⇅ Black View" : "⇅ White View";
        renderCoordBoard();
      });
      document.getElementById("mgColLight")?.addEventListener("click", () => guessCol(true));
      document.getElementById("mgColDark")?.addEventListener("click", () => guessCol(false));
      document.getElementById("mgKtNew")?.addEventListener("click", () => { kt.path = [randSq()]; kt.arrows.clear(); kt.highlights.clear(); renderKnightBoard(); });
      document.getElementById("mgKtUndo")?.addEventListener("click", () => { if (kt.path.length > 1) { kt.path.pop(); renderKnightBoard(); } });
      document.querySelectorAll("#mgCatchPieces [data-mcp]").forEach(btn => {
        btn.addEventListener("click", () => {
          mc.piece = btn.dataset.mcp;
          document.querySelectorAll("#mgCatchPieces [data-mcp]").forEach(b => b.classList.toggle("active", b === btn));
          spawnStar(); renderCatchBoard();
        });
      });
      document.getElementById("mgCatchStart")?.addEventListener("click", () => startCatch(false));
      document.getElementById("mgCatchChill")?.addEventListener("click", () => startCatch(true));
    }

    function render() {
      wireOnce();
      pickCoordTarget(); renderCoordStats(); renderCoordBoard();
      pickColTarget(); renderColStats();
      renderKnightBoard();
      renderCatchStats(); renderCatchBoard();
    }

    return { render };
  })();
  window.MiniGamesApp = MiniGamesApp;

  // ── Season 6.2: Live Lichess / Masters Opening Explorer (Millions of Games, $0.00!) ──
  const OpeningExplorer = (() => {
    let db = "masters"; // "masters" | "lichess"
    let lastFen = "";
    let timer = null;
    const cache = new Map(); // `${db}|${fen}` -> data

    const fmtN = n => n >= 1e6 ? `${(n / 1e6).toFixed(1)}M` : (n >= 1e3 ? `${(n / 1e3).toFixed(n >= 1e4 ? 0 : 1)}k` : String(n));

    function renderData(data) {
      const body = document.getElementById("explorerBody");
      const cnt = document.getElementById("explorerCount");
      if (!body) return;
      const tot = (data.white || 0) + (data.draws || 0) + (data.black || 0);
      if (cnt) cnt.textContent = tot ? `· ${fmtN(tot)} games` : "";
      const moves = (data.moves || []).slice(0, 6);
      if (!moves.length) {
        body.innerHTML = `<div class="pv-empty">Out of ${db === "masters" ? "master" : "Lichess"} book — check our 500 local games in Chess Hub!</div>`;
        return;
      }
      body.innerHTML = moves.map(m => {
        const g = (m.white || 0) + (m.draws || 0) + (m.black || 0);
        const wp = g ? (m.white / g) * 100 : 0;
        const dp = g ? (m.draws / g) * 100 : 0;
        const bp = g ? (m.black / g) * 100 : 0;
        return `
          <div class="exp-row" title="White ${wp.toFixed(0)}% · Draw ${dp.toFixed(0)}% · Black ${bp.toFixed(0)}%">
            <span class="exp-san">${m.san}</span>
            <span class="exp-games">${fmtN(g)}</span>
            <div class="exp-bar">
              <span class="exp-w" style="width:${wp.toFixed(1)}%"></span>
              <span class="exp-d" style="width:${dp.toFixed(1)}%"></span>
              <span class="exp-b" style="width:${bp.toFixed(1)}%"></span>
            </div>
          </div>
        `;
      }).join("");
    }

    async function fetchExplorer(fen) {
      const body = document.getElementById("explorerBody");
      if (!body) return;
      if (window.NetStatus?.isOffline?.()) {
        const cnt = document.getElementById("explorerCount");
        if (cnt) cnt.textContent = "· Offline";
        body.innerHTML = `<div class="pv-empty">Offline — using local 500 Historic Games &amp; 351 Opening Lines.</div>`;
        return;
      }
      const key = `${db}|${fen}`;
      if (cache.has(key)) { renderData(cache.get(key)); return; }
      body.innerHTML = `<div class="pv-empty">Loading ${db === "masters" ? "Masters" : "Lichess"} database…</div>`;
      try {
        const base = db === "masters" ? "https://explorer.lichess.ovh/masters" : "https://explorer.lichess.ovh/lichess";
        const res = await fetch(`${base}?fen=${encodeURIComponent(fen)}&moves=6&topGames=0`);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        cache.set(key, data);
        if (lastFen === fen) renderData(data);
      } catch {
        body.innerHTML = `<div class="pv-empty">Explorer unavailable right now — local 500-game book active!</div>`;
      }
    }

    function update(fen) {
      if (!fen) return;
      lastFen = fen;
      clearTimeout(timer);
      timer = setTimeout(() => fetchExplorer(fen), 180);
    }

    document.querySelectorAll("[data-expdb]").forEach(btn => {
      btn.addEventListener("click", () => {
        db = btn.dataset.expdb || "masters";
        document.querySelectorAll("[data-expdb]").forEach(b => b.classList.toggle("active", b === btn));
        if (lastFen) fetchExplorer(lastFen);
      });
    });

    return { update };
  })();
  window.OpeningExplorer = OpeningExplorer;

  // ── Season 6.1: Live Internet Status Monitor & Offline Feature Lock ──
  const NetStatus = (() => {
    const LOCKED_IDS = new Set([
      "btnQuickMatch", "btnCreateRoom", "btnJoinRoom", "homeBtnPlayOnline", "homeBtnFriend",
      "homeBtnRefreshGames", "homeBtnConnectExt", "homeBtnStartGame", "btnShareLink",
      "btnSaveAnalysis", "btnBugSubmit", "btnLinkChesscom", "btnLinkLichess"
    ]);
    let offline = !navigator.onLine;
    let checking = false;

    function applyState(nextOffline, silent = false) {
      const changed = nextOffline !== offline;
      offline = nextOffline;
      document.body.classList.toggle("is-offline", offline);
      const banner = document.getElementById("offlineBanner");
      if (banner) banner.style.display = offline ? "flex" : "none";
      const onTxt = document.getElementById("onlineStatusTxt");
      if (onTxt && offline) onTxt.textContent = "Offline — Online play paused";
      LOCKED_IDS.forEach(id => {
        const el = document.getElementById(id);
        if (!el) return;
        if (offline) {
          if (!el.dataset.prevTitle && el.title) el.dataset.prevTitle = el.title;
          el.title = "Requires internet connection";
          el.setAttribute("aria-disabled", "true");
        } else {
          if (el.dataset.prevTitle) { el.title = el.dataset.prevTitle; delete el.dataset.prevTitle; }
          else el.removeAttribute("title");
          el.removeAttribute("aria-disabled");
        }
      });
      const inp = document.getElementById("joinRoomInput");
      if (inp) inp.disabled = offline;
      if (changed && !silent) {
        if (offline) showGlobalToast?.("You're offline — online features are locked.", "err");
        else {
          showGlobalToast?.("Back online! All features unlocked.", "ok");
          if (typeof AuthApp !== "undefined") AuthApp.refreshMe?.();
          window.HomeApp?.refreshGames?.();
        }
      }
    }

    async function probe(silent = true) {
      if (checking) return;
      if (!navigator.onLine) { applyState(true, silent); return; }
      checking = true;
      try {
        const ctrl = new AbortController();
        const t = setTimeout(() => ctrl.abort(), 3500);
        // /api/ is never cached by sw.js, so this tests real server reachability!
        await fetch("/api/auth/me", { method: "GET", cache: "no-store", signal: ctrl.signal, credentials: "same-origin" });
        clearTimeout(t);
        applyState(false, silent);
      } catch {
        applyState(true, silent);
      } finally {
        checking = false;
      }
    }

    // Intercept clicks on locked online-only controls cleanly in capture phase
    document.addEventListener("click", e => {
      if (!offline) return;
      const btn = e.target?.closest?.("button, a");
      if (!btn) return;
      const isOnlineTab = btn.dataset?.playmode === "online";
      if (!LOCKED_IDS.has(btn.id) && !isOnlineTab) return;
      e.preventDefault();
      e.stopPropagation();
      showGlobalToast?.("📡 You're offline — reconnect to use online features.", "err");
    }, true);

    document.getElementById("btnRetryOnline")?.addEventListener("click", async () => {
      const btn = document.getElementById("btnRetryOnline");
      if (btn) { btn.disabled = true; btn.textContent = "Checking…"; }
      await probe(false);
      if (btn) { btn.disabled = false; btn.textContent = "Retry"; }
    });

    window.addEventListener("offline", () => applyState(true, false));
    window.addEventListener("online", () => probe(false));
    document.addEventListener("visibilitychange", () => { if (!document.hidden) probe(true); });

    applyState(offline, true);
    setTimeout(() => probe(true), 1200);
    return { isOffline: () => offline, checkNow: () => probe(false) };
  })();
  window.NetStatus = NetStatus;

  /* ── Parental Controls (PIN-Protected · 100% Offline localStorage) ── */
  const ParentalControls = (() => {
    const KEY = "paperchess_parental_v1";
    const USAGE_KEY = "paperchess_parental_usage_v1";
    const DEFAULTS = { enabled: false, pinHash: "", noChat: true, noOnline: false, kidCoach: true, dailyLimitMin: 0 };
    let cfg = { ...DEFAULTS };
    let sessionUnlocked = false;
    let tickTimer = null;

    function hashPin(pin) {
      const s = "pc_pin_v1:" + String(pin || "").trim();
      let h = 2166136261;
      for (let i = 0; i < s.length; i++) {
        h ^= s.charCodeAt(i);
        h = Math.imul(h, 16777619);
      }
      return (h >>> 0).toString(16);
    }
    function todayStr() {
      const d = new Date();
      return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    }
    function loadCfg() {
      try {
        const raw = JSON.parse(localStorage.getItem(KEY) || "null");
        if (raw && typeof raw === "object") cfg = { ...DEFAULTS, ...raw };
      } catch {}
    }
    function saveCfg() {
      try { localStorage.setItem(KEY, JSON.stringify(cfg)); } catch {}
    }
    function loadUsage() {
      const t = todayStr();
      try {
        const raw = JSON.parse(localStorage.getItem(USAGE_KEY) || "null");
        if (raw && raw.date === t) return { date: t, seconds: Number(raw.seconds) || 0, bonusMin: Number(raw.bonusMin) || 0 };
      } catch {}
      return { date: t, seconds: 0, bonusMin: 0 };
    }
    function saveUsage(u) {
      try { localStorage.setItem(USAGE_KEY, JSON.stringify(u)); } catch {}
    }
    function isLocked() {
      return !!(cfg.enabled && cfg.pinHash && !sessionUnlocked);
    }
    function enforceBody() {
      const on = !!cfg.enabled;
      document.body.classList.toggle("pc-no-chat", on && !!cfg.noChat);
      document.body.classList.toggle("pc-no-online", on && !!cfg.noOnline);
      document.body.classList.toggle("pc-kid-coach", on && !!cfg.kidCoach);
      if (on && cfg.kidCoach && activeCoachId !== "paper") {
        activeCoachId = "paper";
        try { localStorage.setItem(COACH_KEY, "paper"); } catch {}
        try {
          const mv = (typeof game !== "undefined" && game && currentPly > 0) ? game.moves[currentPly - 1] : null;
          if (typeof updateCoachUI === "function") updateCoachUI(mv);
          if (typeof LearnApp !== "undefined") LearnApp.syncCoachHeader?.();
        } catch {}
      }
      if (on && cfg.noOnline) {
        try {
          const onlineBtn = document.querySelector('[data-playmode="online"]');
          if (onlineBtn?.classList.contains("active")) {
            document.querySelector('[data-playmode="bots"]')?.click();
          }
        } catch {}
      }
    }
    function checkTimeLimit() {
      const overlay = document.getElementById("pcTimeLockOverlay");
      const lbl = document.getElementById("pcTimeLeftLbl");
      if (!cfg.enabled || !cfg.dailyLimitMin) {
        if (overlay) overlay.style.display = "none";
        if (lbl) lbl.textContent = "No daily limit";
        return;
      }
      const u = loadUsage();
      const totalAllowedSec = (Number(cfg.dailyLimitMin) + u.bonusMin) * 60;
      const remSec = Math.max(0, totalAllowedSec - u.seconds);
      const remMin = Math.ceil(remSec / 60);
      if (lbl) lbl.textContent = remSec > 0 ? `${remMin} min left today` : "Daily limit reached";
      if (overlay) overlay.style.display = remSec <= 0 ? "flex" : "none";
    }
    function renderUI() {
      const badge = document.getElementById("pcStatusBadge");
      const enEl = document.getElementById("pcEnabled");
      const pinRow = document.getElementById("pcPinRow");
      const pinStatus = document.getElementById("pcPinStatus");
      const pinClear = document.getElementById("pcPinClearBtn");
      const opts = document.getElementById("pcOptionsWrap");
      const lockNotice = document.getElementById("pcLockNotice");
      const locked = isLocked();

      if (badge) {
        badge.textContent = cfg.enabled ? "ON" : "OFF";
        badge.className = "utag " + (cfg.enabled ? "green" : "");
      }
      if (enEl) { enEl.checked = !!cfg.enabled; enEl.disabled = locked; }
      if (pinRow) pinRow.style.display = locked ? "none" : "flex";
      if (pinStatus) pinStatus.textContent = cfg.pinHash ? "PIN protection active" : "No PIN set yet";
      if (pinClear) pinClear.style.display = cfg.pinHash ? "inline-flex" : "none";
      if (opts) opts.style.display = (cfg.enabled && !locked) ? "block" : "none";
      if (lockNotice) lockNotice.style.display = locked ? "block" : "none";

      const setChk = (id, v) => { const e = document.getElementById(id); if (e) { e.checked = !!v; e.disabled = locked; } };
      setChk("pcNoChat", cfg.noChat);
      setChk("pcNoOnline", cfg.noOnline);
      setChk("pcKidCoach", cfg.kidCoach);
      const lim = document.getElementById("pcDailyLimit");
      if (lim) { lim.value = String(cfg.dailyLimitMin || 0); lim.disabled = locked; }
      enforceBody();
      checkTimeLimit();
    }
    function init() {
      loadCfg();
      renderUI();

      document.getElementById("pcEnabled")?.addEventListener("change", e => {
        if (isLocked()) { e.target.checked = !!cfg.enabled; return; }
        cfg.enabled = !!e.target.checked;
        if (cfg.enabled && cfg.pinHash) sessionUnlocked = true;
        saveCfg();
        renderUI();
      });
      document.getElementById("pcPinSaveBtn")?.addEventListener("click", () => {
        if (isLocked()) return;
        const inp = document.getElementById("pcPinInput");
        const val = String(inp?.value || "").replace(/\D/g, "");
        if (val.length !== 4) {
          if (typeof showSettingsToast === "function") showSettingsToast("Enter a 4-digit PIN first!");
          return;
        }
        cfg.pinHash = hashPin(val);
        sessionUnlocked = true;
        saveCfg();
        if (inp) inp.value = "";
        renderUI();
        if (typeof showSettingsToast === "function") showSettingsToast("Parent PIN saved!");
      });
      document.getElementById("pcPinClearBtn")?.addEventListener("click", () => {
        if (isLocked()) return;
        cfg.pinHash = "";
        sessionUnlocked = false;
        saveCfg();
        renderUI();
        if (typeof showSettingsToast === "function") showSettingsToast("Parent PIN removed.");
      });
      document.getElementById("pcNoChat")?.addEventListener("change", e => {
        if (isLocked()) { e.target.checked = !!cfg.noChat; return; }
        cfg.noChat = !!e.target.checked; saveCfg(); enforceBody();
      });
      document.getElementById("pcNoOnline")?.addEventListener("change", e => {
        if (isLocked()) { e.target.checked = !!cfg.noOnline; return; }
        cfg.noOnline = !!e.target.checked; saveCfg(); enforceBody();
      });
      document.getElementById("pcKidCoach")?.addEventListener("change", e => {
        if (isLocked()) { e.target.checked = !!cfg.kidCoach; return; }
        cfg.kidCoach = !!e.target.checked; saveCfg(); enforceBody();
      });
      document.getElementById("pcDailyLimit")?.addEventListener("change", e => {
        if (isLocked()) { e.target.value = String(cfg.dailyLimitMin || 0); return; }
        cfg.dailyLimitMin = Number(e.target.value) || 0; saveCfg(); checkTimeLimit();
      });
      document.getElementById("pcUnlockBtn")?.addEventListener("click", () => {
        const inp = document.getElementById("pcUnlockPinInput");
        const err = document.getElementById("pcUnlockErr");
        const val = String(inp?.value || "").trim();
        if (hashPin(val) === cfg.pinHash) {
          sessionUnlocked = true;
          if (err) err.textContent = "";
          if (inp) inp.value = "";
          renderUI();
        } else {
          if (err) err.textContent = "Wrong PIN.";
        }
      });
      document.getElementById("pcOverlayUnlockBtn")?.addEventListener("click", () => {
        const inp = document.getElementById("pcOverlayPinInput");
        const err = document.getElementById("pcOverlayErr");
        const val = String(inp?.value || "").trim();
        if (!cfg.pinHash || hashPin(val) === cfg.pinHash) {
          const u = loadUsage();
          u.bonusMin += 30;
          saveUsage(u);
          if (err) err.textContent = "";
          if (inp) inp.value = "";
          checkTimeLimit();
        } else {
          if (err) err.textContent = "Wrong PIN.";
        }
      });

      if (tickTimer) clearInterval(tickTimer);
      tickTimer = setInterval(() => {
        if (!cfg.enabled || !cfg.dailyLimitMin) return;
        if (document.visibilityState === "hidden") return;
        const u = loadUsage();
        u.seconds += 15;
        saveUsage(u);
        checkTimeLimit();
      }, 15000);
    }
    return {
      init,
      isNoChat: () => !!(cfg.enabled && cfg.noChat),
      isNoOnline: () => !!(cfg.enabled && cfg.noOnline),
      isKidCoach: () => !!(cfg.enabled && cfg.kidCoach),
      renderUI
    };
  })();
  window.ParentalControls = ParentalControls;

  (async () => {
    try { ParentalControls.init(); } catch {}
    const params = new URLSearchParams(location.search);
    const sharedId = params.get("analysis");
    const joinCode = params.get("room");
    const profParam = params.get("profile");
    const routeView = getViewFromPath(location.pathname);

    // Handle 1-click PGN passed from the PaperChess browser extension (#ext_pgn=...)
    const extHash = String(location.hash || "");
    if (extHash.startsWith("#ext_pgn=")) {
      try {
        const extPgn = decodeURIComponent(extHash.slice("#ext_pgn=".length));
        if (extPgn.trim()) {
          switchView("analyze", { replace: true });
          const pgnEl = document.getElementById("pgnInput");
          if (pgnEl) pgnEl.value = extPgn;
          await loadAndAnalyze(extPgn, null);
          goToPly(0, false, false);
          HomeApp.render();
          return;
        }
      } catch {}
    }

    if (sharedId) {
      const ok = await SavedAnalyses.loadById(sharedId);
      if (ok) {
        switchView("analyze", { replace: true, preserveSearch: true });
        return;
      }
    }

    const startPage = routeView || getSavedStartPage();
    if (!joinCode && !profParam) {
      switchView(startPage, { replace: true, preserveSearch: !!location.search });
    }
    await loadAndAnalyze(PRESETS[0].pgn, PRESETS[0]);
    goToPly(0, false, false);
    if (joinCode && typeof BotsGame !== "undefined") {
      BotsGame.joinRoom(joinCode);
    } else if (profParam && typeof AuthApp !== "undefined") {
      AuthApp.openPublicProfile(profParam);
    }
    HomeApp.render();
  })();
})();
