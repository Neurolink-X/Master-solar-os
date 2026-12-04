#!/usr/bin/env python3
"""Read-only Vercel source backup. Python 3.9+, no dependencies.
Never commits, deploys, fetches environment secrets or exports database rows.
Run outside a public repository for private backup storage.
"""
import base64, getpass, hashlib, json, os, re, sys, time, urllib.request, urllib.error, urllib.parse, zipfile
from pathlib import Path, PurePosixPath

HERE = Path(__file__).resolve().parent
MANIFEST = HERE / "full-deployment-manifest.json"
DEPLOYMENT = "dpl_5QLDKd5PJ2VB3Yj4sXr6SnJFhruP"
TEAM = "team_jjcuOvfhQsFSt1A9xTbVlETm"
os.umask(0o077)

def digest(data):
    return hashlib.sha1(data).hexdigest()

def validated_inventory(manifest):
    if manifest.get("deployment") != DEPLOYMENT or manifest.get("teamId") != TEAM:
        raise ValueError("Wrong deployment or team")
    files = manifest["files"]
    sources = [f for f in files if f["path"].startswith("src/")]
    routes = [f for f in files if f["path"].startswith("out/")]
    if len(files) != 412 or len(sources) != 216 or len(routes) != 196:
        raise ValueError("Unexpected inventory counts")
    seen = set()
    for f in files:
        p = f["path"]
        if p in seen or "\\" in p or any(x in ("", ".", "..", ".git") for x in p.split("/")):
            raise ValueError("Unsafe or duplicate path")
        seen.add(p)
        if p.startswith("src/") and not re.fullmatch(r"[0-9a-f]{40}", f["uid"]):
            raise ValueError("Invalid source digest")
    return sources, routes

class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

OPENER = urllib.request.build_opener(NoRedirect())

def decode_response(raw, uid):
    # Accept exact raw bytes or an official JSON/base64 envelope only.
    if digest(raw) == uid:
        return raw
    try:
        j = json.loads(raw)
        if isinstance(j, dict):
            j = j.get("data")
        if not isinstance(j, str):
            raise ValueError("No base64 payload")
        data = base64.b64decode(j, validate=True)
        if base64.b64encode(data).decode("ascii") != j or digest(data) != uid:
            raise ValueError("Checksum or base64 mismatch")
        return data
    except (ValueError, TypeError) as exc:
        raise ValueError("Original bytes could not be verified") from exc

def download(uid, token):
    endpoint = "https://api.vercel.com/v8/deployments/" + DEPLOYMENT + "/files/" + uid
    endpoint += "?" + urllib.parse.urlencode({"teamId": TEAM})
    req = urllib.request.Request(endpoint, headers={"Authorization": "Bearer " + token, "Accept": "*/*"})
    for attempt in range(4):
        try:
            with OPENER.open(req, timeout=60) as resp:
                return decode_response(resp.read(), uid)
        except urllib.error.HTTPError as exc:
            if exc.code in (401, 403):
                raise PermissionError("Vercel authentication or scope rejected") from None
            if attempt == 3 or (exc.code != 429 and exc.code < 500):
                raise RuntimeError("Vercel HTTP " + str(exc.code)) from None
        except (TimeoutError, urllib.error.URLError):
            if attempt == 3:
                raise RuntimeError("Vercel network request failed") from None
        time.sleep(2 ** attempt)

def checked_target(root, rel):
    target = root.joinpath(*PurePosixPath(rel).parts)
    for p in [target, *target.parents]:
        if p == root.parent:
            break
        if p.is_symlink():
            raise ValueError("Symlinks not allowed in backup")
    if not target.resolve().is_relative_to(root):
        raise ValueError("Unsafe destination")
    return target

def write_new(path, data):
    path.parent.mkdir(mode=0o700, parents=True, exist_ok=True)
    with path.open("xb") as fp:
        fp.write(data)

