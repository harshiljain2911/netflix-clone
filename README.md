# Afterglow

Independent educational cinema demo built with React, React Router, TanStack Query, Tailwind and Vite. The default experience uses fictional titles, original SVG landscapes and silent storyboards. There are no subscriptions or real film playback. It has no affiliation with a streaming service.

## Run locally

Use Node.js 22.12+ and npm. Development and verification used Node 24.

```sh
npm ci
npm run dev
```

Open the local URL shown in the terminal. Choose **Enter demo → Explorer → More info → Add to My List**. Preview the story, return home and search for Skybound. Switch profiles to check that the lists stay separate.

No environment file is required. Default data is local to this browser and persists after sign-out. Clear site data to reset it. Everyone with access to that browser can enter demo profiles. Use fictional names only. Without local storage, changes can be lost on refresh or profile switch.

See the [audit and change log](AUDIT.md) and [guided exercises](LEARNING.md).

## Verify a release build

Use default demo mode for this suite. Install Chromium once or set `CHROMIUM_PATH` to an existing Chromium executable.

```sh
npm run lint
npm test
npm run build
npx playwright install chromium
npm run test:browser
npm audit
npm run preview
```

The browser suite starts a loopback preview server, blocks off-origin requests and checks the built UI. Rebuild before retesting source changes.

## Optional service labs

Copy `.env.example` to `.env.local` for local testing only. Restart Vite after edits. Everything prefixed with `VITE_` is public at build time.

- **Metadata**. Use `VITE_CATALOG=tmdb` and a fresh server-only `TMDB_READ_TOKEN`. The Vite development and preview plugin accepts GET requests under `/api/catalog` and forwards allowlisted metadata routes. The browser will also request artwork from TMDB. No external videos are requested. Search terms appear in browser history and may reach service logs.
- **Firebase**. Use `VITE_AUTH=firebase` and all four Firebase web settings from an isolated test project. Configure allowed domains, email/password and Google test providers. Restrict API keys. Check `firestore.rules` in the emulator before applying to that project. Test signed-out denial, cross-user denial, owner create/update and size limits with synthetic data. Never put admin keys in Vite. Profiles within one UID are organizational choices, not separate security identities.
- Keep app credentials and personal data out of issues, screenshots, logs and commits. Never reuse credentials from Git history.

## Private staging checklist

Automatic Git deployments are disabled in `vercel.json`. Keep staging private. Build with `npm run build`, serve only `dist/` over HTTPS at the site root and provide an SPA fallback to `index.html` for frontend routes. Apply the headers in `vercel.json`, set a restrictive Content Security Policy appropriate to enabled services, avoid caching HTML long-term and cache hashed assets immutably. Vite preview is only for local checks.

For optional live metadata, mount `catalogHandler` from `server/catalog.js` in a Node service at `/api/catalog` before the SPA fallback. Inject the token from the server environment, require authenticated staging access, rate-limit requests and check provider attribution and licensing requirements. Static hosting alone cannot run the relay. Validate deep-link refresh, browser journeys, authentication, rules, error monitoring, rollback and accessibility before considering wider use. No hosting, live providers or billing setup is included.
