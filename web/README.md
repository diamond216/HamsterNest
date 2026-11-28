# Hamster Nest (Next.js)

The Hamster Nest site as a Next.js App Router app. All projects, names and numbers are sample data in `lib/data/`. There is no backend, no database and no real accounts: "Log in", theme, language, animations, profile edits and browsing history are kept in the visitor's browser (localStorage / sessionStorage).

## What you need

- Node.js 20.9 or newer (built and tested with Node 24)
- npm (comes with Node)

## Install

```sh
cd web
npm install
```

## Run while developing

```sh
npm run dev
```

Open http://localhost:3000. Use `localhost`, not `127.0.0.1`: Next.js blocks its dev scripts on other host names.

## Build for a Node.js host

```sh
npm run build
npm run start
```

`npm run build` writes the app to `.next/`. `npm run start` serves it on port 3000 (set `PORT` to change it). Use this on any host that runs Node.js.

## Build a static site (any web server, no Node.js)

```sh
npm run build:static
```

This runs `next build` with `output: "export"` and writes plain HTML, CSS, JS and images to `out/`. Upload the contents of `out/` to any static host (GitHub Pages, Netlify, Cloudflare Pages, S3, nginx, Apache, ...). Every page is a folder with an `index.html` (`/settings/index.html`), so it works without server rewrites. `out/404.html` is the not-found page.

### Hosting in a sub-folder

If the site lives at `https://example.com/nest/` instead of the domain root, set the folder before building:

```sh
NEST_BASE_PATH=/nest npm run build:static
```

On Windows PowerShell: `$env:NEST_BASE_PATH="/nest"; npm run build:static`.

## Where things are

| Path | What |
| --- | --- |
| `app/` | One folder per page (route). `app/layout.tsx` holds the shared shell. |
| `app/styles/` | The site CSS (`nest.css` holds the colour and size tokens). |
| `components/` | The shell (top bar, side menu, account menu) and page parts. |
| `lib/data/works.ts` | Sample projects, ranks and rooms. |
| `lib/` | Settings, language (EN/TH), sign-in state, Back helper. |
| `public/img/` | Logo, favicons, rank icons. |

The app uses no host-specific features, so any host that runs Next.js or serves static files will do.
