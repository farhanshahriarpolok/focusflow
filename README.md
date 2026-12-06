# FocusFlow

A minimalist, dark-themed Pomodoro timer Progressive Web App (PWA) built with React, TypeScript, Vite, and Tailwind CSS.

**Live Demo:** [https://focusflow.vercel.app](https://focusflow.vercel.app)

> **Deployment:** FocusFlow is deployed on **Vercel** at the root domain (`/`), using [`vercel.json`](./vercel.json) for SPA routing rewrites.

## Features

- **Pomodoro Timer Engine**: 25-minute Focus, 5-minute Short Break, and 15-minute Long Break with a smooth animated SVG progress ring and `Space` keyboard shortcut for Start/Pause.
- **Classic 4-Session Cycle**: Automatically transitions to a Long Break after 4 completed focus sessions, tracked via cycle progress dots.
- **Local Persistence & Stats**: Saves completed sessions in `localStorage`, tracks today's focus count and daily streak in local time, and renders a custom 7-day SVG focus bar chart.
- **Polish & PWA**: Web Audio API two-tone completion chime, dynamic tab title countdown, auto-dismissing completion toast, and installable offline PWA manifest with SVG icons.

## Development

```bash
npm install
npm run dev
```

## Production Build

```bash
npm run build
npm run preview
```
