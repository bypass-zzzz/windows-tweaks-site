# Windows Tweaks website

Product site for [Windows Tweaks](https://github.com/bypass-zzzz/windows-tweaks), built with Astro and plain CSS. It shares no code, build or release steps with the desktop app.

## Preview locally

Needs Node.js 22.23.4 or newer.

```powershell
npm install
npm run dev
```

Open <http://localhost:4321/windows-tweaks-site/>. To check the production build:

```powershell
npm test
npm run build
npm run preview
```

## Deploy to GitHub Pages

1. Create a separate GitHub repository, for example `windows-tweaks-site`. Keep it out of the app repository.
2. In the new repository, open **Settings > Pages** and set **Source** to **GitHub Actions**.
3. Push this folder to the `main` branch:

   ```powershell
   git init -b main
   git add .
   git commit -m "Add website"
   git remote add origin https://github.com/bypass-zzzz/windows-tweaks-site.git
   git push -u origin main
   ```

4. Watch the **Deploy website** run in the **Actions** tab. The address appears on the finished run, usually `https://bypass-zzzz.github.io/windows-tweaks-site/`.

Every push to `main` deploys again. The workflow reads the site address from the Pages settings, so another repository name or a custom domain needs no code change. `astro.config.mjs` only sets the address for local builds.

## Downloads

`src/scripts/downloads.js` asks GitHub for the latest stable release when the page opens. It fills in the version, date, file links, sizes, checksums and highlights, so new app releases need no site change. If GitHub can't be reached, the buttons open the latest release page.

It looks for an `.exe` with `setup` in its name and one with `portable`. If you rename release files, update the patterns in `src/scripts/release.js`.

## Motion and demos

`src/scripts/motion.js` draws the aurora and the simulated graphs. `src/settings.json` holds the setting names for the search demo, taken from the v3.2.0 catalog. Scroll effects are plain CSS at the end of `src/styles.css`. Visitors who ask for reduced motion get a still page.

## Images

The images in `src/assets` show the app's v3.2.0 interface with sample data. To use your own, replace a file and keep its name:

| File | Shows |
|---|---|
| `dashboard.png` | Overview tab, used in the hero. Use 2720 × 1720 or the same shape. |
| `review.png` | Gaming profile review |
| `processes.png`, `startup.png` | Process and startup lists |

Then update the "sample data" captions and the `alt` text in `src/pages/index.astro`. The link preview image is `public/social.png` (1200 × 630) and the logo is `public/favicon.svg`, plus `.bolt` in `src/styles.css`.
