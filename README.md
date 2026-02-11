# Miniature Heist Game

A browser-based board prototype for an untitled heist game. Place walls, polyomino pieces, items, and character/enemy tokens on a grid. Save and load map layouts as JSON.

## Prerequisites

- Node.js 18+ and npm

## Setup

```bash
git clone <your-repo-url>
cd "Miniature Heist Game"
npm install
```

## Run locally

```bash
npm run dev
```

Open the URL shown in the terminal (e.g. http://localhost:5173).

## Build

```bash
npm run build
```

Output is in the `dist/` folder.

## Deploy (Netlify)

1. Push this repo to GitHub.
2. In [Netlify](https://netlify.com): **Add new site** → **Import an existing project** → choose **GitHub** and select this repository.
3. Netlify will detect Vite. Use:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
4. Deploy. Each push to your main branch will trigger a new build and deploy.

The repo includes an optional `netlify.toml` so these settings are stored in version control.

## Controls

- **Scroll wheel** — Rotate piece/unit while placing
- **Arrow keys** — Pan camera
- **+ / −** — Zoom in / out
- **Middle-click drag** — Pan camera
- **Left-click grid** — Toggle wall (drag to paint)
- **[** / **]** — Rotate / flip piece while placing
- **Right-click / Esc** — Cancel placement
- **?** — Help overlay

Click unit tokens in the character cards or enemy panel to pick up; click on the map to place. Drag pieces off the map or into the top toolbar to destroy them.
