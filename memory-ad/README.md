Memory Game Ad Unit
=====================

This package contains a lightweight, brand-agnostic memory game ad unit built without external libraries.
It includes three fixed-size HTML entry files and supporting assets suitable for preview and GWD integration.

Files
-----
memory-ad/
- index_300x250.html
- index_300x600.html
- index_320x480.html
- css/style.css
- js/preload.js
- js/game.js
- assets/backup_300x250.png
- assets/backup_300x600.png
- assets/backup_320x480.png

How to preview locally
----------------------
Serve the folder with a simple HTTP server and open the files in your browser:

1) Python 3:
   python3 -m http.server 8000
   Open http://localhost:8000/index_300x250.html

Or open the HTML files directly in modern browsers (some features like exit hooks require GWD).

GWD integration notes
---------------------
- Import the HTML/CSS/JS into a GWD creative stage for each size.
- Create an Exit event in GWD named 'clickExit' and ad ops can set the clickthrough URL.
- The code calls window.gwd.actions.exit('clickExit') if available. No hardcoded URLs in code.

Analytics events dispatched (for QA wiring)
------------------------------------------
- bm_game_start: fired on first tile flip. Payload: {}
- bm_pair_match: fired on each correct pair. Payload: { pairsFound, attempts }
- bm_game_complete: fired when all pairs matched. Payload: { attempts, timeMs }
- bm_exit_click: fired when CTA clicked. Payload: {}

Build decisions & limitations
-----------------------------
- Tiles use CSS 3D transforms for smooth flips.
- Visuals are neutral placeholders (numbers and simple colors) to remain brand-agnostic.
- No external libraries. Images kept minimal to keep initial load tiny.
- Backup images provided as PNGs in assets/.
- This preview uses simple numeric faces rather than an image sprite. Replace text faces with images if required by swapping inner face content and adding background images in CSS.

Preview & QA checklist
----------------------
- Test keyboard navigation: tab to tiles, press Enter/Space to flip.
- Verify bm_* events via window.addEventListener in console.
- Add 'clickExit' in GWD Events panel and confirm CTA triggers the creative exit.
