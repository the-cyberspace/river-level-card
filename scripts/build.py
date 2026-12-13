#!/usr/bin/env python3
"""Copy src/river-level-card.js to dist/ and run the release checks.

Usage: python3 scripts/build.py [--tag vX.Y.Z] [--check]
  --tag    fail when the tag does not match RLC_VERSION in the source
  --check  only verify that dist/ is up to date (used in CI)
"""
import os, re, subprocess, sys, pathlib

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, DIST = ROOT / "src" / "river-level-card.js", ROOT / "dist" / "river-level-card.js"
code = SRC.read_text(encoding="utf-8")
fail = []

m = re.search(r'const RLC_VERSION = "(\d+\.\d+\.\d+)";', code)
version = m.group(1) if m else None
if not version:
    fail.append("RLC_VERSION not found")
if "--tag" in sys.argv:
    tag = sys.argv[sys.argv.index("--tag") + 1]
    if tag.lstrip("v") != version:
        fail.append(f"tag {tag} does not match RLC_VERSION {version}")
changelog = (ROOT / "CHANGELOG.md").read_text(encoding="utf-8")
if version and f"## {version} " not in changelog and f"## {version}\n" not in changelog:
    fail.append(f"CHANGELOG.md has no section for {version}")

# all languages complete, with the same keys and placeholders as English
i18n = subprocess.run([sys.executable, str(ROOT / "scripts" / "check_i18n.py")], capture_output=True, text=True)
if i18n.returncode:
    fail.append((i18n.stderr or i18n.stdout).strip())

# the card must not talk to other servers: only Home Assistant states and history
for pat in [r"\bfetch\s*\(", r"XMLHttpRequest", r"new\s+WebSocket", r"\bimport\s*\(", r"sendBeacon", r"https?://(?!github\.com/the-cyberspace/river-level-card)"]:
    if re.search(pat, code):
        fail.append(f"network access found in the card: {pat}")

# no private network addresses or local paths in the published file
if re.search(r"\b(?:10|127|192\.168|172\.(?:1[6-9]|2\d|3[01]))\.\d{1,3}\.\d{1,3}(?:\.\d{1,3})?\b", code):
    fail.append("private IP address found")
for bad in ["/media/", "/config/", "/local/"]:
    if bad in code:
        fail.append(f"local path found: {bad}")

# Optional privacy guard: terms that must never appear in the repository (for example the maintainer's own town or
# domain). The terms are NOT stored in the repository. They come from the environment variable PRIVACY_TERMS
# (comma-separated) or from the git-ignored file privacy-terms.local.txt (one term per line). Without either, the
# check is skipped.
terms_file = ROOT / "privacy-terms.local.txt"
terms = [t.strip().lower() for t in os.environ.get("PRIVACY_TERMS", "").split(",") if t.strip()]
if terms_file.exists():
    terms += [t.strip().lower() for t in terms_file.read_text(encoding="utf-8").splitlines() if t.strip() and not t.startswith("#")]
if terms:
    for f in ROOT.rglob("*"):
        if f.is_file() and ".git" not in f.parts and "node_modules" not in f.parts and f != terms_file:
            low = f.read_text(encoding="utf-8", errors="ignore").lower()
            for i, w in enumerate(terms, 1):
                if w in low:
                    fail.append(f"private term #{i} found in {f.relative_to(ROOT)}")

if fail:
    sys.exit("build failed:\n  " + "\n  ".join(fail))
if "--check" in sys.argv:
    if not DIST.exists() or DIST.read_text(encoding="utf-8") != code:
        sys.exit("dist/river-level-card.js is out of date: run python3 scripts/build.py")
    print(f"dist is up to date ({version})")
else:
    DIST.parent.mkdir(exist_ok=True)
    DIST.write_text(code, encoding="utf-8")
    print(f"dist/river-level-card.js {version} ({len(code.encode()) // 1024} kB)")
