# Master Solar OS — source recovery

**Do not deploy or merge this branch.** It is not a complete application.

Production: https://master-solar-os.vercel.app
Production release: v0.4.20
Source deployment: dpl_5QLDKd5PJ2VB3Yj4sXr6SnJFhruP

## Platform scope
Customer booking, solar cleaning, maintenance, savings calculator, roof design, equipment marketplace, checkout, supplier and installer approvals, role workspaces, admin commerce and service desk, manual UPI reconciliation, connected gateway monitoring, feedback, support and database-independent assistance.

## Recovery status
216 source files inventoried from the existing production deployment. Some API file responses are truncated, including package.json, homepage and binary assets. The original production deployment and database have not been changed. The source manifest records Vercel file identifiers; these are not substitutes for file bytes. Recovered files are isolated under recovery/source. No credentials or customer records are intentionally included.

## Release gate
1. Retrieve all original source bytes and verify against deployment file identifiers or independently validated checksums.
2. Recover and review database migrations, excluding personal data, credentials and private payment configurations.
3. Restore exact dependency versions, lockfile and environment-variable names without secret values.
4. Run clean Node.js 22 dependency installation, unit tests and production build in isolation.
5. Verify authenticated flows, asset integrity, role isolation and migration compatibility.
6. Open review PR; merge only when complete. Connect the existing Vercel project to the verified main branch and promote a tested release. Never replace the active production alias with this partial branch.

## Operational limitations
Inverter hardware integration and live payments require actual verified equipment and payment arrangements. Email fallback requires the customer to send the email; inbox synchronization is not automatic. Real reviews require consent. Database credentials remain in managed environment settings, not Git.
