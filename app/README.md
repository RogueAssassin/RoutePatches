# RoutePatches

Free, standalone 3D network-rack documentation. Everything is free, with no accounts or pricing.

The website application lives in its own folder, `site/` (see `site/README.md` for details).

## What it needs

- Node.js 18 or newer, with npm
- A modern browser with WebGL

## Build

From this folder:

```
npm install
npm run build
```

`npm install` also installs the website's packages in `site/`. The static site is written to `dist/`.

## Run

Serve the `dist` folder with any static web server:

```
npx serve dist
```
