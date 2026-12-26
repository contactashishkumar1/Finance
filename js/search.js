/**
 * ArthCalculator.in - Master Global Search Overlay & Autocomplete Engine
 * Asset Path Location: /js/search.js
 * Lazy-loads /data/search-index.json on first user interaction for near-zero initial page weight.
 * Features: intent/synonym expansion, typo tolerance, exact-number ranking, recent tools & US badges.
 */
(function () {
    let catalog = null;
    let vocab = null;
    let catalogPromise = null;
    let overlay, card, inputField, resultsBox;
    let selectedIndex = -1;
    let currentResults = [];

    const STOP_WORDS = new Set(["should", "i", "my", "the", "a", "an", "for", "of", "in", "to", "is", "are", "how", "what", "can", "do", "me", "india", "indian", "calculator", "calc", "tool"]);

    const SYNONYMS = {
        "gratiuty": "gratuity",
        "sallary": "salary",
        "calulator": "calculator",
        "calculater": "calculator",
        "mortage": "mortgage",
        "retirment": "retirement",
        "investement": "investment",
        "brokrage": "brokerage",
        "deposite": "deposit",
        "intrest": "interest",
        "penssion": "pension",
        "tution": "tuition",
        "inhand": "in-hand",
        "l": "lakh",
        "lac": "lakh",
        "lacs": "lakh",
        "cr": "crore",
        "mf": "mutual",
        "hl": "home-loan",
        "cc": "credit-card",
        "pf": "epf",
        "takehome": "in-hand"
    };

    const PHRASE_REWRITES = [
        [/\bsalary after tax\b/g, "in-hand salary"],
        [/\bnet salary\b/g, "in-hand salary"],
        [/\btake home salary\b/g, "in-hand salary"],
        [/\btake home pay\b/g, "in-hand salary"],
        [/\brent receipt\b/g, "hra"],
        [/\bshould i prepay\b/g, "prepay"],
        [/\bcar loan vs lease\b/g, "car lease vs buy"],
        [/\bcrypto tax\b/g, "crypto tax"],
        [/\bincome tax slab\b/g, "income tax"],
        [/\btax saving 80c\b/g, "80c tax saving"],
        [/\b80 c\b/g, "80c"],
        [/\b80 d\b/g, "80d"],
        [/\bstep up sip\b/g, "step-up sip"]
    ];

    function buildVocab(items) {
        const set = new Set();
        for (let i = 0; i < items.length; i++) {
            const it = items[i];
            const blob = `${it.name || ""} ${it.keys || ""} ${it.url || ""}`.toLowerCase();
            const parts = blob.split(/[^a-z0-9]+/);
            for (let j = 0; j < parts.length; j++) {
                const w = parts[j];
                if (w.length >= 3 && w.length <= 18 && !/^\d+$/.test(w)) {
                    set.add(w);
                }
            }
        }
        return Array.from(set);
    }

    function editDistance(a, b, maxDist) {
        if (Math.abs(a.length - b.length) > maxDist) return maxDist + 1;
        const m = a.length, n = b.length;
        let prev = new Array(n + 1);
        let curr = new Array(n + 1);
        for (let j = 0; j <= n; j++) prev[j] = j;
        for (let i = 1; i <= m; i++) {
            curr[0] = i;
            let rowMin = curr[0];
            for (let j = 1; j <= n; j++) {
                const cost = a[i - 1] === b[j - 1] ? 0 : 1;
                let v = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
                if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
                    v = Math.min(v, prev[j - 1]); // transposition boost
                }
                curr[j] = v;
                if (v < rowMin) rowMin = v;
            }
            if (rowMin > maxDist) return maxDist + 1;
            const tmp = prev; prev = curr; curr = tmp;
        }
        return prev[n];
    }

    function correctToken(token) {
        if (SYNONYMS[token]) return SYNONYMS[token];
        if (!vocab || token.length < 4 || /^\d/.test(token)) return token;
        if (vocab.indexOf(token) !== -1) return token;
        const maxDist = token.length >= 7 ? 2 : 1;
        let best = token;
        let bestD = maxDist + 1;
        for (let i = 0; i < vocab.length; i++) {
            const w = vocab[i];
            if (w[0] !== token[0]) continue;
            const d = editDistance(token, w, maxDist);
            if (d < bestD) {
                bestD = d;
                best = w;
                if (d === 1) break;
            }
        }
        return best;
    }

    function normalizeQuery(raw) {
        let q = raw.toLowerCase().trim();
        for (let i = 0; i < PHRASE_REWRITES.length; i++) {
            q = q.replace(PHRASE_REWRITES[i][0], PHRASE_REWRITES[i][1]);
        }
        const rawTokens = q.split(/\s+/).filter(Boolean);
        const mapped = rawTokens.map(t => SYNONYMS[t] || t);
        const meaningful = mapped.filter(t => !STOP_WORDS.has(t));
        return {
            normalized: (meaningful.length ? meaningful : mapped).join(" "),
            tokens: meaningful.length ? meaningful : mapped,
            rawTokens
        };
    }

    function loadCatalog() {
        if (catalog) return Promise.resolve(catalog);
        if (catalogPromise) return catalogPromise;
        catalogPromise = fetch("/data/search-index.json")
            .then((res) => {
                if (!res.ok) throw new Error("Failed to load search index");
                return res.json();
            })
            .then((data) => {
                catalog = Array.isArray(data) ? data : [];
                vocab = buildVocab(catalog);
                const countEl = document.getElementById("globalSearchCatalogCount");
                if (countEl && catalog.length > 0) {
                    countEl.textContent = `${catalog.length} Tools & Guides`;
                }
                return catalog;
            })
            .catch((err) => {
                catalogPromise = null;
                console.error("Search index error:", err);
                return [];
            });
        return catalogPromise;
    }

    function escapeHTML(str) {
        return String(str || "").replace(/[&<>'"]/g, tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag));
    }

    function highlightMatches(text, queryTokens) {
        const escaped = escapeHTML(text);
        if (!queryTokens || queryTokens.length === 0) return escaped;
        const unique = Array.from(new Set(
            queryTokens
                .filter(t => t && t.length >= 2)
                .map(t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        )).sort((a, b) => b.length - a.length);
        if (unique.length === 0) return escaped;
        // Single-pass replace so later tokens never match inside injected HTML attributes
        const combined = new RegExp(`(${unique.join('|')})`, 'gi');
        return escaped.replace(combined, '<span class="text-blue-600 font-extrabold underline decoration-blue-300">$1</span>');
    }

    function renderRegionBadge(item) {
        if (item && item.region === "US") {
            return `<span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 border border-indigo-200 px-1.5 py-0.5 rounded-md">🇺🇸 US</span>`;
        }
        return "";
    }

    function createOverlayDOMFramework() {
        if (document.getElementById("globalSearchOverlay")) return;

        const container = document.createElement("div");
        container.id = "globalSearchOverlay";
        container.className = "fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-[100] hidden items-start justify-center p-2.5 sm:p-6 md:p-10 opacity-0 transition-opacity duration-200";
        container.style.boxSizing = "border-box";
        container.innerHTML = `
            <div class="bg-white w-full max-w-2xl rounded-2xl border border-slate-200 shadow-2xl overflow-hidden mt-1.5 sm:mt-8 flex flex-col max-h-[82vh] transform scale-95 transition-transform duration-200" id="globalSearchCard" style="box-sizing: border-box;">
                <div class="p-3 sm:p-4 border-b border-slate-200 flex items-center gap-2.5 sm:gap-3 bg-slate-50/70">
                    <div class="text-blue-600 shrink-0">
                        <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path>
                        </svg>
                    </div>
                    <input type="text" id="globalSearchInputField" placeholder="Search 550+ calculators (e.g. sip, salary after tax, 80c, emi)..." class="w-full bg-transparent text-slate-800 placeholder-slate-400 font-semibold text-base sm:text-base focus:outline-none" style="border: none !important; outline: none !important; box-shadow: none !important; padding: 6px 0 !important; width: 100% !important; background: transparent !important; display: block !important;" autocomplete="off" spellcheck="false">
                    <button type="button" id="closeSearchBtn" aria-label="Close search" class="text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold px-3 py-2 rounded-xl uppercase tracking-wider transition-colors shrink-0 min-h-[36px]"><span class="hidden sm:inline">Esc</span><span class="sm:hidden">✕ Close</span></button>
                </div>

                <div class="flex-1 overflow-y-auto p-2 sm:p-3 space-y-1 bg-white flex flex-col items-stretch divide-y divide-slate-50" id="globalSearchResultsContainer" style="max-height: 58vh;"></div>

                <div class="px-4 py-2.5 bg-slate-50 border-t border-slate-100 flex flex-wrap justify-between items-center text-[10px] sm:text-xs font-medium text-slate-400 shrink-0 gap-2">
                    <div class="hidden sm:flex items-center gap-2">
                        <span class="inline-flex items-center gap-1"><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">↑</kbd><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">↓</kbd> Navigate</span>
                        <span class="inline-flex items-center gap-1"><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">↵</kbd> Select</span>
                        <span class="inline-flex items-center gap-1"><kbd class="bg-slate-200 text-slate-600 px-1.5 py-0.5 rounded font-mono text-[9px]">Esc</kbd> Close</span>
                    </div>
                    <div class="flex items-center gap-1.5 font-bold text-slate-500">
                        <span class="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
                        <span id="globalSearchCatalogCount">550+ Verified Tools & Guides</span>
                    </div>
                </div>
            </div>`;
        document.body.appendChild(container);

        overlay = document.getElementById("globalSearchOverlay");
        card = document.getElementById("globalSearchCard");
        inputField = document.getElementById("globalSearchInputField");
        resultsBox = document.getElementById("globalSearchResultsContainer");

        inputField.addEventListener("input", executeFilterQuery);
        inputField.addEventListener("keydown", handleKeyNavigation);
        document.getElementById("closeSearchBtn").addEventListener("click", hideModalContext);
        overlay.addEventListener("click", (e) => { if (e.target === overlay) hideModalContext(); });
    }

    function getRecentTools() {
        try {
            const raw = JSON.parse(localStorage.getItem("arth_recent_tools") || "[]");
            return Array.isArray(raw) ? raw.filter(x => x && typeof x.url === "string" && typeof x.name === "string").slice(0, 4) : [];
        } catch (_) {
            return [];
        }
    }

    function renderDefaultQuickLaunches() {
        if (!catalog) {
            resultsBox.innerHTML = `<div class="py-8 text-center text-xs text-slate-400 font-medium">Loading calculator index...</div>`;
            loadCatalog().then(() => {
                if (inputField && inputField.value.trim()) executeFilterQuery();
                else renderDefaultQuickLaunches();
            });
            return;
        }

        const recent = getRecentTools();
        let html = "";
        if (recent.length > 0) {
            html += `
                <div class="px-3 pt-1.5 pb-2.5 text-left">
                    <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">🕒 Recently Used</div>
                    <div class="flex flex-wrap gap-1.5">
                        ${recent.map(r => `<a href="${escapeHTML(r.url)}" class="px-2.5 py-1.5 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 text-xs font-semibold transition-colors">${escapeHTML(r.name)}</a>`).join("")}
                    </div>
                </div>`;
        }

        const isMoneyTransfer = typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/");
        const popularSlugs = isMoneyTransfer ? [
            "/money-transfer/calculators/total-transfer-cost/",
            "/money-transfer/calculators/received-after-conversion/",
            "/money-transfer/country-guides/us-to-china/",
            "/money-transfer/country-guides/kuwait-to-india/",
            "/money-transfer/country-guides/international-student-tuition-transfer/",
            "/money-transfer/provider-comparisons/wise-vs-western-union/",
            "/money-transfer/provider-reviews/wise-review/"
        ] : ["/income-tax/", "/in-hand-salary/", "/step-up-sip/", "/home-loan/", "/ppf/", "/gst/"];

        currentResults = catalog.filter(c => popularSlugs.includes(c.url));
        selectedIndex = -1;

        const badgeTitle = isMoneyTransfer ? "🌐 Popular Money Transfer Tools & Guides" : "⭐ Suggested Quick Launches";
        const badgeSub = isMoneyTransfer ? "Money Transfer Network" : "Popular Calculators";

        html += `
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2 text-left flex items-center justify-between">
                <span>${badgeTitle}</span>
                <span class="text-[10px] text-blue-600 font-semibold">${badgeSub}</span>
            </div>`;

        currentResults.forEach((item, idx) => {
            html += `
                <a href="${item.url}" class="search-result-item flex items-center justify-between p-3 rounded-xl hover:bg-blue-50/80 transition-colors text-left group" data-index="${idx}">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="text-lg shrink-0 group-hover:scale-110 transition-transform">${item.icon}</span>
                        <div class="flex flex-col min-w-0">
                            <span class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">${escapeHTML(item.name)}</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        ${renderRegionBadge(item)}
                        <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">${escapeHTML(item.category)}</span>
                        <span class="text-[11px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline-block">Launch ↵</span>
                    </div>
                </a>`;
        });

        resultsBox.innerHTML = html;
    }

    function scoreCatalog(tokens, normQuery, requireAll) {
        const isMoneyTransfer = typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/");
        const scored = [];
        for (let i = 0; i < catalog.length; i++) {
            const item = catalog[i];
            const nameLower = (item.name || "").toLowerCase();
            const urlLower = (item.url || "").toLowerCase();
            const slug = urlLower.replace(/^\/+|\/+$/g, "");
            const keysLower = (item.keys || "").toLowerCase();
            const catLower = (item.category || "").toLowerCase();

            let score = 0;
            let matchedCount = 0;

            if (nameLower === normQuery) score += 200;
            else if (nameLower.startsWith(normQuery)) score += 90;
            if (slug === normQuery.replace(/\s+/g, "-")) score += 160;
            else if (slug.startsWith(normQuery.replace(/\s+/g, "-"))) score += 80;

            for (let j = 0; j < tokens.length; j++) {
                const token = tokens[j];
                const isNum = /\d/.test(token);
                const safeToken = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                const wordRe = new RegExp(`(?:^|[^a-z0-9])${safeToken}(?:[^a-z0-9]|$)`, 'i');
                let tokenMatched = false;

                if (nameLower.includes(token)) {
                    tokenMatched = true;
                    if (wordRe.test(nameLower)) score += isNum ? 110 : 55;
                    else score += 25;
                }
                if (urlLower.includes(token)) {
                    tokenMatched = true;
                    if (wordRe.test(slug)) score += isNum ? 95 : 40;
                    else score += 18;
                }
                if (keysLower.includes(token)) {
                    tokenMatched = true;
                    score += wordRe.test(keysLower) ? 28 : 12;
                }
                if (catLower.includes(token)) {
                    tokenMatched = true;
                    score += 10;
                }

                if (tokenMatched) matchedCount++;
                else if (requireAll) {
                    matchedCount = -1;
                    break;
                }
            }

            if ((requireAll && matchedCount === tokens.length) || (!requireAll && matchedCount > 0)) {
                if (!requireAll) {
                    score += matchedCount * 35;
                }
                if (isMoneyTransfer && item.category === "Money Transfer") {
                    score += 65;
                }
                // Favor shorter canonical names when scores are close
                score -= Math.min(8, Math.floor(nameLower.length / 12));
                if (score > 0) scored.push({ item, score });
            }
        }
        scored.sort((a, b) => b.score - a.score);
        return scored;
    }

    function executeFilterQuery(e) {
        const rawQuery = (e ? e.target.value : (inputField ? inputField.value : "")).trim();
        if (rawQuery.length === 0) {
            renderDefaultQuickLaunches();
            return;
        }
        if (!catalog) {
            resultsBox.innerHTML = `<div class="py-8 text-center text-xs text-slate-400 font-medium">Searching calculators...</div>`;
            loadCatalog().then(() => executeFilterQuery());
            return;
        }

        const norm = normalizeQuery(rawQuery);
        let activeTokens = norm.tokens;
        let correctedNote = "";

        let scored = scoreCatalog(activeTokens, norm.normalized, true);

        // Fallback 1: typo correction on each token
        if (scored.length === 0) {
            const fixed = activeTokens.map(correctToken);
            if (fixed.join(" ") !== activeTokens.join(" ")) {
                const fixedNorm = fixed.join(" ");
                const retry = scoreCatalog(fixed, fixedNorm, true);
                if (retry.length > 0) {
                    scored = retry;
                    activeTokens = fixed;
                    correctedNote = fixedNorm;
                }
            }
        }

        // Fallback 2: partial OR match (multi-word natural-language queries)
        if (scored.length === 0 && activeTokens.length > 1) {
            const fixed = activeTokens.map(correctToken);
            scored = scoreCatalog(fixed, fixed.join(" "), false);
            if (scored.length > 0) {
                activeTokens = fixed;
                correctedNote = `Closest matches for "${rawQuery}"`;
            }
        }

        currentResults = scored.slice(0, 15).map(x => x.item);
        selectedIndex = currentResults.length > 0 ? 0 : -1;

        if (currentResults.length === 0) {
            resultsBox.innerHTML = `
                <div class="py-10 text-center text-slate-500">
                    <div class="text-3xl mb-2">🔍</div>
                    <div class="text-sm font-bold text-slate-800">No calculators found for "${escapeHTML(rawQuery)}"</div>
                    <div class="text-xs text-slate-400 mt-1">Try: <span class="text-blue-600 font-semibold cursor-pointer hover:underline" data-quick-search="sip">sip</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" data-quick-search="salary after tax">salary after tax</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" data-quick-search="emi">emi</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" data-quick-search="80c">80c</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" data-quick-search="ppf">ppf</span></div>
                </div>`;
            resultsBox.querySelectorAll("[data-quick-search]").forEach(el => {
                el.addEventListener("click", () => {
                    inputField.value = el.getAttribute("data-quick-search");
                    inputField.dispatchEvent(new Event("input"));
                });
            });
            return;
        }

        const headerText = correctedNote
            ? (correctedNote.startsWith("Closest") ? escapeHTML(correctedNote) : `Showing results for "${escapeHTML(correctedNote)}" (${currentResults.length})`)
            : `Found ${currentResults.length} Relevant Results`;

        let html = `
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2 text-left flex items-center justify-between gap-2">
                <span>${headerText}</span>
                <span class="text-[10px] text-slate-400 font-normal shrink-0">Use ↑↓ to navigate</span>
            </div>`;

        currentResults.forEach((item, idx) => {
            const isSelected = idx === selectedIndex;
            const activeClass = isSelected ? 'bg-blue-50/90 border-blue-200' : 'border-transparent hover:bg-slate-50';
            const highlightedName = highlightMatches(item.name, activeTokens);

            html += `
                <a href="${item.url}" class="search-result-item flex items-center justify-between p-3 rounded-xl border ${activeClass} transition-colors text-left group" data-index="${idx}">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="text-lg shrink-0 group-hover:scale-110 transition-transform">${item.icon}</span>
                        <div class="flex flex-col min-w-0">
                            <span class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">${highlightedName}</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-1.5 shrink-0">
                        ${renderRegionBadge(item)}
                        <span class="text-[10px] font-bold text-slate-600 bg-slate-100 group-hover:bg-blue-100 group-hover:text-blue-700 px-2 py-0.5 rounded-md transition-colors">${escapeHTML(item.category)}</span>
                        <span class="text-[11px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline-block">Launch ↵</span>
                    </div>
                </a>`;
        });

        resultsBox.innerHTML = html;
        updateItemHighlight();
    }

    function updateItemHighlight() {
        const items = resultsBox.querySelectorAll(".search-result-item");
        items.forEach((el, idx) => {
            if (idx === selectedIndex) {
                el.classList.add("bg-blue-50/90", "border-blue-200");
                el.classList.remove("border-transparent");
                el.scrollIntoView({ block: "nearest" });
            } else {
                el.classList.remove("bg-blue-50/90", "border-blue-200");
                el.classList.add("border-transparent");
            }
        });
    }

    function handleKeyNavigation(e) {
        if (!currentResults || currentResults.length === 0) return;

        if (e.key === "ArrowDown") {
            e.preventDefault();
            selectedIndex = (selectedIndex + 1) % currentResults.length;
            updateItemHighlight();
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            selectedIndex = (selectedIndex - 1 + currentResults.length) % currentResults.length;
            updateItemHighlight();
        } else if (e.key === "Enter") {
            e.preventDefault();
            if (selectedIndex >= 0 && selectedIndex < currentResults.length) {
                window.location.href = currentResults[selectedIndex].url;
            } else if (currentResults.length > 0) {
                window.location.href = currentResults[0].url;
            }
        }
    }

    window.showModalContext = function () {
        if (!overlay) createOverlayDOMFramework();
        loadCatalog();
        overlay.classList.remove("hidden");
        overlay.classList.add("flex");
        setTimeout(() => {
            overlay.classList.remove("opacity-0");
            card.classList.remove("scale-95");
            if (inputField) {
                const isMoneyTransfer = typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/");
                inputField.placeholder = isMoneyTransfer
                    ? "Search countries, providers, or tools (e.g. China, Kuwait, Wise, TCS)..."
                    : "Search 550+ calculators (e.g. sip, salary after tax, 80c, emi)...";
                inputField.focus();
                inputField.select();
                renderDefaultQuickLaunches();
            }
        }, 30);
        document.body.style.overflow = "hidden";
    };

    window.hideModalContext = function () {
        if (!overlay) return;
        overlay.classList.add("opacity-0");
        card.classList.add("scale-95");
        setTimeout(() => {
            overlay.classList.remove("flex");
            overlay.classList.add("hidden");
        }, 200);
        document.body.style.overflow = "";
        if (inputField) inputField.value = "";
    };

    function applyContextAwarePlaceholder() {
        if (typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/")) {
            const dt = document.getElementById("desktopSearchTrigger");
            if (dt) {
                dt.placeholder = "Search 87+ transfer tools...";
                return true;
            }
        }
        return false;
    }

    document.addEventListener("DOMContentLoaded", () => {
        if (!applyContextAwarePlaceholder()) {
            const navHost = document.getElementById("navbar");
            if (navHost && typeof MutationObserver !== "undefined") {
                const navObs = new MutationObserver(() => {
                    if (applyContextAwarePlaceholder()) navObs.disconnect();
                });
                navObs.observe(navHost, { childList: true, subtree: true });
            }
        }
    });

    // Prefetch lazily on hover/focus of search triggers
    document.addEventListener("pointerenter", (event) => {
        if (event.target && (event.target.id === "desktopSearchTrigger" || event.target.closest?.("#mobileSearchTrigger"))) {
            loadCatalog();
        }
    }, true);

    document.addEventListener("click", function (event) {
        if (!event.target) return;
        if (event.target.id === "desktopSearchTrigger" || event.target.closest("#mobileSearchTrigger") || event.target.closest("[data-search-trigger]")) {
            event.preventDefault();
            window.showModalContext();
        }
    });

    window.addEventListener("keydown", (e) => {
        if (e.key === "Escape") {
            window.hideModalContext();
        }
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
            e.preventDefault();
            window.showModalContext();
        }
    });
})();
