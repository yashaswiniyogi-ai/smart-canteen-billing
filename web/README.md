# Smart Canteen — Frontend (web/)

This folder contains a static frontend for the Smart Canteen Billing demo. It intentionally does not call or modify your Java backend — it mirrors prices/GST logic locally.

Quick local checks (Windows PowerShell)

- Serve with Python (if installed):
  cd "D:\java projects\IdeaProjects\smart_canteen_billing\web"; python -m http.server 8000
  then open: http://localhost:8000

- Or with Node http-server (if Node.js installed):
  cd "D:\java projects\IdeaProjects\smart_canteen_billing\web"; npx http-server -p 8000

- Manual smoke test:
  1. Open the site in a browser.
  2. Add items to cart.
  3. Click "Download Bill (PDF)" — the app will try to create a PDF using html2canvas + jsPDF. If that is not available it will fall back to printing or a text download.

Deployment options (pick one)

1) GitHub Pages (simple)
   - Copy `web/` into `docs/` at repo root and push to GitHub. In repo Settings → Pages set Branch to `main` and folder to `/docs`.
   - PowerShell commands (from repo root):
     New-Item -ItemType Directory -Path .\docs; Copy-Item -Path .\web\* -Destination .\docs -Recurse
     git add docs; git commit -m "Deploy web to docs for GitHub Pages"; git push

2) Netlify (recommended for one-click deploy)
   - I added `netlify.toml` in repo root so Netlify can use the `web` folder directly.
   - CLI quick deploy (if you have Netlify CLI):
     npm install -g netlify-cli; netlify login
     cd "D:\java projects\IdeaProjects\smart_canteen_billing"; netlify deploy --dir web --prod

3) Vercel (also easy)
   - Install vercel CLI and run from `web/`:
     npm i -g vercel; vercel login
     cd "D:\java projects\IdeaProjects\smart_canteen_billing\web"; vercel --prod

Notes about PDF download
- I improved `app.js` to use html2canvas + jsPDF when available (both libraries are included via CDN in `index.html`). The button now: (1) builds a printable DOM, (2) uses html2canvas to rasterize it, (3) embeds image into jsPDF and saves.
- If the environment doesn't allow jsPDF or html2canvas, it falls back to opening the bill in a hidden iframe and calling print() (user can Save as PDF), or downloads a plain text bill.

Files added/changed
- Modified: `web/app.js` — more robust PDF generation (html2canvas + jsPDF + fallbacks)
- Modified: `web/index.html` — ensured html2canvas and jsPDF are loaded via CDN before `app.js`
- Created: `web/README.md` (this file)
- Created: `netlify.toml` at repo root (see repo root for content)

If you'd like, I can also create a GitHub Actions workflow that automatically copies `web/` to `docs/` on push to `main`, or set up a Netlify one-click deploy configuration. Tell me which host you prefer and I will add the exact CI/CD files and push changes.
