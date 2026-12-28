# PaperChess Desktop (Rust · Tauri v2)

**Offline-bundled desktop app with full online support.**

- Everything local (**Stockfish 19 Lite NNUE WASM**, 56 bots, Chess960 / Custom FEN vs bots, 286 lessons, 500 historic games, 42 puzzles + Woodpecker, 14 rules + 64 terms Drawer, Position Builder, Board Scanner, Pro OTB Clock, 4 coaches + Browser TTS) runs **100% offline directly from disk** — zero Chrome chrome, zero URL bar, zero `🧩`/`⋮` buttons, crisp native crown `.ico` icon.
- When internet is available, the built-in Desktop Bridge in `app.js` transparently routes `/api/*` and `/ws` to `https://paperchess.onrender.com` / `wss://paperchess.onrender.com/ws`.
- When offline, `NetStatus` pauses only online-only controls cleanly while keeping the rest of PaperChess unlocked.

## Build on GitHub Actions (No VS Build Tools needed!)
Push a tag (e.g. `git tag v6.1.0 && git push origin v6.1.0`) or click **Actions → Build PaperChess Desktop → Run workflow** to download **`PaperChess-Windows-x64` (`paperchess-desktop.exe`)**!

## Build Locally (Windows)
1. Install **Visual Studio C++ Build Tools** (*Desktop development with C++*).
2. Run:
   ```powershell
   node desktop/sync-web.mjs
   cd desktop/src-tauri
   cargo build --release
   ```
   Output: `desktop/src-tauri/target/release/paperchess-desktop.exe`.
