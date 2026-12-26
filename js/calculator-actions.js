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

            // Primary hero metric (checks [data-copy-primary] anywhere in main first if missing in resultCard)
            let heroVal = resultCard.querySelector('[data-copy-primary], .text-3xl, .text-4xl, .text-5xl, [id*="resTotal"], [id*="maturityValue"], [id*="mainTax"], [id*="cagrValue"], [id*="netProfit"], [id*="finalDeclare"]');
            if (!heroVal) {
                heroVal = document.querySelector('[data-copy-primary]');
            }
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

        if (inputItems.length > 0 && inputItems.length <= 15) {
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

    // 4. DYNAMIC FINANCIAL INSIGHTS HELPER (never overwrites page-owned insight blocks or adds filler)
    function cleanMetricText(txt) {
        return String(txt || '').replace(/^(inv|invested|gain|growth|returns)\s*:\s*/i, '').trim();
    }

    function updateDynamicInsights() {
        const box = document.getElementById('insightsBox');
        if (!box) return;

        // If page has a custom insight and it wasn't auto-generated by us, never overwrite
        if (box.dataset.customInsight === 'true') return;
        if (box.innerHTML.trim() && box.dataset.autoInsight !== 'true') return;

        // If page already renders its own dedicated insight box with real text, hide duplicate #insightsBox
        const siblingIds = ['insightText', 'insightBox', 'subsidyInsight', 'suggestionText'];
        for (const sid of siblingIds) {
            const sib = document.getElementById(sid);
            if (sib && sib !== box && sib.innerText && sib.innerText.trim().length > 10) {
                box.dataset.autoInsight = 'true';
                box.innerHTML = '';
                box.classList.add('hidden');
                return;
            }
        }

        const pathLow = (window.location.pathname || '').toLowerCase();
        const titleLow = (document.title || '').toLowerCase();
        const isLoanPage = /\b(emi|loan|mortgage|debt|credit-card|moratorium|balance-transfer|affordability)\b/.test(pathLow + ' ' + titleLow);

        // 1. Loan metrics (explicit IDs or loan page using EMI template IDs)
        const totalPayment = document.getElementById('totalPaymentDisp') || document.getElementById('resTotalPayment') || (isLoanPage ? document.getElementById('totalInvestedMobile') : null);
        const totalInterest = document.getElementById('totalInterestDisp') || document.getElementById('resTotalInterest') || (isLoanPage ? document.getElementById('wealthGainedMobile') : null);

        if (totalInterest && totalInterest.textContent && totalInterest.textContent.trim() !== '₹0' && !totalInterest.textContent.includes('NaN')) {
            const intTxt = cleanMetricText(totalInterest.textContent);
            const payTxt = totalPayment ? cleanMetricText(totalPayment.textContent) : '';
            box.classList.remove('hidden');
            box.dataset.autoInsight = 'true';
            box.innerHTML = payTxt && payTxt !== '₹0'
                ? `<p><strong>Loan Cost Check:</strong> Total interest is <strong>${intTxt}</strong> (total repayment <strong>${payTxt}</strong>). Even small extra principal payments in the early years cut interest sharply.</p>`
                : `<p><strong>Loan Cost Check:</strong> Total interest comes to <strong>${intTxt}</strong>. Reducing tenure or making early principal prepayments lowers this cost directly.</p>`;
            return;
        }

        // 2. Investment metrics (strictly skipped on loan pages!)
        if (!isLoanPage) {
            const maturity = document.getElementById('maturityValue') || document.getElementById('resFinalDeclare');
            const invested = document.getElementById('totalInvestedMobile') || document.getElementById('totalInvested') || document.getElementById('investedLabel');
            const wealthGain = document.getElementById('wealthGainedMobile') || document.getElementById('growthLabel');

            if (maturity && wealthGain && invested && wealthGain.textContent && wealthGain.textContent.trim() !== '₹0' && !wealthGain.textContent.includes('NaN')) {
                const gainTxt = cleanMetricText(wealthGain.textContent);
                const invTxt = cleanMetricText(invested.textContent);
                box.classList.remove('hidden');
                box.dataset.autoInsight = 'true';
                box.innerHTML = `<p><strong>Growth Split:</strong> On <strong>${invTxt}</strong> invested, estimated gain is <strong>${gainTxt}</strong>. Check real purchasing power after inflation (~6%) and applicable tax before locking in a goal target.</p>`;
                return;
            }
        }

        // 3. Tax metrics (skip redundant regime line when compare mode is already active)
        const mainTax = document.getElementById('mainTaxDisplay') || document.getElementById('resTax');
        const effRate = document.getElementById('effectiveRate');
        const regimeSel = document.getElementById('regimeSelect');
        if (mainTax && effRate && mainTax.textContent && mainTax.textContent.trim() !== '₹0' && (!regimeSel || regimeSel.value !== 'compare')) {
            box.classList.remove('hidden');
            box.dataset.autoInsight = 'true';
            box.innerHTML = `<p><strong>Tax Summary:</strong> Estimated tax is <strong>${mainTax.textContent.trim()}</strong> (${effRate.textContent.trim()} effective rate).</p>`;
            return;
        }

        // 4. Do NOT inject empty filler text; hide empty auto-box cleanly
        box.dataset.autoInsight = 'true';
        box.innerHTML = '';
        box.classList.add('hidden');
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

        // Skip dynamic/multi-row table calculators (e.g. appliance watts, transaction cashflows)
        if (firstCard.querySelector('table, .transaction-row, .appliance-row, #applianceTableBody')) return;
        if (/\b(electricity-bill|xirr|cash-flow|irr-calculator)\b/i.test(window.location.pathname || '')) return;

        const numInputs = Array.from(
            firstCard.querySelectorAll('input[type="number"], input[type="text"][inputmode="numeric"], input[type="text"][inputmode="decimal"]')
        ).filter(el => el.offsetParent !== null);
        if (numInputs.length === 0) return;

        // Pick primary monetary/amount input (skip small percentage/age/capped-limit fields)
        const parseNumeric = (raw) => parseFloat(String(raw || '').replace(/,/g, '').trim());
        const primary = numInputs.find(el => {
            const v = parseNumeric(el.value);
            const maxA = parseFloat(el.getAttribute('max'));
            if (!isFinite(v) || v < 500) return false;
            if (isFinite(maxA) && maxA <= v * 1.1) return false;
            return true;
        });
        if (!primary) return;
        const hadCommas = primary.type === 'text' && String(primary.value).includes(',');
        const baseVal = parseNumeric(primary.value);
        if (!isFinite(baseVal) || baseVal <= 0) return;

        const minAttr = parseFloat(primary.getAttribute('min'));
        const maxAttr = parseFloat(primary.getAttribute('max'));
        const stepAttr = parseFloat(primary.getAttribute('step')) || 1;

        function niceRoundAnchor(v, minA, maxA, stepA) {
            if (!isFinite(v) || v <= 0) return v;
            const mag = Math.pow(10, Math.floor(Math.log10(v)));
            const norm = v / mag;
            const nice = norm < 1.5 ? 1 : norm < 3.5 ? 2.5 : norm < 7.5 ? 5 : 10;
            let x = nice * mag;
            if (isFinite(minA)) x = Math.max(minA, x);
            if (isFinite(maxA)) x = Math.min(maxA, x);
            if (stepA >= 1) x = Math.round(x / stepA) * stepA;
            return x;
        }

        const vLow = niceRoundAnchor(baseVal * 0.5, minAttr, maxAttr, stepAttr);
        const vMid = niceRoundAnchor(baseVal, minAttr, maxAttr, stepAttr);
        const vHigh = niceRoundAnchor(baseVal * 2, minAttr, maxAttr, stepAttr);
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
            { label: fmtChip(vLow), val: vLow },
            { label: fmtChip(vMid), val: vMid },
            { label: fmtChip(vHigh), val: vHigh }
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
                if (!primary._liveBound) {
                    const calcBtn = document.getElementById('calcBtn') || document.getElementById('calculateBtn') || document.getElementById('btnCalculate');
                    if (calcBtn && typeof calcBtn.click === 'function') calcBtn.click();
                }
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

    // 7. SAFE INLINE TOAST & FIELD ERROR HELPERS (replaces blocking alert() dialogs)
    window.ArthUI = {
        toast(message, tone = 'info') {
            let host = document.getElementById('arthToastHost');
            if (!host) {
                host = document.createElement('div');
                host.id = 'arthToastHost';
                host.className = 'fixed bottom-5 right-5 z-[110] flex flex-col gap-2 pointer-events-none max-w-xs';
                document.body.appendChild(host);
            }
            const el = document.createElement('div');
            const styles = tone === 'error'
                ? 'bg-rose-600 text-white'
                : tone === 'success'
                ? 'bg-emerald-600 text-white'
                : 'bg-slate-900 text-white';
            el.className = `${styles} text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg pointer-events-auto transition-opacity duration-300`;
            el.textContent = String(message || '');
            host.appendChild(el);
            setTimeout(() => {
                el.style.opacity = '0';
                setTimeout(() => el.remove(), 300);
            }, 2600);
        },
        fieldError(inputEl, message) {
            if (!inputEl) return;
            const errId = (inputEl.id || 'field') + '-arth-err';
            let err = document.getElementById(errId);
            if (!message) {
                if (err) err.remove();
                inputEl.removeAttribute('aria-invalid');
                return;
            }
            if (!err) {
                err = document.createElement('p');
                err.id = errId;
                err.className = 'text-[11px] font-medium text-rose-600 mt-1';
                inputEl.insertAdjacentElement('afterend', err);
            }
            err.textContent = message;
            inputEl.setAttribute('aria-invalid', 'true');
        }
    };

    // 8. CALCULATE BUTTON TACTILE UX FEEDBACK (keeps live auto-calculate ON; only fires on real user clicks)
    function initCalcButtonFeedback() {
        if (document.getElementById('arth-calc-btn-fx')) return;
        const style = document.createElement('style');
        style.id = 'arth-calc-btn-fx';
        style.textContent = `
            @keyframes arthResultPulse {
                0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.35); }
                50% { box-shadow: 0 0 0 6px rgba(37, 99, 235, 0.12); }
                100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
            }
            .arth-result-pulse { animation: arthResultPulse 0.65s ease-out; }
            @keyframes arthSpin { to { transform: rotate(360deg); } }
            .arth-btn-spin {
                display: inline-block;
                width: 14px;
                height: 14px;
                border: 2px solid currentColor;
                border-right-color: transparent;
                border-radius: 9999px;
                animation: arthSpin 0.5s linear infinite;
                vertical-align: middle;
                margin-right: 6px;
            }
        `;
        document.head.appendChild(style);

        function isCalcButtonEl(btn) {
            if (!btn || btn.closest('#arthAutoPresets') || btn.closest('#navbar') || btn.closest('footer')) return false;
            const idLow = (btn.id || '').toLowerCase();
            if (idLow === 'arthinjectedcalcbtn') return true;
            const txt = (btn.innerText || btn.textContent || '').replace(/\s+/g, ' ').trim();
            if (/reset|copy|print|clear|preset|export|share|embed|save|add|remove|delete|close|toggle|menu|theme|search/i.test(idLow + ' ' + txt)) return false;
            const isCalcId = /^calc[a-z0-9_-]*btn$|^btn[-_]?calc[a-z0-9_-]*$/i.test(idLow);
            const isCalcText = /^(calculate|compute|get in-hand|check |compare |update calc|update safety|analyze |evaluate |estimate |simulate )/i.test(txt);
            return isCalcId || isCalcText;
        }

        // If a live calculator page has NO visible Calculate button yet, add one cleanly inside its input card
        function ensureCalculateButton() {
            const main = document.querySelector('main');
            if (!main || main.querySelector('#arthInjectedCalcBtn')) return;
            const inputs = main.querySelectorAll('input[type="number"], input[type="range"], input[type="date"], input[type="checkbox"], select');
            if (inputs.length === 0) return;
            const existing = Array.from(main.querySelectorAll('button')).some(isCalcButtonEl);
            if (existing) return;

            const firstInput = inputs[0];
            let card = firstInput.closest('.rounded-2xl.bg-white, .bg-white.rounded-2xl, .rounded-2xl.border');
            if (!card) card = firstInput.closest('div[class*="lg:col-span-"]');
            if (!card || card.querySelector('#arthInjectedCalcBtn')) return;

            const btn = document.createElement('button');
            btn.type = 'button';
            btn.id = 'arthInjectedCalcBtn';
            btn.className = 'w-full mt-5 py-3.5 px-4 bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold rounded-xl shadow-md hover:shadow-lg transition-all cursor-pointer no-print';
            btn.textContent = 'Calculate Result';
            card.appendChild(btn);
        }

        function findPulseTarget() {
            const copyBtn = document.getElementById('copySummaryBtn');
            return document.getElementById('resultCard') ||
                document.getElementById('resultContainer') ||
                document.getElementById('coverResult') ||
                (copyBtn ? (copyBtn.closest('.card-shadow') || copyBtn.closest('.rounded-2xl') || copyBtn.parentElement) : null) ||
                document.querySelector('[data-copy-primary="true"]')?.closest('.rounded-2xl');
        }

        ensureCalculateButton();
        setTimeout(ensureCalculateButton, 150); // catches JS-rendered rows like portfolio-beta

        document.addEventListener('click', (e) => {
            if (!e.isTrusted) return; // Never fire during programmatic recalc/typing!
            const btn = e.target && e.target.closest ? e.target.closest('button') : null;
            if (!btn || btn.dataset.arthBusy === '1' || !isCalcButtonEl(btn)) return;

            // For injected buttons, re-run the page's live calculator function cleanly too
            if (btn.id === 'arthInjectedCalcBtn') {
                const firstInp = document.querySelector('main input[type="number"], main select, main input[type="range"]');
                if (firstInp) {
                    firstInp.dispatchEvent(new Event(firstInp.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
                }
            }

            btn.dataset.arthBusy = '1';
            const origHtml = btn.innerHTML;
            const origMinW = btn.style.minWidth;
            btn.style.minWidth = btn.offsetWidth + 'px';
            btn.innerHTML = `<span class="arth-btn-spin" aria-hidden="true"></span><span>Calculating…</span>`;

            setTimeout(() => {
                btn.innerHTML = origHtml;
                btn.style.minWidth = origMinW;
                btn.dataset.arthBusy = '0';

                // Gentle pulse on result card + scroll on mobile if below viewport
                const target = findPulseTarget();
                if (target) {
                    target.classList.remove('arth-result-pulse');
                    void target.offsetWidth; // trigger reflow so animation replays cleanly
                    target.classList.add('arth-result-pulse');
                    setTimeout(() => target.classList.remove('arth-result-pulse'), 700);
                    if (window.innerWidth < 1024) {
                        const rect = target.getBoundingClientRect();
                        if (rect.top > window.innerHeight * 0.72 || rect.bottom < 0) {
                            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                        }
                    }
                }
            }, 260);
        }, true);
    }

    // 9. ACCESSIBILITY & TRANSPARENCY (aria-live results + FY 2026-27 Assumptions note)
    function initAccessibilityEnhancements() {
        const resultCard = document.getElementById('resultCard') ||
            document.getElementById('resultsContainer') ||
            document.getElementById('calculatorResults') ||
            document.querySelector('[data-copy-primary="true"]')?.closest('.rounded-2xl, .card-shadow');
        if (resultCard && !resultCard.hasAttribute('aria-live')) {
            resultCard.setAttribute('aria-live', 'polite');
        }
        // Fallback label binding for any unlinked <label> wrapping a sibling single input/select
        const main = document.querySelector('#calculator, main');
        if (!main) return;
        main.querySelectorAll('label:not([for])').forEach(lbl => {
            if (lbl.querySelector('input, select, textarea')) return;
            const parent = lbl.parentElement;
            if (!parent) return;
            const controls = parent.querySelectorAll('input:not([type="hidden"]):not([type="range"]), select');
            if (controls.length === 1 && controls[0].id) {
                lbl.setAttribute('for', controls[0].id);
            }
        });
    }

    function initAssumptionsStrip() {
        if (document.getElementById('arthAssumptionsBox')) return;
        const pathLow = (window.location.pathname || '').toLowerCase();
        const isUsTool = /(401k|529-college|roth-vs-traditional|social-security|us-income-tax|us-self-employment)/.test(pathLow);
        if (isUsTool) return;
        const main = document.querySelector('main');
        if (!main) return;
        if (/assumptions\s*&|key assumptions|fy 2026-27 rates used/i.test(main.textContent || '')) return;

        let bullets = null;
        if (/(income-tax|in-hand-salary|ctc-to-in-hand|lpa-in-hand|80c|80d|87a|hra|salary-hike|bonus|advance-tax|44ad)/.test(pathLow)) {
            bullets = [
                'New Tax Regime (FY 2026-27 / AY 2027-28): ₹75,000 standard deduction (salaried) & Section 87A rebate up to ₹12L taxable income with marginal relief.',
                'Health & Education Cess calculated at 4% on tax (+ surcharge where applicable).',
                'Actual take-home may vary by company PF policy, state Professional Tax, and variable pay.'
            ];
        } else if (/(epf|ppf|ssy|sukanya|vpf|nps|ups)/.test(pathLow)) {
            bullets = [
                'Indicative benchmark rates: PPF 7.1% p.a., EPF 8.25% p.a. (notified annually by Govt/EPFO).',
                'Small savings interest rates are reviewed quarterly by the Ministry of Finance.',
                'Use your latest passbook rate if projecting historical or future contributions.'
            ];
        } else if (/(emi|home-loan|car-loan|personal-loan|loan-prepayment|mortgage|balance-transfer)/.test(pathLow)) {
            bullets = [
                'Uses standard monthly reducing-balance EMI compounding.',
                'Excludes processing fees, stamp duty, insurance, and floating-rate resets unless entered explicitly.',
                'Part-prepayments assume direct principal reduction without prepayment penalties (typical for floating-rate retail home loans).'
            ];
        } else if (/(capital-gain|ltcg|stcg|crypto-tax|equity-mf|dividend)/.test(pathLow)) {
            bullets = [
                'Reflects current post-Budget Indian capital gains & TDS provisions for FY 2026-27.',
                'Excludes brokerage, STT, GST, and stamp duty unless entered explicitly.',
                'Verify exact cost-of-acquisition and holding period rules against your broker AIS/Form 26AS before filing.'
            ];
        } else if (/(sip|lumpsum|swp|stp|cagr|xirr|mutual-fund|crorepati|fire|retirement)/.test(pathLow)) {
            bullets = [
                'Returns are compounded projections (not guaranteed market returns).',
                'Check real purchasing power after ~6% assumed inflation and applicable LTCG/STCG tax at redemption.',
                'Expense ratios and exit loads vary by fund house and direct vs regular plan.'
            ];
        }
        if (!bullets) return;

        const target = document.getElementById('resultCard') ||
            document.getElementById('copySummaryBtn')?.closest('.card-shadow, .rounded-2xl');
        if (!target || !target.parentElement) return;

        const det = document.createElement('details');
        det.id = 'arthAssumptionsBox';
        det.className = 'mt-4 rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-600 no-print';
        det.innerHTML = `
            <summary class="flex items-center justify-between cursor-pointer font-semibold text-slate-700 select-none py-1">
                <span>ℹ️ Assumptions &amp; FY 2026-27 rules used</span>
                <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
            </summary>
            <ul class="mt-2 space-y-1.5 pb-1 list-disc pl-4 leading-relaxed text-[11px] sm:text-xs">
                ${bullets.map(b => `<li>${b}</li>`).join('')}
            </ul>`;
        target.insertAdjacentElement('afterend', det);
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => {
            initLiveCalculation();
            initDynamicInputRangeSync();
            initFaqAccordionStyles();
            initAutoPresets();
            initCalcButtonFeedback();
            initAccessibilityEnhancements();
            setTimeout(updateDynamicInsights, 300);
            setTimeout(initAssumptionsStrip, 350);
        });
    } else {
        initLiveCalculation();
        initDynamicInputRangeSync();
        initFaqAccordionStyles();
        initAutoPresets();
        initCalcButtonFeedback();
        initAccessibilityEnhancements();
        setTimeout(updateDynamicInsights, 300);
        setTimeout(initAssumptionsStrip, 350);
    }
})();

