# EDUFORGE AI

A responsive, browser-based foundation for a student learning companion. The first release focuses on a simple dashboard, a local tutor preview, active recall, private progress, and academic helpers.

## Run locally

No package install or build step is required.

```bash
git clone https://github.com/editzg275-afk/eduforge-ai.git
cd eduforge-ai
python3 -m http.server 8000
```

Open [http://localhost:8000](http://localhost:8000). You can also open `index.html` directly in a modern browser.

## What works in this foundation

- Responsive desktop and mobile layouts with five primary destinations.
- Light/dark theme toggle and reduced-motion support.
- Local tutor demonstration for a few example topics. Replies are pre-authored templates, not a connected AI model.
- Active recall cards with reveal-first interaction and local review tracking.
- Add personal flashcards and save profile preferences in browser storage.
- Practice marks percentage calculator and a simple study-plan prompt.
- AI Studio tool directory that clearly labels integrations as previews.

## Not connected yet

This repository is an initial front-end foundation, not a production learning platform. Authentication, cloud database, live AI providers, verified web research, document/media generation, voice, parent linking, and server-side privacy controls are not implemented. Studio preview actions do not call providers. Do not enter sensitive student information into this demo.

Before adding external AI integrations, implement a server-side API, authentication and authorization, request validation, rate limits, secure secret storage, privacy/consent controls, and focused tests. Never put provider credentials in browser code.

## Project structure

```text
index.html       App shell and semantic navigation
styles.css       Responsive design system and page styles
app.js           Client-side navigation and local demo interactions
```

## Privacy

Profile name, theme, recall cards, and review counts are stored in this browser's local storage. They are not synced. Use **Profile → Clear local data** to remove them. Browser storage is not encrypted and is not suitable for sensitive data.

## Next milestones

1. Establish a tested frontend framework and component/test setup.
2. Add secure account and database foundations with per-user access controls.
3. Implement an authenticated server-side tutor provider adapter and transparent demo/live modes.
4. Persist recall history and schedule reviews with a documented spaced-repetition algorithm.
5. Add research and file features only with verified sources, consent, and secure processing.
