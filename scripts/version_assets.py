"""Keep the offline tree's CSS and JavaScript cache-safe after deployments.

Run python scripts/version_assets.py after modifying any of the viewer's
assets or data files. Paths remain relative and work without an internet
connection. The validator also checks that the versions match their contents.
"""
import argparse
import hashlib
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1]
page = root / "index.html"
pattern = re.compile(r'(?P<prefix>\b(?:src|href)=")(?P<path>(?:assets|data)/[^"?]+\.(?:js|css))(?:\?[^"]*)?(?P<suffix>")')

def versioned_html(text):
    def version(match):
        digest = hashlib.sha256((root / match["path"]).read_bytes()).hexdigest()[:12]
        return f'{match["prefix"]}{match["path"]}?v={digest}{match["suffix"]}'
    return pattern.sub(version, text)

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify without editing.")
    args = parser.parse_args()
    old = page.read_text()
    new = versioned_html(old)
    if args.check:
        if old != new:
            raise SystemExit("Viewer asset versions are stale. Run python scripts/version_assets.py.")
        print("Viewer asset versions match their file contents.")
    else:
        page.write_text(new)
        print("Updated viewer asset versions.")
