/**
 * ArthCalculator.in - Master Global Search Overlay & Autocomplete Engine
 * Asset Path Location: /js/search.js
 * Lazy-loads /data/search-index.json on first user interaction for near-zero initial page weight.
 */
(function () {
    let catalog = null;
    let catalogPromise = null;
    let overlay, card, inputField, resultsBox;
    let selectedIndex = -1;
    let currentResults = [];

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
        return str.replace(/[&<>'"]/g, tag => ({
            '&': '&amp;',
            '<': '&lt;',
            '>': '&gt;',
            "'": '&#39;',
            '"': '&quot;'
        }[tag] || tag));
    }

    function highlightMatches(text, queryTokens) {
        if (!queryTokens || queryTokens.length === 0) return escapeHTML(text);
        let escaped = escapeHTML(text);
        queryTokens.forEach(token => {
            if (!token) return;
            const regex = new RegExp(`(${token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');
            escaped = escaped.replace(regex, '<span class="text-blue-600 font-extrabold underline decoration-blue-300">$1</span>');
        });
        return escaped;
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
                    <input type="text" id="globalSearchInputField" placeholder="Search 411+ calculators (e.g. sip, income tax, emi)..." class="w-full bg-transparent text-slate-800 placeholder-slate-400 font-semibold text-base sm:text-base focus:outline-none" style="border: none !important; outline: none !important; box-shadow: none !important; padding: 6px 0 !important; width: 100% !important; background: transparent !important; display: block !important;" autocomplete="off" spellcheck="false">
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
                        411+ Verified Calculators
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

    function renderDefaultQuickLaunches() {
        if (!catalog) {
            resultsBox.innerHTML = `<div class="py-8 text-center text-xs text-slate-400 font-medium">Loading calculator index...</div>`;
            loadCatalog().then(() => {
                if (inputField && inputField.value.trim()) executeFilterQuery();
                else renderDefaultQuickLaunches();
            });
            return;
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

        let html = `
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
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-[10px] font-bold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-md">${item.category}</span>
                        <span class="text-[11px] font-bold text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity hidden sm:inline-block">Launch ↵</span>
                    </div>
                </a>`;
        });

        resultsBox.innerHTML = html;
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

        const queryTokens = rawQuery.toLowerCase().split(/\s+/).filter(t => t.length > 0);
        let scored = [];
        for (let i = 0; i < catalog.length; i++) {
            const item = catalog[i];
            const nameLower = item.name.toLowerCase();
            const urlLower = item.url.toLowerCase();
            const keysLower = (item.keys || "").toLowerCase();
            const catLower = (item.category || "").toLowerCase();

            let score = 0;
            let matchedAllTokens = true;

            if (nameLower === rawQuery.toLowerCase()) {
                score += 150;
            } else if (nameLower.startsWith(rawQuery.toLowerCase())) {
                score += 80;
            }

            for (let j = 0; j < queryTokens.length; j++) {
                const token = queryTokens[j];
                let tokenMatched = false;

                if (nameLower.includes(token)) {
                    tokenMatched = true;
                    const safeToken = token.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
                    score += new RegExp(`\\b${safeToken}`, 'i').test(nameLower) ? 45 : 30;
                }
                if (urlLower.includes(token)) {
                    tokenMatched = true;
                    score += 25;
                }
                if (keysLower.includes(token)) {
                    tokenMatched = true;
                    score += 15;
                }
                if (catLower.includes(token)) {
                    tokenMatched = true;
                    score += 10;
                }

                if (!tokenMatched) {
                    matchedAllTokens = false;
                    break;
                }
            }

            if (matchedAllTokens && score > 0) {
                const isMoneyTransfer = typeof window !== 'undefined' && window.location && window.location.pathname.startsWith("/money-transfer/");
                if (isMoneyTransfer && item.category === "Money Transfer") {
                    score += 65;
                }
                scored.push({ item, score });
            }
        }

        scored.sort((a, b) => b.score - a.score);
        currentResults = scored.slice(0, 15).map(x => x.item);
        selectedIndex = currentResults.length > 0 ? 0 : -1;

        if (currentResults.length === 0) {
            resultsBox.innerHTML = `
                <div class="py-10 text-center text-slate-500">
                    <div class="text-3xl mb-2">🔍</div>
                    <div class="text-sm font-bold text-slate-800">No calculators found for "${escapeHTML(rawQuery)}"</div>
                    <div class="text-xs text-slate-400 mt-1">Try searching for: <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='sip'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">sip</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='tax'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">tax</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='emi'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">emi</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='salary'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">salary</span>, <span class="text-blue-600 font-semibold cursor-pointer hover:underline" onclick="document.getElementById('globalSearchInputField').value='ppf'; document.getElementById('globalSearchInputField').dispatchEvent(new Event('input'))">ppf</span></div>
                </div>`;
            return;
        }

        let html = `
            <div class="text-[11px] font-bold text-slate-400 uppercase tracking-wider px-3 py-2 text-left flex items-center justify-between">
                <span>Found ${currentResults.length} Relevant Results</span>
                <span class="text-[10px] text-slate-400 font-normal">Use ↑↓ to navigate</span>
            </div>`;

        currentResults.forEach((item, idx) => {
            const isSelected = idx === selectedIndex;
            const activeClass = isSelected ? 'bg-blue-50/90 border-blue-200' : 'border-transparent hover:bg-slate-50';
            const highlightedName = highlightMatches(item.name, queryTokens);

            html += `
                <a href="${item.url}" class="search-result-item flex items-center justify-between p-3 rounded-xl border ${activeClass} transition-colors text-left group" data-index="${idx}">
                    <div class="flex items-center gap-3 min-w-0">
                        <span class="text-lg shrink-0 group-hover:scale-110 transition-transform">${item.icon}</span>
                        <div class="flex flex-col min-w-0">
                            <span class="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors truncate">${highlightedName}</span>
                        </div>
                    </div>
                    <div class="flex items-center gap-2 shrink-0">
                        <span class="text-[10px] font-bold text-slate-600 bg-slate-100 group-hover:bg-blue-100 group-hover:text-blue-700 px-2 py-0.5 rounded-md transition-colors">${item.category}</span>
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
                    : "Search any calculator, tool, or guide (e.g. sip, tax, emi)...";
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
