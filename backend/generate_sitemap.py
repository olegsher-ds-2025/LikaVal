#!/usr/bin/env python3
"""Sitemap generator for frontend/.

Builds frontend/sitemap.xml from the HTML pages on disk, so new products appear
as soon as they are published. Pages that are redirects or carry a noindex tag
are left out. EN/RU pairs get hreflang alternates.

Run from project root:
    python backend/generate_sitemap.py
"""

import re
from pathlib import Path
from xml.sax.saxutils import escape

SITE_BASE = "https://www.likaval.com"
FRONTEND = Path(__file__).resolve().parent.parent / "frontend"


def _indexable(html: str) -> bool:
    return 'http-equiv="refresh"' not in html and not re.search(r'name="robots" content="[^"]*noindex', html)


def _url(rel: Path) -> str:
    path = "/" + rel.as_posix()
    return SITE_BASE + (path[: -len("index.html")] if path.endswith("index.html") else path)


def build_sitemap(frontend: Path = FRONTEND) -> int:
    pages = {}
    for f in sorted(frontend.rglob("*.html")):
        rel = f.relative_to(frontend)
        if rel.name.startswith("google") or not _indexable(f.read_text(encoding="utf-8")):
            continue
        pages[rel] = _url(rel)

    out = ['<?xml version="1.0" encoding="UTF-8"?>',
           '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
           '        xmlns:xhtml="http://www.w3.org/1999/xhtml">']
    for rel, url in pages.items():
        out.append("  <url>")
        out.append(f"    <loc>{escape(url)}</loc>")
        lang = rel.parts[0]
        if lang in ("en", "ru"):
            twin = Path("ru" if lang == "en" else "en", *rel.parts[1:])
            if twin in pages:
                ru_url = url if lang == "ru" else pages[twin]
                for hl, href in ((lang, url), (twin.parts[0], pages[twin]), ("x-default", ru_url)):
                    out.append(f'    <xhtml:link rel="alternate" hreflang="{hl}" href="{escape(href)}"/>')
        out.append("  </url>")
    out.append("</urlset>\n")
    (frontend / "sitemap.xml").write_text("\n".join(out), encoding="utf-8")
    return len(pages)


if __name__ == "__main__":
    print(f"sitemap.xml: {build_sitemap()} URLs")
