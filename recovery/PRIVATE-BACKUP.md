# Private deployment backup (mobile-friendly)
Pinned deployment: dpl_5QLDKd5PJ2VB3Yj4sXr6SnJFhruP (2026-12-04).
Inventory: 216 source paths with SHA-1 IDs and 196 generated lambda route records sharing two function IDs. The route records are NOT 196 separately retrievable raw files. A connector file-content request for one function ID returned 404. Do not claim a complete 412-file backup from this inventory.

## Run from a reviewed recovery branch
Open a GitHub Codespace for this branch (check any usage charges), or a private terminal with Python 3.9+. Run:
```sh
python3 recovery/backup-deployment.py --self-test
python3 recovery/backup-deployment.py
```
Use a short-lived Vercel token scoped to the owning team; enter it only at the hidden terminal prompt. Never send it in chat or commit it. Revoke it after export.
The script uses read-only HTTPS requests, stores original bytes in a private directory outside the repository, resumes verified existing files without overwrite, verifies SHA-1 before writing and inside the ZIP, and creates a source ZIP only after 216/216 checks pass. It reports generated route records separately; the ZIP excludes them. A successful source export is not proof of a complete database backup or a full original offline development workspace.
Raw authenticated API execution is still unverified. If it returns errors, contact Vercel support with deployment ID and file IDs, not credentials. Ask specifically about source export and generated function artifact access.
Review the source ZIP for secrets, personal data and payment information before sharing or committing. Keep any unreviewed backup private. Do not commit generated output, .env files, tokens or production customer data.
Do not merge or deploy until exact source recovery, migration/dependency review, build and role-based integration testing are complete.
