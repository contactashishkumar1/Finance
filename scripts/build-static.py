#!/usr/bin/env python3
"""
ArthCalculator Static HTML Pre-renderer
Bakes navbar.html, footer.html, and #arthcalculatorLinkingHub directly into static HTML pages
to eliminate Cumulative Layout Shift (CLS) and redundant client-side fetches, while removing
duplicate inline fetch("/navbar.html") / fetch("/footer.html") scripts in favor of /js/global.js.
"""

import json
import os
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent

POPULAR_CARDS_HTML = """                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <a href="/income-tax/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">📑</span><span class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">Tax</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-amber-700 transition-colors mb-1">Income Tax Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Compare New vs Old Tax Regime, Section 87A rebate and slab taxes for FY 2026-27.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/in-hand-salary/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">💵</span><span class="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">Salary</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors mb-1">In-Hand Salary Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate monthly take-home pay after EPF, Professional Tax, and Income Tax deductions.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/step-up-sip/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-cyan-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">💸</span><span class="text-[10px] font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-100">Mutual Funds</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-cyan-700 transition-colors mb-1">Step-Up SIP Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate how an annual 5% to 15% top-up accelerates your compounding wealth to ₹1 Cr+.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-cyan-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/home-loan/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">🏠</span><span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">Loans</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors mb-1">Home Loan EMI Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Plan housing loan repayments with exact monthly EMI, amortization, and total interest split.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-indigo-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/ppf/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">🏛️</span><span class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">Govt Scheme</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-amber-700 transition-colors mb-1">PPF Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate Public Provident Fund maturity amount, tax-free interest, and 15-year corpus.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/gst/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">💼</span><span class="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">Business</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-slate-800 transition-colors mb-1">GST Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate inclusive and exclusive GST amounts for 5%, 12%, 18%, 28% slabs with CGST/SGST.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-slate-700 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                </div>"""


def detect_category(clean_slug: str, canonical_map: dict) -> str:
    if clean_slug in canonical_map:
        return canonical_map[clean_slug]
    if re.search(r"capital-gain|tax-loss|bonus-strip", clean_slug):
        return "capital-gains"
    if re.search(r"gst|invoicing", clean_slug):
        return "gst"
    if re.search(r"credit-card|cibil|bnpl", clean_slug):
        return "credit-cards"
    if re.search(r"fd|rd|deposit", clean_slug):
        return "deposits"
    if re.search(r"sip|cagr|xirr|mutual-fund|expense-ratio|rolling-return", clean_slug):
        return "mutual-funds"
    if re.search(r"trade|option|futures|intraday|stop-loss|brokerage|straddle|spread", clean_slug):
        return "trading"
    if re.search(r"loan|emi|mortgage|prepayment", clean_slug):
        return "loans"
    if re.search(r"salary|ctc|in-hand|hike|hra|gratuity|bonus", clean_slug):
        return "salary"
    if re.search(r"tax|advance-tax|tds|80c|80d|87a|rebate|44ad|huf", clean_slug):
        return "tax"
    if re.search(r"property|land|real-estate|rent|affordability", clean_slug):
        return "realestate"
    if re.search(r"corporate|wacc|dupont|burn-rate|runway|ebitda", clean_slug):
        return "corporate-finance"
    if re.search(r"business|margin|markup|discount|commission|break-even", clean_slug):
        return "business"
    if re.search(r"retirement|fire|pension", clean_slug):
        return "retirement"
    if re.search(r"ev-|petrol|solar|battery", clean_slug):
        return "ev"
    if re.search(r"ppf|nps|ssy|sukanya|apy|scss", clean_slug):
        return "govtschemes"
    if re.search(r"stock|equity|alpha|beta|sharpe|valuation", clean_slug):
        return "stocks"
    return "wealth-planning"


