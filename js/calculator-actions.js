/**
 * ArthCalculator.in - Universal Action Utilities & Reactive Calculation Engine
 * Handles:
 *  1. Reset to Defaults (resetCalculator)
 *  2. Copy Result Summary to Clipboard (copyCalculationSummary)
 *  3. Print / Save as PDF (window.print)
 *  4. Real-time Live Reactive Recalculation across all inputs
 */

(function () {
    // 1. COPY CALCULATION SUMMARY
    window.copyCalculationSummary = async function () {
        if (typeof window.customCopyCalculationSummary === 'function') {
            return window.customCopyCalculationSummary();
        }

        const titleEl = document.querySelector('h1');
        const title = titleEl ? titleEl.innerText.replace(/\s+/g, ' ').trim() : document.title.split('|')[0].trim();
        const canonicalEl = document.querySelector('link[rel="canonical"]');
        const pageUrl = canonicalEl ? canonicalEl.href : window.location.href;

        // Locate results card surrounding copy button
        const copyBtn = document.getElementById('copySummaryBtn');
        const resultCard = copyBtn ? (copyBtn.closest('.card-shadow') || copyBtn.closest('div[class*="rounded"]') || copyBtn.parentElement) : null;

        let lines = [];
        lines.push(`${title} (ArthCalculator.in)`);
        lines.push('-------------------------------------------');

        // Extract key metrics from results card
        if (resultCard) {
            const items = [];

            // Primary hero metric
            const heroVal = resultCard.querySelector('.text-3xl, .text-4xl, .text-5xl, [id*="resTotal"], [id*="maturityValue"], [id*="mainTax"], [id*="cagrValue"], [id*="netProfit"], [id*="finalDeclare"]');
            if (heroVal) {
                let heroLabel = 'Primary Result';
                const parent = heroVal.closest('div');
                const prevLabel = parent ? parent.querySelector('h2, h3, h4, p, span.text-xs, span.text-sm') : null;
                if (prevLabel && prevLabel !== heroVal) {
                    heroLabel = prevLabel.innerText.replace(/\s+/g, ' ').trim();
                }
                const heroText = heroVal.innerText.replace(/\s+/g, ' ').trim();
                if (heroText) {
                    items.push(`${heroLabel}: ${heroText}`);
                }
            }

            // Sub-metrics / breakdown rows
            const rows = resultCard.querySelectorAll('.flex.justify-between, .flex.items-center.justify-between, [class*="justify-between"]');
            rows.forEach(row => {
                if (copyBtn && row.contains(copyBtn)) return;
                if (row.closest('#insightsBox')) return;
                const children = Array.from(row.children).filter(c => c.innerText.trim());
                if (children.length >= 2) {
                    const lbl = children[0].innerText.replace(/\s+/g, ' ').trim();
                    const val = children[children.length - 1].innerText.replace(/\s+/g, ' ').trim();
                    if (lbl && val && lbl !== val && val.length < 35 && (val.includes('₹') || val.includes('%') || /\d/.test(val))) {
                        items.push(`${lbl}: ${val}`);
                    }
                }
            });

            // Deduplicate items
            const seen = new Set();
            items.forEach(it => {
                if (!seen.has(it)) {
                    seen.add(it);
                    lines.push(it);
                }
            });
        }

        // Add key user inputs if available (up to 5 inputs)
        const mainContainer = document.querySelector('#calculator, main') || document.body;
        const inputs = mainContainer.querySelectorAll('input:not([type="range"]):not([type="hidden"]), select');
        const inputItems = [];
        inputs.forEach(inp => {
            if (inp.type === 'button' || inp.type === 'submit' || inp.type === 'reset') return;
            let label = '';
            if (inp.id) {
                const lbl = document.querySelector(`label[for="${inp.id}"]`);
                if (lbl) label = lbl.innerText.replace(/\s+/g, ' ').trim();
            }
            if (!label) {
                const parent = inp.closest('div');
                const prev = parent ? parent.querySelector('label, span.text-xs, span.text-sm, p') : null;
                if (prev && !prev.contains(inp)) label = prev.innerText.replace(/\s+/g, ' ').trim();
            }
            let val = inp.type === 'checkbox' ? (inp.checked ? 'Yes' : 'No') : inp.value;
            if (label && val && label.length < 40 && val.length < 30) {
                inputItems.push(`${label}: ${val}`);
            }
        });

        if (inputItems.length > 0 && inputItems.length <= 6) {
            lines.push('-------------------------------------------');
            inputItems.forEach(it => lines.push(it));
        }

        lines.push('-------------------------------------------');
        lines.push(`Calculate yours at: ${pageUrl}`);

        const summaryText = lines.join('\n');

        // Clipboard write with fallback
        try {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                await navigator.clipboard.writeText(summaryText);
            } else {
                const tempTextArea = document.createElement('textarea');
                tempTextArea.value = summaryText;
                tempTextArea.style.position = 'fixed';
                tempTextArea.style.left = '-9999px';
                document.body.appendChild(tempTextArea);
                tempTextArea.select();
                document.execCommand('copy');
                document.body.removeChild(tempTextArea);
            }

            const textSpan = document.getElementById('copySummaryText');
            if (textSpan) {
                const original = textSpan.innerText;
                textSpan.innerText = '✓ Copied!';
                setTimeout(() => { textSpan.innerText = original; }, 2000);
            }
        } catch (err) {
            console.error('Clipboard copy failed:', err);
        }
    };

    // 2. RESET CALCULATOR
    window.resetCalculator = function () {
        if (typeof window.customResetCalculator === 'function') {
            return window.customResetCalculator();
        }

        const existingResetBtn = document.querySelector('#btnReset, #resetBtn, button[type="reset"]');
        if (existingResetBtn && existingResetBtn.id !== 'actionResetBtn' && !existingResetBtn.hasAttribute('onclick')) {
            existingResetBtn.click();
            return;
        }

        const container = document.querySelector('#calculator, main') || document.body;
        const inputs = container.querySelectorAll('input, select, textarea');
        inputs.forEach(el => {
            if (el.type === 'button' || el.type === 'submit' || el.type === 'reset') return;
            if (el.type === 'checkbox' || el.type === 'radio') {
                el.checked = el.defaultChecked;
            } else if (el.tagName === 'SELECT') {
                const defaultOpt = Array.from(el.options).findIndex(o => o.defaultSelected);
                el.selectedIndex = defaultOpt >= 0 ? defaultOpt : 0;
            } else if (el.defaultValue !== undefined) {
                el.value = el.defaultValue;
            }
            el.dispatchEvent(new Event('input', { bubbles: true }));
            el.dispatchEvent(new Event('change', { bubbles: true }));
        });

        triggerRecalculation();
    };

    // Helper: Trigger recalculation safely (coalesced across rapid slider/input events)
    let insightsTimer = null;
    let recalcTimer = null;
    function triggerRecalculation() {
        const knownFns = [
            'calculate', 'updateCalculations', 'calculateEMI', 'runCalculations',
            'calculate80D', 'updateUI', 'calculateTax', 'calculateZScore', 'calculate44AD',
            'calculateTaxes', 'calculateMargin', 'calculateRatio', 'calculateDupont',
            'calculateAPY', 'calculateBalanceTransfer', 'calculateBusinessEmi',
            'calculateCcc', 'simulateCibil', 'calculateRentalYield',
            'calculateCorpVsBankFd', 'calculateCreditCardMad', 'calculateDdm',
            'calculateComparison', 'calculateEps', 'calculateEsi',
            'calc80g', 'calcPf', 'calcTerm', 'calc87'
        ];
        let triggered = false;
        for (let i = 0; i < knownFns.length; i++) {
            if (typeof window[knownFns[i]] === 'function') {
                window[knownFns[i]]();
                triggered = true;
                break;
            }
        }
        if (!triggered) {
            const calcBtn = document.querySelector('#calcBtn, #calculateBtn, #btnCalculate, button[onclick*="calc"], button[onclick*="update"], button[id*="calc" i]');
            if (calcBtn && typeof calcBtn.click === 'function') {
                calcBtn.click();
            }
        }
        if (insightsTimer) clearTimeout(insightsTimer);
        insightsTimer = setTimeout(updateDynamicInsights, 100);
    }

    function scheduleRecalculation() {
        if (recalcTimer) clearTimeout(recalcTimer);
        recalcTimer = setTimeout(triggerRecalculation, 24);
    }

    // 3. LIVE REACTIVE RECALCULATION
    function initLiveCalculation() {
        const container = document.querySelector('#calculator, main') || document.body;

        container.querySelectorAll('input:not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="hidden"]), select').forEach(el => {
            if (el._liveBound) return;
            el._liveBound = true;

            el.addEventListener('input', scheduleRecalculation);
            el.addEventListener('change', scheduleRecalculation);
        });
    }

    // 3B. DYNAMIC INPUT <-> RANGE SLIDER SCALING
    function pickCleanStep(span, origStep) {
        if (!isFinite(span) || span <= 0) return origStep || 1;
        const baseOrig = (isFinite(origStep) && origStep > 0) ? origStep : 1;
        const ideal = span / 150;
        const scales = [
            0.01, 0.05, 0.1, 0.25, 0.5, 1, 2, 5, 10, 25, 50,
            100, 250, 500, 1000, 2500, 5000, 10000, 25000, 50000,
            100000, 250000, 500000, 1000000, 2500000, 5000000,
            10000000, 25000000, 50000000, 100000000, 500000000
        ];
        for (let i = 0; i < scales.length; i++) {
            if (scales[i] >= ideal && scales[i] >= baseOrig) {
                return scales[i];
            }
        }
        return scales[scales.length - 1];
    }

    function pickCleanCeiling(val, minVal, stepVal) {
        const niceUnit = pickCleanStep(Math.max(val - minVal, stepVal * 10), stepVal);
        const aligned = Math.ceil(val / niceUnit) * niceUnit;
        return Math.max(val, aligned);
    }

    function findPairedRange(numEl, container) {
        const id = numEl.id;
        if (id) {
            const candidates = [];
            const suffixes = ['Input', 'Inp', 'In', 'Num', 'Field', 'Box', 'Val'];
            const rangeSuffixes = ['Range', 'Slider', 'Rng', 'Ran'];
            let matchedBase = null;
            for (const s of suffixes) {
                if (id.endsWith(s)) {
                    matchedBase = id.slice(0, -s.length);
                    break;
                }
            }
            if (matchedBase !== null) {
                for (const rs of rangeSuffixes) candidates.push(matchedBase + rs);
            }
            for (const rs of rangeSuffixes) candidates.push(id + rs);
            if (id.startsWith('inp')) {
                const stem = id.slice(3);
                for (const rs of rangeSuffixes) {
                    candidates.push('range' + stem, 'slider' + stem, 'rng' + stem);
                }
            }
            for (const candId of candidates) {
                const el = document.getElementById(candId);
                if (el && el.tagName === 'INPUT' && el.type === 'range') return el;
            }
        }
        // Fallback: tightly scoped parent wrapper containing exactly 1 number input and 1 range slider
        let wrapper = numEl.parentElement;
        for (let depth = 0; depth < 2 && wrapper && wrapper !== container; depth++) {
            const nums = wrapper.querySelectorAll('input[type="number"]');
            const ranges = wrapper.querySelectorAll('input[type="range"]');
            if (nums.length === 1 && ranges.length === 1) {
                return ranges[0];
            }
            wrapper = wrapper.parentElement;
        }
        return null;
    }

    function initDynamicInputRangeSync() {
        const container = document.querySelector('#calculator, main') || document.body;
        const pairs = [];

        container.querySelectorAll('input[type="number"]').forEach(numEl => {
            if (numEl._rangeSyncBound) return;
            const rangeEl = findPairedRange(numEl, container);
            if (!rangeEl) return;

            numEl._rangeSyncBound = true;
            if (!rangeEl.dataset.origMax) {
                rangeEl.dataset.origMax = rangeEl.getAttribute('max') || '';
                rangeEl.dataset.origStep = rangeEl.getAttribute('step') || '1';
            }
            pairs.push({ numEl, rangeEl });

            numEl.addEventListener('input', () => {
                const val = parseFloat(numEl.value);
                if (!isFinite(val)) return;

                const numMaxAttr = numEl.getAttribute('max');
                const hardMax = (numMaxAttr !== null && numMaxAttr !== '') ? parseFloat(numMaxAttr) : NaN;
                const origMax = parseFloat(rangeEl.dataset.origMax);
                const origStep = parseFloat(rangeEl.dataset.origStep) || 1;
                const minVal = parseFloat(rangeEl.getAttribute('min')) || 0;

                if (!isFinite(origMax)) return;
                if (isFinite(hardMax) && val > hardMax) return;

                if (val > origMax) {
                    const currentMax = parseFloat(rangeEl.max) || origMax;
                    if (val > currentMax) {
                        const preliminaryStep = pickCleanStep(val - minVal, origStep);
                        const newMax = pickCleanCeiling(val, minVal, preliminaryStep);
                        const newStep = pickCleanStep(newMax - minVal, origStep);
                        rangeEl.max = String(newMax);
                        rangeEl.step = String(newStep);
                    }
                    rangeEl.value = String(val);
                } else if (parseFloat(rangeEl.max) > origMax && !isFinite(hardMax)) {
                    rangeEl.max = String(origMax);
                    rangeEl.step = String(origStep);
                    rangeEl.value = String(Math.max(minVal, val));
                }
            }, true);
        });

        if (pairs.length > 0) {
            const resetBtn = document.getElementById('resetBtn') || document.querySelector('[data-action="reset"]');
            if (resetBtn && !resetBtn._rangeResetBound) {
                resetBtn._rangeResetBound = true;
                resetBtn.addEventListener('click', () => {
                    setTimeout(() => {
                        pairs.forEach(({ numEl, rangeEl }) => {
                            if (!numEl.hasAttribute('max')) {
                                if (rangeEl.dataset.origMax) rangeEl.max = rangeEl.dataset.origMax;
                                if (rangeEl.dataset.origStep) rangeEl.step = rangeEl.dataset.origStep;
                            }
                        });
                    }, 0);
                });
            }
        }
    }

    // 4. DYNAMIC FINANCIAL INSIGHTS HELPER
    function updateDynamicInsights() {
        const box = document.getElementById('insightsBox');
        if (!box) return;

        // If page has a custom insight and it wasn't auto-generated by us, don't overwrite
        if (box.dataset.customInsight === 'true') return;

        // 1. Check for loan metrics
        const totalPayment = document.getElementById('totalPaymentDisp') || document.getElementById('resTotalPayment');
        const totalInterest = document.getElementById('totalInterestDisp') || document.getElementById('resTotalInterest');
        const netLoan = document.getElementById('netLoanDisp') || document.getElementById('resNetLoan');

        if (totalPayment && totalInterest && netLoan && totalInterest.textContent !== '₹0') {
            box.dataset.autoInsight = 'true';
            box.innerHTML = `<p>💡 <strong>Debt Note:</strong> On your current loan, total interest comes to <strong>${totalInterest.textContent}</strong>. Prepaying just 5% of your principal each year can cut total interest by up to <strong>35%</strong> and shorten the tenure by years.</p>`;
            return;
        }

        // 2. Check for investment metrics
        const maturity = document.getElementById('maturityValue') || document.getElementById('resFinalDeclare');
        const invested = document.getElementById('totalInvestedMobile') || document.getElementById('totalInvested') || document.getElementById('investedLabel');
        const wealthGain = document.getElementById('wealthGainedMobile') || document.getElementById('growthLabel');

        if (maturity && wealthGain && invested && wealthGain.textContent !== '₹0') {
            box.dataset.autoInsight = 'true';
            box.innerHTML = `<p>💡 <strong>Compounding Note:</strong> Your estimated gain is <strong>${wealthGain.textContent}</strong> on an investment of <strong>${invested.textContent}</strong>. Staying invested through the full tenure lets compound interest do most of the heavy lifting later on.</p>`;
            return;
        }

        // 3. Check for tax metrics
        const mainTax = document.getElementById('mainTaxDisplay') || document.getElementById('resTax');
        const effRate = document.getElementById('effectiveRate');

        if (mainTax && effRate && mainTax.textContent !== '₹0') {
            box.dataset.autoInsight = 'true';
            box.innerHTML = `<p>💡 <strong>Tax Summary:</strong> Your estimated tax payable is <strong>${mainTax.textContent}</strong> at an effective rate of <strong>${effRate.textContent}</strong>. Check both the Old and New regimes to see which leaves you with higher take-home pay.</p>`;
            return;
        }

        // 4. Default general financial takeaway if box is empty
        if (!box.innerHTML.trim()) {
            box.dataset.autoInsight = 'true';
            box.innerHTML = `<p>💡 <strong>Quick Reminder:</strong> Revisit your assumptions once a year as inflation, interest rates, and tax rules change.</p>`;
        }
    }

    // 5. UNIVERSAL FAQ ACCORDION INTERACTION NORMALIZATION
    function initFaqAccordionStyles() {
        if (document.getElementById('arth-faq-accordion-styles')) return;
        const style = document.createElement('style');
        style.id = 'arth-faq-accordion-styles';
        style.textContent = `
            details summary { list-style: none; }
            details summary::-webkit-details-marker { display: none; }
            details summary svg { transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1); }
            details[open] summary svg { transform: rotate(180deg); }
            html:not(.dark) details[open] summary { background-color: #f8fafc; }
            html:not(.dark) details[open] { border-color: #cbd5e1; }
        `;
        document.head.appendChild(style);
    }

    // 6. SMART QUICK PRESETS FOR CALCULATORS WITHOUT CUSTOM PRESET CHIPS
    function initAutoPresets() {
        const container = document.querySelector('#calculator, main');
        if (!container) return;
        const text = container.textContent || '';
        if (
            container.querySelector('[onclick*="Preset"], [onclick*="preset"], [data-preset], .preset-btn, #arthAutoPresets') ||
            /\bPresets:/i.test(text)
        ) {
            return;
        }
        const firstCard = container.querySelector('.lg\\:col-span-5, .lg\\:col-span-6, .bg-white.rounded-2xl.card-shadow');
        if (!firstCard) return;

        const numInputs = Array.from(
            firstCard.querySelectorAll('input[type="number"], input[type="text"][inputmode="numeric"], input[type="text"][inputmode="decimal"]')
        ).filter(el => el.offsetParent !== null);
        if (numInputs.length === 0) return;

        // Pick primary monetary/amount input (first large input >= 100 or first input)
        const parseNumeric = (raw) => parseFloat(String(raw || '').replace(/,/g, '').trim());
        const primary = numInputs.find(el => parseNumeric(el.value) >= 100) || numInputs[0];
        const hadCommas = primary.type === 'text' && String(primary.value).includes(',');
        const baseVal = parseNumeric(primary.value);
        if (!isFinite(baseVal) || baseVal <= 0) return;

        const minAttr = parseFloat(primary.getAttribute('min'));
        const maxAttr = parseFloat(primary.getAttribute('max'));
        const stepAttr = parseFloat(primary.getAttribute('step')) || 1;

        function clampSnap(v) {
            let x = v;
            if (isFinite(minAttr)) x = Math.max(minAttr, x);
            if (isFinite(maxAttr)) x = Math.min(maxAttr, x);
            if (stepAttr >= 1) x = Math.round(x / stepAttr) * stepAttr;
            return x;
        }

        const vLow = clampSnap(baseVal * 0.5);
        const vMid = clampSnap(baseVal);
        const vHigh = clampSnap(baseVal * 2);
        if (vLow === vMid && vMid === vHigh) return;

        function fmtChip(v) {
            if (baseVal >= 100000) {
                if (v >= 10000000) return '₹' + (v / 10000000).toFixed(v % 10000000 === 0 ? 0 : 1) + ' Cr';
                if (v >= 100000) return '₹' + (v / 100000).toFixed(v % 100000 === 0 ? 0 : 1) + 'L';
            }
            if (baseVal >= 1000) return v.toLocaleString('en-IN');
            return String(v);
        }

        const bar = document.createElement('div');
        bar.id = 'arthAutoPresets';
        bar.className = 'flex flex-wrap items-center gap-1.5 mb-4 pb-3 border-b border-slate-100 no-print';
        bar.innerHTML = '<span class="text-[11px] font-bold text-slate-400 uppercase tracking-wider mr-1">Quick Presets:</span>';

        const specs = [
            { label: `0.5× (${fmtChip(vLow)})`, val: vLow },
            { label: `Default (${fmtChip(vMid)})`, val: vMid },
            { label: `2× (${fmtChip(vHigh)})`, val: vHigh }
        ];
        const seen = new Set();
        specs.forEach((sp, idx) => {
            if (seen.has(sp.val)) return;
            seen.add(sp.val);
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.dataset.preset = String(sp.val);
            btn.className = idx === 1
                ? 'px-2.5 py-1 text-xs font-semibold rounded-full bg-blue-50 text-blue-700 border border-blue-200 hover:bg-blue-100 transition-colors'
                : 'px-2.5 py-1 text-xs font-semibold rounded-full bg-slate-100 text-slate-700 border border-slate-200 hover:bg-slate-200 transition-colors';
            btn.textContent = sp.label;
            btn.addEventListener('click', () => {
                primary.value = hadCommas ? sp.val.toLocaleString('en-IN') : String(sp.val);
                primary.dispatchEvent(new Event('input', { bubbles: true }));
                primary.dispatchEvent(new Event('change', { bubbles: true }));
                const calcBtn = document.getElementById('calcBtn') || document.getElementById('calculateBtn') || document.getElementById('btnCalculate');
                if (calcBtn && typeof calcBtn.click === 'function') calcBtn.click();
            });
            bar.appendChild(btn);
        });

        const heading = firstCard.querySelector('h2, h3');
        if (heading && heading.parentElement === firstCard) {
            heading.insertAdjacentElement('afterend', bar);
        } else {
            firstCard.insertBefore(bar, firstCard.firstChild);
        }
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initLiveCalculation();
            initDynamicInputRangeSync();
            initFaqAccordionStyles();
            initAutoPresets();
            setTimeout(updateDynamicInsights, 300);
        });
    } else {
        initLiveCalculation();
        initDynamicInputRangeSync();
        initFaqAccordionStyles();
        initAutoPresets();
        setTimeout(updateDynamicInsights, 300);
    }
})();

