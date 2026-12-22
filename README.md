# Abdel Hady Habib — Portfolio

Bilingual portfolio (English `/`, Arabic `/ar/`) at https://ehady.co, built by GitHub Actions and hosted on Cloudflare Pages.

- `content/` — every text, job, project, article and link, in both languages, one file per entry. Edited from https://ehady.co/admin/, not by hand.
- `admin/` — the admin panel ([Sveltia CMS](https://sveltiacms.app/)). `config.yml` defines the forms.
- `src/` — page templates, styles and the CV template. `static/` — images and files copied as they are.
- `scripts/build.mjs` — builds the site and the CV PDF into `dist/`.

## Publishing

1. "Save Draft" in the panel commits to its own `cms/…` branch and opens a pull request.
2. The `Site` workflow builds it, puts it on a Cloudflare Pages preview, and posts the link as the `site/preview` status. The panel shows that link.
3. "Publish" merges the pull request. The workflow builds `main` and publishes it. If a build fails, the live site stays as it was.

Reordering a list skips the draft: it is saved to `main` and published directly.

The workflow needs the repository secrets `CLOUDFLARE_API_TOKEN` (permission: Account, Cloudflare Pages, Edit) and `CLOUDFLARE_ACCOUNT_ID`. Without them it only builds. While the repository is public, `main` is also published to GitHub Pages; that job is only for the move to Cloudflare. Drafts are private only once the repository is private.

## Run locally

`npm ci`, then `CHROME=<path to Chrome> npm run build`. `npm run demo` also adds `/admin/demo/`, a practice panel that saves in the browser only. Serve `dist/` with any static server.
