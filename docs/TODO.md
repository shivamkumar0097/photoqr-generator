# PhotoQR - Task Checklist

## Done
- [x] React + Vite + Tailwind setup, `npm install`
- [x] Firebase Storage config in `.env` (`.env.example` provided)
- [x] Local IndexedDB fallback when Firebase keys are missing
- [x] Upload page: event name, date, event ID, bulk photo/video upload
- [x] QR code generation, download PNG, copy link
- [x] Gallery page: grid, lightbox, swipe, keyboard arrows, single download, Download All (ZIP)
- [x] English-only UI text
- [x] Mobile: left-edge swipe or browser back returns to home
- [x] Mobile: text selection disabled
- [x] Mobile: pinch zoom disabled
- [x] PWA: manifest, 192/512 icons, service worker (installable as an app)
- [x] CSS animations: hover lift, gradient shimmer, entrance fade-up, floating glow
- [x] Home: PhotoQR title, "Turn your sweet photos into a QR", description, Upload button
- [x] Inner pages polished with Back to home links

## Live
- [x] GitHub repo: https://github.com/shivamkumar0097/photoqr-generator
- [x] Vercel project: `photoqr-generator`
- [x] Production URL: https://photoqr-generator.vercel.app
- [x] Env variables added in Vercel (Production)
- [x] Vercel connected to GitHub repo; pushes to `main` auto-deploy

## Pending (external steps)
- [ ] Firebase Console -> Storage -> Rules -> publish rules allowing read/write
- [ ] End-to-end test: upload -> download QR -> scan from another phone -> download ZIP

## Notes
- `.env` is gitignored; keys are never committed.
- Dev server: `npm run dev` (http://localhost:5173)
- Production build: `npm run build` -> `dist/`
