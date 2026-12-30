"""Stage the GitHub Pages tree for the Cloudflare Direct Upload project."""
from pathlib import Path
from shutil import copytree
import sys

source = Path(__file__).resolve().parents[1] / "docs"
target = Path(sys.argv[1]).resolve()
github = "https://qizishi.github.io/ai-girl-stickers/"
cloudflare = "https://ai-girl-stickers.pages.dev/"


def exclude(folder, names):
    # The 82 MB legacy archive stays on GitHub. Current ZIPs live in Releases.
    return {"ai-girl-stickers.zip", ".nojekyll"} if Path(folder) == source else set()


copytree(source, target, ignore=exclude)
index = target / "index.html"
html = index.read_text(encoding="utf-8")
for key in ("og:image", "og:url"):
    prefix = f'<meta property="{key}" content="'
    html = html.replace(prefix + github, prefix + cloudflare)
index.write_text(html, encoding="utf-8")
