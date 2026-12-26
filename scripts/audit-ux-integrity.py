#!/usr/bin/env python3
"""
ArthCalculator UX, Copy & Formula Integrity Auditor.
Checks all live HTML pages for common user-confusion defects:
- Raw Markdown links [text](/url/)
- Unrendered template tokens like {tenure}
- Duplicate FAQ questions or stray numbered prefixes ("7. ...")
- Browser alert() / confirm() calls inside calculator JS
- Missing getElementById targets referenced by inline scripts
- Brand suffix "| ArthCalculator" in calculator/guide <title> tags
- Duplicate insight boxes (#insightText + #insightsBox)
"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SKIP_DIRS = {"node_modules", ".git", "js", "css", "data", "og", "scripts"}
BRAND_ALLOWED_PAGES = {"about/index.html", "privacy-policy/index.html", "disclaimer/index.html"}

KNOWN_DYNAMIC_IDS = {
    "navbar", "footer", "menuBtn", "mobileMenu", "darkModeToggle", "themeToggle",
    "searchInput", "searchResults", "arthcalculatorLinkingHub", "arthProCharts",
    "arthProChartGrid", "arthProDonutBox", "arthProDonutCanvas", "arthProSeriesBox",
    "arthProSeriesCanvas", "toast", "copyToast", "printBtn", "themeIcon", "mobileMenuBtn",
    "globalSearchInput", "globalSearchModal", "mobileDarkModeToggle", "arthToastHost",
    "arthAutoPresets", "desktopSearchTrigger", "mobileSearchTrigger", "themeToggleBtn",
    "popularCalcDropdown", "popularCalcBtn", "popularCalcMenu", "skipToMainLink"
}


def is_redirect(txt: str) -> bool:
    low = txt.lower()
    return 'http-equiv="refresh"' in low or "http-equiv='refresh'" in low


def audit_pages(target_paths=None):
    issues = []
    if target_paths:
        files = [ROOT / p for p in target_paths]
    else:
        files = []
        for p in sorted(ROOT.rglob("index.html")):
            if any(part in SKIP_DIRS or part.startswith(".") for part in p.relative_to(ROOT).parts[:-1]):
                continue
            files.append(p)

    counts = Counter()
    for p in files:
        if not p.exists():
            continue
        rel = str(p.relative_to(ROOT)).replace("\\", "/")
        txt = p.read_text(encoding="utf-8", errors="ignore")
        if is_redirect(txt):
            continue

        body_no_scripts = re.sub(r"<script\b[^>]*>.*?</script>", "", txt, flags=re.S | re.I)
        inline_js = "\n".join(
            re.findall(
                r'<script(?![^>]*type=["\']application/ld\+json["\'])(?![^>]*src=)[^>]*>(.*?)</script>',
                txt, flags=re.S | re.I
            )
        )

        # 1. Raw Markdown links in visible HTML
        md_links = re.findall(r"\[[^\]]{2,50}\]\(/[a-z0-9/_-]+/?\)", body_no_scripts, re.I)
        if md_links:
            counts["raw_markdown"] += 1
            issues.append(("RAW_MD", rel, str(md_links[:3])))

        # 2. Unrendered {placeholder} tokens in visible HTML
        curly = re.findall(r"\{[a-zA-Z_][a-zA-Z0-9_]{2,20}\}", body_no_scripts)
        if curly:
            counts["curly_token"] += 1
            issues.append(("CURLY_TOKEN", rel, str(curly[:3])))

        # 3. Brand suffix in non-legal <title>
        tm = re.search(r"<title>(.*?)</title>", txt, re.S | re.I)
        if tm and rel not in BRAND_ALLOWED_PAGES and re.search(r"arth\s*calculator", tm.group(1), re.I):
            counts["brand_in_title"] += 1
            issues.append(("BRAND_TITLE", rel, tm.group(1).strip()))

        # 4. alert() / confirm() in inline JS
        if re.search(r"\b(alert|confirm)\s*\(", inline_js):
            counts["js_alert"] += 1
            issues.append(("JS_ALERT", rel, "uses alert()/confirm()"))

        # 5. Missing DOM IDs referenced by getElementById
        html_ids = set(re.findall(r'\bid=["\']([^"\']+)["\']', txt))
        ref_ids = set(re.findall(r'getElementById\(["\']([^"\']+)["\']\)', inline_js))
        missing = sorted(
            i for i in ref_ids
            if i not in html_ids
            and i not in KNOWN_DYNAMIC_IDS
            and not i.startswith("arth")
            and f'id="{i}"' not in inline_js
            and f"id='{i}'" not in inline_js
            and f'id=\\"{i}\\"' not in inline_js
        )
        if missing:
            counts["missing_dom_id"] += 1
            issues.append(("MISSING_ID", rel, ", ".join(missing[:5])))

        # 6. Duplicate FAQ questions inside <details>
        faq_qs = [
            re.sub(r"\s+", " ", re.sub(r"<[^>]+>", "", q)).strip().lower()
            for q in re.findall(r"<summary[^>]*>(.*?)</summary>", body_no_scripts, re.S | re.I)
        ]
        norm_qs = [re.sub(r"^\d+\.\s*", "", q) for q in faq_qs if q]
        dups = [q for q, c in Counter(norm_qs).items() if c > 1]
        if dups:
            counts["dup_faq"] += 1
            issues.append(("DUP_FAQ", rel, dups[0][:60]))

        # 7. Duplicate insight IDs on same page
        has_insights_box = 'id="insightsBox"' in body_no_scripts
        other_insight_ids = [
            oid for oid in ("insightText", "insightBox", "subsidyInsight", "suggestionText")
            if f'id="{oid}"' in body_no_scripts
        ]
        if has_insights_box and other_insight_ids:
            counts["dup_insight_box"] += 1
            issues.append(("DUP_INSIGHT", rel, f"insightsBox + {other_insight_ids}"))

    print(f"Scanned {len(files)} pages. Summary counts: {dict(counts)}")
    for kind, rel, detail in issues[:80]:
        print(f"  [{kind}] {rel}: {detail}")
    if len(issues) > 80:
        print(f"  ... ({len(issues) - 80} more)")
    return len(issues)


if __name__ == "__main__":
    args = sys.argv[1:] if len(sys.argv) > 1 else None
    audit_pages(args)