def build_linking_hub_html(rel_path: str, related_data: dict) -> str:
    if rel_path == "index.html":
        clean_slug = ""
        current_path = "/"
    elif rel_path.endswith("/index.html"):
        clean_slug = rel_path[:-11].lower()
        current_path = "/" + clean_slug + "/"
    else:
        clean_slug = rel_path[:-5].lower()
        current_path = "/" + rel_path.lower()

    if clean_slug.startswith("blog/"):
        clean_slug = clean_slug[5:]
    if clean_slug.startswith("money-transfer"):
        return ""

    stop_words = {"calculator", "in", "vs", "the", "and", "or", "to", "for", "of", "a", "an", "is", "guide", "how", "what", "cost"}
    tokens = [t for t in re.split(r"[-_]+", clean_slug) if len(t) > 1 and t not in stop_words]
    target_category = detect_category(clean_slug, related_data["canonicalCategoryMap"])

    scored = []
    for idx, item in enumerate(related_data["db"]):
        item_slug = item["url"].strip("/").lower()
        if item_slug == clean_slug or (item_slug and item_slug in current_path):
            continue
        score = 100 if item["category"] == target_category else 0
        keys_lower = item["keys"].lower()
        for t in tokens:
            if t in item_slug:
                score += 40
            elif t in keys_lower:
                score += 15
        scored.append((score, -idx, item))

    scored.sort(key=lambda x: (x[0], x[1]), reverse=True)
    top8 = [x[2] for x in scored[:8]]

    cards_html = "\n".join(
        f"""                <a href="{link['url']}" class="group p-4 bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-blue-400 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[92px] items-start text-left">
                    <div class="flex items-start gap-2.5 w-full">
                        <span class="text-xl inline-block mt-0.5 group-hover:scale-110 transition-transform duration-200">{link['icon']}</span>
                        <div class="flex-1 min-w-0">
                            <h4 class="font-bold text-slate-800 text-xs sm:text-sm group-hover:text-blue-600 transition-colors duration-150 leading-snug line-clamp-2">{link['name']}</h4>
                        </div>
                    </div>
                    <div class="w-full pt-2 mt-2 border-t border-slate-100 flex items-center justify-between">
                        <span class="text-[11px] font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                            Calculate Now
                            <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path>
                            </svg>
                        </span>
                    </div>
                </a>"""
        for link in top8
    )

    return f"""
            <section class="bg-white p-5 sm:p-7 rounded-2xl border border-slate-200/90 shadow-sm mb-8 relative overflow-hidden max-w-6xl mx-auto">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-2 text-left">
                    <div>
                        <h2 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                            <span class="p-1.5 bg-blue-50 text-blue-600 rounded-lg inline-flex items-center justify-center">
                                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"></path>
                                </svg>
                            </span>
                            Related Financial Calculators
                        </h2>
                        <p class="text-slate-500 text-xs sm:text-sm mt-1">Contextual calculators matched specifically to your current planning workflow.</p>
                    </div>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
{cards_html}
                </div>
            </section>
            <section class="bg-gradient-to-b from-white to-slate-50/60 p-5 sm:p-7 rounded-2xl border border-slate-200/90 shadow-sm mb-12 relative overflow-hidden max-w-6xl mx-auto">
                <div class="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-5 gap-3 text-left">
                    <div>
                        <h2 class="text-lg sm:text-xl font-bold text-slate-900 tracking-tight flex items-center gap-2">
                            <span class="p-1.5 bg-amber-50 text-amber-600 rounded-lg inline-flex items-center justify-center">⭐</span>
                            Popular Tools Directory
                        </h2>
                        <p class="text-slate-500 text-xs sm:text-sm mt-1">Our most-used financial calculators across tax, investments, loans, and salary.</p>
                    </div>
                    <a href="/calculators/" class="text-xs sm:text-sm font-bold text-blue-600 hover:text-blue-700 bg-blue-50/80 hover:bg-blue-100/80 px-3.5 py-1.5 rounded-full transition-colors whitespace-nowrap flex items-center gap-1.5 group">
                        Explore All 411 Tools
                        <svg class="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M9 5l7 7-7 7"></path>
                        </svg>
                    </a>
                </div>
{POPULAR_CARDS_HTML}
            </section>"""


def find_js_statement_end(code: str, start_idx: int) -> int:
    """Given start_idx at `fetch(...)`, scan balanced parens/braces/strings/comments until `;` or newline-terminated chain end."""
    n = len(code)
    i = start_idx
    depth = 0
    in_str = None
    in_line_comment = False
    in_block_comment = False
    seen_paren = False

    while i < n:
        ch = code[i]
        nxt = code[i + 1] if i + 1 < n else ""

        if in_line_comment:
            if ch == "\n":
                in_line_comment = False
            i += 1
            continue
        if in_block_comment:
            if ch == "*" and nxt == "/":
                in_block_comment = False
                i += 2
                continue
            i += 1
            continue
        if in_str:
            if ch == "\\":
                i += 2
                continue
            if ch == in_str:
                in_str = None
            i += 1
            continue

        if ch == "/" and nxt == "/":
            in_line_comment = True
            i += 2
            continue
        if ch == "/" and nxt == "*":
            in_block_comment = True
            i += 2
            continue
        if ch in ("'", '"', "`"):
            in_str = ch
            i += 1
            continue
        if ch in ("(", "{", "["):
            if ch == "(":
                seen_paren = True
            depth += 1
            i += 1
            continue
        if ch in (")", "}", "]"):
            depth -= 1
            i += 1
            if depth == 0 and seen_paren:
                # Look ahead past whitespace/comments for chained `.then` or `.catch` or `.finally` or `;`
                j = i
                while j < n and code[j] in " \t\r\n":
                    j += 1
                if j < n and code[j] == ".":
                    i = j
                    continue
                if j < n and code[j] == ";":
                    return j + 1
                return i
            continue
        if depth == 0 and seen_paren and ch == ";":
            return i + 1
        i += 1
    return n


