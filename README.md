# Vigía

A working demo of an app for marketing agencies that look after their clients' websites. It tells you, in plain words, when a site goes down, when its security certificate or domain is about to expire, and who should fix it.

This is a front-end demo with no server. Everything runs in your browser and is saved in its local storage. The agency, people and websites are invented. To reset the demo, clear the site's data in your browser.

Sign in with the sample account that is already filled in, or create your own. Don't use a real password.

## Run it

```
npm install
npm run dev
```

`npm run build` writes the static site to `dist/`. Every push to `main` publishes it to GitHub Pages through `.github/workflows/pages.yml`.

## Built with

React, TypeScript and Vite. Icons from Lucide, type in Inter. The uptime card is adapted from Kokonut UI. Sample portraits come from randomuser.me.

The design system is documented in `docs/design.md` and the product spec in `spec.md`.
