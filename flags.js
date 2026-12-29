/* PaperChess Crisp Inline SVG Flags (Zero Emoji Flags!)
 * Loaded before i18n.js & app.js as window.PaperChessFlags.
 * Includes ALL 193 UN member states + 27 notable non-UN nations/territories/regions
 * + 3 Easter Egg flags: UN (Earth), CHESS (Chess World), MARS (Mars)!
 */
(() => {
  const esc = s => String(s || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  const wrap = (inner, title, code, w, h) => {
    const cid = `pcFc_${String(code).replace(/[^a-zA-Z0-9]/g, "")}`;
    const safeTitle = esc(title);
    return `<span class="pc-flag-wrap" title="${safeTitle}" aria-label="${safeTitle}"><svg class="pc-flag" width="${w}" height="${h}" viewBox="0 0 24 16" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safeTitle}"><title>${safeTitle}</title><clipPath id="${cid}"><rect width="24" height="16" rx="2.2"/></clipPath><g clip-path="url(#${cid})">${inner}</g><rect width="24" height="16" rx="2.2" fill="none" stroke="rgba(255,255,255,.22)" stroke-width=".6"/></svg></span>`;
  };

  // Compact geometric SVG flag builders (viewBox 0 0 24 16)
  const H2 = (a, b) => `<rect width="24" height="8" fill="${a}"/><rect y="8" width="24" height="8" fill="${b}"/>`;
  const V2 = (a, b, split = 12) => `<rect width="${split}" height="16" fill="${a}"/><rect x="${split}" width="${24 - split}" height="16" fill="${b}"/>`;
  const H3 = (a, b, c) => `<rect width="24" height="5.4" fill="${a}"/><rect y="5.4" width="24" height="5.3" fill="${b}"/><rect y="10.7" width="24" height="5.3" fill="${c}"/>`;
  const H3W = (a, b, c, h1, h2) => `<rect width="24" height="${h1}" fill="${a}"/><rect y="${h1}" width="24" height="${h2}" fill="${b}"/><rect y="${h1 + h2}" width="24" height="${16 - h1 - h2}" fill="${c}"/>`;
  const V3 = (a, b, c) => `<rect width="8" height="16" fill="${a}"/><rect x="8" width="8" height="16" fill="${b}"/><rect x="16" width="8" height="16" fill="${c}"/>`;
  const V3W = (a, b, c, w1, w2) => `<rect width="${w1}" height="16" fill="${a}"/><rect x="${w1}" width="${w2}" height="16" fill="${b}"/><rect x="${w1 + w2}" width="${24 - w1 - w2}" height="16" fill="${c}"/>`;
  const H5 = (cols) => cols.map((c, i) => `<rect y="${(i * 16 / 5).toFixed(2)}" width="24" height="${(16 / 5 + 0.1).toFixed(2)}" fill="${c}"/>`).join("");
  const STRIPES = (n, a, b) => Array.from({ length: n }, (_, i) => `<rect y="${(i * 16 / n).toFixed(2)}" width="24" height="${(16 / n + 0.08).toFixed(2)}" fill="${i % 2 === 0 ? a : b}"/>`).join("");
  const NORDIC = (bg, outer, inner) => `<rect width="24" height="16" fill="${bg}"/><path d="M8.5 0v16M0 8h24" stroke="${outer}" stroke-width="${inner ? 3.8 : 3}"${inner ? `/><path d="M8.5 0v16M0 8h24" stroke="${inner}" stroke-width="1.9"` : ""}/>`;
  const CROSS = (bg, fg, w = 3.2, fg2) => `<rect width="24" height="16" fill="${bg}"/><path d="M12 0v16M0 8h24" stroke="${fg}" stroke-width="${w}"/>${fg2 ? `<path d="M12 0v16M0 8h24" stroke="${fg2}" stroke-width="${w * 0.55}"/>` : ""}`;
  const UJ_MINI = () => `<rect width="11" height="8" fill="#012169"/><path d="M0 0l11 8M11 0L0 8" stroke="#fff" stroke-width="1.6"/><path d="M0 0l11 8M11 0L0 8" stroke="#c8102e" stroke-width=".8"/><path d="M5.5 0v8M0 4h11" stroke="#fff" stroke-width="2.4"/><path d="M5.5 0v8M0 4h11" stroke="#c8102e" stroke-width="1.2"/>`;
  const ENSIGN = (bg, extra = "") => `<rect width="24" height="16" fill="${bg}"/>${UJ_MINI()}${extra}`;
  const STAR = (cx, cy, r, fill, rot = 0) => {
    const pts = [];
    for (let i = 0; i < 10; i++) {
      const ang = (rot - 90 + i * 36) * Math.PI / 180;
      const rad = i % 2 === 0 ? r : r * 0.4;
      pts.push(`${(cx + rad * Math.cos(ang)).toFixed(2)},${(cy + rad * Math.sin(ang)).toFixed(2)}`);
    }
    return `<polygon points="${pts.join(" ")}" fill="${fill}"/>`;
  };
  const CRESC = (cx, cy, r, fg, bg, dx = 1.1) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fg}"/><circle cx="${cx + dx}" cy="${cy}" r="${r * 0.82}" fill="${bg}"/>`;
  const TRI = (fill, w = 10) => `<polygon points="0,0 ${w},8 0,16" fill="${fill}"/>`;
  const DISC = (cx, cy, r, fill) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${fill}"/>`;
  const DIAG_BAND = (bg, c1, c2, c3) => `<rect width="24" height="16" fill="${bg}"/>${c2 ? `<path d="M0 16L24 0" stroke="${c2}" stroke-width="5.2"/>` : ""}<path d="M0 16L24 0" stroke="${c1}" stroke-width="${c3 ? 3.2 : 3.6}"/>${c3 ? `<path d="M0 16L24 0" stroke="${c3}" stroke-width="1.6"/>` : ""}`;
  const PAN_ARAB = (top, mid, bot, tri) => `${H3(top, mid, bot)}${TRI(tri, 9.5)}`;
  const DOTS = (pts, r, fill) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`).join("");

  const FLAGS = {
    // ── Handcrafted Originals & Core Flags ──
    UZ: {
      name: "Uzbekistan",
      svg: `<rect width="24" height="5.3" fill="#0099b5"/><rect y="5.3" width="24" height="5.4" fill="#fff"/><rect y="10.7" width="24" height="5.3" fill="#1eb53a"/><rect y="5" width="24" height=".6" fill="#ce1126"/><rect y="10.4" width="24" height=".6" fill="#ce1126"/><circle cx="4.3" cy="2.6" r="1.65" fill="#fff"/><circle cx="4.9" cy="2.6" r="1.4" fill="#0099b5"/><g fill="#fff"><circle cx="7.4" cy="1.7" r=".42"/><circle cx="8.8" cy="1.7" r=".42"/><circle cx="10.2" cy="1.7" r=".42"/><circle cx="7.4" cy="3.4" r=".42"/><circle cx="8.8" cy="3.4" r=".42"/><circle cx="10.2" cy="3.4" r=".42"/><circle cx="11.6" cy="3.4" r=".42"/><circle cx="8.1" cy="2.55" r=".42"/><circle cx="9.5" cy="2.55" r=".42"/><circle cx="10.9" cy="2.55" r=".42"/></g>`
    },
    GB: {
      name: "United Kingdom",
      svg: `<rect width="24" height="16" fill="#012169"/><path d="M0 0l24 16M24 0L0 16" stroke="#fff" stroke-width="3.2"/><path d="M0 0l24 16M24 0L0 16" stroke="#c8102e" stroke-width="1.5"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="5"/><path d="M12 0v16M0 8h24" stroke="#c8102e" stroke-width="2.8"/>`
    },
    "GB-ENG": { name: "England", svg: CROSS("#fff", "#ce1124", 3.2) },
    "GB-SCT": {
      name: "Scotland",
      svg: `<rect width="24" height="16" fill="#005eb8"/><path d="M0 0l24 16M24 0L0 16" stroke="#fff" stroke-width="3.2"/>`
    },
    "GB-WLS": {
      name: "Wales",
      svg: `${H2("#fff", "#00ab39")}<path d="M7.5 10.5c1.5-2.8 4-4.2 6.8-3.8 1.4.2 2.4-.5 2.7-1.2-1 2.2-1.8 3.2-2.6 3.9l2.1 1.6-2.4-.2-1.8 1.8h-2l-.4-1.5-2.2.8z" fill="#c8102e"/>${DISC(15.2, 6.4, .55, "#c8102e")}`
    },
    "GB-NIR": {
      name: "Northern Ireland",
      svg: `${CROSS("#fff", "#ce1124", 3.2)}${STAR(12, 8, 2.7, "#fff")}<circle cx="12" cy="8" r="1.1" fill="#ce1124"/>`
    },
    IE: { name: "Ireland", svg: V3("#169b62", "#fff", "#ff883e") },
    ES: {
      name: "Spain",
      svg: `<rect width="24" height="16" fill="#aa151b"/><rect y="4" width="24" height="8" fill="#f1bf00"/><rect x="5" y="6" width="3.2" height="4" rx=".8" fill="#aa151b" stroke="#78350f" stroke-width=".4"/><circle cx="6.6" cy="7.6" r=".8" fill="#f1bf00"/>`
    },
    NO: { name: "Norway", svg: NORDIC("#ba0c2f", "#fff", "#00205b") },
    IN: {
      name: "India",
      svg: `${H3("#ff9933", "#fff", "#138808")}<circle cx="12" cy="8" r="1.9" fill="none" stroke="#000080" stroke-width=".65"/><circle cx="12" cy="8" r=".45" fill="#000080"/>`
    },
    IT: { name: "Italy", svg: V3("#009246", "#fff", "#ce2b37") },
    DE: { name: "Germany", svg: H3("#000", "#dd0000", "#ffce00") },
    FR: { name: "France", svg: V3("#002395", "#fff", "#ed2939") },
    JP: { name: "Japan", svg: `<rect width="24" height="16" fill="#fff"/>${DISC(12, 8, 4.6, "#bc002d")}` },
    KR: {
      name: "South Korea",
      svg: `<rect width="24" height="16" fill="#fff"/><path d="M12 4a4 4 0 0 1 0 8a2 2 0 0 1 0-4a2 2 0 0 0 0-4z" fill="#cd2e3a"/><path d="M12 12a4 4 0 0 1 0-8a2 2 0 0 1 0 4a2 2 0 0 0 0 4z" fill="#0047a0"/>`
    },
    CN: {
      name: "China",
      svg: `<rect width="24" height="16" fill="#de2910"/>${STAR(4.5, 4.8, 2.7, "#ffde00")}${DOTS([[8.2, 2.4], [9.5, 4], [9.5, 6], [8.2, 7.6]], 0.65, "#ffde00")}`
    },
    UA: { name: "Ukraine", svg: H2("#005bbb", "#ffd500") },
    KZ: {
      name: "Kazakhstan",
      svg: `<rect width="24" height="16" fill="#00afca"/>${DISC(12, 7.5, 3, "#fec50c")}<rect x="1.6" y="1" width="1.2" height="14" fill="#fec50c" opacity=".85"/>`
    },
    TJ: {
      name: "Tajikistan",
      svg: `${H3W("#cc0000", "#fff", "#006600", 4.8, 6.4)}${DISC(12, 8, 1.4, "#f8c300")}`
    },
    KG: {
      name: "Kyrgyzstan",
      svg: `<rect width="24" height="16" fill="#e8112d"/>${DISC(12, 8, 3.4, "#ffef00")}<path d="M9.5 6.5q2.5 3 5 0M9.5 9.5q2.5-3 5 0" fill="none" stroke="#e8112d" stroke-width=".8"/>`
    },
    TR: {
      name: "Turkey",
      svg: `<rect width="24" height="16" fill="#e30a17"/>${CRESC(9.8, 8, 4, "#fff", "#e30a17", 1.1)}${STAR(15.2, 8, 1.9, "#fff", -18)}`
    },
    AZ: {
      name: "Azerbaijan",
      svg: `${H3("#00b5e2", "#ef3340", "#509e2f")}${CRESC(11.5, 8, 2.1, "#fff", "#ef3340", 0.6)}${DISC(14, 8, .7, "#fff")}`
    },
    PL: { name: "Poland", svg: H2("#fff", "#dc143c") },
    NL: { name: "Netherlands", svg: H3("#ae1c28", "#fff", "#21468b") },
    SE: { name: "Sweden", svg: NORDIC("#006aa7", "#fecc00") },
    FI: { name: "Finland", svg: NORDIC("#fff", "#003580") },
    DK: { name: "Denmark", svg: NORDIC("#c60c30", "#fff") },
    CH: {
      name: "Switzerland",
      svg: `<rect width="24" height="16" fill="#ff0000"/><rect x="10.2" y="3.2" width="3.6" height="9.6" fill="#fff"/><rect x="7.2" y="6.2" width="9.6" height="3.6" fill="#fff"/>`
    },
    AT: { name: "Austria", svg: H3("#ed2939", "#fff", "#ed2939") },
    PT: { name: "Portugal", svg: `${V2("#006600", "#ff0000", 9.5)}${DISC(9.5, 8, 2.7, "#ffcc00")}` },
    BR: {
      name: "Brazil",
      svg: `<rect width="24" height="16" fill="#009c3b"/><polygon points="12,2.2 21.5,8 12,13.8 2.5,8" fill="#ffdf00"/>${DISC(12, 8, 3.4, "#002776")}<path d="M8.9 7.6q3.1-1.3 6.2.8" fill="none" stroke="#fff" stroke-width=".8"/>`
    },
    AR: { name: "Argentina", svg: `${H3("#74acdf", "#fff", "#74acdf")}${DISC(12, 8, 1.8, "#f6b40e")}` },
    MX: { name: "Mexico", svg: `${V3("#006847", "#fff", "#ce1126")}${DISC(12, 8, 1.7, "#8b5a2b")}` },
    CA: {
      name: "Canada",
      svg: `${V3W("#ff0000", "#fff", "#ff0000", 6, 12)}<polygon points="12,3.8 13.2,6.6 15.8,6.2 14,8.6 15.2,10.5 12.6,10 12.6,12.5 11.4,12.5 11.4,10 8.8,10.5 10,8.6 8.2,6.2 10.8,6.6" fill="#ff0000"/>`
    },
    AU: { name: "Australia", svg: ENSIGN("#00008b", DOTS([[18, 4.2], [20.2, 7.2], [17.5, 11.5], [15, 7.4], [5.5, 12]], 0.85, "#fff")) },
    NZ: { name: "New Zealand", svg: ENSIGN("#00247d", [[18, 4], [20.2, 7.2], [17.5, 11.8], [15.5, 7.8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#cc142b" stroke="#fff" stroke-width=".3"/>`).join("")) },
    GR: { name: "Greece", svg: `${STRIPES(9, "#0d5eaf", "#fff")}<rect width="9" height="8.9" fill="#0d5eaf"/><path d="M4.5 0v8.9M0 4.45h9" stroke="#fff" stroke-width="1.8"/>` },
    AM: { name: "Armenia", svg: H3("#d90012", "#0033a0", "#f2a800") },
    GE: {
      name: "Georgia",
      svg: `<rect width="24" height="16" fill="#fff"/><path d="M12 0v16M0 8h24" stroke="#ff0000" stroke-width="2.8"/><path d="M5 2v3.2M3.4 3.6h3.2M19 2v3.2M17.4 3.6h3.2M5 10.8V14M3.4 12.4h3.2M19 10.8V14M17.4 12.4h3.2" stroke="#ff0000" stroke-width="1"/>`
    },
    HU: { name: "Hungary", svg: H3("#cd2a3e", "#fff", "#436f4d") },
    RO: { name: "Romania", svg: V3("#002b7f", "#fcd116", "#ce1126") },
    CZ: { name: "Czechia", svg: `${H2("#fff", "#d7141a")}${TRI("#11457e", 11)}` },
    EG: { name: "Egypt", svg: `${H3("#ce1126", "#fff", "#000")}${DISC(12, 8, 1.5, "#c09300")}` },
    IS: { name: "Iceland", svg: NORDIC("#02529c", "#fff", "#dc1e35") },
    US: {
      name: "United States",
      svg: `${STRIPES(13, "#b22234", "#fff")}<rect width="10.2" height="8.62" fill="#3c3b6e"/>${DOTS([[2,1.8],[4.1,1.8],[6.2,1.8],[8.3,1.8],[3.05,3.2],[5.15,3.2],[7.25,3.2],[2,4.6],[4.1,4.6],[6.2,4.6],[8.3,4.6],[3.05,6],[5.15,6],[7.25,6],[2,7.4],[4.1,7.4],[6.2,7.4],[8.3,7.4]], .42, "#fff")}`
    },

    // ── Remaining UN Member States (Total UN = 193) ──
    AF: { name: "Afghanistan", svg: `${V3("#000", "#bf0000", "#009900")}${DISC(12, 8, 2.2, "#fff")}` },
    AL: { name: "Albania", svg: `<rect width="24" height="16" fill="#e41e20"/><path d="M9 5.5l3 2.5 3-2.5-1.2 4.5L12 12l-1.8-2z" fill="#000"/><circle cx="10.8" cy="5.2" r=".7" fill="#000"/><circle cx="13.2" cy="5.2" r=".7" fill="#000"/>` },
    DZ: { name: "Algeria", svg: `${V2("#006233", "#fff")}<path d="M14.4 5.2a3.7 3.7 0 1 0 0 5.6a2.95 2.95 0 1 1 0-5.6z" fill="#d21034"/>${STAR(13.6, 8, 1.55, "#d21034", -18)}` },
    AD: { name: "Andorra", svg: `${V3("#0018a8", "#fedf00", "#d0103a")}${DISC(12, 8, 1.8, "#c28836")}` },
    AO: { name: "Angola", svg: `${H2("#cc092f", "#000")}<circle cx="12" cy="8" r="3" fill="none" stroke="#ffcb00" stroke-width="1"/><path d="M9.5 10.5l5-5" stroke="#ffcb00" stroke-width="1"/>` },
    AG: { name: "Antigua and Barbuda", svg: `<rect width="24" height="16" fill="#0072c6"/><rect width="24" height="6.4" fill="#000"/>${DISC(12, 6.4, 2.8, "#fcd116")}<rect y="9.8" width="24" height="6.2" fill="#fff"/><polygon points="0,0 12,16 0,16" fill="#ce1126"/><polygon points="24,0 12,16 24,16" fill="#ce1126"/>` },
    BS: { name: "Bahamas", svg: `${H3("#00778b", "#ffc72c", "#00778b")}${TRI("#000", 10)}` },
    BH: { name: "Bahrain", svg: `<rect width="24" height="16" fill="#ce1126"/><polygon points="0,0 7,0 9.5,1.6 7,3.2 9.5,4.8 7,6.4 9.5,8 7,9.6 9.5,11.2 7,12.8 9.5,14.4 7,16 0,16" fill="#fff"/>` },
    BD: { name: "Bangladesh", svg: `<rect width="24" height="16" fill="#006a4e"/>${DISC(10.8, 8, 4.4, "#f42a41")}` },
    BB: { name: "Barbados", svg: `${V3("#00267f", "#ffc726", "#00267f")}<path d="M12 4.5v7M9.6 6.2l.4 2.8h4l.4-2.8" fill="none" stroke="#000" stroke-width="1"/>` },
    BY: { name: "Belarus", svg: `${H3W("#c8313e", "#c8313e", "#4aa657", 5.3, 5.3)}<rect width="3.5" height="16" fill="#fff"/><path d="M1.75 0v16" stroke="#c8313e" stroke-width="1.2" stroke-dasharray="1.6 1.2"/>` },
    BE: { name: "Belgium", svg: V3("#000", "#fae042", "#ed2939") },
    BZ: { name: "Belize", svg: `<rect width="24" height="16" fill="#003f87"/><rect width="24" height="2" fill="#ce1126"/><rect y="14" width="24" height="2" fill="#ce1126"/>${DISC(12, 8, 3.6, "#fff")}<circle cx="12" cy="8" r="2.6" fill="none" stroke="#2d8659" stroke-width=".9"/>` },
    BJ: { name: "Benin", svg: `${H2("#fcd116", "#e8112d")}<rect width="9.5" height="16" fill="#008751"/>` },
    BT: { name: "Bhutan", svg: `<rect width="24" height="16" fill="#ff4e12"/><polygon points="0,0 24,0 0,16" fill="#ffcc33"/><path d="M7 11l4-4 3 1 3-3" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round"/>` },
    BO: { name: "Bolivia", svg: `${H3("#d52b1e", "#f9e300", "#007934")}${DISC(12, 8, 1.3, "#78350f")}` },
    BA: { name: "Bosnia and Herzegovina", svg: `<rect width="24" height="16" fill="#002395"/><polygon points="6,0 18.5,0 18.5,16" fill="#fecb00"/>${DOTS([[5,1.6],[6.6,3.6],[8.2,5.6],[9.8,7.6],[11.4,9.6],[13,11.6],[14.6,13.6]], .75, "#fff")}` },
    BW: { name: "Botswana", svg: `<rect width="24" height="16" fill="#75aadb"/><rect y="5.8" width="24" height="4.4" fill="#fff"/><rect y="6.8" width="24" height="2.4" fill="#000"/>` },
    BN: { name: "Brunei", svg: `<rect width="24" height="16" fill="#f7e017"/><path d="M0 3l24 8" stroke="#fff" stroke-width="2.4"/><path d="M0 5.4l24 8" stroke="#000" stroke-width="2.4"/>${DISC(12, 8, 2.2, "#cf1126")}` },
    BG: { name: "Bulgaria", svg: H3("#fff", "#00966e", "#d62612") },
    BF: { name: "Burkina Faso", svg: `${H2("#ef2b2d", "#009e49")}${STAR(12, 8, 2.3, "#fcd116")}` },
    BI: { name: "Burundi", svg: `<rect width="24" height="16" fill="#1eb53a"/><polygon points="0,0 12,8 24,0" fill="#ce1126"/><polygon points="0,16 12,8 24,16" fill="#ce1126"/><path d="M0 0l24 16M24 0L0 16" stroke="#fff" stroke-width="2.2"/>${DISC(12, 8, 3.6, "#fff")}${DOTS([[12,6.4],[10.7,9],[13.3,9]], .65, "#ce1126")}` },
    CV: { name: "Cabo Verde", svg: `<rect width="24" height="16" fill="#003893"/><rect y="8.2" width="24" height="3.2" fill="#fff"/><rect y="9.2" width="24" height="1.2" fill="#cf2027"/><circle cx="8.5" cy="9.8" r="2.7" fill="none" stroke="#f7d116" stroke-width=".9" stroke-dasharray="1 1.2"/>` },
    KH: { name: "Cambodia", svg: `<rect width="24" height="16" fill="#032ea1"/><rect y="4" width="24" height="8" fill="#e00025"/><path d="M8.5 10.5h7v-2h-1.4v-2h-1v-1h-2.2v1h-1v2H8.5z" fill="#fff"/>` },
    CM: { name: "Cameroon", svg: `${V3("#007a5e", "#ce1126", "#fcd116")}${STAR(12, 8, 2, "#fcd116")}` },
    CF: { name: "Central African Republic", svg: `<rect width="24" height="4" fill="#003082"/><rect y="4" width="24" height="4" fill="#fff"/><rect y="8" width="24" height="4" fill="#289728"/><rect y="12" width="24" height="4" fill="#ffce00"/><rect x="10" width="4" height="16" fill="#d21034"/>${STAR(4, 2, 1.4, "#ffce00")}` },
    TD: { name: "Chad", svg: V3("#002664", "#fecb00", "#c60c30") },
    CL: { name: "Chile", svg: `${H2("#fff", "#d52b1e")}<rect width="8" height="8" fill="#0039a6"/>${STAR(4, 4, 2.1, "#fff")}` },
    CO: { name: "Colombia", svg: H3W("#fcd116", "#003893", "#ce1126", 8, 4) },
    KM: { name: "Comoros", svg: `<rect width="24" height="4" fill="#ffc61e"/><rect y="4" width="24" height="4" fill="#fff"/><rect y="8" width="24" height="4" fill="#ce1126"/><rect y="12" width="24" height="4" fill="#3a75c4"/>${TRI("#3d8e33", 10)}${CRESC(3.4, 8, 2.2, "#fff", "#3d8e33", 0.7)}` },
    CG: { name: "Congo (Republic of the)", svg: `<rect width="24" height="16" fill="#fbde4a"/><polygon points="0,0 16,0 0,16" fill="#009543"/><polygon points="24,0 24,16 8,16" fill="#dc241f"/>` },
    CD: { name: "Congo (DR)", svg: `${DIAG_BAND("#007fff", "#ce1021", "#f7d618")}${STAR(4.4, 3.8, 2.3, "#f7d618")}` },
    CR: { name: "Costa Rica", svg: `<rect width="24" height="2.67" fill="#002b7f"/><rect y="2.67" width="24" height="2.67" fill="#fff"/><rect y="5.34" width="24" height="5.32" fill="#ce1126"/><rect y="10.66" width="24" height="2.67" fill="#fff"/><rect y="13.33" width="24" height="2.67" fill="#002b7f"/>` },
    CI: { name: "Côte d'Ivoire", svg: V3("#f77f00", "#fff", "#009e60") },
    HR: { name: "Croatia", svg: `${H3("#ff0000", "#fff", "#171796")}<rect x="10.3" y="5.8" width="3.4" height="3.8" fill="#ff0000" stroke="#fff" stroke-width=".4"/>` },
    CU: { name: "Cuba", svg: `${STRIPES(5, "#002a8f", "#fff")}${TRI("#cf142b", 10.5)}${STAR(3.6, 8, 2, "#fff")}` },
    CY: { name: "Cyprus", svg: `<rect width="24" height="16" fill="#fff"/><path d="M8 9.2l4.5-2.6 2.5.4 1.6-1.2-1 2.2-2.2 1.6-3.2.6z" fill="#d57800"/><path d="M8.5 12c2.2 1.4 4.8 1.4 7 0" fill="none" stroke="#4e5b31" stroke-width="1"/>` },
    DJ: { name: "Djibouti", svg: `${H2("#6ab2e7", "#12ad2b")}${TRI("#fff", 10)}${STAR(3.5, 8, 1.9, "#d7141a")}` },
    DM: { name: "Dominica", svg: `${CROSS("#006b3f", "#fcd116", 3)}${CROSS("transparent", "#000", 1.8)}${CROSS("transparent", "#fff", .9)}${DISC(12, 8, 3.2, "#d41c30")}${DISC(12, 8, 1.1, "#94618e")}` },
    DO: { name: "Dominican Republic", svg: `<rect width="12" height="8" fill="#002d62"/><rect x="12" width="12" height="8" fill="#ce1126"/><rect y="8" width="12" height="8" fill="#ce1126"/><rect x="12" y="8" width="12" height="8" fill="#002d62"/><path d="M12 0v16M0 8h24" stroke="#fff" stroke-width="2.6"/>${DISC(12, 8, 1.3, "#007a3d")}` },
    EC: { name: "Ecuador", svg: `${H3W("#ffd100", "#034ea2", "#ed1c24", 8, 4)}${DISC(12, 8, 1.8, "#a67c00")}` },
    SV: { name: "El Salvador", svg: `${H3("#0f47af", "#fff", "#0f47af")}${DISC(12, 8, 1.6, "#d4af37")}` },
    GQ: { name: "Equatorial Guinea", svg: `${H3("#3e9a00", "#fff", "#e32118")}${TRI("#0073ce", 8.5)}${DISC(12, 8, 1.2, "#8b5a2b")}` },
    ER: { name: "Eritrea", svg: `<rect width="24" height="8" fill="#12ad2b"/><rect y="8" width="24" height="8" fill="#4189dd"/><polygon points="0,0 24,8 0,16" fill="#ea0437"/><circle cx="5.2" cy="8" r="2.2" fill="none" stroke="#ffc726" stroke-width=".8"/>` },
    EE: { name: "Estonia", svg: H3("#0072ce", "#000", "#fff") },
    SZ: { name: "Eswatini", svg: `<rect width="24" height="16" fill="#3e5eb9"/><rect y="3.2" width="24" height="9.6" fill="#ffd900"/><rect y="4.2" width="24" height="7.6" fill="#b10c0c"/><ellipse cx="12" cy="8" rx="4.2" ry="2.2" fill="#000"/><path d="M12 5.8a4.2 2.2 0 0 1 0 4.4z" fill="#fff"/>` },
    ET: { name: "Ethiopia", svg: `${H3("#078930", "#fcdd09", "#da121a")}${DISC(12, 8, 3.2, "#0f47af")}${STAR(12, 8, 2.2, "#fcdd09")}` },
    FJ: { name: "Fiji", svg: ENSIGN("#68bfe5", `<rect x="16" y="6" width="4" height="5" rx=".8" fill="#fff" stroke="#ce1126" stroke-width=".5"/><path d="M18 6v5M16 8.5h4" stroke="#ce1126" stroke-width=".7"/>`) },
    GA: { name: "Gabon", svg: H3("#009e60", "#fcd116", "#3a75c4") },
    GM: { name: "Gambia", svg: `<rect width="24" height="5.3" fill="#ce1126"/><rect y="5.3" width="24" height="5.4" fill="#fff"/><rect y="6.1" width="24" height="3.8" fill="#0c1c8c"/><rect y="10.7" width="24" height="5.3" fill="#3a7728"/>` },
    GH: { name: "Ghana", svg: `${H3("#ce1126", "#fcd116", "#006b3f")}${STAR(12, 8, 2.3, "#000")}` },
    GD: { name: "Grenada", svg: `<rect width="24" height="16" fill="#ce1126"/><polygon points="2.2,2.2 21.8,2.2 12,8" fill="#fcd116"/><polygon points="2.2,13.8 21.8,13.8 12,8" fill="#fcd116"/><polygon points="2.2,2.2 12,8 2.2,13.8" fill="#007a5e"/><polygon points="21.8,2.2 12,8 21.8,13.8" fill="#007a5e"/>${DISC(12, 8, 2.4, "#ce1126")}${STAR(12, 8, 1.7, "#fcd116")}` },
    GT: { name: "Guatemala", svg: `${V3("#4997d0", "#fff", "#4997d0")}${DISC(12, 8, 1.6, "#88b04b")}` },
    GN: { name: "Guinea", svg: V3("#ce1126", "#fcd116", "#009460") },
    GW: { name: "Guinea-Bissau", svg: `${H2("#fcd116", "#009e49")}<rect width="8.5" height="16" fill="#ce1126"/>${STAR(4.25, 8, 2.3, "#000")}` },
    GY: { name: "Guyana", svg: `<rect width="24" height="16" fill="#009e49"/><polygon points="0,0 24,8 0,16" fill="#fff"/><polygon points="0,1 21,8 0,15" fill="#fcd116"/><polygon points="0,0 12,8 0,16" fill="#000"/><polygon points="0,1.4 10,8 0,14.6" fill="#ce1126"/>` },
    HT: { name: "Haiti", svg: `${H2("#00209f", "#d21034")}<rect x="9.5" y="6" width="5" height="4" fill="#fff"/>${DISC(12, 8, 1.2, "#016a16")}` },
    HN: { name: "Honduras", svg: `${H3("#00bce4", "#fff", "#00bce4")}${DOTS([[12,8],[9.5,6.8],[14.5,6.8],[9.5,9.2],[14.5,9.2]], .65, "#00bce4")}` },
    ID: { name: "Indonesia", svg: H2("#ff0000", "#fff") },
    IR: { name: "Iran", svg: `${H3("#239f40", "#fff", "#da0000")}${DISC(12, 8, 1.6, "#da0000")}` },
    IQ: { name: "Iraq", svg: `${H3("#ce1126", "#fff", "#000")}<rect x="7" y="7.1" width="10" height="1.8" rx=".5" fill="#007a3d"/>` },
    IL: {
      name: "Israel",
      svg: `<rect width="24" height="16" fill="#fff"/><rect y="2" width="24" height="2.4" fill="#0038b8"/><rect y="11.6" width="24" height="2.4" fill="#0038b8"/><polygon points="12,4.8 14.8,9.6 9.2,9.6" fill="none" stroke="#0038b8" stroke-width=".85"/><polygon points="12,11.2 14.8,6.4 9.2,6.4" fill="none" stroke="#0038b8" stroke-width=".85"/>`
    },
    JM: { name: "Jamaica", svg: `<rect width="24" height="16" fill="#009b3a"/><polygon points="0,0 12,8 0,16" fill="#000"/><polygon points="24,0 12,8 24,16" fill="#000"/><path d="M0 0l24 16M24 0L0 16" stroke="#fed100" stroke-width="2.6"/>` },
    JO: { name: "Jordan", svg: `${PAN_ARAB("#000", "#fff", "#007a3d", "#ce1126")}${STAR(3.4, 8, 1.2, "#fff")}` },
    KE: { name: "Kenya", svg: `<rect width="24" height="4.8" fill="#000"/><rect y="4.8" width="24" height="6.4" fill="#fff"/><rect y="5.6" width="24" height="4.8" fill="#bb0000"/><rect y="11.2" width="24" height="4.8" fill="#006600"/><ellipse cx="12" cy="8" rx="1.9" ry="3.6" fill="#bb0000" stroke="#fff" stroke-width=".55"/><path d="M12 4.4v7.2" stroke="#000" stroke-width=".8"/>` },
    KI: { name: "Kiribati", svg: `<rect width="24" height="16" fill="#ce1126"/>${DISC(12, 9, 3.6, "#fcd116")}<path d="M0 10q3-2 6 0t6 0 6 0 6 0v6H0z" fill="#003f87"/><path d="M0 11.8q3-1.4 6 0t6 0 6 0 6 0M0 14q3-1.4 6 0t6 0 6 0 6 0" fill="none" stroke="#fff" stroke-width=".9"/>` },
    KP: { name: "North Korea", svg: `<rect width="24" height="16" fill="#024fa2"/><rect y="2.8" width="24" height="10.4" fill="#fff"/><rect y="3.5" width="24" height="9" fill="#ed1c27"/>${DISC(8.2, 8, 2.8, "#fff")}${STAR(8.2, 8, 2.4, "#ed1c27")}` },
    KW: { name: "Kuwait", svg: `${H3("#007a3d", "#fff", "#ce1126")}<polygon points="0,0 6.5,5.4 6.5,10.7 0,16" fill="#000"/>` },
    LA: { name: "Laos", svg: `<rect width="24" height="16" fill="#ce1126"/><rect y="4" width="24" height="8" fill="#002868"/>${DISC(12, 8, 3, "#fff")}` },
    LV: { name: "Latvia", svg: H3W("#9e3039", "#fff", "#9e3039", 6.4, 3.2) },
    LB: { name: "Lebanon", svg: `<rect width="24" height="16" fill="#ee161f"/><rect y="4" width="24" height="8" fill="#fff"/><polygon points="12,4.8 14.8,9.8 12.6,9.8 12.6,11.4 11.4,11.4 11.4,9.8 9.2,9.8" fill="#00a850"/>` },
    LS: { name: "Lesotho", svg: `${H3("#00209f", "#fff", "#009543")}${DISC(12, 8.2, 1.5, "#000")}` },
    LR: { name: "Liberia", svg: `${STRIPES(11, "#bf0a30", "#fff")}<rect width="8.5" height="7.3" fill="#002868"/>${STAR(4.25, 3.65, 2.1, "#fff")}` },
    LY: { name: "Libya", svg: `${H3W("#e70013", "#000", "#239e46", 4, 8)}${CRESC(11.3, 8, 2.1, "#fff", "#000", 0.65)}${STAR(13.8, 8, 1.1, "#fff")}` },
    LI: { name: "Liechtenstein", svg: `${H2("#002b7f", "#ce1126")}${DISC(5, 4.2, 1.7, "#ffd83d")}` },
    LT: { name: "Lithuania", svg: H3("#fdb913", "#006a44", "#c1272d") },
    LU: { name: "Luxembourg", svg: H3("#ea141d", "#fff", "#00a3e0") },
    MG: { name: "Madagascar", svg: `${H2("#fc3d32", "#007e3a")}<rect width="8" height="16" fill="#fff"/>` },
    MW: { name: "Malawi", svg: `${H3("#000", "#ce1126", "#339e35")}<path d="M8.5 5.4a3.5 3.5 0 0 1 7 0z" fill="#ce1126"/>` },
    MY: { name: "Malaysia", svg: `${STRIPES(14, "#cc0001", "#fff")}<rect width="12" height="9.2" fill="#010066"/>${CRESC(4.6, 4.6, 2.6, "#ffcc00", "#010066", 0.7)}${STAR(7.8, 4.6, 1.7, "#ffcc00")}` },
    MV: { name: "Maldives", svg: `<rect width="24" height="16" fill="#d21034"/><rect x="4" y="3" width="16" height="10" fill="#007e3a"/>${CRESC(12.2, 8, 2.7, "#fff", "#007e3a", 0.85)}` },
    ML: { name: "Mali", svg: V3("#14b53a", "#fcd116", "#ce1126") },
    MT: { name: "Malta", svg: `${V2("#fff", "#cf142b")}<path d="M3.5 2v3M2 3.5h3" stroke="#999" stroke-width="1"/>` },
    MH: { name: "Marshall Islands", svg: `<rect width="24" height="16" fill="#003893"/><polygon points="0,16 24,2 24,5" fill="#dd7500"/><polygon points="0,16 24,5 24,8" fill="#fff"/>${STAR(4.8, 4.8, 2.5, "#fff")}` },
    MR: { name: "Mauritania", svg: `<rect width="24" height="16" fill="#00a95c"/><rect width="24" height="2.4" fill="#d01c1f"/><rect y="13.6" width="24" height="2.4" fill="#d01c1f"/><path d="M7.5 7.5a4.5 3.6 0 0 0 9 0a4.5 2.4 0 0 1-9 0z" fill="#ffd700"/>${STAR(12, 6, 1.4, "#ffd700")}` },
    MU: { name: "Mauritius", svg: `<rect width="24" height="4" fill="#ea2839"/><rect y="4" width="24" height="4" fill="#1a206d"/><rect y="8" width="24" height="4" fill="#ffd500"/><rect y="12" width="24" height="4" fill="#00a551"/>` },
    FM: { name: "Micronesia", svg: `<rect width="24" height="16" fill="#75b2dd"/>${DOTS([[12,4],[12,12],[8,8],[16,8]], 1, "#fff")}` },
    MD: { name: "Moldova", svg: `${V3("#003da5", "#ffd200", "#cc092f")}${DISC(12, 8, 1.6, "#8b5a2b")}` },
    MC: { name: "Monaco", svg: H2("#ce1126", "#fff") },
    MN: { name: "Mongolia", svg: `${V3("#da2032", "#0066b3", "#da2032")}<rect x="2.8" y="4.5" width="2.4" height="7" fill="#ffd900" rx=".6"/>` },
    ME: { name: "Montenegro", svg: `<rect width="24" height="16" fill="#c40308" stroke="#d4af37" stroke-width="1.6"/>${DISC(12, 8, 2.7, "#d4af37")}` },
    MA: { name: "Morocco", svg: `<rect width="24" height="16" fill="#c1272d"/><polygon points="12,4.2 14.3,11.2 8.2,6.9 15.8,6.9 9.7,11.2" fill="none" stroke="#006233" stroke-width=".9"/>` },
    MZ: { name: "Mozambique", svg: `<rect width="24" height="5.3" fill="#007168"/><rect y="5.3" width="24" height="5.4" fill="#fff"/><rect y="6" width="24" height="4" fill="#000"/><rect y="10.7" width="24" height="5.3" fill="#fce100"/>${TRI("#d21034", 10)}${STAR(3.4, 8, 2, "#fce100")}` },
    MM: { name: "Myanmar", svg: `${H3("#fecb00", "#34b233", "#ea2839")}${STAR(12, 8.2, 4.3, "#fff")}` },
    NA: { name: "Namibia", svg: `<rect width="24" height="16" fill="#003580"/><polygon points="0,16 24,0 24,16" fill="#009543"/><path d="M0 16L24 0" stroke="#fff" stroke-width="5"/><path d="M0 16L24 0" stroke="#d21034" stroke-width="3.2"/>${DISC(4.8, 4.2, 2.1, "#ffce00")}` },
    NR: { name: "Nauru", svg: `<rect width="24" height="16" fill="#002b7f"/><rect y="7.2" width="24" height="1.6" fill="#ffc61e"/>${STAR(6.2, 11.8, 2.2, "#fff")}` },
    NP: { name: "Nepal", svg: `<rect width="24" height="16" fill="#1e293b"/><polygon points="2,1 14,7.2 7.5,7.2 15.5,15 2,15" fill="#dc143c" stroke="#003893" stroke-width="1.3"/>${DISC(5.6, 5.2, 1.1, "#fff")}${DISC(6.2, 11.6, 1.5, "#fff")}` },
    NI: { name: "Nicaragua", svg: `${H3("#0067c6", "#fff", "#0067c6")}${DISC(12, 8, 1.5, "#d4af37")}` },
    NE: { name: "Niger", svg: `${H3("#e05206", "#fff", "#0db02b")}${DISC(12, 8, 2, "#e05206")}` },
    NG: { name: "Nigeria", svg: V3("#008751", "#fff", "#008751") },
    MK: { name: "North Macedonia", svg: `<rect width="24" height="16" fill="#d20000"/><polygon points="0,0 3,0 12,8" fill="#ffe600"/><polygon points="21,0 24,0 12,8" fill="#ffe600"/><polygon points="0,16 3,16 12,8" fill="#ffe600"/><polygon points="21,16 24,16 12,8" fill="#ffe600"/><rect x="10.8" width="2.4" height="16" fill="#ffe600"/><rect y="6.8" width="24" height="2.4" fill="#ffe600"/>${DISC(12, 8, 2.6, "#d20000")}${DISC(12, 8, 2, "#ffe600")}` },
    OM: { name: "Oman", svg: `<rect width="24" height="5.3" fill="#fff"/><rect y="5.3" width="24" height="5.4" fill="#db161b"/><rect y="10.7" width="24" height="5.3" fill="#008000"/><rect width="7" height="16" fill="#db161b"/>${DISC(3.5, 3.2, 1.2, "#fff")}` },
    PK: { name: "Pakistan", svg: `<rect width="6" height="16" fill="#fff"/><rect x="6" width="18" height="16" fill="#01411c"/>${CRESC(14.6, 8.2, 3.8, "#fff", "#01411c", 1)}${STAR(16.6, 6.2, 1.4, "#fff")}` },
    PW: { name: "Palau", svg: `<rect width="24" height="16" fill="#4aadd6"/>${DISC(10.5, 8, 4.4, "#ffde00")}` },
    PA: { name: "Panama", svg: `<rect width="12" height="8" fill="#fff"/><rect x="12" width="12" height="8" fill="#da121a"/><rect y="8" width="12" height="8" fill="#072357"/><rect x="12" y="8" width="12" height="8" fill="#fff"/>${STAR(6, 4, 2, "#072357")}${STAR(18, 12, 2, "#da121a")}` },
    PG: { name: "Papua New Guinea", svg: `<rect width="24" height="16" fill="#ce1126"/><polygon points="0,0 24,16 0,16" fill="#000"/>${DOTS([[5.5,7.5],[7.5,10],[5.5,13],[3.5,10.5],[6.3,11]], .65, "#fff")}${DISC(17.5, 5.2, 2.2, "#fcd116")}` },
    PY: { name: "Paraguay", svg: `${H3("#d52b1e", "#fff", "#0038a8")}${DISC(12, 8, 1.4, "#f1c40f")}` },
    PE: { name: "Peru", svg: V3("#d91023", "#fff", "#d91023") },
    PH: { name: "Philippines", svg: `${H2("#0038a8", "#ce1126")}${TRI("#fff", 10.5)}${DISC(3.6, 8, 1.8, "#fcd116")}` },
    QA: { name: "Qatar", svg: `<rect width="24" height="16" fill="#8d1b3d"/><polygon points="0,0 7.2,0 9.6,1.33 7.2,2.67 9.6,4 7.2,5.33 9.6,6.67 7.2,8 9.6,9.33 7.2,10.67 9.6,12 7.2,13.33 9.6,14.67 7.2,16 0,16" fill="#fff"/>` },
    RU: { name: "Russia", svg: H3("#fff", "#0039a6", "#d52b1e") },
    RW: { name: "Rwanda", svg: `${H3W("#00a1de", "#fad201", "#20603d", 8, 4)}${DISC(18.8, 3.8, 2, "#e5be01")}` },
    KN: { name: "Saint Kitts and Nevis", svg: `<rect width="24" height="16" fill="#ce1126"/><polygon points="0,0 24,0 0,16" fill="#009e49"/><path d="M0 16L24 0" stroke="#fcd116" stroke-width="5.2"/><path d="M0 16L24 0" stroke="#000" stroke-width="3.2"/>${STAR(8.5, 10.5, 1.5, "#fff")}${STAR(15.5, 5.5, 1.5, "#fff")}` },
    LC: { name: "Saint Lucia", svg: `<rect width="24" height="16" fill="#66ccff"/><polygon points="12,2.2 17.5,14 6.5,14" fill="#fff"/><polygon points="12,4 16.3,14 7.7,14" fill="#000"/><polygon points="12,8 17.5,14 6.5,14" fill="#fcd116"/>` },
    VC: { name: "Saint Vincent and the Grenadines", svg: `${V3W("#0072c6", "#fcd116", "#009e60", 6, 12)}<polygon points="10.2,6.5 11.4,4.5 12.6,6.5 11.4,8.5" fill="#009e60"/><polygon points="11.4,6.5 12.6,4.5 13.8,6.5 12.6,8.5" fill="#009e60"/><polygon points="10.8,8.8 12,6.8 13.2,8.8 12,10.8" fill="#009e60"/>` },
    WS: { name: "Samoa", svg: `<rect width="24" height="16" fill="#ce1126"/><rect width="12" height="8" fill="#002b7f"/>${DOTS([[6,2],[3.5,4.2],[8.5,4.2],[6,6.3],[7.2,5.3]], .62, "#fff")}` },
    SM: { name: "San Marino", svg: `${H2("#fff", "#5eb6e4")}${DISC(12, 8, 2, "#b59a57")}` },
    ST: { name: "São Tomé and Príncipe", svg: `${H3("#12ad2b", "#ffce00", "#12ad2b")}${TRI("#d21034", 9)}${STAR(13, 8, 1.5, "#000")}${STAR(18.5, 8, 1.5, "#000")}` },
    SA: { name: "Saudi Arabia", svg: `<rect width="24" height="16" fill="#006c35"/><rect x="5" y="5.8" width="14" height="2" rx=".7" fill="#fff"/><path d="M5.5 10.5h12.5" stroke="#fff" stroke-width="1.1"/>` },
    SN: { name: "Senegal", svg: `${V3("#00853f", "#fdef42", "#e31b23")}${STAR(12, 8, 2.2, "#00853f")}` },
    RS: { name: "Serbia", svg: `${H3("#c6363c", "#0c4076", "#fff")}<rect x="5.4" y="4.8" width="4" height="5.8" rx="1" fill="#c6363c" stroke="#edb92e" stroke-width=".6"/>` },
    SC: { name: "Seychelles", svg: `<rect width="24" height="16" fill="#007a3d"/><polygon points="0,16 0,0 8,0" fill="#003f87"/><polygon points="0,16 8,0 16,0" fill="#fcd856"/><polygon points="0,16 16,0 24,0 24,5.3" fill="#d62828"/><polygon points="0,16 24,5.3 24,10.7" fill="#fff"/>` },
    SL: { name: "Sierra Leone", svg: H3("#1eb53a", "#fff", "#0072c6") },
    SG: { name: "Singapore", svg: `${H2("#ef3340", "#fff")}${CRESC(5, 4, 2.6, "#fff", "#ef3340", 0.75)}${DOTS([[7.5,2.4],[8.8,3.6],[8.3,5.2],[6.7,5.2],[6.2,3.6]], .48, "#fff")}` },
    SK: { name: "Slovakia", svg: `${H3("#fff", "#0b4ea2", "#ee1c25")}<rect x="5.2" y="4.8" width="4.2" height="5.6" rx="1.2" fill="#ee1c25" stroke="#fff" stroke-width=".55"/><path d="M7.3 5.8v3.6M6.1 6.9h2.4M5.8 8.3h3" stroke="#fff" stroke-width=".65"/>` },
    SI: { name: "Slovenia", svg: `${H3("#fff", "#005ce6", "#ed1c24")}<rect x="5.2" y="3.5" width="3.4" height="3.8" rx=".8" fill="#005ce6" stroke="#fff" stroke-width=".45"/>` },
    SB: { name: "Solomon Islands", svg: `<rect width="24" height="16" fill="#215b33"/><polygon points="0,0 24,0 0,16" fill="#0051ba"/><path d="M0 16L24 0" stroke="#fcd116" stroke-width="2"/>${DOTS([[2.4,2.4],[6.4,2.4],[4.4,4.2],[2.4,6],[6.4,6]], .68, "#fff")}` },
    SO: { name: "Somalia", svg: `<rect width="24" height="16" fill="#4189dd"/>${STAR(12, 8, 3.8, "#fff")}` },
    ZA: { name: "South Africa", svg: `<rect width="24" height="8" fill="#e03c31"/><rect y="8" width="24" height="8" fill="#001489"/><path d="M0 0l10 8-10 8" fill="#000"/><path d="M0 0l11 8h13" fill="none" stroke="#fff" stroke-width="4.6"/><path d="M0 16l11-8h13" fill="none" stroke="#fff" stroke-width="4.6"/><path d="M0 0l11 8h13M0 16l11-8" fill="none" stroke="#007749" stroke-width="3"/><path d="M0 2l8.2 6L0 14" fill="none" stroke="#ffb81c" stroke-width="1"/>` },
    SS: { name: "South Sudan", svg: `${H3("#000", "#da121a", "#078930")}<rect y="5" width="24" height=".8" fill="#fff"/><rect y="10.2" width="24" height=".8" fill="#fff"/>${TRI("#0f47af", 10.2)}${STAR(3.4, 8, 2.2, "#fcdd09", -18)}` },
    LK: { name: "Sri Lanka", svg: `<rect width="24" height="16" fill="#ffbe29"/><rect x="1.5" y="1.5" width="3" height="13" fill="#00534e"/><rect x="4.5" y="1.5" width="3" height="13" fill="#eb7400"/><rect x="9" y="1.5" width="13.5" height="13" fill="#8d153a"/>${DISC(15.8, 8, 2.8, "#ffbe29")}` },
    SD: { name: "Sudan", svg: PAN_ARAB("#d21034", "#fff", "#000", "#007229") },
    SR: { name: "Suriname", svg: `<rect width="24" height="16" fill="#377e3f"/><rect y="3.2" width="24" height="9.6" fill="#fff"/><rect y="4.8" width="24" height="6.4" fill="#b40a2d"/>${STAR(12, 8, 2.6, "#ecc81d")}` },
    SY: { name: "Syria", svg: `${H3("#007a3d", "#fff", "#000")}${STAR(7.5, 8, 1.5, "#ce1126")}${STAR(12, 8, 1.5, "#ce1126")}${STAR(16.5, 8, 1.5, "#ce1126")}` },
    TZ: { name: "Tanzania", svg: `<rect width="24" height="16" fill="#00a3dd"/><polygon points="0,0 24,0 0,16" fill="#1eb53a"/><path d="M0 16L24 0" stroke="#fcd116" stroke-width="5.2"/><path d="M0 16L24 0" stroke="#000" stroke-width="3.2"/>` },
    TH: { name: "Thailand", svg: `<rect width="24" height="16" fill="#a51931"/><rect y="2.7" width="24" height="10.6" fill="#fff"/><rect y="5.3" width="24" height="5.4" fill="#2d2a4a"/>` },
    TL: { name: "Timor-Leste", svg: `<rect width="24" height="16" fill="#dc241f"/>${TRI("#ffc726", 12)}${TRI("#000", 8.2)}${STAR(2.8, 8, 1.9, "#fff", -18)}` },
    TG: { name: "Togo", svg: `${H5(["#006a4e", "#ffce00", "#006a4e", "#ffce00", "#006a4e"])}<rect width="9.6" height="9.6" fill="#d21034"/>${STAR(4.8, 4.8, 2.6, "#fff")}` },
    TO: { name: "Tonga", svg: `<rect width="24" height="16" fill="#c10000"/><rect width="10" height="8" fill="#fff"/><path d="M5 1.8v4.4M2.8 4h4.4" stroke="#c10000" stroke-width="1.6"/>` },
    TT: { name: "Trinidad and Tobago", svg: `<rect width="24" height="16" fill="#ce1126"/><path d="M2 0l19 16" stroke="#fff" stroke-width="5.2"/><path d="M2 0l19 16" stroke="#000" stroke-width="3.2"/>` },
    TN: { name: "Tunisia", svg: `<rect width="24" height="16" fill="#e70013"/>${DISC(12, 8, 4.2, "#fff")}${CRESC(12, 8, 2.6, "#e70013", "#fff", 0.7)}${STAR(13.5, 8, 1.2, "#e70013")}` },
    TM: { name: "Turkmenistan", svg: `<rect width="24" height="16" fill="#28ae60"/><rect x="3" width="3.6" height="16" fill="#c8102e"/><path d="M4.8 1v14" stroke="#f5b82e" stroke-width="1.4" stroke-dasharray="1.8 1.2"/>${CRESC(9.5, 4.2, 1.9, "#fff", "#28ae60", -0.6)}${DOTS([[11.8,2.8],[12.8,4],[11.8,5.2],[10.8,4],[12.4,5.8]], .42, "#fff")}` },
    TV: { name: "Tuvalu", svg: ENSIGN("#5b97b1", DOTS([[15,12],[17.5,9],[20,7],[21.5,3.5],[19,11.5],[16.8,5.5]], .65, "#ffce00")) },
    UG: { name: "Uganda", svg: `<rect width="24" height="2.67" fill="#000"/><rect y="2.67" width="24" height="2.67" fill="#fcdc04"/><rect y="5.34" width="24" height="2.66" fill="#d90000"/><rect y="8" width="24" height="2.67" fill="#000"/><rect y="10.67" width="24" height="2.66" fill="#fcdc04"/><rect y="13.33" width="24" height="2.67" fill="#d90000"/>${DISC(12, 8, 2.5, "#fff")}${DISC(12, 8, 1.1, "#000")}` },
    AE: { name: "United Arab Emirates", svg: `${H3("#00732f", "#fff", "#000")}<rect width="6.2" height="16" fill="#ff0000"/>` },
    UY: { name: "Uruguay", svg: `${STRIPES(9, "#fff", "#0038a8")}<rect width="9.5" height="8.9" fill="#fff"/>${DISC(4.75, 4.45, 2.4, "#fcd116")}` },
    VU: { name: "Vanuatu", svg: `<rect width="24" height="8" fill="#d21034"/><rect y="8" width="24" height="8" fill="#009543"/><path d="M0 0l10 8-10 8" fill="#000"/><path d="M0 0l10 8h14M0 16l10-8" fill="none" stroke="#fdce12" stroke-width="1.2"/>${DISC(3.8, 8, 1.8, "#fdce12")}${DISC(3.8, 8, 1, "#000")}` },
    VE: { name: "Venezuela", svg: `${H3("#ffcc00", "#00247d", "#cf142b")}${DOTS([[9,8.4],[10,7.2],[11.3,6.6],[12.7,6.6],[14,7.2],[15,8.4]], .42, "#fff")}` },
    VN: { name: "Vietnam", svg: `<rect width="24" height="16" fill="#da251d"/>${STAR(12, 8, 4.4, "#ffff00")}` },
    YE: { name: "Yemen", svg: H3("#ce1126", "#fff", "#000") },
    ZM: { name: "Zambia", svg: `<rect width="24" height="16" fill="#198a00"/><rect x="16.2" y="6.2" width="2.6" height="9.8" fill="#de2010"/><rect x="18.8" y="6.2" width="2.6" height="9.8" fill="#000"/><rect x="21.4" y="6.2" width="2.6" height="9.8" fill="#ef7d00"/>${DISC(20.1, 3.4, 1.4, "#ef7d00")}` },
    ZW: { name: "Zimbabwe", svg: `<rect width="24" height="16" fill="#319208"/><rect y="2.3" width="24" height="11.4" fill="#ffd200"/><rect y="4.6" width="24" height="6.8" fill="#de2010"/><rect y="6.8" width="24" height="2.4" fill="#000"/><polygon points="0,0 10.5,8 0,16" fill="#fff" stroke="#000" stroke-width="1"/>${STAR(3.6, 8, 2.2, "#de2010")}${DISC(3.6, 8, 1, "#ffd200")}` },

    // ── Notable Non-UN Nations, Observer States & Territories ──
    PS: { name: "Palestine", svg: PAN_ARAB("#000", "#fff", "#007a3d", "#ce1126") },
    VA: { name: "Vatican City", svg: `${V2("#ffe000", "#fff")}${DISC(18, 8, 2.1, "#d4af37")}` },
    TW: { name: "Taiwan", svg: `<rect width="24" height="16" fill="#fe0000"/><rect width="12" height="8" fill="#000095"/>${DISC(6, 4, 2.2, "#fff")}` },
    XK: { name: "Kosovo", svg: `<rect width="24" height="16" fill="#244aa5"/><polygon points="10,7 12.2,5.5 14.5,7.8 12.5,11 10.5,10" fill="#d0a650"/>${DOTS([[7.5,3.5],[9.2,2.8],[11,2.4],[13,2.4],[14.8,2.8],[16.5,3.5]], .55, "#fff")}` },
    HK: { name: "Hong Kong", svg: `<rect width="24" height="16" fill="#de2910"/>${DOTS([[12,5.5],[14.4,7.3],[13.5,10.2],[10.5,10.2],[9.6,7.3]], 1.4, "#fff")}` },
    MO: { name: "Macau", svg: `<rect width="24" height="16" fill="#00785e"/>${DISC(12, 8.8, 2.8, "#fff")}${DOTS([[9,4.2],[10.5,3.3],[12,2.8],[13.5,3.3],[15,4.2]], .5, "#ffde00")}` },
    PR: { name: "Puerto Rico", svg: `${STRIPES(5, "#ed0000", "#fff")}${TRI("#0050f0", 10.5)}${STAR(3.6, 8, 2, "#fff")}` },
    GL: { name: "Greenland", svg: `${H2("#fff", "#d00c33")}<path d="M4.2 8a4.5 4.5 0 0 1 9 0z" fill="#d00c33"/><path d="M4.2 8a4.5 4.5 0 0 0 9 0z" fill="#fff"/>` },
    FO: { name: "Faroe Islands", svg: NORDIC("#fff", "#0065bd", "#ed2939") },
    GI: { name: "Gibraltar", svg: `${H3W("#fff", "#fff", "#da000c", 5.3, 5.4)}<rect x="9" y="5.5" width="6" height="5.2" fill="#da000c"/><rect x="10.8" y="8" width="2.4" height="2.7" fill="#fff"/>${DISC(12, 12.6, 1.1, "#f7d117")}` },
    BM: { name: "Bermuda", svg: ENSIGN("#cf142b", `<rect x="15.5" y="6.2" width="4.4" height="5" rx=".8" fill="#fff" stroke="#006600" stroke-width=".6"/>${DISC(17.7, 8.5, 1.1, "#cf142b")}`) },
    AX: { name: "Åland Islands", svg: NORDIC("#0053a5", "#ffce00", "#d21034") },
    AW: { name: "Aruba", svg: `<rect width="24" height="16" fill="#418fde"/><rect y="10.4" width="24" height=".9" fill="#ffd100"/><rect y="12.2" width="24" height=".9" fill="#ffd100"/>${STAR(4.4, 4.2, 2.2, "#ef3340")}` },
    CW: { name: "Curaçao", svg: `<rect width="24" height="16" fill="#002b7f"/><rect y="10" width="24" height="2" fill="#f9e814"/>${STAR(3.2, 3.2, 1.3, "#fff")}${STAR(6.2, 5.6, 2, "#fff")}` },
    PF: { name: "French Polynesia", svg: `${H3W("#ce1126", "#fff", "#ce1126", 4, 8)}${DISC(12, 8, 2.8, "#0055a4")}<path d="M9.6 8.2h4.8v2.2a2.4 2.4 0 0 1-4.8 0z" fill="#ffce00"/>` },
    NC: { name: "New Caledonia", svg: `${H3("#0035ad", "#ed4135", "#009543")}${DISC(9, 8, 3.6, "#fae600")}` },
    CK: { name: "Cook Islands", svg: ENSIGN("#012169", `<circle cx="17.5" cy="9" r="3.8" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray=".8 .9"/>`) },
    NU: { name: "Niue", svg: `${ENSIGN("#fedd00")}${DISC(5.5, 4, 1.2, "#fedd00")}` },
    EH: { name: "Western Sahara", svg: `${PAN_ARAB("#000", "#fff", "#007a3d", "#c4111b")}${CRESC(12.2, 8, 2, "#c4111b", "#fff", 0.6)}${STAR(14, 8, 1, "#c4111b")}` },
    IM: { name: "Isle of Man", svg: `<rect width="24" height="16" fill="#cf142b"/><path d="M12 8l1.6-3.2 2.4.6M12 8l3.2 1.8-.4 2.5M12 8L8.2 9.4 7.8 6.8" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>` },
    JE: { name: "Jersey", svg: `<rect width="24" height="16" fill="#fff"/><path d="M0 0l24 16M24 0L0 16" stroke="#df111a" stroke-width="2.6"/>${DISC(12, 3, 1.6, "#d4af37")}` },
    GG: { name: "Guernsey", svg: `${CROSS("#fff", "#e8112d", 4)}${CROSS("transparent", "#f9dd16", 1.5)}` },
    EU: { name: "European Union", svg: `<rect width="24" height="16" fill="#003399"/><circle cx="12" cy="8" r="4.8" fill="none" stroke="#ffcc00" stroke-width="1.2" stroke-dasharray=".9 1.6"/>` },

    // ── Easter Egg Flags! ──
    UN: {
      name: "Earth (UN)",
      svg: `<rect width="24" height="16" fill="#009edb"/><circle cx="12" cy="7.6" r="4.4" fill="none" stroke="#fff" stroke-width=".9"/><ellipse cx="12" cy="7.6" rx="2.1" ry="4.4" fill="none" stroke="#fff" stroke-width=".65"/><path d="M7.6 7.6h8.8M8.3 5.2h7.4M8.3 10h7.4" stroke="#fff" stroke-width=".55"/><path d="M6.4 6.5c-.7 4.2 1.8 6.8 5.6 7.2c3.8-.4 6.3-3 5.6-7.2" fill="none" stroke="#fff" stroke-width="1.15" stroke-linecap="round"/>`
    },
    CHESS: {
      name: "Chess World",
      svg: `<rect width="24" height="16" fill="#111827"/><g fill="#f8fafc"><rect x="0" y="0" width="6" height="4"/><rect x="12" y="0" width="6" height="4"/><rect x="6" y="4" width="6" height="4"/><rect x="18" y="4" width="6" height="4"/><rect x="0" y="8" width="6" height="4"/><rect x="12" y="8" width="6" height="4"/><rect x="6" y="12" width="6" height="4"/><rect x="18" y="12" width="6" height="4"/></g><polygon points="7.5,11 8.6,5.5 12,8.5 15.4,5.5 16.5,11" fill="#fbbf24" stroke="#78350f" stroke-width=".6"/>`
    },
    MARS: {
      name: "Mars",
      svg: `<defs><linearGradient id="pcMarsBg" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#1c0a0a"/><stop offset="100%" stop-color="#3b0d0c"/></linearGradient></defs><rect width="24" height="16" fill="url(#pcMarsBg)"/><circle cx="4" cy="3.5" r=".6" fill="#fef08a"/><circle cx="20" cy="12.5" r=".5" fill="#fff"/><ellipse cx="12" cy="8.5" rx="9" ry="2.2" transform="rotate(-14 12 8.5)" fill="none" stroke="#fdba74" stroke-width=".8" opacity=".75"/><circle cx="12" cy="8" r="4.8" fill="#ea580c"/><circle cx="10.4" cy="6.6" r="1.4" fill="#fb923c" opacity=".7"/><circle cx="13.8" cy="9.4" r="1" fill="#9a3412" opacity=".7"/>`
    }
  };

  // Every bot on the roster gets a crisp SVG flag!
  const BOT_FLAGS = {
    cpu: "CHESS", bezkitty: "UZ", superfrog: "CHESS", shrimp: "UN", paper: "UZ", joe: "GB",
    bord: "NZ", jonathan: "AU", alien: "MARS", secret_hero: "CHESS", chatgpt: "UN", maggy: "NO",
    dr_nakamura: "JP", paperbot: "UZ", fisherman: "CHESS", papermaster: "CHESS",
    dr_boom: "DE", drook: "MARS", platinumman: "CH", catman: "CHESS", jolly_paper: "UZ",
    // Season 5 Balanced Roster + Super-GMs
    tofu: "JP", pixel_pete: "GB", noodle: "KR", pebble: "IS", pancake: "CA", waffles: "NL",
    daisy: "IE", taco: "MX", marcus: "BR", chloe_p: "FR", otto_r: "DE", nia_f: "PL",
    felix_g: "IE", maya_c: "ES", omar_t: "EG", zara_k: "TR", leo_s: "AR", tessa_n: "GB-SCT",
    rafa_b: "ES", viktor_z: "UA", chessbek_y: "UZ", soren_x: "SE", ariel_gm: "CH",
    prags_r: "IN", nodirbek: "UZ", javo_sins: "UZ", fabi_caro: "IT",
    guki_d: "IN", hans_chessmann: "NL",
    milo_pawn: "AU", sienna_b: "FR", bruno_k: "GB", kira_v: "AZ", dante_m: "IT", helena_q: "PT",
    gene_tower: "PH", callum_mcrook: "GB-SCT", cian_ocastle: "IE", bilal_shah: "PK",
    laylo_nodir: "UZ", ju_moon: "CN", tanja_storm: "IN", anna_frost: "UA"
  };

  const COUNTRIES = Object.entries(FLAGS)
    .map(([code, v]) => ({ code, name: v.name }))
    .sort((a, b) => {
      const eggs = ["UN", "CHESS", "MARS"];
      const ae = eggs.indexOf(a.code), be = eggs.indexOf(b.code);
      if (ae !== -1 || be !== -1) {
        if (ae === -1) return -1;
        if (be === -1) return 1;
        return ae - be;
      }
      return a.name.localeCompare(b.name);
    });

  function getFlagSvg(code, height = 14) {
    if (!code) return "";
    const k = String(code).toUpperCase();
    const f = FLAGS[k];
    if (!f) return "";
    const w = Math.round(height * 1.5);
    return wrap(f.svg, f.name, k, w, height);
  }

  function getBotFlagSvg(botId, height = 12) {
    const code = BOT_FLAGS[botId] || "UN";
    return getFlagSvg(code, height);
  }

  function getCountryLabel(code) {
    const f = FLAGS[String(code || "").toUpperCase()];
    return f ? f.name : "";
  }

  window.PaperChessFlags = {
    FLAGS,
    COUNTRIES,
    BOT_FLAGS,
    getFlagSvg,
    getBotFlagSvg,
    getCountryLabel
  };
})();
