# Bloom — Personal Planner with an AI Coach

A minimalist, mobile-first daily planner: color-coded life areas, prioritized tasks, a built-in calendar, goals with AI-generated action plans, and a personal AI coach.

This is a standalone web build of the product described in [PRD.md](./PRD.md), adapted from its original Claude Artifact form to a self-hosted static site:

- **Storage**: your data (life areas, tasks, goals, coach chat) is saved in your browser's `localStorage`. It stays on the device/browser you use — there's no server-side database, so it won't sync across devices on its own (use **Settings → Export full backup** to move data manually).
- **AI coach**: instead of Claude Artifact's built-in AI access, this build calls the Anthropic API directly from your browser using your own API key. Add it in **Settings → AI coach**. The key is stored only in your browser's local storage and is sent only to `api.anthropic.com` — never anywhere else. Don't use this on a shared/public computer, and prefer a key with a spending limit.

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Outputs a static site to `dist/`, deployable anywhere (GitHub Pages, Netlify, Vercel, etc). This repo ships a GitHub Actions workflow (`.github/workflows/deploy.yml`) that builds and publishes `dist/` to GitHub Pages automatically on every push to `main`.

## Tech

React + Vite, `lucide-react` icons, no external state library — matching the architecture described in the PRD, minus the Claude Artifact–specific `window.storage` and keyless AI call.
