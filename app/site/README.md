# RoutePatches website (source)

This folder holds the whole website application: a React single-page app with a three.js 3D rack view, built with Vite. It has no server, no account and no paid features.

## What you need

- Node.js 18 or newer (20+ recommended) and npm
- A modern browser with WebGL (any current Chrome, Edge, Firefox or Safari)
- Internet is only needed once, to download packages with `npm install`

## Build

From this folder:

```
npm install
npm run build
```

The finished static site is written to `../dist` (the `dist` folder next to this one).

## Run

Serve `../dist` with any static web server, for example from the app folder:

```
npx serve dist
```

Opening `index.html` straight from disk may not work in every browser.

## Where things are

- `src/App.jsx`: page frame, menus, sidebar, 3D stage and details panel
- `src/scene.js`: the 3D rack and cables (three.js)
- `src/views.jsx`, `src/pages.jsx`: the tabs and the other pages
- `src/data.js`: the sample site
- `src/styles.css`: colours, fonts and sizes (the theme)

Sites, racks and equipment are saved in the browser's local storage on the device.
