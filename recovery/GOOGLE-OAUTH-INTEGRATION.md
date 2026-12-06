# Google sign-in integration — not yet deployable

New implementation is intentionally separate from recovered original bytes. The production deployment remains unchanged. All 123 absent original files must be restored and integrity verified; source responses still truncate critical account and package files.

The proposed patch uses the existing browser-session architecture: PKCE authorization and a fixed callback, no secret in client code, verified identity, single exchange, normal email login retained, no automatic privileged role grants. The global hash bridge is explicitly excluded from the new callback. New UI appears on the account page only for guests, with a divider and a manual email alternative. It does not modify seller, technician or administrator approval.

## Configuration
- Google authorized redirect URI: https://jnzinevnnpeiobuucggc.supabase.co/auth/v1/callback
- Google authorized origin and Supabase Site URL: https://master-solar-os.vercel.app
- Supabase exact redirect: https://master-solar-os.vercel.app/auth/google/callback
- Preserve the existing /account and email-confirmation URLs.
- After recovery and successful staging checks set NEXT_PUBLIC_SOLAR_GOOGLE_AUTH_ENABLED=true at build time. OAuth credentials remain in Supabase.

## Release sequence
1. Restore the entire original source via RECOVERY-RUNBOOK.md and compare 216/216 SHA-1 digests.
2. Run node recovery/apply-google-oauth.mjs /path/to/isolated-source --check then --apply. Never apply to incomplete source. The patch targets the recovered account layout, hash bridge and Next configuration with exact anchors. Review other auth redirects and actual account UI, and move the entry into the email form panel if required after visual testing.
3. Run node --test scripts/google-oauth.test.mjs from the patched workspace, existing tests, clean dependency install and build. Verify Google new and returning users, denied consent, invalid code, manual email verification and recovery, role gating, and mobile layout. Confirm session storage compatibility against the pinned supabase-js version. No authenticated end-to-end or full build has been run yet.
4. Commit complete reviewed source to the repository root, stage and promote only after all release gates pass. Do not deploy this recovery branch.
