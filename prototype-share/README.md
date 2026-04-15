# Prototype Share

This folder is a standalone static share package for the trading pair parameters prototype.

## Included

- `index.html`
- `styles.css`
- `app.js`
- `vercel.json`
- `netlify.toml`

## Deploy on Vercel

1. Push this repo to GitHub.
2. In Vercel, create a new project from the repo.
3. Set the project `Root Directory` to `prototype-share`.
4. Deploy.

The shared URL will open the prototype directly from `index.html`.

## Deploy on Netlify

1. Push this repo to GitHub.
2. In Netlify, create a new site from the repo.
3. Set the `Base directory` to `prototype-share`.
4. Set the `Publish directory` to `.`.
5. Deploy.

## Important

This folder is intentionally static-only. It does not depend on the local Node server or `/api` routes.
