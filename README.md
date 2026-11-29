# PhotoQR

Turn your sweet photos into a QR. Upload every photo and video from an event, generate one QR code, and let guests scan it to view and download everything — no WhatsApp forwarding needed.

**Live:** https://photoqr-generator.vercel.app

## Features

- Bulk photo and video upload with drag and drop
- Automatic QR code generation, PNG download, and shareable link
- Mobile-first gallery with lightbox, swipe navigation, and keyboard arrows
- Downloads keep the original file name and format (JPG, PNG, MP4, etc.)
- Installable PWA with offline app shell
- Supabase Storage for sharing across devices, with a local IndexedDB fallback for development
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

### Supabase Storage

1. Create a free project at https://supabase.com/dashboard (no credit card needed).
2. Go to **Storage** → create a bucket named `event-media` and make it **public**.
3. Go to **SQL Editor** and run:

```sql
create policy "public read" on storage.objects
  for select using (bucket_id = 'event-media');

create policy "public insert" on storage.objects
  for insert with check (bucket_id = 'event-media');
```

4. Go to **Project Settings → API** and copy the Project URL and anon key into `.env`:

```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

Without Supabase keys the app still works locally, but files stay on the current device and cannot be shared through a QR.

## Commands

| Command | Description |
| --- | --- |
| `npm run dev` | Start local dev server |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Preview the production build |

## Security

- Only image and video files are accepted, limited to 50 MB each.
- Event IDs are sanitized before being used in storage paths.
- The gallery is public by design: anyone with the QR code or link can view and download files.
- Legal information is available at `#/terms` and `#/privacy`.
- Production includes security headers (CSP, X-Frame-Options, Referrer-Policy, Permissions-Policy).

For a tighter Supabase policy, replace the insert policy with this path-restricted version in the SQL Editor:

```sql
drop policy if exists "public insert" on storage.objects;
create policy "public insert" on storage.objects
  for insert with check (
    bucket_id = 'event-media'
    and (storage.foldername(name))[1] = 'events'
  );
```

## Deployment

Deployed on Vercel as `photoqr-generator`. Pushes to `main` trigger a new production deployment automatically. The same Supabase env variables are configured in the Vercel project settings.