def archive_source(root, sources, report, dest):
    if dest.exists() or dest.is_symlink():
        raise FileExistsError("ZIP already exists; choose a new destination")
    temp = dest.with_suffix(".zip.partial")
    with zipfile.ZipFile(temp, "x", compression=zipfile.ZIP_DEFLATED, compresslevel=6) as z:
        for f in sources:
            data = checked_target(root, f["path"]).read_bytes()
            if digest(data) != f["uid"]:
                raise ValueError("Source changed before ZIP creation")
            z.writestr(f["path"][4:], data)
    with zipfile.ZipFile(temp) as z:
        if z.testzip() is not None or len(z.namelist()) != 216:
            raise ValueError("ZIP integrity failure")
        for f in sources:
            if digest(z.read(f["path"][4:])) != f["uid"]:
                raise ValueError("ZIP checksum failure")
    temp.rename(dest)

def main():
    manifest = json.loads(MANIFEST.read_text())
    sources, routes = validated_inventory(manifest)
    if "--self-test" in sys.argv:
        payload = b"\x00\xffsolar\n"
        assert decode_response(payload, digest(payload)) == payload
        assert decode_response(json.dumps({"data": base64.b64encode(payload).decode()}).encode(), digest(payload)) == payload
        try:
            decode_response(b'{"data":"YQ=="}', digest(payload))
        except ValueError:
            pass
        else:
            raise AssertionError("Corrupt response accepted")
        print("Inventory and byte-decoding self-test passed; no network requests.")
        return
    dest = Path(sys.argv[1] if len(sys.argv) > 1 else str(Path.home() / "master-solar-private-backup")).expanduser()
    if dest.is_symlink():
        raise ValueError("Backup root may not be a symlink")
    root = dest.resolve()
    repo = HERE.parent
    if root == repo or root.is_relative_to(repo):
        raise ValueError("Use a private directory outside the Git repository")
    root.mkdir(mode=0o700, parents=True, exist_ok=True)
    token = getpass.getpass("Temporary Vercel token (hidden): ").strip()
    if not token:
        raise ValueError("A token is required; never paste it into chat")
    records = []
    for i, f in enumerate(sources, 1):
        try:
            target = checked_target(root, f["path"])
            if target.exists():
                data = target.read_bytes()
                if digest(data) != f["uid"]:
                    raise ValueError("Existing file differs; not overwritten")
            else:
                data = download(f["uid"], token)
                write_new(target, data)
            records.append({"path": f["path"], "status": "verified", "bytes": len(data), "sha1": f["uid"]})
            print(f"{i}/216 OK {f['path']}", flush=True)
        except PermissionError:
            records.append({"path": f["path"], "status": "blocked", "reason": "Authentication rejected"})
            print("Authentication rejected; stopping requests.", file=sys.stderr)
            break
        except Exception as exc:
            records.append({"path": f["path"], "status": "blocked", "reason": type(exc).__name__})
            print(f"{i}/216 BLOCKED {f['path']}: {type(exc).__name__}", file=sys.stderr)
    token = None
    verified = sum(x["status"] == "verified" for x in records)
    report = {"deployment": DEPLOYMENT, "verifiedSource": verified, "expectedSource": 216,
              "sourceComplete": verified == 216, "generatedRouteEntries": len(routes),
              "generatedArtifactsDownloaded": 0, "fullDeploymentBackupComplete": False, "files": records}
    stamp = str(time.time_ns())
    write_new(root / ("recovery-report-" + stamp + ".json"), json.dumps(report, indent=2).encode())
    write_new(root / ("deployment-inventory-" + stamp + ".json"), MANIFEST.read_bytes())
    if verified != 216:
        print(f"Only {verified}/216 verified. No complete ZIP created. Rerun with the same backup directory to resume.")
        sys.exit(1)
    zip_path = root / ("master-solar-source-" + stamp + ".zip")
    archive_source(root, sources, report, zip_path)
    print("Verified source ZIP:", zip_path)
    print("196 generated function route records are inventory only. Full deployment artifact backup is NOT complete.")
    print("Keep ZIP private; review credentials and personal data before sharing. Revoke the temporary token.")

if __name__ == "__main__":
    main()
