# Alex's Arcade

Static, kid-friendly web games (puzzle, memory, word and math) for grades K-8, built by Kadlec IT Services. This repo holds the game code and assets for the site at games.kadlec.tech (live version 0.1.3, which includes the grade-levels and spelling-grades work). It is a plain static site: HTML, CSS, JavaScript, JSON, SVG and a few PNG files. There is no server-side code and no build step.

## Layout

- index.html, play/, parents/, teachers/, credits/, leaving/, 404.html: site pages
- g/<slug>/: one folder per game (55 games), each with its own LICENSE and SOURCE.txt
- js/, css/, data/: shared site scripts, styles and game/ticket data
- img/, fonts/: site artwork and the self-hosted fonts
- ASSETS.md: inventory of every image and font with its source, author and license

To try it locally: run python3 -m http.server 8000 in this folder, then open http://localhost:8000/. (Some security headers only apply on the live Apache/LiteSpeed host.)

## Licenses

- **Site code and Kadlec IT Services artwork:** MIT, see the root LICENSE (Copyright (c) 2026 Kadlec IT Services).
- **Each game** is licensed on its own. Every game folder keeps its original LICENSE and SOURCE.txt unchanged, and those files are the authority for that game.
- **10 games are GPL-3.0-or-later** (original Kadlec IT Services games). Their g/<slug>/LICENSE is the full GNU GPL version 3 text:
  - Bible Words (g/bible-words/LICENSE)
  - Checkers (g/checkers/LICENSE)
  - Color Pad (g/color-pad/LICENSE)
  - Connect the Dots (g/connect-dots/LICENSE)
  - Dots and Boxes (g/dots-and-boxes/LICENSE)
  - Quiz Time (g/quiz-time/LICENSE)
  - Slide Puzzle (g/slide-puzzle/LICENSE)
  - Snack Snake (g/snack-snake/LICENSE)
  - Sudoku (g/sudoku/LICENSE)
  - Whack-a-Critter (g/whack-a-critter/LICENSE)
- **45 games are MIT.** Their g/<slug>/LICENSE is the MIT text. Five of them are adapted from open-source MIT games by other authors, whose copyright notices are kept in the game's LICENSE:
  - Colors of Joseph (g/colors-of-joseph): upstream Gaurav Jadhav
  - Four in a Row (g/four-in-a-row): upstream Bryan Braun
  - Nehemiah's Wall (g/nehemiah-wall): upstream Jake Gordon and contributors
  - Seven Days (g/seven-days): upstream Gabriele Cirulli (2048)
  - Pop-Up Pals (g/whack-a-mole): upstream Christopher Scott Hernandez
- **Fonts:** Fredoka and Nunito are under the SIL Open Font License 1.1 (fonts/OFL-Fredoka.txt, fonts/OFL-Nunito.txt).
- **Bible verses:** King James Version, public domain.

Because some games are GPL-3.0-or-later, a combined work that includes those games (for example an app bundle) must follow the GPL for them. Check each game's LICENSE and SOURCE.txt before reuse.

## What is not in this repo

Server and hosting config (.htaccess), deploy kits, backups, restore scripts and logs are deliberately left out and are listed in .gitignore.

