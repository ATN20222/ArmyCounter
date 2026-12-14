# Personal Countdown & Daily Reminder PWA

A lightweight, local-first, bilingual (Arabic RTL & English LTR) Progressive Web App built with React, TypeScript, Vite, and Tailwind CSS.

All reminders, settings, and notification history are stored locally on the user's device using IndexedDB—with no backend, no user accounts, and full offline functionality.

## Features

- **Calendar-Date Countdown Engine**: Calculates remaining days using local calendar dates (immune to UTC shift and DST bugs), supports today/tomorrow/past edge cases, and recalculates automatically at midnight.
- **Reminder Management**: Create, edit, delete (with confirmation), search by title, sort by nearest upcoming date, toggle per-event alerts, and mark events as completed.
- **Daily Browser Notifications**: Configurable reminder time (default `06:00 AM`), Service Worker notification support with click-to-open navigation, duplicate prevention per calendar day, local notification history, and transparent documentation of browser background limitations.
- **Offline-First PWA**: Installable standalone app with Web App Manifest, Workbox asset caching, and offline status detection.
- **Bilingual & Dual-Theme**: Instant switching between Arabic (RTL, default) and English (LTR) via `react-i18next`, plus Light, Dark, and System themes.
- **Local Backup & Restore**: Export all reminders and settings as JSON, validate imported backups, merge without duplicates or replace existing data with confirmation.

## Tech Stack

- React 19 + TypeScript
- Vite + `vite-plugin-pwa`
- Tailwind CSS v4
- IndexedDB
- `react-i18next`
- `lucide-react`

## Getting Started

```bash
# Install dependencies
npm install

# Run development server (port 3000)
npm run dev

# Build for production
npm run build

# Lint codebase
npm run lint
```