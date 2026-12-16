# Leonida Phone for web

The web app uses the Expo screens and assets from Leonida Phone. It connects to the same API for missions, the Leonida pin catalog, and vehicle data.

Use Node.js 22.13+ or 24.3+ and Git. Run `npm run dev` to open the app at `http://localhost:3000/`. Run `npm run build` to export `dist` for the existing `/gta-vi-ai-companion/` deployment. With the web dependencies installed, `npm run preview` serves the export at `http://localhost:4173/gta-vi-ai-companion/`.

The dev server and local Expo build use the sibling `native` checkout. Set `GTA_NATIVE_DIR` to use another local checkout. Run `npm run build:release` with that checkout available to rebuild the production export and update `scripts/phone-web-release.tar.gz`. Commit the updated release with the web changes. A standalone build, including cPanel redeploy, unpacks that release into `dist` without installing Expo or fetching native source.

The previous Vite app is available locally with `npm install` and `npm run dev:legacy`.
