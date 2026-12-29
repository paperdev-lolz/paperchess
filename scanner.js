/* PaperChess 100% Client-Side Board Diagram & Screenshot Scanner
 * Zero external APIs, zero npm packages — pure HTML5 Canvas API!
 * Supports: Upload · Drag-and-drop · Ctrl+V paste · Auto 8×8 grid detection
 * · Manual draggable 4-corner crop · Piece classification via SVG templates
 * · Interactive 8×8 verification board · Export straight to Builder or SF19!
 */
(() => {
  const PIECE_CODES = ["P", "N", "B", "R", "Q", "K", "p", "n", "b", "r", "q", "k"];
  const PIECE_TYPES = ["p", "n", "b", "r", "q", "k"];
  const TMPL_SIZE = 28;
  const BOARD_START_FEN = "rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR";

  let deps = {
    pieceSvg: () => "",
    loadToBuilder: () => {},
    loadToAnalyze: () => {},
    toast: () => {}
  };

  let imgEl = null;
  let canvas = null;
  let ctx = null;
  let displayScale = 1;
  // 4 corners in *original image* pixel coordinates: TL, TR, BR, BL
  let corners = null;
  let dragCornerIdx = -1;
  let boardGrid = Array.from({ length: 8 }, () => Array(8).fill(""));
  let flipScan = false;
  let selectedPalette = ""; // "" = eraser / empty, or "P".."k"
  let templates = null;     // [{ type: "p", mask: Float32Array }]
  let initialized = false;

  const $ = id => document.getElementById(id);

  function tMsg(fallback) {
    const fn = window.PaperChessI18n?.tText;
    return fn ? fn(fallback) : fallback;
  }

  /* ── Build normalized 28×28 silhouette templates from our own SVG pieces ── */
  async function ensureTemplates() {
    if (templates) return templates;
    const built = [];
    for (const pt of PIECE_TYPES) {
      const svgStr = deps.pieceSvg(pt.toUpperCase(), "classic");
      if (!svgStr) continue;
      const fullSvg = svgStr.includes("xmlns=")
        ? svgStr
        : svgStr.replace("<svg", '<svg xmlns="http://www.w3.org/2000/svg"');
      const mask = await rasterizeSvgMask(fullSvg);
      if (mask) built.push({ type: pt, mask });
    }
    templates = built;
    return templates;
  }

  function rasterizeSvgMask(svgMarkup) {
    return new Promise(resolve => {
      const blob = new Blob([svgMarkup], { type: "image/svg+xml;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const im = new Image();
      im.onload = () => {
        const c = document.createElement("canvas");
        c.width = TMPL_SIZE;
        c.height = TMPL_SIZE;
        const g = c.getContext("2d");
        g.clearRect(0, 0, TMPL_SIZE, TMPL_SIZE);
        g.drawImage(im, 0, 0, TMPL_SIZE, TMPL_SIZE);
        URL.revokeObjectURL(url);
        const data = g.getImageData(0, 0, TMPL_SIZE, TMPL_SIZE).data;
        const raw = new Float32Array(TMPL_SIZE * TMPL_SIZE);
        let minX = TMPL_SIZE, maxX = -1, minY = TMPL_SIZE, maxY = -1;
        for (let y = 0; y < TMPL_SIZE; y++) {
          for (let x = 0; x < TMPL_SIZE; x++) {
            const a = data[(y * TMPL_SIZE + x) * 4 + 3] / 255;
            raw[y * TMPL_SIZE + x] = a;
            if (a > 0.25) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        resolve(normalizeBBoxMask(raw, TMPL_SIZE, minX, minY, maxX, maxY));
      };
      im.onerror = () => { URL.revokeObjectURL(url); resolve(null); };
      im.src = url;
    });
  }

  function normalizeBBoxMask(raw, size, minX, minY, maxX, maxY) {
    const out = new Float32Array(TMPL_SIZE * TMPL_SIZE);
    if (maxX < minX || maxY < minY) return out;
    const bw = Math.max(1, maxX - minX + 1);
    const bh = Math.max(1, maxY - minY + 1);
    const pad = 2;
    const inner = TMPL_SIZE - pad * 2;
    const scale = inner / Math.max(bw, bh);
    const dw = bw * scale;
    const dh = bh * scale;
    const ox = pad + (inner - dw) / 2;
    const oy = pad + (inner - dh) / 2;
    let sumSq = 0;
    for (let y = 0; y < TMPL_SIZE; y++) {
      for (let x = 0; x < TMPL_SIZE; x++) {
        const sx = Math.floor(minX + (x - ox) / scale);
        const sy = Math.floor(minY + (y - oy) / scale);
        if (sx >= minX && sx <= maxX && sy >= minY && sy <= maxY && sx >= 0 && sx < size && sy >= 0 && sy < size) {
          const v = raw[sy * size + sx];
          out[y * TMPL_SIZE + x] = v;
          sumSq += v * v;
        }
      }
    }
    const norm = Math.sqrt(sumSq) || 1;
    for (let i = 0; i < out.length; i++) out[i] /= norm;
    return out;
  }

  /* ── Auto-detect the square 8×8 chessboard rectangle ── */
  function detectBoardRect(image) {
    const iw = image.naturalWidth || image.width;
    const ih = image.naturalHeight || image.height;
    const maxDim = 320;
    const sc = Math.min(1, maxDim / Math.max(iw, ih));
    const sw = Math.max(16, Math.round(iw * sc));
    const sh = Math.max(16, Math.round(ih * sc));
    const off = document.createElement("canvas");
    off.width = sw;
    off.height = sh;
    const g = off.getContext("2d");
    g.drawImage(image, 0, 0, sw, sh);
    const px = g.getImageData(0, 0, sw, sh).data;

    const lum = (x, y) => {
      const i = (y * sw + x) * 4;
      return px[i] * 0.299 + px[i + 1] * 0.587 + px[i + 2] * 0.114;
    };

    // Row & column edge-energy profiles
    const rowE = new Float32Array(sh);
    const colE = new Float32Array(sw);
    for (let y = 1; y < sh - 1; y++) {
      let s = 0;
      for (let x = 1; x < sw - 1; x++) {
        s += Math.abs(lum(x, y + 1) - lum(x, y - 1));
      }
      rowE[y] = s / sw;
    }
    for (let x = 1; x < sw - 1; x++) {
      let s = 0;
      for (let y = 1; y < sh - 1; y++) {
        s += Math.abs(lum(x + 1, y) - lum(x - 1, y));
      }
      colE[x] = s / sh;
    }

    const findSpan = (arr, len) => {
      let peak = 0;
      for (let i = 0; i < len; i++) if (arr[i] > peak) peak = arr[i];
      const thr = Math.max(8, peak * 0.32);
      let lo = 0, hi = len - 1;
      for (let i = 0; i < len; i++) { if (arr[i] >= thr) { lo = i; break; } }
      for (let i = len - 1; i >= 0; i--) { if (arr[i] >= thr) { hi = i; break; } }
      return [lo, hi];
    };

    let [x0, x1] = findSpan(colE, sw);
    let [y0, y1] = findSpan(rowE, sh);
    let bw = x1 - x0;
    let bh = y1 - y0;

    // Make sure the detected crop is a sensible board region (>= 40% of min dimension)
    if (bw < sw * 0.35 || bh < sh * 0.35) {
      const side = Math.min(sw, sh) * 0.94;
      x0 = (sw - side) / 2;
      y0 = (sh - side) / 2;
      x1 = x0 + side;
      y1 = y0 + side;
    } else {
      // Gently square off if nearly square (most digital chess screenshots!)
      const ratio = bw / Math.max(1, bh);
      if (ratio > 0.8 && ratio < 1.25) {
        const side = (bw + bh) / 2;
        const cx = (x0 + x1) / 2;
        const cy = (y0 + y1) / 2;
        x0 = Math.max(0, cx - side / 2);
        y0 = Math.max(0, cy - side / 2);
        x1 = Math.min(sw, x0 + side);
        y1 = Math.min(sh, y0 + side);
      }
    }

    const inv = 1 / sc;
    return [
      { x: x0 * inv, y: y0 * inv },
      { x: x1 * inv, y: y0 * inv },
      { x: x1 * inv, y: y1 * inv },
      { x: x0 * inv, y: y1 * inv }
    ];
  }

  /* ── Render image + draggable 8×8 grid overlay ── */
  function renderCropCanvas() {
    if (!imgEl || !canvas || !ctx || !corners) return;
    const iw = imgEl.naturalWidth || imgEl.width;
    const ih = imgEl.naturalHeight || imgEl.height;
    const maxW = 360, maxH = 330;
    displayScale = Math.min(1, maxW / iw, maxH / ih);
    const dw = Math.max(120, Math.round(iw * displayScale));
    const dh = Math.max(120, Math.round(ih * displayScale));
    if (canvas.width !== dw || canvas.height !== dh) {
      canvas.width = dw;
      canvas.height = dh;
    }
    ctx.clearRect(0, 0, dw, dh);
    ctx.drawImage(imgEl, 0, 0, dw, dh);

    const pts = corners.map(p => ({ x: p.x * displayScale, y: p.y * displayScale }));
    const lerp = (a, b, t) => ({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
    const bilerp = (u, v) => lerp(lerp(pts[0], pts[1], u), lerp(pts[3], pts[2], u), v);

    // Subtle dark mask outside the selected quad
    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.beginPath();
    ctx.rect(0, 0, dw, dh);
    ctx.moveTo(pts[0].x, pts[0].y);
    ctx.lineTo(pts[3].x, pts[3].y);
    ctx.lineTo(pts[2].x, pts[2].y);
    ctx.lineTo(pts[1].x, pts[1].y);
    ctx.closePath();
    ctx.fill("evenodd");
    ctx.restore();

    // 8×8 grid lines
    ctx.save();
    ctx.strokeStyle = "rgba(74,222,128,0.8)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 8; i++) {
      const t = i / 8;
      const l = bilerp(0, t), r = bilerp(1, t);
      ctx.beginPath(); ctx.moveTo(l.x, l.y); ctx.lineTo(r.x, r.y); ctx.stroke();
      const top = bilerp(t, 0), bot = bilerp(t, 1);
      ctx.beginPath(); ctx.moveTo(top.x, top.y); ctx.lineTo(bot.x, bot.y); ctx.stroke();
    }
    // Outer frame
    ctx.strokeStyle = "#4ade80";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < 4; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.closePath();
    ctx.stroke();

    // Draggable corner handles
    pts.forEach((p, idx) => {
      ctx.beginPath();
      ctx.arc(p.x, p.y, dragCornerIdx === idx ? 9 : 7, 0, Math.PI * 2);
      ctx.fillStyle = dragCornerIdx === idx ? "#facc15" : "#22c55e";
      ctx.fill();
      ctx.strokeStyle = "#0b0f14";
      ctx.lineWidth = 2;
      ctx.stroke();
    });
    ctx.restore();
  }

  /* ── Sample warped 8×8 board into 512×512 canvas & classify all 64 squares ── */
  async function scanGridToBoard() {
    if (!imgEl || !corners) return;
    await ensureTemplates();
    const CELL = 48;
    const S = CELL * 8;
    const off = document.createElement("canvas");
    off.width = S;
    off.height = S;
    const g = off.getContext("2d");

    // Draw original image onto an offscreen source buffer for bilinear quad sampling
    const srcW = imgEl.naturalWidth || imgEl.width;
    const srcH = imgEl.naturalHeight || imgEl.height;
    const srcCanvas = document.createElement("canvas");
    srcCanvas.width = srcW;
    srcCanvas.height = srcH;
    const sg = srcCanvas.getContext("2d");
    sg.drawImage(imgEl, 0, 0);
    const srcData = sg.getImageData(0, 0, srcW, srcH).data;
    const dstImg = g.createImageData(S, S);
    const dst = dstImg.data;
    const [tl, tr, br, bl] = corners;

    for (let y = 0; y < S; y++) {
      const v = (y + 0.5) / S;
      const lx = tl.x + (bl.x - tl.x) * v;
      const ly = tl.y + (bl.y - tl.y) * v;
      const rx = tr.x + (br.x - tr.x) * v;
      const ry = tr.y + (br.y - tr.y) * v;
      for (let x = 0; x < S; x++) {
        const u = (x + 0.5) / S;
        const sx = Math.max(0, Math.min(srcW - 1, Math.round(lx + (rx - lx) * u)));
        const sy = Math.max(0, Math.min(srcH - 1, Math.round(ly + (ry - ly) * u)));
        const si = (sy * srcW + sx) * 4;
        const di = (y * S + x) * 4;
        dst[di] = srcData[si];
        dst[di + 1] = srcData[si + 1];
        dst[di + 2] = srcData[si + 2];
        dst[di + 3] = 255;
      }
    }
    g.putImageData(dstImg, 0, 0);

    // Estimate median light & dark square background RGB from corner margins of cells
    const lightBgSamples = [], darkBgSamples = [];
    const colDist = (r, gr, b, ref) => Math.hypot(r - ref[0], gr - ref[1], b - ref[2]);
    const lumOf = (r, gr, b) => r * 0.299 + gr * 0.587 + b * 0.114;

    const sqInfo = [];
    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const ring = [];
        const x0 = c * CELL, y0 = r * CELL;
        // Sample clean inner edge ring (away from grid border & piece center)
        for (let i = 4; i < CELL - 4; i += 3) {
          for (const [px, py] of [[x0 + i, y0 + 5], [x0 + i, y0 + CELL - 6], [x0 + 5, y0 + i], [x0 + CELL - 6, y0 + i]]) {
            const k = (py * S + px) * 4;
            ring.push([dst[k], dst[k + 1], dst[k + 2]]);
          }
        }
        ring.sort((a, b) => lumOf(...a) - lumOf(...b));
        const med = ring[Math.floor(ring.length / 2)] || [180, 180, 180];
        if ((r + c) % 2 === 0) lightBgSamples.push(med);
        else darkBgSamples.push(med);
        sqInfo.push({ r, c, med });
      }
    }
    const medianRgb = arr => {
      if (!arr.length) return [180, 180, 180];
      const rs = arr.map(a => a[0]).sort((a, b) => a - b);
      const gs = arr.map(a => a[1]).sort((a, b) => a - b);
      const bs = arr.map(a => a[2]).sort((a, b) => a - b);
      const m = Math.floor(arr.length / 2);
      return [rs[m], gs[m], bs[m]];
    };
    const lightBg = medianRgb(lightBgSamples);
    const darkBg = medianRgb(darkBgSamples);

    const out = Array.from({ length: 8 }, () => Array(8).fill(""));
    let pieceCount = 0;

    for (let r = 0; r < 8; r++) {
      for (let c = 0; c < 8; c++) {
        const bg = (r + c) % 2 === 0 ? lightBg : darkBg;
        const x0 = c * CELL, y0 = r * CELL;

        // Gather foreground mask & color stats inside the center region
        let fgCount = 0, strongFgCount = 0, edgeSum = 0, brightFg = 0, darkFg = 0, total = 0;
        let minX = TMPL_SIZE, maxX = -1, minY = TMPL_SIZE, maxY = -1;
        const maskRaw = new Float32Array(TMPL_SIZE * TMPL_SIZE);
        const pad = 4;
        const inner = CELL - pad * 2;
        const bgLum = lumOf(...bg);

        for (let my = 0; my < TMPL_SIZE; my++) {
          const py = Math.floor(y0 + pad + (my / TMPL_SIZE) * inner);
          for (let mx = 0; mx < TMPL_SIZE; mx++) {
            const px = Math.floor(x0 + pad + (mx / TMPL_SIZE) * inner);
            const k = (py * S + px) * 4;
            const red = dst[k], grn = dst[k + 1], blu = dst[k + 2];
            const d = colDist(red, grn, blu, bg);
            const lVal = lumOf(red, grn, blu);
            total++;

            // Edge contrast inside cell (both horizontal and vertical so vertical woodgrain doesn't trigger false edges)
            if (mx > 0 && my > 0) {
              const kL = (py * S + (px - 1)) * 4;
              const kU = ((py - 1) * S + px) * 4;
              const gx = Math.abs(lVal - lumOf(dst[kL], dst[kL + 1], dst[kL + 2]));
              const gy = Math.abs(lVal - lumOf(dst[kU], dst[kU + 1], dst[kU + 2]));
              edgeSum += Math.min(gx, gy) * 0.5 + (gx + gy) * 0.25;
            }

            if (d > 40) {
              fgCount++;
              const highContrast = d > 64 || (Math.abs(lVal - bgLum) > 52 && (lVal >= 200 || lVal <= 72));
              if (highContrast) strongFgCount++;
              if (lVal >= 175) brightFg++;
              else if (lVal <= 95) darkFg++;
              const w = Math.min(1, d / 95);
              maskRaw[my * TMPL_SIZE + mx] = w;
              if (mx < minX) minX = mx;
              if (mx > maxX) maxX = mx;
              if (my < minY) minY = my;
              if (my > maxY) maxY = my;
            }
          }
        }

        const fgFrac = fgCount / Math.max(1, total);
        const strongFgFrac = strongFgCount / Math.max(1, total);
        const avgEdge = edgeSum / Math.max(1, total);

        // Empty square check (resistant to woodgrain/marble textures)
        if (strongFgFrac < 0.065 || (fgFrac < 0.14 && avgEdge < 8.0)) continue;

        // Classify piece color: White pieces have noticeably bright interior fills
        const brightRatio = brightFg / Math.max(1, fgCount);
        const darkRatio = darkFg / Math.max(1, fgCount);
        const isWhite = brightRatio >= 0.24 && (brightRatio > darkRatio * 0.55 || lumOf(...bg) < 115);

        // Match piece silhouette against pre-rendered SVG templates
        const normMask = normalizeBBoxMask(maskRaw, TMPL_SIZE, minX, minY, maxX, maxY);
        let bestType = "p";
        let bestScore = -1;
        if (templates && templates.length) {
          for (const tmpl of templates) {
            let dot = 0;
            for (let i = 0; i < normMask.length; i++) dot += normMask[i] * tmpl.mask[i];
            if (dot > bestScore) { bestScore = dot; bestType = tmpl.type; }
          }
        } else {
          // Pure geometric fallback if templates couldn't rasterize
          const hFrac = (maxY - minY + 1) / TMPL_SIZE;
          const wFrac = (maxX - minX + 1) / TMPL_SIZE;
          if (hFrac < 0.72) bestType = "p";
          else if (wFrac > 0.74) bestType = "q";
          else bestType = "r";
        }

        const tr = flipScan ? 7 - r : r;
        const tc = flipScan ? 7 - c : c;
        out[tr][tc] = isWhite ? bestType.toUpperCase() : bestType;
        pieceCount++;
      }
    }

    boardGrid = out;
    renderPreviewBoard();
    updateFenOutput();
    const msg = $("scanStatusMsg");
    if (msg) msg.textContent = `${pieceCount} pieces detected — tap any square on the right to tweak.`;
  }

  /* ── Build FEN from editable 8×8 boardGrid ── */
  function gridToFen() {
    const rows = boardGrid.map(row => {
      let s = "", emp = 0;
      for (const ch of row) {
        if (!ch) emp++;
        else {
          if (emp) { s += emp; emp = 0; }
          s += ch;
        }
      }
      if (emp) s += emp;
      return s;
    });
    const turn = $("scanTurnSel")?.value === "b" ? "b" : "w";
    const rawCastle = String($("scanCastleInp")?.value || "").replace(/[^KQkq]/g, "");
    const castle = rawCastle || "-";
    return `${rows.join("/")} ${turn} ${castle} - 0 1`;
  }

  function updateFenOutput() {
    const out = $("scanFenOut");
    if (out) out.value = gridToFen();
  }

  function renderPreviewBoard() {
    const box = $("scanPreviewBoard");
    if (!box) return;
    box.innerHTML = "";
    for (let vr = 0; vr < 8; vr++) {
      for (let vc = 0; vc < 8; vc++) {
        const r = flipScan ? 7 - vr : vr;
        const c = flipScan ? 7 - vc : vc;
        const ch = boardGrid[r][c];
        const sq = document.createElement("div");
        sq.className = `scan-sq ${(vr + vc) % 2 === 0 ? "l" : "d"}`;
        if (ch) sq.innerHTML = deps.pieceSvg(ch, "classic");
        sq.title = `${"abcdefgh"[c]}${8 - r}`;
        sq.addEventListener("click", () => {
          boardGrid[r][c] = boardGrid[r][c] === selectedPalette ? "" : selectedPalette;
          renderPreviewBoard();
          updateFenOutput();
        });
        box.appendChild(sq);
      }
    }
  }

  function renderPalette() {
    const box = $("scanPalette");
    if (!box) return;
    const items = ["", "K", "Q", "R", "B", "N", "P", "k", "q", "r", "b", "n", "p"];
    box.innerHTML = "";
    for (const code of items) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `scan-pal-btn${selectedPalette === code ? " active" : ""}`;
      btn.title = code || "Eraser (Empty)";
      btn.innerHTML = code ? deps.pieceSvg(code, "classic") : "✕";
      btn.addEventListener("click", () => {
        selectedPalette = code;
        renderPalette();
      });
      box.appendChild(btn);
    }
  }

  function loadImageFromFile(file) {
    if (!file || !file.type.startsWith("image/")) {
      deps.toast(tMsg("Please drop or paste a valid image file."), "bad");
      return;
    }
    const url = URL.createObjectURL(file);
    const im = new Image();
    im.onload = () => {
      URL.revokeObjectURL(url);
      imgEl = im;
      corners = detectBoardRect(im);
      $("scanDropZone").style.display = "none";
      $("scanWorkspace").style.display = "";
      renderCropCanvas();
      scanGridToBoard();
    };
    im.onerror = () => {
      URL.revokeObjectURL(url);
      deps.toast(tMsg("Could not read that image."), "bad");
    };
    im.src = url;
  }

  function openModal() {
    ensureInit();
    const modal = $("scanBoardModal");
    if (!modal) return;
    modal.classList.add("open");
    modal.setAttribute("aria-hidden", "false");
    renderPalette();
    renderPreviewBoard();
    if (!imgEl) {
      $("scanDropZone").style.display = "";
      $("scanWorkspace").style.display = "none";
    }
  }

  function closeModal() {
    const modal = $("scanBoardModal");
    if (!modal) return;
    modal.classList.remove("open");
    modal.setAttribute("aria-hidden", "true");
  }

  function resetToDrop() {
    imgEl = null;
    corners = null;
    $("scanDropZone").style.display = "";
    $("scanWorkspace").style.display = "none";
    if ($("scanFileInput")) $("scanFileInput").value = "";
    if ($("scanStatusMsg")) $("scanStatusMsg").textContent = "";
  }

  function ensureInit() {
    if (initialized) return;
    initialized = true;
    canvas = $("scanCropCanvas");
    ctx = canvas ? canvas.getContext("2d") : null;

    // Seed empty preview with starting position only before first scan
    if (boardGrid.every(row => row.every(c => !c))) {
      BOARD_START_FEN.split("/").forEach((rowStr, r) => {
        let c = 0;
        for (const ch of rowStr) {
          if (/\d/.test(ch)) c += Number(ch);
          else boardGrid[r][c++] = ch;
        }
      });
    }

    $("btnCloseScanModal")?.addEventListener("click", closeModal);
    $("scanBoardModal")?.addEventListener("click", e => {
      if (e.target === $("scanBoardModal")) closeModal();
    });
    window.addEventListener("keydown", e => {
      if (e.key === "Escape" && $("scanBoardModal")?.classList.contains("open")) closeModal();
    });

    // Click to upload
    const dz = $("scanDropZone");
    const fi = $("scanFileInput");
    dz?.addEventListener("click", () => fi?.click());
    fi?.addEventListener("change", () => { if (fi.files?.[0]) loadImageFromFile(fi.files[0]); });

    // Drag & drop
    dz?.addEventListener("dragover", e => { e.preventDefault(); dz.classList.add("drag-over"); });
    dz?.addEventListener("dragleave", () => dz.classList.remove("drag-over"));
    dz?.addEventListener("drop", e => {
      e.preventDefault();
      dz.classList.remove("drag-over");
      const file = e.dataTransfer?.files?.[0];
      if (file) loadImageFromFile(file);
    });

    // Ctrl+V paste anywhere while scanner modal is open
    window.addEventListener("paste", e => {
      if (!$("scanBoardModal")?.classList.contains("open")) return;
      const items = Array.from(e.clipboardData?.items || []);
      const imgItem = items.find(it => it.type.startsWith("image/"));
      if (imgItem) {
        e.preventDefault();
        loadImageFromFile(imgItem.getAsFile());
      }
    });

    // Interactive 4-corner dragging on crop canvas
    if (canvas) {
      const getCanvasPos = e => {
        const rect = canvas.getBoundingClientRect();
        return {
          x: ((e.clientX - rect.left) / rect.width) * canvas.width,
          y: ((e.clientY - rect.top) / rect.height) * canvas.height
        };
      };
      canvas.addEventListener("pointerdown", e => {
        if (!corners) return;
        const pos = getCanvasPos(e);
        let best = -1, bestD = 22;
        corners.forEach((p, idx) => {
          const d = Math.hypot(p.x * displayScale - pos.x, p.y * displayScale - pos.y);
          if (d < bestD) { bestD = d; best = idx; }
        });
        if (best !== -1) {
          dragCornerIdx = best;
          canvas.setPointerCapture(e.pointerId);
          renderCropCanvas();
        }
      });
      canvas.addEventListener("pointermove", e => {
        if (dragCornerIdx === -1 || !corners || !imgEl) return;
        const pos = getCanvasPos(e);
        const iw = imgEl.naturalWidth || imgEl.width;
        const ih = imgEl.naturalHeight || imgEl.height;
        corners[dragCornerIdx] = {
          x: Math.max(0, Math.min(iw, pos.x / displayScale)),
          y: Math.max(0, Math.min(ih, pos.y / displayScale))
        };
        renderCropCanvas();
      });
      const stopDrag = () => {
        if (dragCornerIdx !== -1) {
          dragCornerIdx = -1;
          renderCropCanvas();
        }
      };
      canvas.addEventListener("pointerup", stopDrag);
      canvas.addEventListener("pointercancel", stopDrag);
    }

    $("btnScanAutoGrid")?.addEventListener("click", () => {
      if (!imgEl) return;
      corners = detectBoardRect(imgEl);
      renderCropCanvas();
      scanGridToBoard();
    });
    $("btnScanNewImg")?.addEventListener("click", resetToDrop);
    $("btnScanRun")?.addEventListener("click", scanGridToBoard);
    $("btnScanFlip")?.addEventListener("click", () => {
      flipScan = !flipScan;
      // Flip grid contents too when user toggles orientation after scanning
      boardGrid = boardGrid.slice().reverse().map(row => row.slice().reverse());
      renderPreviewBoard();
      updateFenOutput();
    });
    $("scanTurnSel")?.addEventListener("change", updateFenOutput);
    $("scanCastleInp")?.addEventListener("input", updateFenOutput);
    $("btnScanCopyFen")?.addEventListener("click", async () => {
      const fen = ($("scanFenOut")?.value || gridToFen()).trim();
      try {
        await navigator.clipboard.writeText(fen);
        deps.toast(tMsg("FEN copied!"), "ok");
      } catch {
        deps.toast(fen, "ok");
      }
    });
    $("btnScanToBuilder")?.addEventListener("click", () => {
      const fen = ($("scanFenOut")?.value || gridToFen()).trim();
      closeModal();
      deps.loadToBuilder(fen);
    });
    $("btnScanToAnalyze")?.addEventListener("click", () => {
      const fen = ($("scanFenOut")?.value || gridToFen()).trim();
      closeModal();
      deps.loadToAnalyze(fen);
    });

    $("btnOpenScanImport")?.addEventListener("click", openModal);
    $("btnOpenScanBuilder")?.addEventListener("click", openModal);
  }

  function init(callbacks = {}) {
    deps = { ...deps, ...callbacks };
    ensureInit();
  }

  window.PaperChessScanner = { init, openModal, closeModal, detectBoardRect, gridToFen };
})();
