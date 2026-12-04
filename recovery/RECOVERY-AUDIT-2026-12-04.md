# Recovery audit — 2026-12-04

**INCOMPLETE. DO NOT MERGE OR DEPLOY.**

Source deployment: `dpl_5QLDKd5PJ2VB3Yj4sXr6SnJFhruP` (READY). Source inventory: 216 files; 196 additional deployment output entries are not source. Main has only the initial README in the inspected comparison. The prior recovery branch is preserved unchanged.

- 30 additional original source files recovered this session. Each was checked against its Vercel SHA-1 file identifier before commit; UTF-8 text was preserved. No reconstructed substitutes were committed.
- 50 source paths now present in this branch, including 20 inherited files not independently reverified in this session. 166 source paths remain absent.
- `package.json`, `app/page.js`, and large WebP/asset bytes return explicitly truncated base64 via the available Vercel connector. Do not publish truncated data. No full source archive was found in the searched repository/library or project sandbox listings.
- Full recovery of source and sanitized database migration files, lockfile, secret review and clean build/tests remain blocked or pending. No production deployment, Git integration change, database mutation or merge was performed.

## Newly recovered paths

- `recovery/source/app/auth/confirm/layout.js`
- `recovery/source/app/care/layout.js`
- `recovery/source/app/checkout/layout.js`
- `recovery/source/app/customer/layout.js`
- `recovery/source/app/discover/layout.js`
- `recovery/source/app/dispatch/layout.js`
- `recovery/source/app/energy/layout.js`
- `recovery/source/app/engineering/layout.js`
- `recovery/source/app/feedback/layout.js`
- `recovery/source/app/loading.js`
- `recovery/source/app/maintenance/layout.js`
- `recovery/source/app/manifest.js`
- `recovery/source/app/marketplace/layout.js`
- `recovery/source/app/not-found.js`
- `recovery/source/app/operations/layout.js`
- `recovery/source/app/partners/layout.js`
- `recovery/source/app/payments/layout.js`
- `recovery/source/app/projects/layout.js`
- `recovery/source/app/proposals/layout.js`
- `recovery/source/app/reviews/layout.js`
- `recovery/source/app/roles/layout.js`
- `recovery/source/app/seller/layout.js`
- `recovery/source/app/start/layout.js`
- `recovery/source/app/studio/layout.js`
- `recovery/source/app/sunpath/layout.js`
- `recovery/source/app/suppliers/layout.js`
- `recovery/source/app/support/layout.js`
- `recovery/source/app/team/layout.js`
- `recovery/source/next.config.mjs`
- `recovery/source/public/icon.svg`

## Required completion

Use `recovery/RECOVERY-RUNBOOK.md` and the read-only `recovery/export-vercel-source.mjs` in an authenticated local terminal to retrieve untruncated bytes into an isolated directory. Require 216/216 checksum matches, review sensitive content before any public Git commit, recover sanitized database migrations and verify the build. Preserve the live deployment and all existing branches. The existing exporter has not been executed against the authenticated raw API during this session.
