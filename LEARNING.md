# Build one feature at a time

Use two 30–45 minute sessions each week. First trace an existing feature, then implement a small variation yourself. Start every exercise from current main on a practice branch such as `git switch -c practice/title-counter`. Keep changes separate from the reviewed app. Predict what the code does before asking for a hint, then explain the result without looking.

## Already implemented

The app has a local title catalog, profile-specific storage, search, detail routes, silent previews, recommendations and optional service adapters. The exercises below are independent additions.

| Stage | Trace the implementation | Your exercise and finish line |
| --- | --- | --- |
| 1. HTML and CSS | `index.html`, `src/components/MovieCard.jsx`, `src/index.css` | Use DevTools to identify links and buttons. Add a film/series badge to the detail heading. Check 390px width, keyboard focus and reduced motion. |
| 2. JavaScript | `src/utils/library.js`, `src/services/fixtures.js` | Trace one save with pen and paper. Write an exported function that counts saved films and TV separately. Test an empty list and a film and show with the same ID. Explain map, filter and immutable copies. |
| 3. Async and modules | `src/services/tmdb.js`, `src/hooks/useMovies.js`, `src/pages/Search.jsx` | Write a practice fetch for a tiny local JSON file. Render loading, success, empty and failure states. Try a missing file. Explain why checking response.ok matters and how to cancel stale work. |
| 4. React | `src/main.jsx`, `src/App.jsx`, `src/context/AuthContext.jsx`, `src/pages/MyList.jsx` | Display your counts, then add an All / Films / Series filter using state. Derive visible results without an effect. Move the choice to a URL parameter and check Back and Reload. Explain how the preview timer cleans up. |
| 5. Node and APIs | `vite.config.js`, `server/catalog.js`, `tests/library.test.js` | Build a local Node GET endpoint for fictional genres. Return JSON, 400 for an invalid genre and 405 for writes. Test with synthetic data. Identify exactly where a server token may be read. |
| 6. Auth and databases | `src/firebase.js`, `firestore.rules`, `src/context/session.js` | Draw the account → profile → library relationship. Use an emulator to test one owner, another UID and signed-out access. Add a private note per title only after denied reads are covered. Never use real credentials in a practice test. |
| 7. Testing and release | `tests/browser.mjs`, `README.md`, `vercel.json` | Add a Chromium assertion for filter persistence. Run the documented checks. Rehearse a private local release and explain why the static build cannot host the Node handler. |

For a first session, open **Explorer → More info → Add to My List**. Find the click in `MovieDetails.jsx`, follow `change` into `AuthContext.jsx`, then trace `applyChange` and the next render of `MyList.jsx`. Explain what survives refresh and which value separates two profiles.
