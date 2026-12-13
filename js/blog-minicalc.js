/**
 * ArthCalculator.in - Interactive Blog Mini-Calculator Engine
 * Renders lightweight, real-time calculators inside /blog/ guides based on data-minicalc type.
 */
(function () {
    'use strict';

    function fmtINR(v) {
        return '₹' + Math.round(Number(v) || 0).toLocaleString('en-IN');
    }

    function fmtCompact(v) {
        const n = Number(v) || 0;
        const abs = Math.abs(n);
        const sign = n < 0 ? '-' : '';
        if (abs >= 10000000) return sign + '₹' + (abs / 10000000).toFixed(2) + ' Cr';
        if (abs >= 100000) return sign + '₹' + (abs / 100000).toFixed(2) + ' Lakh';
        return fmtINR(n);
    }

    function newRegimeTax(taxable) {
        const slabs = [[400000, 0], [400000, 0.05], [400000, 0.10], [400000, 0.15], [400000, 0.20], [400000, 0.25], [Infinity, 0.30]];
        let rem = Math.max(0, taxable);
        let t = 0;
        for (const [span, rate] of slabs) {
            if (rem <= 0) break;
            const s = Math.min(rem, span);
            t += s * rate;
            rem -= s;
        }
        if (taxable <= 1200000) t = 0;
        else if (t > taxable - 1200000) t = taxable - 1200000;
        return t * 1.04;
    }

    const MODES = {
        sip: {
            fields: [
                { id: 'bmc_a', label: 'Monthly SIP (₹)', val: 10000, step: 500, min: 500 },
                { id: 'bmc_b', label: 'Expected Return (% p.a.)', val: 12, step: 0.5, min: 1 },
                { id: 'bmc_c', label: 'Tenure (Years)', val: 15, step: 1, min: 1 }
            ],
            outputs: [
                { id: 'bmc_o1', label: 'Maturity Corpus', cls: 'text-blue-700' },
                { id: 'bmc_o2', label: 'Total Invested', cls: 'text-slate-900' },
                { id: 'bmc_o3', label: 'Wealth Gained', cls: 'text-emerald-700' }
            ],
            calc: (a, b, c) => {
                const i = (b / 100) / 12;
                const n = Math.max(1, Math.round(c * 12));
                const fv = i > 0 ? a * (((Math.pow(1 + i, n) - 1) / i) * (1 + i)) : a * n;
                const inv = a * n;
                return [fmtCompact(fv), fmtCompact(inv), fmtCompact(Math.max(0, fv - inv))];
            }
        },
        emi: {
            fields: [
                { id: 'bmc_a', label: 'Loan Amount (₹)', val: 3000000, step: 100000, min: 10000 },
                { id: 'bmc_b', label: 'Interest Rate (% p.a.)', val: 8.75, step: 0.25, min: 0.5 },
                { id: 'bmc_c', label: 'Tenure (Years)', val: 20, step: 1, min: 1 }
            ],
            outputs: [
                { id: 'bmc_o1', label: 'Monthly EMI', cls: 'text-blue-700' },
                { id: 'bmc_o2', label: 'Total Interest', cls: 'text-rose-700' },
                { id: 'bmc_o3', label: 'Total Payment', cls: 'text-slate-900' }
            ],
            calc: (a, b, c) => {
                const i = (b / 100) / 12;
                const n = Math.max(1, Math.round(c * 12));
                const emi = i > 0 ? (a * i * Math.pow(1 + i, n)) / (Math.pow(1 + i, n) - 1) : a / n;
                const tot = emi * n;
                return [fmtINR(emi), fmtCompact(Math.max(0, tot - a)), fmtCompact(tot)];
            }
        },
        tax: {
            fields: [
                { id: 'bmc_a', label: 'Annual Gross Salary (₹)', val: 1500000, step: 50000, min: 0 },
                { id: 'bmc_b', label: 'Employer NPS / Ded (₹)', val: 0, step: 10000, min: 0 },
                { id: 'bmc_c', label: 'Old Regime Deductions (₹)', val: 250000, step: 25000, min: 0 }
            ],
            outputs: [
                { id: 'bmc_o1', label: 'FY 26-27 New Tax', cls: 'text-blue-700' },
                { id: 'bmc_o2', label: 'Old Regime Tax', cls: 'text-slate-900' },
                { id: 'bmc_o3', label: 'New Regime Net/Mo', cls: 'text-emerald-700' }
            ],
            calc: (a, b, c) => {
                const newTax = newRegimeTax(Math.max(0, a - Math.min(a, 75000) - b));
                const oldTaxable = Math.max(0, a - Math.min(a, 50000) - c);
                let oldT = 0;
                if (oldTaxable > 500000) {
                    if (oldTaxable > 250000) oldT += Math.min(250000, oldTaxable - 250000) * 0.05;
                    if (oldTaxable > 500000) oldT += Math.min(500000, oldTaxable - 500000) * 0.20;
                    if (oldTaxable > 1000000) oldT += (oldTaxable - 1000000) * 0.30;
                    oldT *= 1.04;
                }
                return [fmtINR(newTax), fmtINR(oldT), fmtINR(Math.max(0, (a - newTax) / 12))];
            }
        },
        compound: {
            fields: [
                { id: 'bmc_a', label: 'Principal Capital (₹)', val: 500000, step: 50000, min: 1000 },
                { id: 'bmc_b', label: 'Annual Return / Rate (%)', val: 10, step: 0.5, min: 0.5 },
                { id: 'bmc_c', label: 'Duration (Years)', val: 10, step: 1, min: 1 }
            ],
            outputs: [
                { id: 'bmc_o1', label: 'Maturity Value', cls: 'text-blue-700' },
                { id: 'bmc_o2', label: 'Net Gain', cls: 'text-emerald-700' },
                { id: 'bmc_o3', label: 'Wealth Multiple', cls: 'text-slate-900' }
            ],
            calc: (a, b, c) => {
                const fv = a * Math.pow(1 + b / 100, c);
                const mult = a > 0 ? (fv / a).toFixed(2) + 'x' : '0x';
                return [fmtCompact(fv), fmtCompact(Math.max(0, fv - a)), mult];
            }
        },
        fire: {
            fields: [
                { id: 'bmc_a', label: 'Monthly Expenses (₹)', val: 60000, step: 5000, min: 5000 },
                { id: 'bmc_b', label: 'Safe Withdrawal Rate (%)', val: 4.0, step: 0.25, min: 2 },
                { id: 'bmc_c', label: 'Years to Target', val: 15, step: 1, min: 1 }
            ],
            outputs: [
                { id: 'bmc_o1', label: 'Target FIRE Corpus', cls: 'text-blue-700' },
                { id: 'bmc_o2', label: 'Monthly SIP @ 12%', cls: 'text-emerald-700' },
                { id: 'bmc_o3', label: 'Annual Drawdown', cls: 'text-slate-900' }
            ],
            calc: (a, b, c) => {
                const annualExp = a * 12;
                const corpus = b > 0 ? annualExp / (b / 100) : annualExp * 25;
                const i = 0.01;
                const n = Math.max(1, Math.round(c * 12));
                const sip = corpus / ((((Math.pow(1 + i, n) - 1) / i) * (1 + i)));
                return [fmtCompact(corpus), fmtINR(sip), fmtCompact(annualExp)];
            }
        },
        trading: {
            fields: [
                { id: 'bmc_a', label: 'Buy Price / Entry (₹)', val: 1000, step: 10, min: 1 },
                { id: 'bmc_b', label: 'Target / Exit Price (₹)', val: 1060, step: 10, min: 1 },
                { id: 'bmc_c', label: 'Quantity (Shares/Units)', val: 100, step: 10, min: 1 }
            ],
            outputs: [
                { id: 'bmc_o1', label: 'Gross P&L', cls: 'text-blue-700' },
                { id: 'bmc_o2', label: 'ROI %', cls: 'text-emerald-700' },
                { id: 'bmc_o3', label: 'Total Buy Value', cls: 'text-slate-900' }
            ],
            calc: (a, b, c) => {
                const pnl = (b - a) * c;
                const buyVal = a * c;
                const roi = buyVal > 0 ? ((pnl / buyVal) * 100).toFixed(2) + '%' : '0%';
                return [fmtINR(pnl), roi, fmtCompact(buyVal)];
            }
        }
    };

    function initBlogMiniCalc() {
        const box = document.getElementById('blogMiniCalc');
        if (!box) return;
        const modeKey = box.getAttribute('data-minicalc');
        if (!modeKey || !MODES[modeKey]) return;

        const cfg = MODES[modeKey];
        const inputsContainer = box.querySelector('[data-bmc-inputs]');
        const outputsContainer = box.querySelector('[data-bmc-outputs]');
        if (!inputsContainer || !outputsContainer) return;

        inputsContainer.innerHTML = cfg.fields.map((f, idx) =>
            `<div><label for="${f.id}" class="text-xs font-bold text-slate-600 block mb-1">${f.label}</label><input id="${f.id}" type="number" value="${f.val}" step="${f.step}" min="${f.min}" class="w-full px-3 py-2 border border-slate-200 rounded-lg text-sm font-bold bg-white text-slate-900"></div>`
        ).join('');

        outputsContainer.innerHTML = cfg.outputs.map(o =>
            `<div><span class="text-[11px] uppercase font-bold text-slate-500 block">${o.label}</span><strong id="${o.id}" class="text-base font-extrabold ${o.cls}">—</strong></div>`
        ).join('');

        function update() {
            const vals = cfg.fields.map(f => parseFloat(document.getElementById(f.id)?.value) || 0);
            const res = cfg.calc(vals[0], vals[1], vals[2]);
            cfg.outputs.forEach((o, i) => {
                const el = document.getElementById(o.id);
                if (el) el.textContent = res[i];
            });
        }

        cfg.fields.forEach(f => {
            document.getElementById(f.id)?.addEventListener('input', update);
        });
        update();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initBlogMiniCalc);
    } else {
        initBlogMiniCalc();
    }
})();
