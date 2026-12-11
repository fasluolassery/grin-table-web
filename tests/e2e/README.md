# Browser checks (REQ-101)

Playwright drives Chromium on a production build, at a phone size and a laptop size, with
reduced motion. Each page also gets an axe accessibility scan; any serious or critical issue
fails (ADR-0061, Q240a–Q244a). CI runs them in the "Browser checks" job.

To run them locally, use a scratch database, never the real one. The enquiry test sends an
enquiry, and `test-content.run.ts` (test dishes, a hero photo and the emblem) refuses any database
whose name lacks "e2e".

```sh
export DATABASE_URL=mongodb://127.0.0.1:27018/grin-table-e2e SITE_URL=http://localhost:3200
for seed in lists site-details header home-page; do
  pnpm payload run "src/seed/$seed.run.ts"
done
pnpm payload run tests/e2e/test-content.run.ts
pnpm build && pnpm test:e2e
```

Playwright starts the server on port 3200 (or reuses one already there). To use a Chromium
already on the machine, set `PW_CHROMIUM` to its path; otherwise run
`pnpm exec playwright install chromium` once.

## Motion sampler (ADR-0063 step 4)

Start a local server with `MOTION_SAMPLER=1` and open `/motion-sampler`. Without the switch the
address answers 404, which `status-pages.e2e.spec.ts` checks.
