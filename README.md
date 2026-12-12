# trp27.github.io
github pages

## Other tools

- **PDF Merger**: combine several PDF files into one, hosted separately on Cloudflare Workers at https://pdfmerger.traderp27.workers.dev/ and linked from the site's home page.

## Math Practice Lab (`tools/math-worksheet/`)

A static single-page app with no build step and no dependencies.

- **Practice** (`#/practice`): 41 skills with 177 levels. Each answer gets an explanation and a tip, and the level adapts: three correct in a row moves up, two misses in a row steps back, and three in a row at the hardest level marks the skill as mastered.
- **Worksheets** (`#/worksheets`): pick skills and levels, then print or save as PDF with an answer key (US Letter or A4).
- **Progress** (`#/progress`): per-child report. Everything is saved in the browser's local storage.

Skills live in `js/skills-*.js`. Each level has a `gen()` function that returns a question, its answer, worked steps and a tip. Because the app uses ES modules, open it through a web server (GitHub Pages, or `python3 -m http.server` locally), not as a `file://` page.
