# Master Solar OS — safe recovery runbook

**This branch is incomplete and must not be deployed.** Production is v0.4.20, deployment `dpl_5QLDKd5PJ2VB3Yj4sXr6SnJFhruP`. GitHub is not yet the production source of truth. Existing Vercel and Supabase remain unchanged.

## 1. Recover source files and images

From a trusted local terminal with Git and Node.js 22 or later:

    git clone --branch recovery/v0.4.20 https://github.com/Neurolink-X/Master-solar-os.git
    cd Master-solar-os
    node --version

Create a temporary Vercel access token scoped to the team that owns this project. Configure it locally as the `VERCEL_TOKEN` environment variable (for bash: `read -rsp "Vercel token: " VERCEL_TOKEN; export VERCEL_TOKEN; echo`). Never paste it in a chat or commit it.

    node recovery/export-vercel-source.mjs ../master-solar-restored
    unset VERCEL_TOKEN

The script uses only the authenticated GET deployment-file endpoint, preserves binary assets, writes into a new directory, and rejects mismatching SHA-1 digests. Its report must show 216/216 before further release steps. If an API response or file identifier is incompatible, stop and investigate; never disable integrity checks to force recovery. This script has not yet been run against the authenticated raw API.

## 2. Recover database migrations privately

The migration manifest lists all 42 applied migrations, statement counts, byte lengths and SHA-256 values. Fetch migration history using the authenticated Supabase CLI's migration fetch command (check the installed CLI help for its linked/remote flag). Alternatively use a read-only database connection to export statements from supabase_migrations.schema_migrations. Compare each migration's joined statements (newline separator, UTF-8) against the recorded checksum.

Raw SQL may contain platform beneficiary data, original QR image bytes, administrator provisioning and other private configuration. Store the raw export outside the public Git repository. Review and parameterize private seed values before adding sanitized, reproducible migrations to the release branch. Never export auth users, customer records, payment references, environment credentials or live database rows into public Git. Do not run db push, reset, repair, or migrations against production during recovery.

## 3. Release gate

- All 216 original files and images recovered and checked.
- Review source for secrets and private data; review sanitized SQL and reconcile migration history.
- Restore package-lock.json from a verified source if available; otherwise generate and review a lockfile in the isolated recovered workspace. Do not change pinned dependencies casually.
- Configure environment variables using existing secure Vercel settings, not Git. Review all build-time source patches.
- Run a clean Node 22 install, npm test and npm run build in isolation. Test account login, seller approvals, service bookings, order and payment privacy, image loading and responsive views.
- Commit the complete reviewed source at the repository root on a release branch. Require tests before merging into main. Configure Git integration only after the main branch is complete, with preview deployments disabled where supported. Stage production without assigning the public domain, test, and promote only the passing build. Keep the current READY deployment as rollback.
- Record the Git commit and deployment ID together.

No changes to the current production deployment or database are necessary for this recovery. The files already stored under recovery/source are partial copies, not a deployable application.
