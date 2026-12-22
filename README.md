# Abdel Hady Habib — Portfolio

Bilingual portfolio (English `/`, Arabic `/ar/`) at https://ehady.co, hosted on GitHub Pages.

- `content/` — every text, job, project, article and link, in both languages. Edited from https://ehady.co/admin/, not by hand.
- `admin/` — the admin panel ([Sveltia CMS](https://sveltiacms.app/)). `config.yml` defines the forms.
- `src/` — page templates, styles and the CV template. `static/` — images and files copied as they are.
- `scripts/build.mjs` — builds the site and the CV PDF into `dist/`.

A save in the panel is a commit to `main`. The `Site` workflow then builds and publishes. If a build fails, the live site stays as it was.
This repository is public, so hidden entries and drafts can still be read here.

## Run locally

`npm ci`, then `CHROME=<path to Chrome> npm run build`. `npm run demo` also adds `/admin/demo/`, a practice panel that saves in the browser only. Serve `dist/` with any static server.
