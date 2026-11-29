# PhotoQR

Turn your sweet photos into a QR. Upload every photo and video from an event, generate one QR code, and let guests scan it to view and download everything — no WhatsApp forwarding needed.

**Live:** https://photoqr-generator.vercel.app

## Features

- Bulk photo and video upload with drag and drop
- Automatic QR code generation, PNG download, and shareable link
- Mobile-first gallery with lightbox, swipe navigation, and keyboard arrows
- Single-file download and Download All as ZIP
- Installable PWA with offline app shell
- Firebase Storage for sharing across devices, with a local IndexedDB fallback for development
- English-only UI, hover animations, and mobile gesture navigation

## Pages

| Route | What it does |
| --- | --- |
| `/` | Home — product intro and Upload button |
| `#/admin` | Host page — set event details, upload media, download QR |
| `#/e/<eventId>?t=<title>` | Guest gallery — view and download everything |

## Local setup

```bash
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173.

### Firebase Storage

1. Create a Firebase project and enable **Storage**.
2. Register a Web app and copy its config.
3. Fill the values in `.env` (see `.env.example`).
4. In Firebase Console → Storage → Rules, publish public read/write rules for the demo:

```js
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /{allPaths=**} {
      allow read, write: if true;
    }
  }
}
```

Without Firebase keys the app still works locally, but files stay on the current device and cannot be shared through a QR.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start local dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |

## Deployment

Deployed on Vercel as `photoqr-generator`. Pushes to `main` trigger a new production deployment automatically. The same Firebase env variables are configured in the Vercel project settings.

A full task checklist is in [`docs/TODO.md`](docs/TODO.md).
