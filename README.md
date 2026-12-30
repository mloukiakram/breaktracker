# breaktracker

A small Progressive Web App for tracking team break start/end times, deployed on Netlify with Netlify Functions as the backend.

## What it does

- Records break start and end events for team members from a simple web UI in `public/`.
- Works as an installable PWA (`public/manifest.json`, `public/sw.js`) with offline support and sync when connectivity returns.
- Loads its configuration dynamically at runtime, so break rules/settings can change without redeploying the front end.
- Exports break records to CSV.
- Server-side logic lives in Netlify Functions under `netlify/`; `netlify.toml` holds the deployment configuration and `test-prod.js` is a production smoke-test script.

## Run

Deploy to Netlify (the repository is configured for it), or serve `public/` with any static host and point it at the Netlify Functions backend. For local development with functions, use the Netlify CLI:

```bash
netlify dev
```

## Notes

Internal operations utility built for day-to-day team break tracking.
