# GTA VI Phone for web

The web app uses the Expo screens and assets from GTA VI Phone. It connects to the same API for missions, the Leonida pin catalog, and vehicle data.

Use Node.js 22.13+ or 24.3+ and Git. Run `npm run dev` to open the app at `http://localhost:3000/`. Run `npm run build` to export `dist` for the existing `/gta-vi-ai-companion/` deployment. With the web dependencies installed, `npm run preview` serves the export at `http://localhost:4173/gta-vi-ai-companion/`.

The build uses the sibling `native` checkout when present. Set `GTA_NATIVE_DIR` to use another local checkout. A standalone web checkout fetches the mobile revision pinned in `scripts/phone-web.mjs` and applies `scripts/phone-web.patch` in the user cache before exporting. Update the pin and patch together when releasing a newer mobile revision to the web. Expo dependencies are installed from the native lockfile.

The previous Vite app is available locally with `npm install` and `npm run dev:legacy`.
