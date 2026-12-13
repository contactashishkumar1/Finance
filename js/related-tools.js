/**
 * ArthCalculator.in - Master Automated Directory & Topical Linking Matrix
 * File Asset Location: /js/related-tools.js
 * Skips redundant client rendering when pre-rendered at build time; falls back to /data/related-index.json if empty.
 */
(function () {
    function renderHub(targetContainer, data, cleanSlug, currentPath) {
        const { db, canonicalCategoryMap } = data;
        const stopWords = new Set(["calculator", "in", "vs", "the", "and", "or", "to", "for", "of", "a", "an", "is", "guide", "how", "what", "cost"]);
        const tokens = cleanSlug.split(/[-_]+/).filter(t => t.length > 1 && !stopWords.has(t));

        let targetCategory = canonicalCategoryMap[cleanSlug];
        if (!targetCategory) {
            if (/capital-gain|tax-loss|bonus-strip/.test(cleanSlug)) targetCategory = "capital-gains";
            else if (/gst|invoicing/.test(cleanSlug)) targetCategory = "gst";
            else if (/credit-card|cibil|bnpl/.test(cleanSlug)) targetCategory = "credit-cards";
            else if (/fd|rd|deposit/.test(cleanSlug)) targetCategory = "deposits";
            else if (/sip|cagr|xirr|mutual-fund|expense-ratio|rolling-return/.test(cleanSlug)) targetCategory = "mutual-funds";
            else if (/trade|option|futures|intraday|stop-loss|brokerage|straddle|spread/.test(cleanSlug)) targetCategory = "trading";
            else if (/loan|emi|mortgage|prepayment/.test(cleanSlug)) targetCategory = "loans";
            else if (/salary|ctc|in-hand|hike|hra|gratuity|bonus/.test(cleanSlug)) targetCategory = "salary";
            else if (/tax|advance-tax|tds|80c|80d|87a|rebate|44ad|huf/.test(cleanSlug)) targetCategory = "tax";
            else if (/property|land|real-estate|rent|affordability/.test(cleanSlug)) targetCategory = "realestate";
            else if (/corporate|wacc|dupont|burn-rate|runway|ebitda/.test(cleanSlug)) targetCategory = "corporate-finance";
            else if (/business|margin|markup|discount|commission|break-even/.test(cleanSlug)) targetCategory = "business";
            else if (/retirement|fire|pension/.test(cleanSlug)) targetCategory = "retirement";
            else if (/ev-|petrol|solar|battery/.test(cleanSlug)) targetCategory = "ev";
            else if (/ppf|nps|ssy|sukanya|apy|scss/.test(cleanSlug)) targetCategory = "govtschemes";
            else if (/stock|equity|alpha|beta|sharpe|valuation/.test(cleanSlug)) targetCategory = "stocks";
            else targetCategory = "wealth-planning";
        }

        const scoredItems = [];
        for (let i = 0; i < db.length; i++) {
            const item = db[i];
            const itemSlug = item.url.replace(/^\/+|\/+$/g, "").toLowerCase();
            if (itemSlug === cleanSlug || currentPath.includes(itemSlug)) continue;

            let score = item.category === targetCategory ? 100 : 0;
            const itemKeys = item.keys.toLowerCase();
            for (let j = 0; j < tokens.length; j++) {
                const t = tokens[j];
                if (itemSlug.includes(t)) score += 40;
                else if (itemKeys.includes(t)) score += 15;
            }
            scoredItems.push({ score, item });
        }

        scoredItems.sort((a, b) => b.score - a.score);
        const finalRelatedPool = scoredItems.slice(0, 8).map(x => x.item);

        const dynamicRelatedCardsHTML = finalRelatedPool.map(link => `
            <a href="${link.url}" class="group p-4 bg-slate-50/70 hover:bg-white border border-slate-200/90 hover:border-blue-400 rounded-xl hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between min-h-[92px] items-start text-left">
                <div class="flex items-start gap-2.5 w-full">
                    <span class="text-xl inline-block mt-0.5 group-hover:scale-110 transition-transform duration-200">${link.icon}</span>
                    <div class="flex-1 min-w-0">
                        <h4 class="font-bold text-slate-800 text-xs sm:text-sm group-hover:text-blue-600 transition-colors duration-150 leading-snug line-clamp-2">${link.name}</h4>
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
            </a>`).join('');

        targetContainer.innerHTML = `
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
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">${dynamicRelatedCardsHTML}</div>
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
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <a href="/income-tax/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">📑</span><span class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">Tax</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-amber-700 transition-colors mb-1">Income Tax Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Compare New vs Old Tax Regime, Section 87A rebate and slab taxes for FY 2026-27.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/in-hand-salary/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-blue-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">💵</span><span class="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-100">Salary</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-blue-600 transition-colors mb-1">In-Hand Salary Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate monthly take-home pay after EPF, Professional Tax, and Income Tax deductions.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-blue-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/step-up-sip/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-cyan-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">💸</span><span class="text-[10px] font-bold text-cyan-700 bg-cyan-50 px-2 py-0.5 rounded-full border border-cyan-100">Mutual Funds</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-cyan-700 transition-colors mb-1">Step-Up SIP Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate how an annual 5% to 15% top-up accelerates your compounding wealth to ₹1 Cr+.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-cyan-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/home-loan/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-indigo-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">🏠</span><span class="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100">Loans</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-indigo-600 transition-colors mb-1">Home Loan EMI Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Plan housing loan repayments with exact monthly EMI, amortization, and total interest split.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-indigo-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/ppf/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-amber-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">🏛️</span><span class="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">Govt Scheme</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-amber-700 transition-colors mb-1">PPF Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate Public Provident Fund maturity amount, tax-free interest, and 15-year corpus.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-amber-600 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                    <a href="/gst/" class="bg-white p-4 rounded-xl border border-slate-200 hover:border-slate-400 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 group flex flex-col justify-between min-h-[105px]"><div><div class="flex items-center justify-between mb-2"><span class="text-xl">💼</span><span class="text-[10px] font-bold text-slate-700 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">Business</span></div><h3 class="text-sm font-bold text-slate-800 group-hover:text-slate-800 transition-colors mb-1">GST Calculator</h3><p class="text-xs text-slate-500 leading-relaxed line-clamp-2">Calculate inclusive and exclusive GST amounts for 5%, 12%, 18%, 28% slabs with CGST/SGST.</p></div><div class="pt-2.5 mt-2 border-t border-slate-100 flex items-center justify-between"><span class="text-[11px] font-bold text-slate-700 flex items-center gap-1 group-hover:translate-x-1 transition-transform">Calculate Now →</span></div></a>
                </div>
            </section>`;
    }

    function injectMasterLinkingHub() {
        const targetContainer = document.getElementById("arthcalculatorLinkingHub");
        if (!targetContainer) return;
        if (targetContainer.dataset.prerendered === "true" || targetContainer.children.length > 0) return;

        const currentPath = window.location.pathname.toLowerCase();
        let cleanSlug = currentPath.replace(/^\/+|\/+$/g, '');
        if (cleanSlug.startsWith('blog/')) cleanSlug = cleanSlug.replace('blog/', '');
        if (cleanSlug.startsWith("money-transfer")) return;

        fetch("/data/related-index.json")
            .then(r => r.ok ? r.json() : null)
            .then(data => {
                if (data && data.db && data.canonicalCategoryMap) {
                    renderHub(targetContainer, data, cleanSlug, currentPath);
                }
            })
            .catch(err => console.error("Related tools load error:", err));
    }

    function cleanMetricLabelText(text) {
        return (text || "").replace(/\s+/g, " ").replace(/[:：]\s*$/, "").trim();
    }

    function isUsefulMetricLabel(text, valueText) {
        if (!text || text.length < 2) return false;
        if (text === valueText) return false;
        if (/^(₹|\$|€|£)?[\d,.\s%+-]+$/.test(text)) return false;
        if (/^(updated|fy\s*\d|live|calculated|reset|copy|print|view|calculate now)/i.test(text)) return false;
        return true;
    }

    function resolveMetricLabel(valueElem, resultCard) {
        if (!valueElem) return "Calculated Result";
        const explicit = valueElem.getAttribute("aria-label") || (valueElem.dataset && valueElem.dataset.label);
        if (explicit) return cleanMetricLabelText(explicit);

        const valueText = cleanMetricLabelText(valueElem.textContent);

        // 1. Prefer an immediate sibling label right before valueElem inside its own wrapper
        let prev = valueElem.previousElementSibling;
        while (prev) {
            if (!prev.contains(valueElem) && prev.tagName !== "H1") {
                const candidate = cleanMetricLabelText(prev.textContent);
                if (isUsefulMetricLabel(candidate, valueText)) return candidate;
            }
            prev = prev.previousElementSibling;
        }

        // 2. Walk up inside resultCard (closest wrapper first), favoring compact metric labels over section headings
        let scope = valueElem.parentElement;
        for (let depth = 0; depth < 3 && scope && resultCard && resultCard.contains(scope); depth++) {
            const metricCands = scope.querySelectorAll("p[class*='uppercase'], span[class*='uppercase'], label, p, span, h3, h2, h4");
            for (let i = 0; i < metricCands.length; i++) {
                const el = metricCands[i];
                if (el === valueElem || el.contains(valueElem) || valueElem.contains(el)) continue;
                if (el.tagName === "H1" || el.closest("header") || el.closest("nav") || el.closest(".no-print")) continue;
                if (el.compareDocumentPosition(valueElem) & Node.DOCUMENT_POSITION_PRECEDING) continue;
                const txt = cleanMetricLabelText(el.textContent);
                if (isUsefulMetricLabel(txt, valueText)) return txt;
            }
            if (scope === resultCard) break;
            scope = scope.parentElement;
        }

        return "Calculated Result";
    }

    function initMobileFloatingResultPill() {
        if (typeof window === "undefined" || window.innerWidth >= 768) return;
        if (!("IntersectionObserver" in window)) return;
        const main = document.querySelector("main");
        if (!main) return;

        const explicitResultSelectors = [
            "#primaryVal", "#mainTaxDisplay", "#monthlyEmiVal", "#baseEmiDisp", "#phase1EmiVal",
            "#maturityValue", "#taxLabel", "#profitVal", "#emiValDisp", "#netTax",
            "#taxPayable", "#profitDisplay", "#cibilScore", "#costOfDebt", "#capitalGainsTax",
            "#cagrValue", "#resTax", "#netProfitDisp", "#adaTax", "#beUnitsDisp",
            "#targetSavingsDisplay", "#winnerText", "#resTaxSaved", "#resMaxProfit",
            "#resTaxableGain", "#totalFundValue", "#roiDisp", "#ratioResultDisplay",
            "#resultAmount", "#resEffectiveApr", "#resDisallowedLoss", "#resAnnualizedYield",
            "#futureCostDisplay", "#profitResultDisplay", "#resNetSavings", "#resRupeeValue",
            "#netBenefitDisplay", "#burnRateDisplay", "#runwayDisplay", "#monthlyEmi",
            "#emiValue", "#totalMaturity", "#finalCorpus", "#netInHandSalary", "#inHandSalary",
            "#monthlyInHand", "#monthlyResult", "#netSavings", "#wealthDiff", "#diversificationScore",
            "#verdictTitle", "#totalTaxPayable", "#taxLiability", "#estimatedTax", "#totalInterest",
            "#wealthGained", "#resTotalIncome", "#taxPayableDisp", "#emiDisp",
            "#totalInterestDisp", "#beUnits", "#cagrDisp", "#sipMaturity", "#fdMaturity",
            "#rdMaturity", "#ppfMaturity", "#ssyMaturity", "#npsCorpus", "#gratuityAmount",
            "#gratuityValue", "#exemptHraDisp", "#taxableHraDisp", "#taxSavedAmt",
            "#mainResultVal", "#resMinIncome", "#resFinalDeclare",
            "#hraExemption", "#taxSavedVal", "#resNetBenefit", "#resAnnualYield", "#resScore",
            "#resNetCost", "#resBreakEven", "#resMargin", "#resNetProfit", "#resTotalReturn"
        ];

        let valueElem = null;
        for (let i = 0; i < explicitResultSelectors.length; i++) {
            const el = main.querySelector(explicitResultSelectors[i]);
            if (el && el.tagName !== "H1" && el.tagName !== "INPUT" && el.tagName !== "SELECT" && el.tagName !== "BUTTON") {
                valueElem = el;
                break;
            }
        }
        if (!valueElem) {
            const candidate = main.querySelector("[id^='res']:not(input):not(button):not(select), [id$='Disp']:not(input):not(button):not(select), [id$='Display']:not(input):not(button):not(select), [id$='Value']:not(input):not(button):not(select), [id$='Val']:not(input):not(button):not(select), [id$='Result']:not(input):not(button):not(select), [id$='Tax']:not(input):not(button):not(select), [id$='Profit']:not(input):not(button):not(select), [id$='Maturity']:not(input):not(button):not(select), [id$='Savings']:not(input):not(button):not(select)");
            if (candidate && candidate.tagName !== "H1") valueElem = candidate;
        }
        if (!valueElem) {
            const heroScope = main.querySelector("#resultCard, #resultsContainer, .lg\\:col-span-7 .card-shadow") || main;
            const heroCand = heroScope.querySelector("[id].text-4xl, [id].text-3xl, [id].text-2xl, [id][class*='font-extrabold']");
            if (heroCand && heroCand.tagName !== "H1" && !heroCand.closest("input, button, select")) valueElem = heroCand;
        }
        if (!valueElem || valueElem.closest("header") || valueElem.closest("nav") || valueElem.tagName === "H1") return;

        const resultCard = main.querySelector("#resultCard, #resultsContainer, #calculatorResults, [id*='result-card'], [id*='results-card']") ||
            valueElem.closest("#resultCard, #resultsContainer, .card-shadow, .bg-white.p-6, .bg-white.p-8, .bg-slate-900.p-6, .bg-slate-900.p-8, .rounded-2xl, .rounded-xl") ||
            valueElem.parentElement;
        if (!resultCard || resultCard.closest("header") || resultCard.closest("nav")) return;

        let cleanLabel = resolveMetricLabel(valueElem, resultCard);
        let dismissed = false;
        let isCardBelowFold = false;

        const pill = document.createElement("div");
        pill.id = "mobileQuickResultPill";
        pill.className = "fixed inset-x-0 bottom-0 z-40 bg-slate-900/95 backdrop-blur-md text-white px-4 pt-2.5 border-t border-slate-700/80 shadow-[0_-10px_28px_rgba(15,23,42,0.25)] transition-all duration-300 transform translate-y-full opacity-0 pointer-events-none md:hidden no-print";
        pill.style.paddingBottom = "calc(0.625rem + env(safe-area-inset-bottom, 0px))";
        pill.setAttribute("aria-live", "polite");
        pill.innerHTML = `
            <div class="max-w-xl mx-auto flex items-center justify-between gap-3">
                <div class="flex-1 min-w-0">
                    <div class="flex items-start gap-1.5">
                        <span class="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shrink-0 mt-1.5"></span>
                        <span id="mobilePillLabel" class="text-[11px] font-medium text-slate-300 leading-snug whitespace-normal break-words"></span>
                    </div>
                    <div id="mobilePillValue" class="text-base font-extrabold text-white tracking-tight leading-snug whitespace-normal break-words pl-3.5 mt-0.5"></div>
                </div>
                <div class="flex items-center gap-1.5 shrink-0">
                    <button type="button" id="mobilePillScrollBtn" class="px-3 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 active:bg-blue-700 text-white text-xs font-bold whitespace-nowrap shadow-sm min-h-[38px] focus:outline-none">View ↓</button>
                    <button type="button" id="mobilePillDismissBtn" aria-label="Hide quick answer" title="Hide quick answer" class="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors min-h-[38px] min-w-[34px] flex items-center justify-center text-xs font-bold focus:outline-none">✕</button>
                </div>
            </div>`;
        document.body.appendChild(pill);

        const pillLabelEl = pill.querySelector("#mobilePillLabel");
        const pillValue = pill.querySelector("#mobilePillValue");
        const scrollBtn = pill.querySelector("#mobilePillScrollBtn");
        const dismissBtn = pill.querySelector("#mobilePillDismissBtn");

        if (pillLabelEl) pillLabelEl.textContent = cleanLabel;

        function setPillVisible(show) {
            if (show) {
                pill.classList.remove("translate-y-full", "opacity-0", "pointer-events-none");
                pill.classList.add("translate-y-0", "opacity-100", "pointer-events-auto");
            } else {
                pill.classList.add("translate-y-full", "opacity-0", "pointer-events-none");
                pill.classList.remove("translate-y-0", "opacity-100", "pointer-events-auto");
            }
        }

        function updatePillValue() {
            const refreshedLabel = resolveMetricLabel(valueElem, resultCard);
            if (refreshedLabel && pillLabelEl && refreshedLabel !== "Calculated Result") {
                cleanLabel = refreshedLabel;
                pillLabelEl.textContent = cleanLabel;
            }
            const currentVal = valueElem ? valueElem.textContent.replace(/\s+/g, " ").trim() : "";
            const hasMeaningfulVal = Boolean(currentVal && currentVal !== "—" && currentVal !== "-" && currentVal !== "...");
            if (pillValue) pillValue.textContent = hasMeaningfulVal ? currentVal : "";
            setPillVisible(isCardBelowFold && !dismissed && hasMeaningfulVal);
        }

        updatePillValue();

        const observer = new MutationObserver(() => {
            dismissed = false;
            updatePillValue();
        });
        observer.observe(valueElem, { childList: true, characterData: true, subtree: true });

        const io = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    isCardBelowFold = false;
                    dismissed = false;
                } else {
                    const rect = entry.boundingClientRect;
                    isCardBelowFold = rect.top > (window.innerHeight || document.documentElement.clientHeight);
                    if (!isCardBelowFold) dismissed = false;
                }
                updatePillValue();
            });
        }, { threshold: 0.05 });

        io.observe(resultCard);

        function scrollToResult() {
            const navOffset = 84;
            const y = resultCard.getBoundingClientRect().top + window.pageYOffset - navOffset;
            window.scrollTo({ top: Math.max(0, y), behavior: "smooth" });
        }

        pill.addEventListener("click", (e) => {
            if (dismissBtn && dismissBtn.contains(e.target)) return;
            scrollToResult();
        });
        if (scrollBtn) scrollBtn.addEventListener("click", (e) => { e.stopPropagation(); scrollToResult(); });
        if (dismissBtn) dismissBtn.addEventListener("click", (e) => {
            e.stopPropagation();
            dismissed = true;
            setPillVisible(false);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => {
            injectMasterLinkingHub();
            initMobileFloatingResultPill();
        });
    } else {
        injectMasterLinkingHub();
        initMobileFloatingResultPill();
    }
})();
