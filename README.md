# RoutePatches

Free 3D network-rack documentation. See what is in every closet, rack and port, right in your browser. There are no accounts, no server and no paid features.

![3D view of a network rack with colour-coded cables](docs/screenshots/3d-rack.png)

*The screenshots show the built-in sample site.*

## Features

- **3D rack view** with cables and an X-ray mode
- **Equipment table** with filtering
- **Overview** of rack space and connected ports
- **Tickets**, maintenance and site checks
- **Connections**: diagram, network view and port finder
- **Emergency sheet** you can fill in and print
- **Equipment library** where you can add your own models
- **Import from a spreadsheet** (CSV)
- **Troubleshooting** walkthrough for a dead port or device

Your data is saved in the browser's local storage on your device. Clearing the browser's site data removes it.

## Screenshots

### Overview

![Overview with rack, device and port counts](docs/screenshots/overview.png)

### Equipment table

![Table of equipment in a rack](docs/screenshots/table.png)

## Getting started

You need Node.js 18 or newer and a browser with WebGL.

```
git clone https://github.com/RogueAssassin/RoutePatches.git
cd RoutePatches/app
npm install
npm run build
npx serve dist
```

The built site is static, so any static web server can host the `app/dist` folder.

## Project layout

- `app/site/src`: the React and three.js source (see [app/site/README.md](app/site/README.md))
- `docs/screenshots`: images used in this README

## Licence

[MIT](LICENSE)