def strip_fetch_calls_from_script(script_body: str) -> str:
    """Remove fetch('/navbar.html')... and fetch('/footer.html')... statements and any empty DOMContentLoaded wrapper."""
    target_re = re.compile(r'fetch\s*\(\s*[\'"`]/(?:navbar|footer)\.html[\'"`]\s*\)')
    out = script_body
    while True:
        m = target_re.search(out)
        if not m:
            break
        start = m.start()
        # Include leading horizontal whitespace and simple comment immediately on the same/preceding line
        line_start = out.rfind("\n", 0, start)
        line_start = 0 if line_start == -1 else line_start + 1
        if out[line_start:start].strip() == "":
            start = line_start
        end = find_js_statement_end(out, m.start())
        out = out[:start] + out[end:]

    # Remove trivial DOMContentLoaded wrapper if now empty: window/document.addEventListener("DOMContentLoaded", function(){});
    out = re.sub(
        r'(?:window|document)\.addEventListener\s*\(\s*[\'"]DOMContentLoaded[\'"]\s*,\s*(?:function\s*\(\s*\)\s*\{|\(\s*\)\s*=>\s*\{)\s*(?://[^\n]*\s*)*\}\s*\)\s*;?',
        '',
        out,
    )
    return out


def strip_inline_fetches_in_html(html: str) -> str:
    def replace_script(m):
        full = m.group(0)
        attrs = m.group(1) or ""
        body = m.group(2)
        if "navbar.html" not in body and "footer.html" not in body:
            return full
        cleaned = strip_fetch_calls_from_script(body)
        # Remove leftover pure-nav comments
        cleaned_no_comments = re.sub(r'//[^\n]*', '', cleaned).strip()
        if not cleaned_no_comments:
            return ""
        return f"<script{attrs}>{cleaned}</script>"

    html = re.sub(r"<script(\b[^>]*)>(.*?)</script>", replace_script, html, flags=re.S | re.I)
    return html


def inject_partial(html: str, div_id: str, marker: str, content: str, extra_attrs: str = "") -> str:
    start_tag = f"<!-- @{marker}:start -->"
    end_tag = f"<!-- @{marker}:end -->"

    def build_replacement(orig_attrs: str) -> str:
        attrs = orig_attrs
        if extra_attrs and extra_attrs.strip() not in attrs:
            attrs = f"{attrs}{extra_attrs}"
        return f"<div{attrs}>\n{start_tag}\n{content.strip()}\n{end_tag}\n</div>"

    existing_pat = re.compile(
        rf'<div\b([^>]*\bid=["\']{re.escape(div_id)}["\'][^>]*)>\s*{re.escape(start_tag)}.*?{re.escape(end_tag)}\s*</div>',
        re.S | re.I,
    )
    m_existing = existing_pat.search(html)
    if m_existing:
        return html[:m_existing.start()] + build_replacement(m_existing.group(1)) + html[m_existing.end():]

    empty_pat = re.compile(
        rf'<div\b([^>]*\bid=["\']{re.escape(div_id)}["\'][^>]*)>\s*</div>',
        re.I,
    )
    m = empty_pat.search(html)
    if not m:
        return html
    return html[:m.start()] + build_replacement(m.group(1)) + html[m.end():]


def ensure_global_js(html: str) -> str:
    if "/js/global.js" in html:
        return html
    if "/js/search.js" in html:
        return re.sub(
            r'(<script\s+src=["\']/js/search\.js["\'][^>]*></script>)',
            r'<script src="/js/global.js" defer></script>\n\1',
            html,
            count=1,
            flags=re.I,
        )
    return re.sub(r"</body>", '<script src="/js/global.js" defer></script>\n</body>', html, count=1, flags=re.I)


def main():
    navbar_html = (ROOT / "navbar.html").read_text(encoding="utf-8")
    footer_html = (ROOT / "footer.html").read_text(encoding="utf-8")
    related_data = json.loads((ROOT / "data" / "related-index.json").read_text(encoding="utf-8"))

    modified_count = 0
    skipped = {"navbar.html", "footer.html", "google13bd8b2c70803050.html"}

    for dirpath, dirnames, filenames in os.walk(ROOT):
        dirnames[:] = [d for d in dirnames if not d.startswith(".") and d not in ("node_modules", "scripts", "data")]
        for fn in filenames:
            if not fn.endswith(".html"):
                continue
            fp = Path(dirpath) / fn
            rel = str(fp.relative_to(ROOT)).replace(os.sep, "/")
            if rel in skipped:
                continue

            orig = fp.read_text(encoding="utf-8", errors="ignore")
            if 'id="navbar"' not in orig and 'id="footer"' not in orig:
                # e.g., meta-refresh redirect stubs
                continue

            updated = orig
            updated = inject_partial(updated, "navbar", "navbar", navbar_html)
            updated = inject_partial(updated, "footer", "footer", footer_html)

            if 'id="arthcalculatorLinkingHub"' in updated:
                hub_html = build_linking_hub_html(rel, related_data)
                if hub_html:
                    updated = inject_partial(
                        updated,
                        "arthcalculatorLinkingHub",
                        "linkinghub",
                        hub_html,
                        extra_attrs=' data-prerendered="true"',
                    )

            updated = strip_inline_fetches_in_html(updated)
            updated = ensure_global_js(updated)

            if updated != orig:
                fp.write_text(updated, encoding="utf-8")
                modified_count += 1

    print(f"Pre-rendered {modified_count} HTML files.")


if __name__ == "__main__":
    main()
