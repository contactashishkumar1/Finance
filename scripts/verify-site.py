#!/usr/bin/env python3
"""
ArthCalculator Site-Wide Integrity, SEO, Schema & Accessibility Verifier.
Runs on standard library Python 3 so it executes cleanly in CI without pip installs.
"""

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
NON_CALC_TOP_DIRS = {"about", "privacy-policy", "disclaimer", "calculators", "blog", "money-transfer", "css", "js", "data", "scripts"}
SKIP_HTML_FILES = {"navbar.html", "footer.html", "google13bd8b2c70803050.html"}
REQUIRED_SCHEMAS = ("WebPage", "SoftwareApplication", "BreadcrumbList", "FAQPage", "Organization", "HowTo")


def is_redirect_stub(txt: str) -> bool:
    low = txt.lower()
    return 'http-equiv="refresh"' in low or "http-equiv='refresh'" in low


def verify() -> int:
    errors = []

    # 1. Navbar skip-link check
    navbar_path = ROOT / "navbar.html"
    if not navbar_path.exists() or 'id="skipToMainLink"' not in navbar_path.read_text(encoding="utf-8", errors="ignore"):
        errors.append("navbar.html missing #skipToMainLink accessibility skip link")

    # 2. Walk all HTML pages
    html_files = sorted(p for p in ROOT.rglob("*.html") if ".git" not in p.parts and "node_modules" not in p.parts)
    actual_paths = set()
    redirect_paths = set()

    for p in html_files:
        rel = str(p.relative_to(ROOT)).replace("\\", "/")
        if rel in SKIP_HTML_FILES:
            continue

        txt = p.read_text(encoding="utf-8", errors="ignore")
        url_path = "/" if rel == "index.html" else ("/" + rel[:-10] if rel.endswith("index.html") else "/" + rel)

        if is_redirect_stub(txt):
            redirect_paths.add(url_path)
            if "noindex" not in txt.lower():
                errors.append(f"{rel}: redirect stub missing noindex")
            continue

        if rel != "404.html":
            actual_paths.add(url_path)

        # JSON-LD validation
        for i, m in enumerate(re.finditer(r'<script[^>]+type=["\']application/ld\+json["\'][^>]*>(.*?)</script>', txt, re.S | re.I)):
            try:
                json.loads(m.group(1).strip())
            except Exception as exc:
                errors.append(f"{rel}: invalid JSON-LD block #{i+1}: {exc}")

        # Internal link check
        for m in re.finditer(r'href=["\'](/[^"\'#?]+)["\']', txt):
            target = m.group(1)
            if re.search(r'\.(css|js|png|jpg|jpeg|svg|ico|webp|webmanifest|xml|json)$', target, re.I):
                if not (ROOT / target.lstrip("/")).exists():
                    errors.append(f"{rel}: broken asset link {target}")
            else:
                tc = target.strip("/")
                disk_dir = (ROOT / tc / "index.html") if tc else (ROOT / "index.html")
                disk_file = ROOT / tc
                if not disk_dir.exists() and not disk_file.exists():
                    errors.append(f"{rel}: broken internal link {target}")

        if rel == "404.html":
            continue

        # Twitter card check
        if "twitter:card" not in txt:
            errors.append(f"{rel}: missing twitter:card meta tag")

        # Title & Meta description length checks (decoded text)
        mt = re.search(r'<title>(.*?)</title>', txt, re.S | re.I)
        if mt:
            tl = len(re.sub(r'\s+', ' ', mt.group(1).replace('&amp;', '&').replace('&#x27;', "'")).strip())
            if tl > 65:
                errors.append(f"{rel}: <title> exceeds 65 chars ({tl})")
        md = re.search(r'<meta\s+name=["\']description["\']\s+content=("([^"]*)"|\'([^\']*)\')', txt, re.S | re.I)
        if md:
            raw_d = md.group(2) if md.group(2) is not None else md.group(3)
            dl = len(re.sub(r'\s+', ' ', raw_d.replace('&amp;', '&').replace('&#x27;', "'")).strip())
            if dl > 165:
                errors.append(f"{rel}: meta description exceeds 165 chars ({dl})")

        # Render-blocking Google Fonts check
        if re.search(r'<link[^>]+fonts\.googleapis\.com/css2[^>]+rel=["\']stylesheet["\']', txt, re.I):
            if '<noscript>' not in txt:
                errors.append(f"{rel}: synchronous Google Fonts stylesheet without async preload")

        # Table horizontal overflow wrapper check
        for m in re.finditer(r'<table\b', txt, re.I):
            ctx = txt[max(0, m.start() - 250):m.start()]
            if "overflow-x-auto" not in ctx and "overflow-auto" not in ctx:
                errors.append(f"{rel}: <table> missing overflow-x-auto wrapper")
                break

        # Accessibility: img alt & range slider labels
        for m in re.finditer(r'<img\b[^>]*>', txt, re.I):
            if "alt=" not in m.group(0).lower():
                errors.append(f"{rel}: <img> missing alt attribute")
                break

        for m in re.finditer(r'<input\b[^>]*type=["\']range["\'][^>]*>', txt, re.I):
            tag = m.group(0)
            if "aria-label=" in tag.lower() or "aria-labelledby=" in tag.lower():
                continue
            mid = re.search(r'\bid=["\']([^"\']+)["\']', tag)
            if mid and (f'for="{mid.group(1)}"' in txt or f"for='{mid.group(1)}'" in txt):
                continue
            errors.append(f"{rel}: <input type='range'> missing label/aria-label")
            break

        # Calculator-specific Rule 11 checks
        parts = p.relative_to(ROOT).parts
        if len(parts) > 1 and parts[0] not in NON_CALC_TOP_DIRS:
            h1s = re.findall(r'<h1\b', txt, re.I)
            if len(h1s) != 1:
                errors.append(f"{rel}: expected 1 <h1>, found {len(h1s)}")
            if "<table" not in txt.lower():
                errors.append(f"{rel}: calculator missing HTML <table>")
            for sch in REQUIRED_SCHEMAS:
                if f'"{sch}"' not in txt and f"'{sch}'" not in txt:
                    errors.append(f"{rel}: missing {sch} JSON-LD schema")

    # 3. Check zero inbound links to redirect stubs
    if redirect_paths:
        stub_pat = re.compile(r'href=["\'](' + "|".join(re.escape(r) for r in redirect_paths) + r')["\']')
        for p in html_files:
            rel = str(p.relative_to(ROOT)).replace("\\", "/")
            if rel in SKIP_HTML_FILES:
                continue
            txt = p.read_text(encoding="utf-8", errors="ignore")
            if is_redirect_stub(txt):
                continue
            hits = stub_pat.findall(txt)
            if hits:
                errors.append(f"{rel}: links to redirect stub(s): {sorted(set(hits))}")

    # 4. Sitemap parity
    sm_path = ROOT / "sitemap.xml"
    if not sm_path.exists():
        errors.append("sitemap.xml missing")
    else:
        sm_txt = sm_path.read_text(encoding="utf-8", errors="ignore")
        sm_locs = re.findall(r'<loc>(.*?)</loc>', sm_txt)
        sm_paths = {u.replace("https://arthcalculator.in", "") for u in sm_locs}
        missing_in_sm = sorted(actual_paths - sm_paths)
        extra_in_sm = sorted(sm_paths - actual_paths)
        if missing_in_sm:
            errors.append(f"sitemap.xml missing {len(missing_in_sm)} pages: {missing_in_sm[:5]}")
        if extra_in_sm:
            errors.append(f"sitemap.xml has {len(extra_in_sm)} non-existent/redirect URLs: {extra_in_sm[:5]}")

    # 5. Data indices integrity
    for idx_file, extractor in [
        ("data/search-index.json", lambda d: [x.get("url", "") for x in d]),
        ("data/related-index.json", lambda d: [x.get("url", "") for x in d.get("db", [])]),
    ]:
        fp = ROOT / idx_file
        if not fp.exists():
            errors.append(f"{idx_file} missing")
            continue
        try:
            data = json.loads(fp.read_text(encoding="utf-8"))
        except Exception as exc:
            errors.append(f"{idx_file}: invalid JSON: {exc}")
            continue
        for u in extractor(data):
            if not u or u in redirect_paths:
                errors.append(f"{idx_file}: invalid/redirect URL '{u}'")
                continue
            disk = (ROOT / u.strip("/") / "index.html") if u != "/" else (ROOT / "index.html")
            if not disk.exists():
                errors.append(f"{idx_file}: target missing on disk '{u}'")

    if errors:
        print(f"VERIFICATION FAILED ({len(errors)} error(s)):", file=sys.stderr)
        for err in errors[:50]:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"VERIFICATION PASSED: {len(actual_paths)} live pages, {len(redirect_paths)} redirect stubs, 0 errors.")
    return 0


if __name__ == "__main__":
    raise SystemExit(verify())
