# GTA VI Phone for web

The web app uses the Expo screens and assets from GTA VI Phone. It connects to the same API for missions, the Leonida pin catalog, and vehicle data.

Use Node.js 22.13+ or 24.3+ and Git. Run `npm run dev` to open the app at `http://localhost:3000/`. Run `npm run build` to export `dist` for the existing `/gta-vi-ai-companion/` deployment. With the web dependencies installed, `npm run preview` serves the export at `http://localhost:4173/gta-vi-ai-companion/`.

Production builds unpack the tracked `scripts/phone-source.tar.gz` snapshot in the user cache and apply `scripts/phone-web.patch`. This works with a standalone web checkout and requires no access to the native GitHub repo. Expo dependencies are installed from the snapshot's lockfile. The dev server uses the sibling `native` checkout when available. Set `GTA_NATIVE_DIR` to build or develop from a specific local checkout.

The source snapshot was created from native revision `567dbbdaf69e36c7c78ad14d6c4193654217ac47`. To refresh it, run `git -C native archive --format=tar.gz --output=../web/scripts/phone-source.tar.gz <revision> App.tsx app.config.ts app.json babel.config.js index.js package.json pnpm-lock.yaml tsconfig.json assets src` from the parent workspace. Update `scripts/phone-web.patch` to reflect the browser changes still needed on top of that revision.

The previous Vite app is available locally with `npm install` and `npm run dev:legacy`.
