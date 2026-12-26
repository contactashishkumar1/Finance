/**
 * ArthCalculator.in - Two-Layer Live Answer Interpretation Engine
 * Layer 1: Dynamic, number-specific interpretation card inside the result panel.
 * Layer 2: Auto-highlights the user's matching row in #how-to-use-read benchmark table.
 * Zero external dependencies; reads real DOM values without modifying page formulas.
 */
(function () {
    "use strict";

    function num(id, fallback) {
        const el = document.getElementById(id);
        if (!el) return fallback || 0;
        const raw = String(el.value || "").replace(/[,₹$%\s]/g, "");
        const n = parseFloat(raw);
        return isFinite(n) ? n : (fallback || 0);
    }

    function textNum(id, fallback) {
        const el = document.getElementById(id);
        if (!el) return fallback || 0;
        // Strip parenthetical shorthand like "₹39,90,942 (39.91 L)" so L/Cr never double-multiplies!
        const raw = String(el.textContent || "").replace(/\([^)]*\)/g, "").replace(/,/g, "").trim();
        const m = raw.match(/-?\d+(?:\.\d+)?/);
        if (!m) return fallback || 0;
        let v = parseFloat(m[0]);
        if (/\bcr(?:ore)?\b/i.test(raw)) v *= 1e7;
        else if (/\bl(?:akh|ac)?\b/i.test(raw) && raw.includes("₹")) v *= 1e5;
        return isFinite(v) ? v : (fallback || 0);
    }

    function textPct(id, fallback) {
        const el = document.getElementById(id);
        if (!el) return fallback || 0;
        const m = String(el.textContent || "").replace(/,/g, "").match(/-?\d+(?:\.\d+)?/);
        return m ? parseFloat(m[0]) : (fallback || 0);
    }

    function val(id) {
        const el = document.getElementById(id);
        return el ? String(el.value || "") : "";
    }

    function checked(id) {
        const el = document.getElementById(id);
        return Boolean(el && el.checked);
    }

    function fmtINR(v) {
        const n = Number(v) || 0;
        return (n < 0 ? "-₹" : "₹") + Math.round(Math.abs(n)).toLocaleString("en-IN");
    }

    function fmtCompact(v) {
        const n = Number(v) || 0;
        const abs = Math.abs(n);
        const s = n < 0 ? "-" : "";
        if (abs >= 1e7) return `${s}₹${(abs / 1e7).toFixed(2)} Cr`;
        if (abs >= 1e5) return `${s}₹${(abs / 1e5).toFixed(2)} L`;
        if (abs >= 1e3) return `${s}₹${(abs / 1e3).toFixed(1)}K`;
        return fmtINR(n);
    }

    function esc(s) {
        return String(s || "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
    }

    function sipCorpus(monthly, stepPct, ratePct, years) {
        const mCount = Math.max(0, Math.round(years * 12));
        const r = Math.max(0, ratePct) / 100 / 12;
        const su = Math.max(0, stepPct) / 100;
        let bal = 0;
        let curr = Math.max(0, monthly);
        for (let m = 1; m <= mCount; m++) {
            bal = (bal + curr) * (1 + r);
            if (m % 12 === 0) curr *= (1 + su);
        }
        return bal;
    }

    function emiAmount(principal, ratePct, years) {
        const n = Math.max(1, Math.round(years * 12));
        const r = Math.max(0, ratePct) / 100 / 12;
        if (principal <= 0) return 0;
        if (r === 0) return principal / n;
        const f = Math.pow(1 + r, n);
        return (principal * r * f) / (f - 1);
    }

    function extraEmiSimulation(principal, ratePct, years) {
        const baseEmi = emiAmount(principal, ratePct, years);
        const n = Math.max(1, Math.round(years * 12));
        const r = Math.max(0, ratePct) / 100 / 12;
        if (principal <= 0 || r <= 0) return { savedInterest: 0, monthsSaved: 0 };
        const baseInt = baseEmi * n - principal;
        let bal = principal;
        let intPaid = 0;
        let m = 0;
        while (bal > 1 && m < n * 2) {
            m++;
            const interest = bal * r;
            intPaid += interest;
            bal = bal + interest - baseEmi;
            if (m % 12 === 0 && bal > 0) bal = Math.max(0, bal - baseEmi);
        }
        return { savedInterest: Math.max(0, baseInt - intPaid), monthsSaved: Math.max(0, n - m) };
    }

    const RULES = {
        "sip": () => {
            const p = num("monthlyInput", 0);
            const su = num("stepUpInput", 0);
            const r = num("rateInput", 0);
            const y = Math.max(1, num("yearsInput", 10));
            const base = sipCorpus(p, su, r, y);
            const plus1 = sipCorpus(p, su, r + 1, y);
            const minus1 = sipCorpus(p, su, Math.max(0, r - 1), y);
            const plus5 = sipCorpus(p, su, r, y + 5);
            const row = y < 5 ? 0 : y <= 10 ? 1 : 2;
            const zone = y < 5 ? ["Short Horizon (<5 Yrs)", "amber"] : y <= 10 ? ["Medium Horizon (5–10 Yrs)", "blue"] : ["Wealth Compounding (10+ Yrs)", "green"];
            return {
                badge: zone[0],
                tone: zone[1],
                headline: `A ±1% return swing moves your ${y}-yr corpus between ${fmtCompact(minus1)} and ${fmtCompact(plus1)}.`,
                detail: `Staying invested just 5 extra years (total ${y + 5} yrs) lifts the projected corpus to ${fmtCompact(plus5)} (+${fmtCompact(Math.max(0, plus5 - base))}).`,
                tip: y < 5 ? "Under 5 years, equity SIPs carry real drawdown risk — consider conservative hybrid or debt funds." : su === 0 ? "Even a 10% annual step-up can multiply your final wealth dramatically without straining today's budget." : `Keep reviewing real purchasing power after ~6% inflation and LTCG tax (>₹1.25L/yr exempt).`,
                row
            };
        },
        "step-up-sip": () => {
            const p = num("sipInput", 0);
            const su = num("stepUpInput", 0);
            const r = num("rateInput", 0);
            const y = Math.max(1, num("yearsInput", 15));
            const stepped = sipCorpus(p, su, r, y);
            const flat = sipCorpus(p, 0, r, y);
            const boost = Math.max(0, stepped - flat);
            const pctBoost = flat > 0 ? Math.round((boost / flat) * 100) : 0;
            const row = su <= 7 ? 0 : su <= 12 ? 1 : 2;
            return {
                badge: su >= 15 ? "Aggressive Step-Up" : su >= 8 ? "Balanced Step-Up" : "Steady Step-Up",
                tone: su >= 15 ? "amber" : su >= 8 ? "green" : "blue",
                headline: `Stepping up ${su}%/yr adds ${fmtCompact(boost)} extra (+${pctBoost}%) versus a flat ${fmtCompact(p)}/mo SIP.`,
                detail: `Without step-up, the same SIP grows to ${fmtCompact(flat)}. Your final year's monthly SIP reaches ${fmtINR(p * Math.pow(1 + su / 100, Math.max(0, y - 1)))}.`,
                tip: su >= 15 ? "Make sure your future income comfortably sustains a 15%+ annual SIP hike." : "Tie each annual SIP step-up directly to your salary increment month so you never forget.",
                row
            };
        },
        "emi": () => {
            const p = num("monthlyInput", 0);
            const r = num("rateInput", 0);
            const y = Math.max(1, num("yearsInput", 15));
            if (p <= 0) return null;
            const emi = emiAmount(p, r, y);
            const totInt = emi * y * 12 - p;
            const ratio = (totInt / p) * 100;
            const cutY = Math.max(1, y - 3);
            const shorterInt = emiAmount(p, r, cutY) * cutY * 12 - p;
            const saved = Math.max(0, totInt - shorterInt);
            const row = ratio < 40 ? 0 : ratio <= 85 ? 1 : 2;
            const tone = ratio < 40 ? "green" : ratio <= 85 ? "amber" : "red";
            const label = ratio < 40 ? "Low-Cost Loan" : ratio <= 85 ? "Moderate Interest Load" : "High-Cost Zone";
            return {
                badge: `${label} · ${Math.round(ratio)}% Interest`,
                tone,
                headline: `You pay ₹${(totInt / p).toFixed(2)} in interest for every ₹1 borrowed (${Math.round(ratio)}% of principal).`,
                detail: y > 3 ? `Shortening tenure by 3 years (${y} → ${cutY} yrs) saves ${fmtCompact(saved)} in total interest.` : `Most of your EMI goes toward principal on this short tenure — strong cost efficiency.`,
                tip: ratio > 85 ? "Consider paying 1 extra EMI per year or refinancing if your rate exceeds market offers by 0.50%+." : "Keep total EMIs across all loans below 35%–40% of monthly take-home pay.",
                row
            };
        },
        "home-loan": () => {
            const gross = num("principalInput", 0);
            const dp = num("downPaymentInput", 0);
            const net = Math.max(0, gross - dp);
            const r = num("rateInput", 0);
            const y = Math.max(1, num("yearsInput", 20));
            if (net <= 0) return null;
            const emi = emiAmount(net, r, y);
            const totInt = emi * y * 12 - net;
            const ratio = (totInt / net) * 100;
            const sim = extraEmiSimulation(net, r, y);
            const dpPct = gross > 0 ? Math.round((dp / gross) * 100) : 0;
            const row = ratio < 40 ? 0 : ratio <= 85 ? 1 : 2;
            return {
                badge: ratio < 40 ? "Low Interest Cost" : ratio <= 85 ? "Moderate Interest Load" : "High Interest Load",
                tone: ratio < 40 ? "green" : ratio <= 85 ? "amber" : "red",
                headline: `Total interest is ${Math.round(ratio)}% of your ${fmtCompact(net)} loan (${fmtCompact(totInt)}).`,
                detail: sim.savedInterest > 0 ? `Paying just 1 extra EMI per year cuts ~${(sim.monthsSaved / 12).toFixed(1)} years off tenure and saves ${fmtCompact(sim.savedInterest)}.` : `Your interest burden is minimal at this rate/tenure combination.`,
                tip: dpPct < 20 ? `Down payment is ${dpPct}% — raising it toward 20% trims EMI, interest, and LTV risk.` : `Floating-rate retail home loans typically carry zero prepayment penalty — prioritize extra principal in the first 7 years.`,
                row
            };
        },
        "income-tax": () => {
            const gross = num("grossIncome", 0) + num("otherIncome", 0);
            const newT = textNum("newRegimeTax", 0);
            const oldT = textNum("oldRegimeTax", 0);
            const deds = num("ded80C", 0) + num("ded80D", 0) + num("dedHRA", 0) + num("dedSec24", 0) + num("dedOther", 0);
            const diff = Math.abs(newT - oldT);
            const winner = newT <= oldT ? "New Regime" : "Old Regime";
            const row = gross <= 1275000 ? 0 : deds < 450000 ? 1 : 2;
            if (gross <= 1275000 && val("employmentType") === "salaried") {
                return {
                    badge: "Section 87A Zero-Tax Zone",
                    tone: "green",
                    headline: `Your salaried income qualifies for ₹0 income tax under the New Regime (FY 2026-27).`,
                    detail: `After ₹75,000 standard deduction, taxable income stays within the ₹12L Section 87A rebate threshold.`,
                    tip: "You don't need tax-saving lock-ins (like 80C) just to save tax — invest purely for return and liquidity.",
                    row: 0
                };
            }
            return {
                badge: `${winner} Saves ${fmtINR(diff)}`,
                tone: winner === "New Regime" ? "blue" : "green",
                headline: `${winner} wins for your numbers by ${fmtINR(diff)}/year.`,
                detail: winner === "New Regime" ? `Your itemized Old Regime deductions total ${fmtCompact(deds)}. Check Employer NPS u/s 80CCD(2) (up to 14% of Basic) — it works in the New Regime too.` : `Your ${fmtCompact(deds)} in deductions beats the lower New Regime slab rates.`,
                tip: "Keep rent receipts, insurance proofs, and 80C statements ready only if you choose the Old Regime.",
                row
            };
        },
        "in-hand-salary": () => {
            const ctc = num("ctcInput", 0);
            const annual = textNum("annualInHand", 0);
            const mo = textNum("monthlyInHand", 0);
            if (ctc <= 0 || annual <= 0) return null;
            const pct = (annual / ctc) * 100;
            const gap = Math.max(0, ctc - annual);
            const row = pct >= 80 ? 0 : pct >= 70 ? 1 : 2;
            const tone = pct >= 80 ? "green" : pct >= 70 ? "blue" : "amber";
            return {
                badge: `${pct.toFixed(1)}% Take-Home Ratio`,
                tone,
                headline: `You keep ${pct.toFixed(1)}% of CTC (${fmtINR(mo)}/mo) — ${fmtCompact(gap)}/yr goes to taxes, PF, and non-cash CTC.`,
                detail: pct >= 80 ? "Strong cash efficiency typical of ₹6L–₹12L packages or zero-tax FY 2026-27 New Regime offers." : pct >= 70 ? "Normal range for ₹15L–₹30L offers once TDS, EPF, and Professional Tax apply." : "Lower cash ratio — usually driven by high tax bracket, uncapped EPF, or large variable/ESOP components.",
                tip: "Ask HR whether employer NPS u/s 80CCD(2) is available — shifting part of special allowance into it saves tax even under New Regime.",
                row
            };
        },
        "ppf": () => {
            const amt = num("annualInput", 0);
            const mode = val("depositMode");
            const r = num("rateInput", 7.1);
            const y = Math.max(15, num("yearsInput", 15));
            const isLump = mode === "annual_apr5";
            const isLate = mode === "monthly_after5";
            const row = isLump ? 0 : isLate ? 2 : 1;
            const approxDelayGap = amt * ((r / 100) / 12) * y * 1.4;
            return {
                badge: isLump ? "Optimal Timing" : isLate ? "Missing Extra Interest" : "Good Monthly Habit",
                tone: isLump ? "green" : isLate ? "amber" : "blue",
                headline: isLump
                    ? `Depositing ${fmtINR(amt)} by 5 April maximizes full-year compounding on every rupee.`
                    : isLate
                    ? `Deposits after the 5th lose one full month of interest on every installment.`
                    : `Deposits on or before the 5th earn interest for that entire month.`,
                detail: isLate
                    ? `Switching deposits to on or before the 5th of the month protects ~${fmtCompact(approxDelayGap)} over ${y} years.`
                    : `PPF interest is calculated on the lowest balance between the 5th and end of each month.`,
                tip: "PPF remains EEE (tax-free interest & maturity). After 15 years, you can extend in 5-year blocks with or without deposits.",
                row
            };
        },
        "epf": () => {
            const basic = num("basicSalary", 0);
            const pct = num("empContribPercent", 12);
            const capped = checked("epfCapToggle");
            const annualEmp = (capped ? Math.min(basic, 15000) : basic) * (pct / 100) * 12;
            const over = annualEmp > 250000;
            const taxableExcess = Math.max(0, annualEmp - 250000);
            const row = over ? 1 : 0;
            return {
                badge: over ? "Crosses ₹2.5L Tax Limit" : "100% Tax-Free Interest",
                tone: over ? "amber" : "green",
                headline: over ? `Annual employee PF (${fmtINR(annualEmp)}) exceeds ₹2.5L by ${fmtINR(taxableExcess)}.` : `Annual employee PF (${fmtINR(annualEmp)}) stays safely within the ₹2.5L tax-free cap.`,
                detail: over ? `Interest earned on the excess ${fmtINR(taxableExcess)}/yr (and future compounding on that slice) is taxed at your income slab rate.` : `You still have ${fmtINR(250000 - annualEmp)}/yr of headroom before any EPF interest becomes taxable.`,
                tip: "Remember: withdrawing EPF before 5 years of continuous service makes the payout taxable and can trigger 10% TDS.",
                row
            };
        },
        "fd": () => {
            const r = num("rateInput", 7);
            const real10 = r * 0.9 - 6;
            const real20 = r * 0.8 - 6;
            const real30 = r * 0.7 - 6;
            const row = real30 > 0 ? 0 : real20 >= 0 ? 1 : 2;
            return {
                badge: real30 >= 0 ? "Beats 6% Inflation" : "Tax-Slab Sensitive",
                tone: real30 >= 0 ? "green" : "amber",
                headline: `After tax & 6% inflation: ~${real10.toFixed(2)}% (10% slab) · ${real20.toFixed(2)}% (20% slab) · ${real30.toFixed(2)}% (30% slab).`,
                detail: real30 < 0 ? `In the 30% bracket, a ${r.toFixed(2)}% FD nets only ${(r * 0.7).toFixed(2)}% post-tax — losing purchasing power to inflation.` : `Your rate clears typical inflation across tax slabs — solid for capital protection.`,
                tip: "If you are in the 20%–30% tax bracket and hold 1–3+ yrs, compare post-tax returns against Arbitrage Funds or PPF.",
                row
            };
        },
        "rd": () => {
            const y = num("yearsInput", 5);
            const mo = num("monthsInput", 0);
            const totalMo = Math.round(y * 12 + mo);
            const row = totalMo <= 36 ? 0 : totalMo <= 60 ? 1 : 2;
            return {
                badge: totalMo <= 36 ? "Short-Term Goal Fit" : totalMo <= 60 ? "Medium-Term Fit" : "Consider Tax-Efficient Alternatives",
                tone: totalMo <= 36 ? "green" : totalMo <= 60 ? "blue" : "amber",
                headline: `Tenure is ${totalMo} months (${(totalMo / 12).toFixed(1)} years) — RD interest is fully taxed at your slab rate.`,
                detail: totalMo > 60 ? "For goals beyond 5 years, recurring deposits often trail inflation after 20%–30% tax." : "RDs work well for disciplined, known-date expenses where principal safety matters more than return.",
                tip: "Remember: bank RD interest above ₹50,000/yr (₹1,00,000 senior citizens) attracts 10% TDS.",
                row
            };
        },
        "hra": () => {
            const basic = num("basicSalary", 0);
            const hraRec = num("hraReceived", 0);
            const rent = num("rentPaid", 0);
            const isMetro = val("cityType") === "metro";
            const c1 = hraRec;
            const c2 = basic * (isMetro ? 0.5 : 0.4);
            const c3 = Math.max(0, rent - basic * 0.1);
            const minC = Math.min(c1, c2, c3);
            const limiter = minC === c3 ? "Rent − 10% Basic" : minC === c2 ? (isMetro ? "50% of Basic (Metro)" : "40% of Basic (Non-Metro)") : "Actual HRA Received";
            const row = rent <= 100000 ? 0 : rent <= 600000 ? 1 : 2;
            return {
                badge: `Limited by: ${limiter}`,
                tone: rent > 600000 ? "amber" : "blue",
                headline: `Your exemption (${fmtINR(minC)}) is capped by the "${limiter}" clause.`,
                detail: `3 rules compared — Actual HRA: ${fmtINR(c1)} · ${isMetro ? "50%" : "40%"} Basic: ${fmtINR(c2)} · Rent−10% Basic: ${fmtINR(c3)}.`,
                tip: rent > 600000 ? "Monthly rent > ₹50,000 triggers 2% TDS deduction u/s 194-IB & mandatory landlord PAN." : rent > 100000 ? "Keep landlord PAN & rent receipts ready — HRA applies only under the Old Tax Regime." : "HRA exemption is available only under the Old Tax Regime; verify New Regime beats it or not.",
                row
            };
        },
        "gratuity": () => {
            const yrs = num("yearsInput", 0);
            const mos = num("monthsInput", 0);
            const type = val("gratuityType");
            const gVal = textNum("gratuityValue", 0);
            const row = type === "nonact" ? 1 : 0;
            if (yrs < 5) {
                return {
                    badge: "Below 5-Yr Eligibility",
                    tone: "amber",
                    headline: `Statutory gratuity generally requires 5 years of continuous service (exception: 4 yrs 240 days / death / disablement).`,
                    detail: `You are ${(5 - (yrs + mos / 12)).toFixed(1)} years short of the typical private-sector vesting milestone.`,
                    tip: "Confirm exact service completion dates with HR before finalizing a resignation notice period.",
                    row
                };
            }
            const overCap = gVal > 2000000 && row !== 2;
            return {
                badge: overCap ? "Above ₹20L Tax-Free Cap" : "Within Tax-Free Cap",
                tone: overCap ? "amber" : "green",
                headline: overCap ? `${fmtINR(gVal - 2000000)} exceeds the ₹20L lifetime tax-exempt gratuity cap and is taxable.` : `Entire projected gratuity (${fmtINR(gVal)}) sits inside the ₹20L lifetime exempt ceiling.`,
                detail: row === 0 ? "Under the Payment of Gratuity Act, 6+ extra months round up to the next full year." : row === 1 ? "Outside the Act, partial months are ignored and 10-month average salary is used." : "Government employees receive 100% tax-exempt gratuity under Sec 10(10)(i).",
                tip: "The ₹20L exemption is cumulative across all employers over your lifetime.",
                row
            };
        },
        "cagr": () => {
            const c = textPct("cagrValue", 0);
            const yrs = Math.max(1, num("yearsInput", 5));
            const row = c < 7.5 ? 0 : c < 11 ? 1 : 2;
            const real = c - 6;
            return {
                badge: real > 4 ? "Strong Wealth Compounder" : real >= 0 ? "Modest Real Growth" : "Below 6% Inflation",
                tone: real > 4 ? "green" : real >= 0 ? "blue" : "red",
                headline: `${c.toFixed(2)}% nominal CAGR translates to roughly ${real >= 0 ? "+" : ""}${real.toFixed(2)}% real growth above 6% inflation.`,
                detail: yrs < 3 ? "Over short periods (<3 yrs), CAGR exaggerates or masks volatility — pair with risk metrics." : "Use Rule of 72: at this pace, capital doubles every " + (c > 0 ? (72 / c).toFixed(1) : "∞") + " years.",
                tip: "For SIPs or irregular cash flows, use the XIRR Calculator instead of CAGR for exact annualized returns.",
                row
            };
        },
        "xirr": () => {
            const x = textPct("xirrResult", 0);
            const row = x < 8 ? 0 : x <= 13 ? 1 : 2;
            return {
                badge: x >= 13 ? "Outperforming Benchmark" : x >= 8 ? "Solid Compounding" : "Lagging Inflation / FD",
                tone: x >= 13 ? "green" : x >= 8 ? "blue" : "amber",
                headline: `Your portfolio XIRR of ${x.toFixed(2)}% represents ${x >= 6 ? "+" : ""}${(x - 6).toFixed(2)}% real spread over ~6% inflation.`,
                detail: x < 8 ? "Review overlapping funds, regular-plan commissions, or excess debt tilt if this is an equity portfolio." : x <= 13 ? "Broadly in line with diversified Indian hybrid / index equity compounding over time." : "Strong return — check drawdown risk and avoid chasing recent winners blindly.",
                tip: "Always compare XIRR against a benchmark index (e.g., Nifty 50 TRI) using the exact same cash-flow dates.",
                row
            };
        },
        "altman-z-score": () => {
            const z = textNum("zScoreVal", 0);
            const row = z > 2.99 ? 0 : z >= 1.81 ? 1 : 2;
            const comps = [
                ["X1 (Working Capital / Assets)", textNum("x1Val", 0) * 1.2],
                ["X2 (Retained Earnings / Assets)", textNum("x2Val", 0) * 1.4],
                ["X3 (EBIT / Assets)", textNum("x3Val", 0) * 3.3],
                ["X4 (Market Cap / Liabilities)", textNum("x4Val", 0) * 0.6],
                ["X5 (Sales / Assets)", textNum("x5Val", 0) * 1.0],
            ].sort((a, b) => a[1] - b[1]);
            return {
                badge: z > 2.99 ? "Safe Zone (>2.99)" : z >= 1.81 ? "Grey Zone (1.81–2.99)" : "Distress Zone (<1.81)",
                tone: z > 2.99 ? "green" : z >= 1.81 ? "amber" : "red",
                headline: `Z-Score of ${z.toFixed(2)} places this company in the ${z > 2.99 ? "Safe" : z >= 1.81 ? "Grey (Caution)" : "Distress"} Zone.`,
                detail: `Weakest weighted contributor right now: ${comps[0][0]} (${comps[0][1].toFixed(2)} pts). Strongest: ${comps[4][0]} (${comps[4][1].toFixed(2)} pts).`,
                tip: "Do not apply the classic Altman Z-Score to banks, NBFCs, or insurance firms — use asset-quality metrics (GNPA/CAR) instead.",
                row
            };
        },
        "sharpe-ratio": () => {
            const ret = num("returnInput", 0);
            const rf = num("riskFreeInput", 7);
            const sd = Math.max(0.01, num("stdDevInput", 1));
            const s = (ret - rf) / sd;
            const row = s >= 2 ? 0 : s >= 1 ? 1 : s >= 0.5 ? 2 : 3;
            return {
                badge: s >= 2 ? "Excellent (≥2.0)" : s >= 1 ? "Good (1.0–1.99)" : s >= 0.5 ? "Acceptable (0.5–0.99)" : "Weak (<0.5)",
                tone: s >= 2 ? "green" : s >= 1 ? "blue" : s >= 0.5 ? "amber" : "red",
                headline: `Earning ${(ret - rf).toFixed(2)}% excess return for ${sd.toFixed(2)}% volatility gives a Sharpe of ${s.toFixed(2)}.`,
                detail: s < 1 ? "Compare against a low-cost Nifty 50 index fund to check if extra volatility is actually being rewarded." : "Solid risk-adjusted compensation — verify consistency across rolling 3-year windows.",
                tip: "Sharpe penalizes upside spikes too — pair it with the Sortino Ratio to focus strictly on downside risk.",
                row
            };
        },
        "dscr": () => {
            const inc = num("incomeInput", 0);
            const debt = Math.max(1, num("debtInput", 1));
            const d = inc / debt;
            const req = debt * 1.25;
            const gap = inc - req;
            const row = d >= 1.5 ? 0 : d >= 1.25 ? 1 : d >= 1 ? 2 : 3;
            return {
                badge: d >= 1.5 ? "Strong Credit (≥1.5×)" : d >= 1.25 ? "Bankable (1.25–1.49×)" : d >= 1 ? "Tight (1.0–1.24×)" : "Deficit (<1.0×)",
                tone: d >= 1.5 ? "green" : d >= 1.25 ? "blue" : d >= 1 ? "amber" : "red",
                headline: gap >= 0 ? `DSCR of ${d.toFixed(2)}× leaves a ${fmtCompact(gap)} cushion above the 1.25× bank minimum.` : `DSCR of ${d.toFixed(2)}× needs ${fmtCompact(Math.abs(gap))} more annual operating cash flow to hit 1.25×.`,
                detail: `Every ₹1 of annual debt obligation is backed by ₹${d.toFixed(2)} of cash flow.`,
                tip: d < 1.25 ? "Extending loan tenure or trimming fixed expenses lifts DSCR toward lender approval thresholds." : "Strong coverage improves negotiating leverage for lower interest spreads.",
                row
            };
        },
        "current-ratio": () => {
            const a = num("assetsInput", 0);
            const l = Math.max(1, num("liabilitiesInput", 1));
            const r = a / l;
            const wc = a - l;
            const row = r >= 1.5 && r <= 3 ? 0 : r >= 1 && r < 1.5 ? 1 : r < 1 ? 2 : 3;
            return {
                badge: row === 0 ? "Healthy Buffer" : row === 1 ? "Tight / Acceptable" : row === 2 ? "Liquidity Strain" : "Excess Idle Assets?",
                tone: row === 0 ? "green" : row === 1 ? "blue" : row === 2 ? "red" : "amber",
                headline: `Current Ratio is ${r.toFixed(2)}× with ${fmtCompact(wc)} in net working capital.`,
                detail: r < 1 ? `Short-term liabilities exceed current assets by ${fmtCompact(Math.abs(wc))} — check cash runway and credit lines.` : r > 3 ? `High ratio may signal slow-moving inventory or overdue customer receivables rather than efficiency.` : `Healthy short-term coverage for operating dues and vendor cycles.`,
                tip: "Pair with Quick Ratio (which excludes inventory) to test true immediate payment strength.",
                row
            };
        },
        "cibil-score-simulator": () => {
            const sc = textNum("simulatedScore", 720);
            const row = sc >= 750 ? 0 : sc >= 700 ? 1 : sc >= 650 ? 2 : 3;
            const to750 = Math.max(0, 750 - sc);
            return {
                badge: sc >= 750 ? "Prime Tier (750+)" : sc >= 700 ? "Good Tier" : sc >= 650 ? "Fair Tier" : "Needs Rebuild",
                tone: sc >= 750 ? "green" : sc >= 700 ? "blue" : sc >= 650 ? "amber" : "red",
                headline: to750 === 0 ? `Simulated score of ${Math.round(sc)} stays in the best-rate 750+ bracket (+${Math.round(sc - 750)} pts cushion).` : `You are ${Math.round(to750)} points away from the 750+ prime interest-rate tier.`,
                detail: checked("missedEmiCheck") ? "A single missed EMI can drag scores down sharply and linger on your report for up to 36 months." : "Payment history + keeping utilization below 30% carry the largest positive weight.",
                tip: "Space out new credit card and loan applications by at least 3–6 months to avoid hard-inquiry drops.",
                row
            };
        },
        "emergency-fund": () => {
            const exp = Math.max(1, num("expenseInput", 50000));
            const saved = num("savingsInput", 0);
            const target = textNum("recommendedFundDisp", exp * 6);
            const moCovered = saved / exp;
            const short = Math.max(0, target - saved);
            const row = moCovered < 3 ? 0 : moCovered < 6 ? 1 : moCovered < 9 ? 2 : 3;
            return {
                badge: `${moCovered.toFixed(1)} Months Covered`,
                tone: moCovered < 3 ? "red" : moCovered < 6 ? "amber" : "green",
                headline: short > 0 ? `Your savings cover ${moCovered.toFixed(1)} months — ${fmtCompact(short)} short of your target.` : `Fully funded with ${moCovered.toFixed(1)} months of essential expenses (+${fmtCompact(saved - target)} surplus).`,
                detail: short > 0 ? `Setting aside ${fmtINR(exp * 0.25)}/mo closes the remaining gap in ~${Math.ceil(short / (exp * 0.25))} months.` : `Keep excess cash above your target working in long-term goal investments instead of low-yield savings.`,
                tip: "Hold emergency cash in instant-access savings, sweep-in FDs, or liquid funds — never volatile equities.",
                row
            };
        },
        "debt-to-equity": () => {
            const d = num("debtInput", 0);
            const e = Math.max(1, num("equityInput", 1));
            const r = d / e;
            const debtPct = (d / (d + e)) * 100;
            const row = r < 0.5 ? 0 : r <= 1.5 ? 1 : r <= 2 ? 2 : 3;
            return {
                badge: row === 0 ? "Conservative" : row === 1 ? "Moderate Leverage" : row === 2 ? "Elevated Leverage" : "High Leverage",
                tone: row === 0 ? "green" : row === 1 ? "blue" : row === 2 ? "amber" : "red",
                headline: `D/E of ${r.toFixed(2)}× means ${debtPct.toFixed(1)}% of total capital is debt-funded.`,
                detail: r > 2 ? "High debt magnifies downside risk during earnings slowdowns or rising rates." : "Manageable capital structure when paired with strong EBIT interest coverage (>3×).",
                tip: "Always compare D/E within the same industry — banks, NBFCs, and power utilities naturally carry higher leverage.",
                row
            };
        },
        "credit-utilization-calculator": () => {
            const u = textPct("primaryVal", 0);
            const row = u <= 10 ? 0 : u <= 30 ? 1 : u <= 50 ? 2 : 3;
            return {
                badge: row === 0 ? "Optimal (≤10%)" : row === 1 ? "Healthy (≤30%)" : row === 2 ? "Score Drag (31–50%)" : "High Risk (>50%)",
                tone: row === 0 ? "green" : row === 1 ? "blue" : row === 2 ? "amber" : "red",
                headline: `At ${u.toFixed(1)}% utilization, you are ${u <= 30 ? "within" : `${(u - 30).toFixed(1)}% above`} the recommended 30% CIBIL ceiling.`,
                detail: u > 30 ? "Credit bureaus report your statement-date balance — paying part of your spend before bill generation instantly lowers reported utilization." : "Strong signal to lenders that you have ample unused credit headroom.",
                tip: "Avoid closing your oldest fee-free card — shrinking total credit limit instantly raises utilization %.",
                row
            };
        },
        "swp": () => {
            const p = Math.max(1, num("principalInput", 1));
            const w = num("withdrawalInput", 0);
            const wr = ((w * 12) / p) * 100;
            const row = wr <= 5 ? 0 : wr <= 7 ? 1 : 2;
            return {
                badge: row === 0 ? `Sustainable (${wr.toFixed(1)}%/yr)` : row === 1 ? `Moderate (${wr.toFixed(1)}%/yr)` : `High Drawdown (${wr.toFixed(1)}%/yr)`,
                tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                headline: `Annual withdrawal rate is ${wr.toFixed(2)}% of starting corpus (${fmtINR(w * 12)}/yr).`,
                detail: wr > 7 ? "Withdrawals above 7%/yr carry real sequence-of-returns depletion risk if markets dip early." : "Keep 2–3 years of withdrawals in liquid/debt funds to avoid selling equity during market corrections.",
                tip: "Only the capital-gains portion of each SWP redemption is taxed — far more tax-efficient than FD interest.",
                row
            };
        },
        "fire-calculator": () => {
            const target = textNum("fireNumberDisp", 0);
            const proj = textNum("projectedWealthDisp", 0);
            const sip = num("sipInput", 0);
            const yrsLeft = Math.max(1, num("fireAge", 45) - num("currentAge", 30));
            const r = num("returnInput", 12);
            const gap = proj - target;
            const row = gap >= 0 ? 0 : Math.abs(gap) / Math.max(1, target) < 0.25 ? 1 : 2;
            const extraSip = gap < 0 ? Math.abs(gap) / Math.max(1, sipCorpus(1, 0, r, yrsLeft)) : 0;
            return {
                badge: gap >= 0 ? "On Track for FIRE" : "Corpus Gap Detected",
                tone: gap >= 0 ? "green" : "amber",
                headline: gap >= 0 ? `Projected wealth beats your target by ${fmtCompact(gap)} with ${yrsLeft} yrs to go.` : `Shortfall of ${fmtCompact(Math.abs(gap))} against your target FIRE number.`,
                detail: gap < 0 ? `Adding ~${fmtINR(extraSip)}/mo to your current ${fmtINR(sip)}/mo SIP closes the gap in ${yrsLeft} years (at ${r}% return).` : `Keep annual expenses aligned with ~6%–7% lifestyle & medical inflation before retiring early.`,
                tip: "Indian early retirees typically stress-test 3.0%–3.5% SWR (28×–33× annual expenses) instead of the US 4% rule.",
                row
            };
        },
        // ---- OPTION A: RATIOS, SCORES & VALUATION ----
        "alpha": () => {
            const a = textPct("alphaValue", 0);
            const row = a > 1 ? 0 : a >= -1 ? 1 : 2;
            return {
                badge: row === 0 ? "Positive Alpha" : row === 1 ? "Benchmark-Like" : "Negative Alpha",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "red",
                headline: `Jensen's Alpha of ${a >= 0 ? "+" : ""}${a.toFixed(2)}% ${row === 0 ? "beats" : row === 1 ? "closely tracks" : "trails"} CAPM expected return.`,
                detail: row === 0 ? "Verify persistence across rolling 3–5 yr windows so one lucky year doesn't skew your choice." : "Check whether a low-cost index fund beats this after expense ratios and taxes.",
                tip: "Always match the portfolio's Beta and risk-free rate to the same market benchmark (e.g., Nifty 50 TRI).",
                row
            };
        },
        "beta": () => {
            const b = textNum("maturityValue", 1);
            const row = b < 0 ? 3 : b < 0.8 ? 0 : b <= 1.2 ? 1 : 2;
            return {
                badge: row === 3 ? "Inverse Beta" : row === 0 ? "Defensive (<0.8)" : row === 1 ? "Market-Like" : "Aggressive (>1.2)",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Beta of ${b.toFixed(2)} means a 10% Nifty swing historically implies ~${(b * 10).toFixed(1)}% move in this stock.`,
                detail: b > 1.2 ? "High-beta stocks amplify both rallies and sell-offs — size positions smaller." : "Lower volatility helps stabilize drawdowns during broad corrections.",
                tip: "Remember Beta is backward-looking; business leverage or cyclicality can shift future Beta quickly.",
                row
            };
        },
        "portfolio-beta": () => {
            const b = textNum("portfolioBetaVal", 1);
            const row = b < 0.8 ? 0 : b <= 1.15 ? 1 : 2;
            return {
                badge: row === 0 ? "Defensive Portfolio" : row === 1 ? "Balanced Core" : "Aggressive Tilt",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Weighted portfolio Beta of ${b.toFixed(2)} estimates a ${(b * 10).toFixed(1)}% move per 10% index swing.`,
                detail: b > 1.15 ? "Expect sharper drawdowns in market corrections; ensure adequate emergency/debt cushion." : "Broadly aligned with core long-term equity risk levels.",
                tip: "Rebalance once a year if winners push your portfolio Beta past your comfort range.",
                row
            };
        },
        "break-even-calculator": () => {
            const beUnits = textNum("beUnitsDisp", 0);
            const sold = num("unitsSoldInp", 0);
            const mos = sold > 0 ? ((sold - beUnits) / sold) * 100 : 0;
            const row = mos > 30 ? 0 : mos >= 15 ? 1 : 2;
            return {
                badge: mos < 0 ? "Below Break-Even" : `${mos.toFixed(1)}% Margin of Safety`,
                tone: mos > 30 ? "green" : mos >= 15 ? "blue" : mos >= 0 ? "amber" : "red",
                headline: mos >= 0 ? `Sales sit ${mos.toFixed(1)}% above break-even (${Math.round(beUnits).toLocaleString("en-IN")} units).` : `You are ${Math.round(beUnits - sold).toLocaleString("en-IN")} units short of covering fixed costs.`,
                detail: row === 2 ? "Thin buffer — a small drop in volume or pricing turns operating profit negative." : "Comfortable operating cushion against seasonal slowdowns.",
                tip: "Raising unit contribution (higher price or lower variable cost) lowers break-even fastest.",
                row
            };
        },
        "contribution-margin": () => {
            const cm = textPct("marginRatioResult", 0);
            const row = cm > 50 ? 0 : cm >= 25 ? 1 : 2;
            return {
                badge: row === 0 ? "High Pricing Power" : row === 1 ? "Balanced Unit Econ." : "Thin Margin",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Contribution margin of ${cm.toFixed(1)}% means ₹${(cm / 100).toFixed(2)} of every ₹1 sale covers fixed costs & profit.`,
                detail: cm < 25 ? "Even minor raw-material spikes or discounting can push unit profit negative." : "Healthy per-unit contribution gives room for marketing and growth.",
                tip: "Divide fixed costs by per-unit contribution to verify exact monthly break-even volume.",
                row
            };
        },
        "margin-calculator": () => {
            const gm = textPct("marginDisp", 0);
            const row = gm > 45 ? 0 : gm >= 20 ? 1 : 2;
            return {
                badge: row === 0 ? "Strong Margin" : row === 1 ? "Standard Margin" : "Thin Margin",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Gross margin is ${gm.toFixed(1)}% — remember markup % is always higher than margin %.`,
                detail: gm < 20 ? "Volume-driven pricing — watch shipping, payment fees, and discounting closely." : "Healthy gross spread to fund customer acquisition and fixed overhead.",
                tip: "Never confuse 50% markup (33.3% margin) with 50% gross margin (100% markup).",
                row
            };
        },
        "profit-margin": () => {
            const nm = textPct("marginValue", 0);
            const row = nm < 0 ? 3 : nm < 5 ? 0 : nm <= 15 ? 1 : 2;
            return {
                badge: row === 3 ? "Loss-Making" : row === 0 ? "Thin (<5%)" : row === 1 ? "Healthy (5–15%)" : "High-Margin (>15%)",
                tone: row === 3 ? "red" : row === 0 ? "amber" : row === 1 ? "blue" : "green",
                headline: `Net profit margin is ${nm.toFixed(1)}% (₹${(nm / 100).toFixed(2)} kept per ₹1 of revenue).`,
                detail: nm < 0 ? "Costs exceed revenue — audit COGS, discounts, and fixed overhead immediately." : "Compare strictly against peers in your own industry (retail vs software differ sharply).",
                tip: "Track both gross and net margins quarterly to spot hidden operating-expense creep.",
                row
            };
        },
        "customer-churn-rate-calculator": () => {
            const c = textPct("primaryVal", 0);
            const row = c < 2 ? 0 : c <= 5 ? 1 : 2;
            const annualRet = Math.pow(Math.max(0, 1 - c / 100), 12) * 100;
            return {
                badge: row === 0 ? "Strong (<2%/mo)" : row === 1 ? "Watch (2–5%/mo)" : "Urgent (>5%/mo)",
                tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                headline: `At ${c.toFixed(2)}%/mo churn, you retain ~${annualRet.toFixed(0)}% of customers over 12 months.`,
                detail: row === 2 ? `You lose ~${(100 - annualRet).toFixed(0)}% of your base every year — fix onboarding/product fit before scaling ads.` : "Steady retention allows compounding growth through upsells and referrals.",
                tip: "Compare customer churn against MRR/revenue churn — losing small users hurts far less than losing big accounts.",
                row
            };
        },
        "dcf": () => {
            const iv = textNum("maturityValue", 0);
            const wacc = num("yearsInput", 12);
            const tg = num("terminalInput", 4);
            const spread = wacc - tg;
            const row = spread >= 6 ? 0 : spread >= 3.5 ? 1 : 2;
            return {
                badge: spread < 3 ? "High Sensitivity Warning" : "DCF Fair-Value Model",
                tone: spread < 3 ? "red" : "blue",
                headline: `Estimated intrinsic value is ${fmtCompact(iv)} (WACC ${wacc}% vs terminal growth ${tg}%).`,
                detail: spread < 3 ? "Terminal value explodes when WACC is close to terminal growth — verify realistic long-term rates." : `A ±1% shift in WACC moves valuation meaningfully; seek a 20%+ margin of safety below fair value.`,
                tip: "Always sanity-check your terminal growth rate — it should rarely exceed long-term nominal GDP growth.",
                row
            };
        },
        "dupont-analysis": () => {
            const pm = Math.abs(textPct("netMarginVal", 0));
            const at = Math.abs(textNum("assetTurnoverVal", 0));
            const lev = Math.abs(textNum("leverageVal", 0));
            const row = lev >= 2.5 ? 2 : pm >= 15 ? 0 : 1;
            const driver = row === 2 ? "High Leverage (Debt-Boosted)" : row === 0 ? "Profit Margin (Pricing Power)" : "Asset Turnover (Efficiency)";
            return {
                badge: `Driven by: ${row === 2 ? "Leverage" : row === 0 ? "Margin" : "Turnover"}`,
                tone: row === 2 ? "amber" : "green",
                headline: `Primary ROE driver looks like ${driver} (Margin ${pm.toFixed(1)}% · Turnover ${at.toFixed(2)}× · Leverage ${lev.toFixed(2)}×).`,
                detail: row === 2 ? "High equity multiplier boosts ROE in good times but magnifies downturn risk — check Interest Coverage." : "Operational ROE drivers (margin/turnover) are far more durable than leverage-fueled returns.",
                tip: "Compare these 3 ratios over 5 years to see whether ROE is improving for healthy reasons.",
                row
            };
        },
        "expense-ratio": () => {
            const er = num("expenseInput", 0);
            const drag = textNum("lossDisp", 0);
            const row = er < 0.5 ? 0 : er <= 1.25 ? 1 : 2;
            return {
                badge: row === 0 ? "Low Cost (<0.5%)" : row === 1 ? "Moderate Fee" : "High Fee Drag",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "red",
                headline: `A ${er.toFixed(2)}% expense ratio costs roughly ${fmtCompact(drag)} in lost compounding over your horizon.`,
                detail: row === 2 ? "Switching from Regular to Direct mutual fund plans typically trims 0.5%–1.0% every single year." : "Keeping investment costs low is the only guaranteed return booster.",
                tip: "Check your CAS statement to confirm none of your long-term SIPs are sitting in higher-fee Regular plans.",
                row
            };
        },
        "graham-number-intrinsic-value-calculator": () => {
            const cmp = num("cmpInput", 0);
            const gn = textNum("primaryVal", 0);
            if (gn <= 0 || cmp <= 0) return null;
            const diffPct = ((gn - cmp) / gn) * 100;
            const row = diffPct >= 25 ? 0 : diffPct >= -15 ? 1 : 2;
            return {
                badge: row === 0 ? "Discounted (MoS ≥25%)" : row === 1 ? "Near Ceiling" : "Above Graham Limit",
                tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                headline: diffPct >= 0 ? `Market price (${fmtINR(cmp)}) is ${diffPct.toFixed(1)}% below the Graham Number (${fmtINR(gn)}).` : `Market price (${fmtINR(cmp)}) trades ${Math.abs(diffPct).toFixed(1)}% above Graham's defensive ceiling (${fmtINR(gn)}).`,
                detail: "Graham's formula penalizes high-P/B asset-light companies (like software/FMCG) — best for industrial & value firms.",
                tip: "Always confirm low debt and 5+ years of profitable earnings before treating a discount as a bargain.",
                row
            };
        },
        "information-ratio": () => {
            const ir = textNum("irValue", 0);
            const row = ir >= 0.75 ? 0 : ir >= 0.4 ? 1 : 2;
            return {
                badge: row === 0 ? "Exceptional (≥0.75)" : row === 1 ? "Good (0.40–0.74)" : "Weak (<0.40)",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Information Ratio of ${ir.toFixed(2)} measures active excess return earned per unit of tracking error.`,
                detail: row === 2 ? "Active manager is taking benchmark risk without delivering strong excess return — compare vs index fund." : "Consistent value addition over the benchmark index.",
                tip: "Evaluate IR across at least 3–5 years of monthly or annual data to filter short-term noise.",
                row
            };
        },
        "interest-coverage": () => {
            const ebit = num("ebitInput", 0);
            const intr = Math.max(1, num("interestInput", 1));
            const icr = ebit / intr;
            const row = icr > 5 ? 0 : icr >= 2.5 ? 1 : icr >= 1.5 ? 2 : 3;
            return {
                badge: row === 0 ? "Very Safe (>5×)" : row === 1 ? "Adequate" : row === 2 ? "Thin Cushion" : "High Risk (<1.5×)",
                tone: row === 0 ? "green" : row === 1 ? "blue" : row === 2 ? "amber" : "red",
                headline: `EBIT covers annual interest payments ${icr.toFixed(2)}× (surplus ${fmtCompact(ebit - intr)}).`,
                detail: icr < 2.5 ? "Sensitive to floating-rate hikes or a modest earnings dip — watch debt refinancing risk." : "Healthy operating buffer to service debt comfortably.",
                tip: "Pair ICR with Debt-to-Equity and Cash Flow from Operations (CFO) for a full solvency check.",
                row
            };
        },
        "inventory-turnover": () => {
            const turns = textNum("ratioValue", 0);
            const dsi = turns > 0 ? 365 / turns : 0;
            const row = turns >= 8 ? 0 : turns >= 4 ? 1 : 2;
            return {
                badge: `${turns.toFixed(1)}× / yr · ${Math.round(dsi)} Days`,
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Inventory turns ${turns.toFixed(1)} times a year (~${Math.round(dsi)} days held before sale).`,
                detail: row === 2 ? "Slow stock movement ties up working capital and raises storage/markdown risk." : "Healthy velocity — just watch for stock-outs during peak demand.",
                tip: "Compare strictly inside your industry (grocery moves 15×+, jewelry or industrial machinery much slower).",
                row
            };
        },
        "kelly-criterion-calculator": () => {
            const k = textPct("primaryVal", 0);
            const row = k <= 0 ? 2 : k <= 10 ? 0 : 1;
            return {
                badge: row === 2 ? "No Positive Edge" : row === 0 ? "Prudent Sizing" : "Full Kelly (Volatile)",
                tone: row === 2 ? "red" : row === 0 ? "green" : "amber",
                headline: k <= 0 ? `Negative expectancy — mathematically risking 0% is optimal right now.` : `Full Kelly suggests ${k.toFixed(1)}%; Half-Kelly is ${(k / 2).toFixed(1)}% for far smoother drawdowns.`,
                detail: "Real traders almost always use Half- or Quarter-Kelly because win rates are never known precisely.",
                tip: "Regardless of Kelly %, most disciplined equity/F&O traders cap per-trade loss at 1%–2% of capital.",
                row
            };
        },
        "pe-ratio-valuation-calculator": () => {
            const pe = textNum("primaryVal", 0);
            const row = pe > 0 && pe < 15 ? 0 : pe <= 25 ? 1 : 2;
            return {
                badge: row === 0 ? "Value (<15×)" : row === 1 ? "Moderate (15–25×)" : "High-Growth / Rich (>25×)",
                tone: row === 0 ? "blue" : row === 1 ? "green" : "amber",
                headline: pe > 0 ? `At ${pe.toFixed(1)}× earnings, investors pay ₹${pe.toFixed(1)} for every ₹1 of annual EPS.` : "Negative or zero earnings make P/E inapplicable — use P/S or EV/Sales instead.",
                detail: row === 2 ? "Rich multiple requires durable 15%+ EPS growth; misses can cause sharp P/E compression." : "Compare against the stock's 5-year median P/E and sector peers.",
                tip: "Use PEG ratio (P/E ÷ growth %) to avoid mistaking expensive fast-growers for overpriced traps (or cheap cyclicals for bargains).",
                row
            };
        },
        "peg-ratio-calculator": () => {
            const peg = textNum("pegVal", 0);
            const row = peg > 0 && peg < 1 ? 0 : peg <= 1.5 ? 1 : 2;
            return {
                badge: row === 0 ? "Undervalued vs Growth" : row === 1 ? "Fairly Priced" : "Expensive vs Growth",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `PEG of ${peg.toFixed(2)} ${row === 0 ? "signals value relative to expected growth" : row === 1 ? "sits in the balanced GARP zone" : "prices in very optimistic growth"}.`,
                detail: "Stress-test using conservative 3–5 yr normalized EPS growth rather than one-off rebound years.",
                tip: "For dividend payers, inspect PEGY ratio (adjusts for dividend yield) shown above.",
                row
            };
        },
        "piotroski-score-calculator": () => {
            const sc = textNum("fScoreVal", 0);
            const row = sc >= 8 ? 0 : sc >= 4 ? 1 : 2;
            return {
                badge: row === 0 ? `Strong (${sc}/9)` : row === 1 ? `Mixed (${sc}/9)` : `Weak (${sc}/9)`,
                tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                headline: `Piotroski F-Score of ${sc}/9 signals ${row === 0 ? "strong improving fundamentals" : row === 1 ? "mixed operating & balance-sheet trends" : "elevated value-trap risk"}.`,
                detail: "Check which of the 3 buckets (Profitability, Leverage/Liquidity, Efficiency) lost the most points.",
                tip: "Most effective as a quality filter on low-P/B stocks rather than high-multiple growth names.",
                row
            };
        },
        "quick-ratio": () => {
            const q = textNum("ratioResultDisplay", 0);
            const row = q >= 1 ? 0 : q >= 0.8 ? 1 : 2;
            return {
                badge: row === 0 ? "Strong (≥1.0×)" : row === 1 ? "Tight (0.8–0.99×)" : "Vulnerable (<0.8×)",
                tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                headline: `Quick Ratio of ${q.toFixed(2)}× tests immediate solvency without selling any inventory.`,
                detail: row === 2 ? "Company relies on selling stock or short-term credit lines to meet near-term obligations." : "Comfortable liquid cushion against immediate vendor and payroll dues.",
                tip: "Compare alongside Current Ratio — a huge gap between the two means heavy cash is stuck in inventory.",
                row
            };
        },
        "roas-break-even-calculator": () => {
            const act = textNum("actualRoasCard", 0);
            const be = textNum("beRoasDisp", 0);
            if (be <= 0) return null;
            const mult = act / be;
            const row = mult >= 1.5 ? 0 : mult >= 1 ? 1 : 2;
            return {
                badge: row === 0 ? "Profitably Scalable" : row === 1 ? "Thin Profit" : "Losing Money",
                tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                headline: `Actual ROAS (${act.toFixed(2)}×) is ${mult.toFixed(2)}× your break-even ROAS (${be.toFixed(2)}×).`,
                detail: row === 2 ? "Every extra ad order loses money after COGS, shipping, RTO, and gateway fees." : "Factor in repeat-order rate and monthly fixed software/salary costs before scaling spend aggressively.",
                tip: "Lowering RTO (return-to-origin) by even 5% sharply lowers your break-even ROAS.",
                row
            };
        },
        "roce-calculator": () => {
            const r = textPct("rocePctVal", 0);
            const row = r >= 20 ? 0 : r >= 12 ? 1 : 2;
            return {
                badge: row === 0 ? "Strong Moat (≥20%)" : row === 1 ? "Healthy (12–20%)" : "Capital-Heavy (<12%)",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `ROCE of ${r.toFixed(1)}% measures EBIT earned per ₹100 of total equity + debt employed.`,
                detail: r < 12 ? "Returns struggle to clear typical Indian cost of capital (11%–13%)." : "Strong capital efficiency creates durable intrinsic value when profits are reinvested.",
                tip: "Always compare ROCE against WACC — value is created only when ROCE > WACC.",
                row
            };
        },
        "roe-calculator": () => {
            const r = textPct("roePctVal", 0);
            const row = r >= 18 ? 0 : r >= 12 ? 1 : 2;
            return {
                badge: row === 0 ? "High ROE (≥18%)" : row === 1 ? "Solid (12–18%)" : "Weak (<12%)",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `ROE of ${r.toFixed(1)}% shows net profit generated per ₹100 of shareholder equity.`,
                detail: r >= 18 ? "Verify with DuPont Analysis / D/E ratio that leverage isn't artificially inflating ROE." : "Check multi-year trend — expanding ROE with steady low debt is a strong quality signal.",
                tip: "Compare ROE across same-sector peers; asset-heavy utilities naturally earn lower ROE than software firms.",
                row
            };
        },
        "sortino-ratio": () => {
            const s = textNum("sortinoValue", 0);
            const row = s >= 2 ? 0 : s >= 1 ? 1 : s >= 0 ? 2 : 3;
            return {
                badge: row === 0 ? "Strong (≥2.0)" : row === 1 ? "Healthy (1.0–1.99)" : row === 2 ? "Mediocre" : "Negative",
                tone: row === 0 ? "green" : row === 1 ? "blue" : row === 2 ? "amber" : "red",
                headline: `Sortino of ${s.toFixed(2)} measures excess return strictly per unit of painful downside volatility.`,
                detail: "Unlike Sharpe, upside jumps never penalize the Sortino score — making it ideal for asymmetric funds.",
                tip: "Compare funds over identical time windows and target minimum return rates.",
                row
            };
        },
        "startup-burn-rate-runway": () => {
            const mo = textNum("runwayMonthsVal", 0);
            const row = mo >= 18 ? 0 : mo >= 12 ? 1 : mo >= 6 ? 2 : 3;
            return {
                badge: mo >= 18 ? "Strong (18+ mo)" : mo >= 12 ? "Standard (12–18 mo)" : mo >= 6 ? "Raise / Cut Now" : "Critical (<6 mo)",
                tone: row === 0 ? "green" : row === 1 ? "blue" : row === 2 ? "amber" : "red",
                headline: `At current net burn, cash lasts ~${mo.toFixed(1)} months.`,
                detail: mo < 12 ? "Fundraising typically takes 4–6 months — start investor outreach or cost trims immediately." : "Maintain disciplined burn multiple so revenue scales faster than cash spent.",
                tip: "Stress-test a 20% slower revenue ramp before committing to new full-time hires.",
                row
            };
        },
        "treynor-ratio": () => {
            const tr = textNum("maturityValue", 0);
            const row = tr >= 6 ? 0 : tr >= 3 ? 1 : 2;
            return {
                badge: row === 0 ? "Strong Systematic Return" : row === 1 ? "Market-Like" : "Lagging Market Risk",
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Treynor Ratio of ${tr.toFixed(2)}% measures excess return earned per 1.0 unit of market Beta.`,
                detail: "Compare directly against (Market Return − Risk-Free Rate) for a diversified portfolio.",
                tip: "Use Sharpe Ratio instead if your portfolio holds only a few concentrated stocks.",
                row
            };
        },
        "wacc": () => {
            const w = textPct("waccValue", 0);
            const row = w <= 11 ? 0 : w <= 14 ? 1 : 2;
            return {
                badge: `Hurdle Rate: ${w.toFixed(2)}%`,
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Any new project or investment must earn above ${w.toFixed(2)}% to create net shareholder value.`,
                detail: "Interest tax shield reduces after-tax cost of debt — compare against ROIC or project IRR.",
                tip: "Always match currency: use Rupee risk-free rates (~7%) for INR cash flows in Indian valuations.",
                row
            };
        },
        // ---- OPTION A: TRADING, OPTIONS & RISK ----
        "black-scholes-options-calculator": () => {
            const p = textNum("primaryVal", 0);
            const iv = num("ivInput", 15);
            const dte = num("daysInput", 30);
            const row = iv > 30 ? 2 : dte >= 14 ? 0 : 1;
            return {
                badge: `IV ${iv}% · ${dte} DTE`,
                tone: row === 2 ? "amber" : "blue",
                headline: `Theoretical fair option price is ₹${p.toFixed(2)} under Black-Scholes assumptions.`,
                detail: dte <= 7 ? "Near expiry, Theta (time decay) and Gamma accelerate sharply — manage size tightly." : "Compare theoretical price to live market premium to spot overpriced/cheap IV.",
                tip: "Black-Scholes assumes constant volatility & no gaps — always use defined-risk sizing in real F&O trades.",
                row
            };
        },
        "butterfly-spread-option-risk": () => {
            const mp = textNum("resMaxProfit", 0);
            const mr = Math.max(1, textNum("resMaxRisk", 1));
            const rr = mp / mr;
            const row = rr >= 2 ? 1 : rr >= 1 ? 0 : 2;
            return {
                badge: `Max R:R 1 : ${rr.toFixed(1)}`,
                tone: rr >= 2 ? "green" : rr >= 1 ? "blue" : "amber",
                headline: `Defined max risk is ${fmtINR(mr)} against peak profit of ${fmtINR(mp)} right at the middle strike.`,
                detail: "Peak profit occurs only at exact expiry pin — realistic exit targets are 40%–60% of theoretical max.",
                tip: "Remember STT, brokerage, and bid-ask slippage on 4 legs cut realized R:R.",
                row
            };
        },
        "cash-futures-arbitrage-yield": () => {
            const y = textPct("resAnnualizedYield", 0);
            const row = y >= 9 ? 0 : y >= 6 ? 1 : 2;
            return {
                badge: `${y.toFixed(2)}% Annualized Basis`,
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Gross annualized cash-futures spread is ${y.toFixed(2)}% (before brokerage, STT & margin cost).`,
                detail: y < 7 ? "After round-trip charges and funding cost, thin spreads often trail liquid funds or T-Bills." : "Check upcoming corporate dividends, which reduce futures basis.",
                tip: "Account for mark-to-market margin cash buffer so you aren't squeezed if basis widens temporarily.",
                row
            };
        },
        "covered-call-downside-cushion": () => {
            const c = textPct("resCushionPct", 0);
            const row = c >= 4 ? 0 : c >= 2 ? 1 : 2;
            return {
                badge: `${c.toFixed(2)}% Downside Cushion`,
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `Option premium shields you against the first ${c.toFixed(2)}% drop in the underlying stock.`,
                detail: "Remember upside is capped above the short call strike — best when expecting sideways-to-mildly-bullish moves.",
                tip: "Avoid selling covered calls right before major earnings if you don't want sharp upside capped.",
                row
            };
        },
        "fibonacci-retracement-calculator": () => {
            const hi = num("swingHigh", 0);
            const lo = num("swingLow", 0);
            const rng = Math.abs(hi - lo);
            const row = rng > 0 ? 1 : 2;
            return {
                badge: hi >= lo ? "Uptrend Pullback Levels" : "Downtrend Bounce Levels",
                tone: "blue",
                headline: `Key swing range is ${fmtINR(rng)} — watch 38.2%, 50%, and 61.8% golden-ratio zones for confluence.`,
                detail: "Fibonacci levels work best as reaction zones combined with volume, price structure, and hard stop-losses.",
                tip: "Never place blind limit orders on a single Fib line without a predefined risk-per-trade stop.",
                row
            };
        },
        "futures-profit": () => {
            const pnl = textNum("profitVal", 0);
            const roi = textPct("roiDisp", 0);
            const row = pnl > 0 && roi >= 10 ? 1 : pnl >= 0 ? 0 : 2;
            return {
                badge: pnl >= 0 ? `Profit (${roi.toFixed(1)}% ROM)` : `Loss (${roi.toFixed(1)}% ROM)`,
                tone: pnl >= 0 ? "green" : "red",
                headline: `Futures leverage amplified this move into ${fmtINR(pnl)} (${roi.toFixed(1)}% return on margin).`,
                detail: "Leverage magnifies losses equally — always size based on notional value & stop-loss distance, not just margin required.",
                tip: "Subtract statutory STT, GST, stamp duty, and rollover charges for net P&L.",
                row
            };
        },
        "intraday-profit-calculator": () => {
            const net = textNum("netProfitDisp", 0);
            const chg = textNum("totalChargesDisp", 0);
            const gross = textNum("grossProfitDisp", 0);
            const drag = gross > 0 ? (chg / gross) * 100 : 0;
            const row = net > 0 && drag < 25 ? 1 : net > 0 ? 0 : 2;
            return {
                badge: net > 0 ? `Net Profit · ${drag.toFixed(0)}% Fee Drag` : "Net Loss After Charges",
                tone: net > 0 && drag < 25 ? "green" : net > 0 ? "amber" : "red",
                headline: `Charges (${fmtINR(chg)}) eat ${gross > 0 ? `${drag.toFixed(1)}% of gross profit` : "into your trade result"}.`,
                detail: net > 0 && gross > 0 && drag > 30 ? "High churn cost — widen target move or reduce trade frequency so fees don't erode edge." : "Always check your exact break-even price per share before entering.",
                tip: "Cap intraday risk per trade tightly (≤1% of trading capital) and avoid overtrading chop.",
                row
            };
        },
        "iron-condor-strategy-pnl": () => {
            const mp = textNum("resMaxProfit", 0);
            const ml = Math.max(1, textNum("resMaxLoss", 1));
            const rr = mp / ml;
            const row = rr >= 0.4 ? 1 : rr >= 0.25 ? 0 : 2;
            return {
                badge: `Credit / Max Loss: ${(rr * 100).toFixed(0)}%`,
                tone: rr >= 0.35 ? "green" : rr >= 0.22 ? "blue" : "amber",
                headline: `Collecting ${fmtINR(mp)} max credit against ${fmtINR(ml)} defined max loss.`,
                detail: "Iron Condors carry high win probability but sharp loss on breakout — many traders take profit at 50% credit.",
                tip: "Best deployed when IV Rank is elevated (>50) and major event risk is past.",
                row
            };
        },
        "option-iv-rank-percentile": () => {
            const ivr = textPct("resIvr", 0);
            const row = ivr > 50 ? 0 : ivr >= 25 ? 1 : 2;
            return {
                badge: row === 0 ? "High IV (>50)" : row === 1 ? "Neutral IV (25–50)" : "Low IV (<25)",
                tone: row === 0 ? "amber" : row === 1 ? "blue" : "green",
                headline: `IV Rank of ${ivr.toFixed(0)} shows current volatility sits ${ivr.toFixed(0)}% up its 52-week range.`,
                detail: row === 0 ? "Rich premiums favor defined-risk option selling (credit spreads, iron condors)." : row === 2 ? "Cheap premiums favor debit spreads or directional option buying." : "Neutral regime — let price action and risk/reward drive setup choice.",
                tip: "Check earnings, RBI policy, or budget dates — high IV ahead of events often collapses ('IV crush').",
                row
            };
        },
        "option-payoff-calculator": () => {
            const pnl = textNum("resPnlAmt", 0);
            const outlay = Math.max(1, textNum("resTotalOutlay", 1));
            const pct = textPct("resPnlPct", 0);
            const row = pnl > 0 && pct >= 50 ? 1 : pnl >= 0 ? 0 : 2;
            return {
                badge: pnl >= 0 ? `Expiry Profit (+${pct.toFixed(0)}%)` : `Expiry Loss (${pct.toFixed(0)}%)`,
                tone: pnl >= 0 ? "green" : "red",
                headline: `At your target spot, expiry P&L is ${fmtINR(pnl)} on ${fmtINR(outlay)} outlay/margin.`,
                detail: "Option buyers face constant Theta decay — spot must clear break-even at expiry just to break even.",
                tip: "Verify exact upper/lower break-even price and worst-case loss before executing.",
                row
            };
        },
        "option-selling-roi-calculator": () => {
            const rom = textPct("tradeRomVal", 0);
            const dte = Math.max(1, num("dteInput", 30));
            const ann = textPct("annualizedRocVal", 0);
            const row = rom >= 2 ? 1 : rom >= 1 ? 0 : 2;
            return {
                badge: `${rom.toFixed(2)}% ROM · ${ann.toFixed(0)}% Ann.`,
                tone: row === 1 ? "green" : row === 0 ? "blue" : "amber",
                headline: `Targets ${rom.toFixed(2)}% return on margin over ${dte} days (annualized ~${ann.toFixed(1)}%).`,
                detail: "Don't size solely on high annualized ROC — one tail-risk gap can wipe out 10+ calm expiry cycles.",
                tip: "Always pair short options with defined-risk wings or a strict cash/stop-loss plan.",
                row
            };
        },
        "options-profit": () => {
            const pnl = textNum("profitVal", 0);
            const roi = textPct("roiDisp", 0);
            const row = pnl > 0 && roi >= 100 ? 1 : pnl >= 0 ? 0 : 2;
            return {
                badge: pnl >= 0 ? `Target Profit (+${roi.toFixed(0)}%)` : `At Loss (${roi.toFixed(0)}%)`,
                tone: pnl >= 0 ? "green" : "red",
                headline: `Projected payoff is ${fmtINR(pnl)} (${roi.toFixed(1)}% ROI) at your entered market price.`,
                detail: "Check break-even price above — options need enough move to overcome premium and charges before expiry.",
                tip: "Avoid risking more than 1%–2% of total trading capital on a single directional option bet.",
                row
            };
        },
        "pivot-point-calculator": () => {
            const pv = textNum("resPivot", 0);
            const op = num("todayOpen", 0);
            const above = op >= pv;
            const row = 0;
            return {
                badge: above ? "Opened Above Pivot" : "Opened Below Pivot",
                tone: above ? "green" : "amber",
                headline: op > 0 ? `Open (${fmtINR(op)}) sits ${above ? "above" : "below"} Central Pivot (${fmtINR(pv)}) — initial intraday bias ${above ? "bullish" : "cautious"}.` : `Central Pivot is ${fmtINR(pv)} — watch S1/R1 for first breakout or rejection.`,
                detail: "Narrow CPR/range days often precede trending moves; wide ranges favor mean-reversion.",
                tip: "Confirm pivot reactions with volume and pre-set stop-losses before taking trades.",
                row
            };
        },
        "position-size-calculator": () => {
            const rPct = num("riskInput", 1);
            const rr = textNum("rrRatioDisp", 0);
            const row = rPct > 3 ? 2 : rr >= 2 ? 1 : 0;
            return {
                badge: rPct > 3 ? `High Risk (${rPct}%)` : rr >= 2 ? `Strong R:R (1:${rr.toFixed(1)})` : `Risk ${rPct}% / Trade`,
                tone: rPct > 3 ? "red" : rr >= 2 ? "green" : "blue",
                headline: `Risking ${rPct}% per trade ${rPct > 2 ? "exposes capital to steep drawdowns on losing streaks" : "keeps drawdowns survivable across losing streaks"}.`,
                detail: rr > 0 ? `At 1:${rr.toFixed(1)} Risk:Reward, you need >${Math.round(100 / (1 + rr))}% win rate just to break even.` : "Add a target price to check your Risk:Reward ratio.",
                tip: "10 consecutive losses at 1% risk leave ~90% of capital; at 5% risk only ~60% remains.",
                row
            };
        },
        "stock-position-size-calculator": () => {
            const rPct = textPct("riskPctDisplay", 1);
            const rr = textNum("resRrRatio", 0);
            const row = rPct > 3 ? 2 : rr >= 2 ? 1 : 0;
            return {
                badge: rPct > 3 ? `High Risk (${rPct.toFixed(1)}%)` : rr >= 2 ? `Strong R:R` : `Controlled Risk`,
                tone: rPct > 3 ? "red" : rr >= 2 ? "green" : "blue",
                headline: `Suggested position keeps max loss at ${rPct.toFixed(2)}% of total account capital.`,
                detail: rr > 0 ? `Reward-to-risk ratio is ${rr.toFixed(2)}× — aim for ≥2.0× on swing setups.` : "Enter a target price to evaluate expected reward vs risk.",
                tip: "Account for overnight gap risk on earnings days — actual fills can slip past your stop-loss.",
                row
            };
        },
        "stop-loss": () => {
            const slPct = num("slPercentInput", 0);
            const rr = textNum("rrRatioDisp", 0);
            const row = slPct > 10 ? 2 : rr >= 2 ? 1 : 0;
            return {
                badge: rr >= 2 ? `R:R 1:${rr.toFixed(1)}` : `SL ${slPct}%`,
                tone: slPct > 10 ? "amber" : rr >= 2 ? "green" : "blue",
                headline: `A ${slPct}% stop-loss gives a Risk:Reward ratio of 1:${rr.toFixed(2)} against your target.`,
                detail: slPct > 10 ? "Wide stop-loss requires proportionally smaller share quantity to keep portfolio risk under 1%–2%." : "Tight stop protects capital — just verify it sits outside normal daily noise/ATR.",
                tip: "Place stop-losses using chart structure/volatility, then adjust share quantity to fit your rupee risk.",
                row
            };
        },
        "straddle-strangle-volatility-breakeven": () => {
            const mv = textPct("resMovePct", 0);
            const row = mv <= 3 ? 0 : mv <= 6 ? 1 : 2;
            return {
                badge: `±${mv.toFixed(2)}% Required Move`,
                tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                headline: `The underlying must move beyond ±${mv.toFixed(2)}% by expiry just to break even on combined premiums.`,
                detail: mv > 6 ? "Large implied move means options are expensive — watch for rapid IV crush after news/earnings." : "Reasonable breakeven move if a strong volatility catalyst is ahead.",
                tip: "Compare this required % move against the stock's typical historical event move before buying.",
                row
            };
        }
    };

    // ---- OPTION B: REUSABLE FAMILY RULES (52 preset & bank/broker variants) ----
    const BROKERAGE_SLUGS = new Set([
        "5paisa-brokerage-calculator", "angel-one-brokerage-calculator", "dhan-brokerage-calculator",
        "groww-brokerage-calculator", "hdfc-sky-brokerage-calculator", "icici-direct-brokerage-calculator",
        "kotak-neo-brokerage-calculator", "upstox-brokerage-calculator", "zerodha-brokerage-calculator"
    ]);
    const FD_BANK_SLUGS = new Set([
        "1-lakh-fd-monthly-interest-calculator", "axis-bank-fd-calculator", "hdfc-fd-calculator",
        "icici-fd-calculator", "post-office-fd-calculator", "sbi-fd-calculator"
    ]);
    const RD_BANK_SLUGS = new Set([
        "hdfc-rd-calculator", "post-office-rd-calculator", "sbi-rd-calculator"
    ]);
    const HL_VAR_SLUGS = new Set([
        "bob-home-loan-emi-calculator", "hdfc-home-loan-emi-calculator", "icici-home-loan-emi-calculator",
        "kotak-home-loan-emi-calculator", "sbi-home-loan-emi-calculator",
        "home-loan-emi-20-lakh-calculator", "home-loan-emi-30-lakh-calculator",
        "home-loan-emi-50-lakh-calculator", "home-loan-emi-1-crore-calculator"
    ]);
    const PL_BANK_SLUGS = new Set([
        "hdfc-personal-loan-emi-calculator", "sbi-personal-loan-emi-calculator"
    ]);

    function resolveRule(slug) {
        if (RULES[slug]) return RULES[slug];

        if (BROKERAGE_SLUGS.has(slug)) {
            return () => {
                const buy = num("buyInp", 0);
                const sell = num("sellInp", 0);
                const qty = Math.max(0, num("qtyInp", 0));
                const turnover = (buy + sell) * qty;
                const chg = textNum("chgVal", 0);
                const pct = turnover > 0 ? (chg / turnover) * 100 : 0;
                const row = pct < 0.05 ? 0 : pct <= 0.25 ? 1 : 2;
                return {
                    badge: `${pct.toFixed(3)}% Total Cost`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: `Total brokerage + statutory charges (${fmtINR(chg)}) equal ${pct.toFixed(3)}% of ₹${Math.round(turnover).toLocaleString("en-IN")} turnover.`,
                    detail: row === 2 ? "Higher cost drag — small order sizes and DP charges add up quickly on equity delivery." : "Competitive execution cost; always verify your net break-even price per share.",
                    tip: "On discount brokers, STT and GST often exceed brokerage itself — compare total round-trip cost, not just flat ₹20.",
                    row
                };
            };
        }

        if (FD_BANK_SLUGS.has(slug) || RD_BANK_SLUGS.has(slug)) {
            return () => {
                const r = num("rateInp", 7);
                const sen = checked("senChk");
                const effR = r + (sen ? 0.5 : 0);
                const real10 = effR * 0.9 - 6;
                const real20 = effR * 0.8 - 6;
                const real30 = effR * 0.7 - 6;
                const row = real30 > 0 ? 0 : real20 >= 0 ? 1 : 2;
                return {
                    badge: real30 >= 0 ? "Beats 6% Inflation" : "Tax-Slab Sensitive",
                    tone: real30 >= 0 ? "green" : "amber",
                    headline: `After tax & 6% inflation: ~${real10.toFixed(2)}% (10% slab) · ${real20.toFixed(2)}% (20% slab) · ${real30.toFixed(2)}% (30% slab).`,
                    detail: real30 < 0 ? `In the 30% bracket, ${effR.toFixed(2)}% nets ${(effR * 0.7).toFixed(2)}% post-tax — losing real purchasing power to 6% inflation.` : "Competitive capital-protection yield for your chosen deposit.",
                    tip: "Remember: bank FD/RD interest above ₹50,000/yr (₹1,00,000 senior citizens) attracts 10% TDS.",
                    row
                };
            };
        }

        if (HL_VAR_SLUGS.has(slug)) {
            return () => {
                const p = num("loanInp", 0);
                const r = num("rateInp", 8.5);
                const y = Math.max(1, num("yrsInp", 20));
                if (p <= 0) return null;
                const emi = emiAmount(p, r, y);
                const totInt = emi * y * 12 - p;
                const ratio = (totInt / p) * 100;
                const sim = extraEmiSimulation(p, r, y);
                const recInc = emi / 0.35;
                const row = ratio < 40 ? 0 : ratio <= 85 ? 1 : 2;
                return {
                    badge: `Interest ${Math.round(ratio)}% of Loan`,
                    tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                    headline: `Total interest is ${fmtCompact(totInt)} (${Math.round(ratio)}% of ${fmtCompact(p)} loan). Aim for ~${fmtINR(recInc)}/mo net income to keep EMI ≤35%.`,
                    detail: sim.savedInterest > 0 ? `Paying 1 extra EMI/year cuts ~${(sim.monthsSaved / 12).toFixed(1)} years and saves ${fmtCompact(sim.savedInterest)}.` : "Low interest drag at this short tenure/rate.",
                    tip: "Floating-rate retail home loans typically carry zero prepayment penalty — prepay early when possible.",
                    row
                };
            };
        }

        if (slug === "personal-loan-emi" || PL_BANK_SLUGS.has(slug)) {
            return () => {
                const p = num(slug === "personal-loan-emi" ? "loanInput" : "loanInp", 0);
                const r = num(slug === "personal-loan-emi" ? "rateInput" : "rateInp", 11);
                const y = Math.max(1, num(slug === "personal-loan-emi" ? "tenureInput" : "yrsInp", 3));
                if (p <= 0) return null;
                const emi = emiAmount(p, r, y);
                const totInt = emi * y * 12 - p;
                const row = r <= 13 ? 0 : r <= 18 ? 1 : 2;
                return {
                    badge: row === 0 ? `APR ${r.toFixed(1)}% · Manageable` : row === 1 ? `APR ${r.toFixed(1)}% · Expensive` : `APR ${r.toFixed(1)}% · High Cost`,
                    tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                    headline: `Lifetime interest cost is ${fmtCompact(totInt)} (${Math.round((totInt / p) * 100)}% of borrowed principal).`,
                    detail: `Keep personal loan EMI within 15% of monthly take-home pay (comfort income: ~${fmtINR(emi / 0.15)}/mo).`,
                    tip: "Compare effective APR including processing fee & GST, and check foreclosure lock-in clauses before signing.",
                    row
                };
            };
        }

        if (/^\d+-lpa-in-hand-salary$/.test(slug)) {
            return () => {
                const ctc = num("ctcInp", 0);
                const netYr = textNum("netYrVal", 0);
                const mo = textNum("primaryResult", 0);
                if (ctc <= 0 || netYr <= 0) return null;
                const pct = (netYr / ctc) * 100;
                const row = pct >= 80 ? 0 : pct >= 70 ? 1 : 2;
                return {
                    badge: `${pct.toFixed(1)}% Take-Home`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: `You take home ${fmtINR(mo)}/mo (${pct.toFixed(1)}% of ${fmtCompact(ctc)} CTC) — ${fmtCompact(Math.max(0, ctc - netYr))}/yr goes to tax, PF, and deductions.`,
                    detail: ctc <= 1275000 ? "Under FY 2026-27 New Regime, salaried CTC up to ₹12.75L qualifies for zero income tax via Sec 87A rebate." : "Compare whether Employer NPS u/s 80CCD(2) (up to 14% of Basic) lowers your effective tax even in the New Regime.",
                    tip: "Focus on fixed monthly cash + employer PF when comparing two job offers, not just headline CTC.",
                    row
                };
            };
        }

        if (/^\d+-sip-for-\d+-years-calculator$/.test(slug)) {
            return () => {
                const p = num("monthlyInp", 0);
                const y = Math.max(1, num("yearsInp", 10));
                const r = num("rateInp", 12);
                const su = num("stepInp", 0);
                const base = sipCorpus(p, su, r, y);
                const plus1 = sipCorpus(p, su, r + 1, y);
                const row = y < 3 ? 0 : y <= 7 ? 1 : 2;
                return {
                    badge: y < 3 ? "Short (<3 Yrs)" : y <= 7 ? "Medium (3–7 Yrs)" : "Long-Term (7+ Yrs)",
                    tone: y < 3 ? "amber" : y <= 7 ? "blue" : "green",
                    headline: `A +1% return (${r}% → ${r + 1}%) boosts your ${y}-yr corpus from ${fmtCompact(base)} to ${fmtCompact(plus1)} (+${fmtCompact(Math.max(0, plus1 - base))}).`,
                    detail: su === 0 ? "Even a 10% annual step-up dramatically multiplies final wealth with minimal year-1 strain." : `Includes your ${su}% annual step-up; check inflation-adjusted value (~6% inflation).`,
                    tip: "Equity LTCG above ₹1.25L/financial year is taxed at 12.5% — factor post-tax proceeds into your goal.",
                    row
                };
            };
        }

        if (slug === "10-lakh-lumpsum-investment-calculator") {
            return () => {
                const amt = num("amtInp", 1000000);
                const r = num("rateInp", 12);
                const y = Math.max(1, num("yrsInp", 10));
                const inf = num("infInp", 6);
                const real = amt * Math.pow((1 + r / 100) / (1 + inf / 100), y);
                const row = y < 3 ? 0 : y <= 7 ? 1 : 2;
                return {
                    badge: y < 3 ? "Short (<3 Yrs)" : y <= 7 ? "Medium (3–7 Yrs)" : "Long-Term (7+ Yrs)",
                    tone: y < 3 ? "amber" : y <= 7 ? "blue" : "green",
                    headline: `After ${inf}% inflation, future value equals ~${fmtCompact(real)} in today's purchasing power.`,
                    detail: y < 5 ? "Deploying a large lump sum into equities for <5 yrs carries timing risk — consider staggering via STP." : "Longer horizons smooth entry-timing volatility and unlock compounding.",
                    tip: "Check post-tax maturity after applicable LTCG/STCG tax before locking your target date.",
                    row
                };
            };
        }

        // ---- OPTION C: 57 TAX, STATUTORY & GOVT-SCHEME RULES ----
        const OPT_C = {
            "44ad-presumptive-tax-calculator": () => {
                const dig = num("valDigital", 0);
                const cash = num("valCash", 0);
                const tot = dig + cash;
                const cashPct = tot > 0 ? (cash / tot) * 100 : 0;
                const row = tot > 30000000 || (tot > 20000000 && cashPct > 5) ? 2 : 0;
                return {
                    badge: cashPct > 5 ? `Cash ${cashPct.toFixed(1)}% (>5%)` : `Cash ${cashPct.toFixed(1)}% (≤5%)`,
                    tone: row === 2 ? "red" : cashPct <= 5 ? "green" : "amber",
                    headline: `Turnover ${fmtCompact(tot)} — presumptive floor is 6% on digital & 8% on cash receipts.`,
                    detail: cashPct <= 5 ? "Cash receipts ≤5% unlock the enhanced ₹3 Crore Section 44AD turnover ceiling." : "Cash receipts exceed 5%, capping Section 44AD eligibility at ₹2 Crore turnover.",
                    tip: "Once you opt out of 44AD after declaring profits, you cannot re-enter for 5 assessment years.",
                    row
                };
            },
            "44ada-calculator": () => {
                const gr = num("grossReceipts", 0);
                const cash = num("cashReceipts", 0);
                const cashPct = gr > 0 ? (cash / gr) * 100 : 0;
                const over = gr > 7500000 || (gr > 5000000 && cashPct > 5);
                return {
                    badge: over ? "Exceeds 44ADA Limit" : cashPct <= 5 ? "Eligible up to ₹75L" : "Eligible up to ₹50L",
                    tone: over ? "red" : "green",
                    headline: `Gross receipts ${fmtCompact(gr)} with ${cashPct.toFixed(1)}% cash — 50% presumptive profit applies.`,
                    detail: over ? "Above statutory ceiling — regular books & tax audit apply." : "No detailed expense vouchers required under 44ADA if declaring ≥50% profit.",
                    tip: "If your actual profit is below 50% and total income exceeds basic exemption, you must maintain books & get audited.",
                    row: over ? 2 : 0
                };
            },
            "44ae-calculator": () => {
                const inc = textNum("resTotalIncome", 0);
                return {
                    badge: "Goods Carriage Rule",
                    tone: "blue",
                    headline: `Presumptive taxable income under Section 44AE is ${fmtCompact(inc)}/year.`,
                    detail: "Applies only if you own 10 or fewer goods carriages at any time during the financial year.",
                    tip: "Heavy goods vehicles (>12 MT GVW) use ₹1,000/ton/month; others use ₹7,500/vehicle/month.",
                    row: 0
                };
            },
            "80c-tax-saving": () => {
                const used = textNum("total80C", 0);
                const left = Math.max(0, 150000 - used);
                const saved = textNum("taxSaved", 0);
                const row = left === 0 ? 0 : 1;
                return {
                    badge: left === 0 ? "₹1.5L Cap Maxed" : `${fmtINR(left)} Remaining`,
                    tone: left === 0 ? "green" : "amber",
                    headline: left === 0 ? `Full ₹1,50,000 Section 80C cap utilized — est. Old Regime saving ${fmtINR(saved)}.` : `You can claim ${fmtINR(left)} more under Section 80C (Old Regime only).`,
                    detail: "Under the New Tax Regime (FY 2026-27), Section 80C gives ₹0 deduction.",
                    tip: "Always check Old vs New Regime total tax before locking funds in 5-yr ELSS/FD just for 80C.",
                    row
                };
            },
            "80d-tax-saving-calculator": () => {
                const ded = textNum("resTotalDeduction", 0);
                return {
                    badge: `${fmtINR(ded)} Claimable`,
                    tone: ded > 0 ? "green" : "blue",
                    headline: `Total Section 80D health insurance deduction is ${fmtINR(ded)} (Old Tax Regime only).`,
                    detail: "Caps: ₹25K self (<60) / ₹50K senior + ₹25K/₹50K parents (max ₹1L combined; preventive checkup ₹5K sits inside cap).",
                    tip: "Pay health premiums via non-cash modes (cash allowed only for preventive health checkups).",
                    row: 0
                };
            },
            "80g-donation-calculator": () => {
                const cash = num("cashAmt", 0);
                const saved = textNum("taxSavedAmt", 0);
                const badCash = cash > 2000;
                return {
                    badge: badCash ? "Cash > ₹2K Disallowed" : `Tax Saved: ${fmtINR(saved)}`,
                    tone: badCash ? "red" : "green",
                    headline: badCash ? `Cash donations above ₹2,000 (${fmtINR(cash)}) get ₹0 deduction under Section 80G.` : `Estimated Section 80G tax saving is ${fmtINR(saved)} (Old Tax Regime only).`,
                    detail: "Always verify whether the charity holds valid 80G approval (Form 10BE receipt required).",
                    tip: "Use UPI, bank transfer, or cheque for any donation above ₹2,000 to stay eligible.",
                    row: badCash ? 2 : 0
                };
            },
            "advance-tax": () => {
                const out = textNum("outstandingValue", 0);
                return {
                    badge: out >= 10000 ? "Advance Tax Applies" : "Below ₹10K Limit",
                    tone: out >= 10000 ? "amber" : "green",
                    headline: out >= 10000 ? `Net tax payable (${fmtINR(out)}) crosses ₹10,000 — pay quarterly advance tax to avoid 234B/234C interest.` : `Net payable (${fmtINR(out)}) is under ₹10,000 — no advance tax penalty applies.`,
                    detail: "Cumulative schedule: 15% by 15 Jun · 45% by 15 Sep · 75% by 15 Dec · 100% by 15 Mar.",
                    tip: "Resident senior citizens (60+) with zero business/professional income are exempt from advance tax.",
                    row: out >= 10000 ? 1 : 0
                };
            },
            "advance-tax-penalty-calculator": () => {
                const pen = textNum("resTotalPenalty", 0);
                return {
                    badge: pen > 0 ? `Penalty: ${fmtINR(pen)}` : "₹0 Interest Penalty",
                    tone: pen > 0 ? "red" : "green",
                    headline: pen > 0 ? `Estimated Section 234B/234C interest is ${fmtINR(pen)} for delayed/short advance tax.` : "No advance-tax interest penalty triggered under these inputs.",
                    detail: "234C charges 1%/month on quarterly installment shortfalls; 234B charges 1%/month if total paid by 31 Mar < 90%.",
                    tip: "Use Challan 280 (ITNS 280) to settle shortfalls before month-end to stop interest ticking.",
                    row: pen > 0 ? 2 : 0
                };
            },
            "agriculture-income-tax-calculator": () => {
                const t = textNum("resTax", 0);
                const agri = num("inpAgri", 0);
                return {
                    badge: agri > 5000 ? "Partial Integration" : "Agri Exempt",
                    tone: agri > 5000 ? "amber" : "green",
                    headline: `Estimated net tax is ${fmtINR(t)} — agricultural income itself is exempt u/s 10(1) but can raise your slab rate.`,
                    detail: "Partial integration applies only if net agricultural income > ₹5,000 AND non-agri income exceeds basic exemption.",
                    tip: "Keep land/crop sale proofs and separate bank records if declaring significant agricultural income.",
                    row: 0
                };
            },
            "apy-calculator": () => {
                const age = num("ageInput", 25);
                const yrs = Math.max(0, 60 - age);
                return {
                    badge: `${yrs} Yrs to Age 60`,
                    tone: age <= 30 ? "green" : "blue",
                    headline: `Joining APY at age ${age} locks in guaranteed pension for life after age 60 (${yrs} yrs of contribution).`,
                    detail: "Income-tax payers (any ITR payer) are ineligible to open new APY accounts since Oct 2022.",
                    tip: "Earlier entry sharply lowers the monthly debit needed for ₹5,000/month guaranteed pension.",
                    row: 0
                };
            },
            "bonus-stripping-94-8": () => {
                const dis = textNum("resDisallowedLoss", 0);
                return {
                    badge: dis > 0 ? "Loss Disallowed u/s 94(8)" : "No Disallowance",
                    tone: dis > 0 ? "red" : "green",
                    headline: dis > 0 ? `${fmtINR(dis)} capital loss is disallowed and added to the cost of your bonus units.` : "Your purchase/sale window does not trigger Section 94(8) bonus-stripping loss disallowance.",
                    detail: "Applies when buying units within 3 months before record date and selling within 9 months after (applies to shares & MFs).",
                    tip: "Track bonus-unit cost basis carefully in your AIS/Schedule CG when you eventually sell.",
                    row: 0
                };
            },
            "buyback-vs-dividend-tax": () => {
                const dNet = textNum("divNet", 0);
                const bNet = textNum("bbNet", 0);
                const win = bNet >= dNet ? "Buyback" : "Dividend";
                return {
                    badge: `${win} Nets More`,
                    tone: "blue",
                    headline: `${win} leaves more post-tax cash (Buyback: ${fmtINR(bNet)} vs Dividend: ${fmtINR(dNet)}).`,
                    detail: "Post-Oct 2024 rules treat share buyback proceeds as deemed dividend taxed at your slab, with original buy cost as capital loss.",
                    tip: "Check whether you have future capital gains to offset any deemed buyback capital loss.",
                    row: 0
                };
            },
            "capital-gains-exemption-calculator": () => {
                const taxG = textNum("resTaxableGain", 0);
                return {
                    badge: taxG === 0 ? "Fully Exempt" : `${fmtCompact(taxG)} Taxable`,
                    tone: taxG === 0 ? "green" : "amber",
                    headline: taxG === 0 ? "Your reinvestment fully shelters the entire LTCG from tax." : `${fmtCompact(taxG)} remains taxable after applying the chosen exemption cap.`,
                    detail: "Key statutory caps: Sec 54EC bonds ₹50L/yr (5-yr lock-in); Sec 54/54F residential reinvestment capped at ₹10 Cr.",
                    tip: "Deposit unutilized funds into a Capital Gains Account Scheme (CGAS) before your ITR filing deadline.",
                    row: 0
                };
            },
            "capital-gains-indexation-calculator": () => {
                const sav = textNum("resSavings", 0);
                return {
                    badge: sav > 0 ? `Save ${fmtINR(sav)}` : "Compare Both Rules",
                    tone: "green",
                    headline: `Grandfathering comparison shows a net tax difference of ${fmtINR(sav)} between 12.5% flat vs 20% indexed LTCG.`,
                    detail: "For resident individuals/HUFs on land/buildings bought before 23 July 2024, you can pick the lower of the two tax methods.",
                    tip: "Keep original sale deed, stamp-duty receipts, and improvement invoices for tax verification.",
                    row: 0
                };
            },
            "crypto-tax-calculator": () => {
                const tax = textNum("resNetPayable", 0);
                const prof = textNum("resProfit", 0);
                return {
                    badge: prof < 0 ? "Loss Cannot Offset!" : "30% Flat VDA Tax",
                    tone: prof < 0 ? "red" : "amber",
                    headline: prof < 0 ? "Under Section 115BBH, crypto losses CANNOT offset profits from other coins or carry forward." : `Estimated net tax payable (after 1% TDS credit) is ${fmtINR(tax)}.`,
                    detail: "No deduction allowed for expenses other than exact cost of acquisition (flat 30% + 4% cess).",
                    tip: "Reconcile exchange 1% TDS entries (u/s 194S) against Form 26AS & AIS before filing Schedule VDA.",
                    row: 0
                };
            },
            "dividend-tax-calculator": () => {
                const t = textNum("resDivTax", 0);
                const div = num("inpDiv", 0);
                return {
                    badge: div > 10000 ? "10% TDS Triggered" : "Below TDS Limit",
                    tone: div > 10000 ? "amber" : "green",
                    headline: `Dividend tax at your slab rate is ${fmtINR(t)} (taxed identically in Old & New Regimes).`,
                    detail: "Companies deduct 10% TDS when annual dividend from a single company exceeds ₹10,000 (effective FY 2025-26).",
                    tip: "Interest expense up to 20% of dividend income is the only allowed deduction u/s 57.",
                    row: 0
                };
            },
            "epf-vs-vpf-vs-ppf": () => {
                const epf = textNum("epfMaturity", 0);
                const ppf = textNum("ppfMaturity", 0);
                return {
                    badge: epf >= ppf ? "EPF/VPF Leads Gross" : "PPF Leads",
                    tone: "blue",
                    headline: `Projected EPF: ${fmtCompact(epf)} vs PPF: ${fmtCompact(ppf)} — always check the ₹2.5L/yr tax-free cap.`,
                    detail: "Interest on employee EPF + VPF contributions above ₹2.5L/yr is taxed at your slab rate; PPF stays fully tax-free (EEE).",
                    tip: "Max PPF (₹1.5L/yr) first once combined EPF + VPF approaches ₹2.5L/yr if you are in the 30% bracket.",
                    row: 0
                };
            },
            "eps-calculator": () => {
                const pen = textNum("monthlyPensionVal", 0);
                const yrs = num("serviceYearsInput", 0);
                return {
                    badge: yrs >= 10 ? "Eligible for Pension" : "Below 10-Yr Minimum",
                    tone: yrs >= 10 ? "green" : "amber",
                    headline: yrs >= 10 ? `Estimated statutory EPS-95 monthly pension is ${fmtINR(pen)}/mo.` : "Less than 10 years of service qualifies for withdrawal benefit, not monthly pension.",
                    detail: "Standard EPS pensionable salary ceiling is ₹15,000/month (unless opted for higher wages under SC ruling).",
                    tip: "20+ years of EPS service adds a 2-year bonus to pensionable service in the statutory formula.",
                    row: 0
                };
            },
            "esop-dilution-calculator": () => {
                const net = textNum("netPayoutVal", 0);
                return {
                    badge: `Est. Payout: ${fmtCompact(net)}`,
                    tone: net > 0 ? "green" : "amber",
                    headline: `Projected net pre-tax exit payout after dilution and strike cost is ${fmtCompact(net)}.`,
                    detail: "Remember Indian ESOPs are taxed TWICE: perquisite tax on exercise (FMV − strike) + capital gains on final sale.",
                    tip: "Model a conservative 20%–40% further dilution across future funding rounds before relying on exit equity.",
                    row: 0
                };
            },
            "esop-perquisite-tax-calculator": () => {
                const tax = textNum("perquisiteTaxVal", 0);
                const cash = textNum("totalCashVal", 0);
                return {
                    badge: `Upfront Cash: ${fmtCompact(cash)}`,
                    tone: "amber",
                    headline: `Exercising triggers ${fmtINR(tax)} immediate perquisite tax — total cash needed is ${fmtINR(cash)}.`,
                    detail: "Perquisite = (FMV on exercise − Strike price) × Options, taxed as salary income (TDS deducted by employer).",
                    tip: "Check cash-flow carefully on unlisted startups — you pay real tax today on illiquid paper shares.",
                    row: 0
                };
            },
            "fo-tax-audit-turnover-calculator": () => {
                const to = textNum("turnoverVal", 0);
                const over = to > 100000000;
                return {
                    badge: over ? "Audit Required (>₹10 Cr)" : "Below ₹10 Cr Digital Cap",
                    tone: over ? "red" : "green",
                    headline: `F&O tax turnover is ${fmtCompact(to)} (absolute profit + absolute loss sum).`,
                    detail: "Since F&O trades settle digitally, tax audit limit is ₹10 Cr (watch 44AB(e) if showing loss & income > exemption).",
                    tip: "File ITR-3 (not ITR-1/ITR-4) to report F&O profits/losses and carry forward business losses for up to 8 years.",
                    row: over ? 2 : 0
                };
            },
            "foreign-tax-credit-form-67": () => {
                const ftc = textNum("ftcAllowedVal", 0);
                return {
                    badge: `FTC Allowed: ${fmtINR(ftc)}`,
                    tone: "blue",
                    headline: `Maximum eligible Foreign Tax Credit under DTAA is ${fmtINR(ftc)} (lower of foreign vs Indian tax on that income).`,
                    detail: "Excess foreign tax above Indian tax on the same income cannot be refunded or carried forward.",
                    tip: "File Form 67 online on or before your ITR due date along with foreign tax-paid proof / TRC.",
                    row: 0
                };
            },
            "freelance-gst-lut-export-tax": () => {
                const sav = textNum("resCapitalSaved", 0);
                return {
                    badge: `Cash Freed: ${fmtCompact(sav)}`,
                    tone: "green",
                    headline: `Filing an LUT saves ${fmtINR(sav)} in upfront 18% IGST working capital on zero-rated exports.`,
                    detail: "Mandatory to receive foreign currency payments (FIRC/e-FIRA) and file LUT every financial year before invoicing.",
                    tip: "Also verify Section 44ADA eligibility — combining 44ADA + GST LUT is the cleanest export-freelancer setup.",
                    row: 0
                };
            },
            "gift-tax-sec-56-2-x": () => {
                const tax = textNum("resTaxPayable", 0);
                const tGift = textNum("resTotalGiftVal", 0);
                const over = tGift > 50000;
                return {
                    badge: over ? "Exceeds ₹50K Exemption" : "Tax-Free (≤₹50K)",
                    tone: over ? "amber" : "green",
                    headline: over ? `Non-relative gifts total ${fmtINR(tGift)} (>₹50,000) — the ENTIRE amount is taxable (${fmtINR(tax)}).` : `Total gifts (${fmtINR(tGift)}) stay within the ₹50,000/yr tax-free threshold.`,
                    detail: "Gifts from specified relatives or on the occasion of marriage are 100% exempt regardless of amount.",
                    tip: "Keep a simple gift deed & bank transfer trail for high-value gifts from parents/relatives.",
                    row: over ? 2 : 0
                };
            },
            "gst": () => {
                const r = num("rateSelect", 18);
                const row = r <= 5 ? 0 : r <= 18 ? 1 : 2;
                return {
                    badge: `${r}% GST Slab`,
                    tone: "blue",
                    headline: `For intra-state supply, ${r}% splits evenly into ${(r / 2).toFixed(1)}% CGST + ${(r / 2).toFixed(1)}% SGST.`,
                    detail: "For inter-state sales, charge the full rate as IGST on your tax invoice.",
                    tip: "Verify HSN/SAC code rate before raising invoices to avoid short-charging or ITC mismatch notices.",
                    row
                };
            },
            "gst-composition-scheme-calculator": () => {
                const tax = textNum("resTotalTax", 0);
                const to = num("turnoverInput", 0);
                return {
                    badge: to > 15000000 ? "Above ₹1.5 Cr Limit" : "Composition Eligible",
                    tone: to > 15000000 ? "red" : "green",
                    headline: `Estimated flat composition tax is ${fmtINR(tax)} (remember: NO Input Tax Credit & no inter-state outward sales).`,
                    detail: "Rates: 1% traders/manufacturers · 5% restaurants · 6% eligible services (₹50L cap).",
                    tip: "If your customers are mostly B2B businesses wanting GST input credit, regular GST is usually better.",
                    row: to > 15000000 ? 2 : 0
                };
            },
            "gst-late-fee-calculator": () => {
                const pay = textNum("resTotalPayable", 0);
                return {
                    badge: pay > 0 ? `Due: ${fmtINR(pay)}` : "No Late Fee",
                    tone: pay > 0 ? "red" : "green",
                    headline: `Total estimated late fee + interest payable is ${fmtINR(pay)}.`,
                    detail: "Late returns also attract 18% p.a. interest on net cash tax liability (paid via Electronic Cash Ledger).",
                    tip: "File even Nil returns on time — capped daily fees add up fast across months.",
                    row: pay > 0 ? 2 : 0
                };
            },
            "huf-tax-savings-calculator": () => {
                const sav = textNum("resSaved", 0);
                return {
                    badge: sav > 0 ? `HUF Saves ${fmtINR(sav)}/yr` : "No Extra Saving",
                    tone: sav > 0 ? "green" : "blue",
                    headline: sav > 0 ? `Splitting qualifying ancestral/gift income into an HUF saves ~${fmtINR(sav)}/year.` : "Current income split produces minimal incremental HUF tax benefit.",
                    detail: "HUF gets its own separate PAN, basic exemption slab, and deductions — never route salary or personal fees into HUF.",
                    tip: "Maintain clean separate bank accounts and books; Section 64 clubbing hits assets transferred without consideration.",
                    row: 0
                };
            },
            "inflation-adjusted-salary-calculator": () => {
                const sf = textNum("shortfallDisp", 0);
                return {
                    badge: sf > 0 ? "Real Pay Eroding" : "Beats Inflation",
                    tone: sf > 0 ? "amber" : "green",
                    headline: sf > 0 ? `Your projected raise falls ${fmtCompact(sf)}/yr short of keeping pace with entered inflation.` : "Your expected annual raise keeps pace with or beats inflation.",
                    detail: "Lifestyle and medical inflation in Indian metros often runs 1%–2% higher than headline CPI.",
                    tip: "Compare annual increment % directly against inflation before celebrating nominal CTC jumps.",
                    row: 0
                };
            },
            "new-old-tax-breakeven": () => {
                const sal = textNum("salaryDisplay", 0);
                const sav = textNum("winnerSaving", 0);
                const row = sal <= 1275000 ? 0 : sal <= 2000000 ? 1 : 2;
                return {
                    badge: `Gap: ${fmtINR(sav)}`,
                    tone: "blue",
                    headline: `At ${fmtCompact(sal)} gross income, the winning tax regime saves ${fmtINR(sav)}/year.`,
                    detail: "Under FY 2026-27 New Regime, salaried income up to ₹12.75L pays ₹0 tax without needing deductions.",
                    tip: "Remember Employer NPS u/s 80CCD(2) works in BOTH regimes — check if your HR supports it.",
                    row
                };
            },
            "notice-period-buyout-tax-calculator": () => {
                const net = textNum("resNetCost", 0);
                return {
                    badge: `Net Cost: ${fmtINR(net)}`,
                    tone: "amber",
                    headline: `True out-of-pocket notice buyout cost (after tax on any new-employer reimbursement) is ${fmtINR(net)}.`,
                    detail: "When a new employer reimburses your buyout, that payout is taxed as salary — ask them to gross it up.",
                    tip: "Check whether unpaid leave encashment offsets part of your buyout on the F&F settlement.",
                    row: 0
                };
            },
            "post-tax-fd-returns": () => {
                const eff = textPct("effectiveRateValue", 0);
                const real = eff - 6;
                const row = real >= 0 ? 0 : real >= -0.7 ? 1 : 2;
                return {
                    badge: `${eff.toFixed(2)}% Post-Tax`,
                    tone: real >= 0 ? "green" : "amber",
                    headline: `Net post-tax return is ${eff.toFixed(2)}% p.a. (${real >= 0 ? "+" : ""}${real.toFixed(2)}% vs 6% inflation).`,
                    detail: "FD interest is accrued and taxed every financial year at your slab rate — even on cumulative FDs.",
                    tip: "In the 20%–30% tax bracket, compare post-tax yield against Arbitrage Funds for 1–3 yr parking.",
                    row
                };
            },
            "salary-arrears-tax-relief-calculator": () => {
                const rel = textNum("resRelief", 0);
                return {
                    badge: rel > 0 ? `Relief: ${fmtINR(rel)}` : "No 89(1) Relief",
                    tone: rel > 0 ? "green" : "blue",
                    headline: rel > 0 ? `Section 89(1) saves ${fmtINR(rel)} on your salary/pension arrears.` : "Taxing arrears in the current year doesn't increase tax vs past years — no relief needed.",
                    detail: "You must submit Form 10E electronically on the e-filing portal BEFORE submitting your ITR.",
                    tip: "Missing Form 10E is the #1 reason CPC automatically disallows Section 89(1) relief.",
                    row: 0
                };
            },
            "scss-calculator": () => {
                const inv = num("investmentInput", 0);
                const over = inv > 3000000;
                return {
                    badge: over ? "Exceeds ₹30L Cap" : "Quarterly Income",
                    tone: over ? "red" : "green",
                    headline: over ? `Individual SCSS deposits are capped at ₹30,00,000 (excess ${fmtINR(inv - 3000000)} ineligible).` : `Generates sovereign-backed quarterly interest payouts (taxed at slab rate).`,
                    detail: "Senior citizens (60+) enjoy ₹1,00,000/yr TDS threshold on bank/PO interest (effective FY 2025-26).",
                    tip: "Form 15H prevents TDS deduction if total taxable income stays below the tax-free limit.",
                    row: 0
                };
            },
            "sec-54b-agricultural-land": () => {
                const ts = textNum("resTaxSaved", 0);
                return {
                    badge: `Tax Saved: ${fmtINR(ts)}`,
                    tone: "green",
                    headline: `Reinvesting in agricultural land saves ${fmtINR(ts)} under Section 54B.`,
                    detail: "Original land must be used for agricultural purposes for 2 years before sale; new land must be bought within 2 years.",
                    tip: "Keep cultivation records and revenue extracts (7/12, Khasra/Khatauni) ready as proof.",
                    row: 0
                };
            },
            "sec-54ec-capital-gain-bonds-tax": () => {
                const bond = num("bondInvestment", 0);
                const over = bond > 5000000;
                return {
                    badge: over ? "₹50L Cap Exceeded" : "5-Yr Bond Lock-In",
                    tone: over ? "red" : "blue",
                    headline: over ? `Section 54EC bonds cap at ₹50,00,000 per FY — ${fmtINR(bond - 5000000)} does not qualify.` : `Bonds (REC/PFC/IRFC/NHAI) must be purchased within 6 months of sale transfer date.`,
                    detail: "Interest on 54EC bonds (~5.25% typical) is fully taxable annually at your income slab rate.",
                    tip: "In the 30% bracket, compare post-tax bond wealth vs simply paying LTCG and investing the balance.",
                    row: 0
                };
            },
            "sec-54f-capital-gain-exemption": () => {
                const ts = textNum("resTaxSaved", 0);
                return {
                    badge: `Tax Saved: ${fmtINR(ts)}`,
                    tone: "green",
                    headline: `Proportional exemption saves ${fmtINR(ts)} — requires reinvesting NET SALE PROCEEDS (not just capital gain).`,
                    detail: "Assessee must not own more than 1 other residential house on transfer date; reinvestment capped at ₹10 Cr.",
                    tip: "Selling or buying another residential property too soon can trigger exemption clawback.",
                    row: 0
                };
            },
            "sec-80dd-dependent-tax": () => {
                const ts = textNum("resTaxSaved", 0);
                return {
                    badge: `Tax Saved: ${fmtINR(ts)}`,
                    tone: "green",
                    headline: `Flat statutory deduction saves ${fmtINR(ts)} regardless of actual medical bills (Old Regime only).`,
                    detail: "₹75,000 for 40%–79% disability; ₹1,25,000 for severe disability (≥80%).",
                    tip: "Keep valid Form 10-IA medical certificate handy before filing your ITR.",
                    row: 0
                };
            },
            "sec-80ddb-critical-illness": () => {
                const ts = textNum("resTaxSaved", 0);
                return {
                    badge: `Tax Saved: ${fmtINR(ts)}`,
                    tone: "green",
                    headline: `Net claimable deduction saves ${fmtINR(ts)} after subtracting insurance reimbursement (Old Regime only).`,
                    detail: "Statutory limit: ₹40,000 (<60 yrs) or ₹1,00,000 (senior citizens 60+) for notified ailments.",
                    tip: "Obtain specialist prescription per Rule 11DD and retain itemized hospital receipts.",
                    row: 0
                };
            },
            "sec-80e-education-loan": () => {
                const ts = textNum("resTaxSaved", 0);
                const yr = num("repaymentYear", 1);
                return {
                    badge: yr <= 8 ? `Year ${yr} of 8 Eligible` : "Past 8-Yr Window",
                    tone: yr <= 8 ? "green" : "red",
                    headline: yr <= 8 ? `No upper cap on interest — est. saving ${fmtINR(ts)} (Old Tax Regime only).` : "Section 80E applies only for the first 8 assessment years of repayment.",
                    detail: "Only the interest component qualifies — principal repayment gets ₹0 deduction under 80E.",
                    tip: "Always compare total tax against the FY 2026-27 New Regime before choosing Old Regime.",
                    row: yr <= 8 ? 1 : 0
                };
            },
            "sec-80eea-home-loan": () => {
                const ts = textNum("resTotalTaxSaved", 0);
                return {
                    badge: ts > 0 ? `Saves ${fmtINR(ts)}` : "Check Eligibility",
                    tone: ts > 0 ? "green" : "amber",
                    headline: `Estimated combined housing-interest tax saving is ${fmtINR(ts)} (Old Regime only).`,
                    detail: "Historic Section 80EEA applies ONLY to loans sanctioned between 1 Apr 2019 and 31 Mar 2022 (stamp value ≤₹45L).",
                    tip: "Loans sanctioned after 31 Mar 2022 still get up to ₹2L u/s 24(b) under the Old Regime.",
                    row: 0
                };
            },
            "sec-80eeb-electric-vehicle": () => {
                const ts = textNum("resTaxSaved", 0);
                return {
                    badge: ts > 0 ? `Saves ${fmtINR(ts)}` : "Check Sanction Date",
                    tone: ts > 0 ? "green" : "amber",
                    headline: `Estimated EV loan interest deduction saves ${fmtINR(ts)} (Old Regime only).`,
                    detail: "Eligible ONLY if the EV loan was sanctioned between 1 Apr 2019 and 31 Mar 2023 (up to ₹1.5L/yr).",
                    tip: "Confirm sanction letter date before claiming — CPC flags post-March 2023 loans.",
                    row: 0
                };
            },
            "sec-80eeb-ev-loan-tax-deduction": () => {
                const ts = textNum("resTaxSaved", 0);
                return {
                    badge: ts > 0 ? `Saves ${fmtINR(ts)}` : "Check Sanction Date",
                    tone: ts > 0 ? "green" : "amber",
                    headline: `Estimated EV loan interest saving is ${fmtINR(ts)} (Old Regime only).`,
                    detail: "Applies strictly to EV loans sanctioned between 1 Apr 2019 and 31 Mar 2023 (cap ₹1.5L interest/yr).",
                    tip: "If your loan is newer, compare total fuel savings via the EV vs Petrol calculator instead.",
                    row: 0
                };
            },
            "sec-80gga-scientific-donation": () => {
                const mode = val("paymentMode");
                const amt = num("donationAmount", 0);
                const bad = /cash/i.test(mode) && amt > 2000;
                return {
                    badge: bad ? "Cash > ₹2K Disallowed" : "100% Eligible Mode",
                    tone: bad ? "red" : "green",
                    headline: bad ? "Cash donations over ₹2,000 receive ₹0 deduction under Section 80GGA." : "Eligible 100% deduction for approved scientific/rural research donations (Old Regime only).",
                    detail: "Not allowed if you have income from business or profession.",
                    tip: "Retain official Form 10BE / stamped receipt with PAN of the approved institution.",
                    row: bad ? 2 : 0
                };
            },
            "section-54-54f-calculator": () => {
                const ts = textNum("taxSavedVal", 0);
                const req = textNum("fullReinvestRequirementVal", 0);
                return {
                    badge: `Tax Saved: ${fmtINR(ts)}`,
                    tone: "green",
                    headline: `Full exemption requires reinvesting ${fmtCompact(req)} within statutory timelines (max ₹10 Cr cap).`,
                    detail: "Sec 54 applies to selling a residential house (reinvest capital gain); Sec 54F applies to other LTCG assets (reinvest net sale).",
                    tip: "Park uninvested cash in CGAS before your ITR due date if construction isn't complete.",
                    row: 0
                };
            },
            "section-54ec-bond-calculator": () => {
                const bond = num("bondInvestInput", 0);
                const over = bond > 5000000;
                return {
                    badge: over ? "Cap: ₹50L Max" : "Compare Opportunity Cost",
                    tone: over ? "red" : "blue",
                    headline: over ? `Only ₹50L qualifies for 54EC exemption (${fmtINR(bond - 5000000)} excess ineligible).` : "Compare 5-yr locked taxable 54EC bonds against paying LTCG and investing in higher-growth assets.",
                    detail: "Bonds must be bought within 6 months of sale transfer date (5-year lock-in).",
                    tip: "Over 5 years, equity compounding often beats locked ~5.25% taxable bonds — check the net wealth lines above.",
                    row: 0
                };
            },
            "section-87a-rebate": () => {
                const inc = num("grossIncome", 0);
                const isSal = val("empType87") !== "self-employed";
                const zeroLimit = isSal ? 1275000 : 1200000;
                const row = inc <= zeroLimit ? 0 : 1;
                return {
                    badge: inc <= zeroLimit ? "Zero-Tax 87A Zone" : "Above 87A Threshold",
                    tone: inc <= zeroLimit ? "green" : "amber",
                    headline: inc <= zeroLimit ? `Income stays within the FY 2026-27 Section 87A zero-tax limit (${fmtCompact(zeroLimit)}).` : `Marginal relief ensures extra tax just above ${fmtCompact(zeroLimit)} never exceeds your extra income.`,
                    detail: "Section 87A rebate applies ONLY to normal slab income — NOT special-rate LTCG (12.5%) or STCG (20%) gains.",
                    tip: "Watch the cliff carefully if receiving bonuses or side-income above ₹12.75L.",
                    row
                };
            },
            "ssy": () => {
                // Note: #monthlyInput on /ssy/ is actually Yearly Investment (₹), max 150000
                const ann = num("monthlyInput", 50000);
                const over = ann > 150000;
                return {
                    badge: over ? "Above ₹1.5L/yr Cap" : `EEE · ${fmtINR(150000 - ann)} Left`,
                    tone: over ? "red" : "green",
                    headline: over ? `Annual deposit (${fmtINR(ann)}) exceeds the ₹1,50,000/yr SSY statutory cap.` : `${fmtINR(ann)}/yr stays within the ₹1.5L SSY limit — sovereign EEE tax-free corpus matures 21 years from opening (deposits for 15 yrs).`,
                    detail: "Up to 50% balance can be withdrawn for the girl child's higher education after age 18.",
                    tip: "Deposit by the 5th of each month (or early April lump sum) to maximize interest earned.",
                    row: 0
                };
            },
            "surcharge-marginal-relief-calculator": () => {
                const inc = num("netIncome", 0);
                const row = inc <= 10000000 ? 0 : inc <= 20000000 ? 1 : inc <= 50000000 ? 2 : 3;
                return {
                    badge: inc <= 5000000 ? "No Surcharge" : `Surcharge Tier #${row + 1}`,
                    tone: inc <= 5000000 ? "green" : "amber",
                    headline: inc <= 5000000 ? "Taxable income ≤ ₹50L attracts 0% surcharge." : "New Regime caps surcharge at 25% (>₹2 Cr) vs 37% (>₹5 Cr) in Old Regime.",
                    detail: "Marginal relief protects earners sitting just above ₹50L, ₹1 Cr, ₹2 Cr, or ₹5 Cr cliffs.",
                    tip: "Note: equity LTCG/STCG surcharge is capped at 15% under both regimes.",
                    row
                };
            },
            "tcs-calculator": () => {
                const tcs = textNum("tcsCard", 0);
                return {
                    badge: tcs > 0 ? `TCS: ${fmtINR(tcs)}` : "Below TCS Threshold",
                    tone: tcs > 0 ? "amber" : "green",
                    headline: tcs > 0 ? `TCS is NOT an extra tax — claim the full ${fmtINR(tcs)} credit in Form 26AS / ITR.` : "Amount sits within the statutory TCS-free threshold for this category.",
                    detail: "Remember LRS foreign remittances and overseas tour packages carry specific annual thresholds.",
                    tip: "Verify your PAN is linked and check Form 26AS before filing to recover every rupee of TCS.",
                    row: tcs > 0 ? 1 : 0
                };
            },
            "tds-calculator": () => {
                const tds = textNum("tdsCard", 0);
                return {
                    badge: tds > 0 ? `TDS: ${fmtINR(tds)}` : "No TDS Triggered",
                    tone: tds > 0 ? "amber" : "green",
                    headline: tds > 0 ? `Deduct ${fmtINR(tds)} TDS and deposit by the 7th of the following month (30 April for March).` : "Payment sits below the threshold limit where TDS applies.",
                    detail: "Missing or inoperative PAN triggers higher TDS (typically 20%) under Section 206AA.",
                    tip: "Match quarterly TDS returns (24Q/26Q) carefully to avoid late-filing fees u/s 234E.",
                    row: tds > 0 ? 1 : 0
                };
            },
            "tds-late-payment-penalty-calculator": () => {
                const pay = textNum("resTotalPayable", 0);
                return {
                    badge: pay > 0 ? `Total Due: ${fmtINR(pay)}` : "On Time",
                    tone: pay > 0 ? "red" : "green",
                    headline: pay > 0 ? `Total dues including late interest/fees come to ${fmtINR(pay)}.` : "Zero TDS late interest or penalty triggered.",
                    detail: "Interest: 1%/mo for late deduction, 1.5%/mo for late deposit (part month counts as full month) + ₹200/day u/s 234E.",
                    tip: "Always pay deducted TDS by the 7th of the next month — even 1 day late counts as a full month.",
                    row: pay > 0 ? 2 : 0
                };
            },
            "tds-on-fd-calculator": () => {
                const tds = textNum("tdsDeductedVal", 0);
                return {
                    badge: tds > 0 ? `TDS: ${fmtINR(tds)}` : "No TDS Deducted",
                    tone: tds > 0 ? "amber" : "green",
                    headline: tds > 0 ? `Bank deducts ${fmtINR(tds)} TDS — verify it appears in Form 26AS & AIS.` : "FD interest stays within threshold (or protected by valid Form 15G/15H).",
                    detail: "Section 194A limit: ₹50,000/yr (<60) / ₹1,00,000/yr (senior citizens) effective FY 2025-26.",
                    tip: "Zero TDS does NOT mean tax-free — report all FD interest on your ITR.",
                    row: tds > 0 ? 1 : 0
                };
            },
            "tds-on-property-sale-calculator": () => {
                const tds = textNum("resTdsAmount", 0);
                return {
                    badge: tds > 0 ? `1% TDS: ${fmtINR(tds)}` : "Below ₹50L Cap",
                    tone: tds > 0 ? "amber" : "green",
                    headline: tds > 0 ? `Buyer must deduct ${fmtINR(tds)} (1% u/s 194-IA) on the HIGHER of sale price or stamp duty value.` : "No 194-IA TDS required when both sale consideration and stamp duty value are below ₹50L.",
                    detail: "File Form 26QB within 30 days from the end of the month of deduction (no TAN needed).",
                    tip: "Issue Form 16B to the seller promptly so they can claim tax credit seamlessly.",
                    row: tds > 0 ? 1 : 0
                };
            },
            "tds-on-rent-calculator": () => {
                const rent = num("monthlyRent", 0);
                const tds = textNum("resTDS", 0);
                return {
                    badge: rent > 50000 ? `2% TDS: ${fmtINR(tds)}` : "Below ₹50K/mo",
                    tone: rent > 50000 ? "amber" : "green",
                    headline: rent > 50000 ? `Monthly rent > ₹50,000 triggers ${fmtINR(tds)} TDS u/s 194-IB (deducted once a year in March/move-out).` : "No 194-IB TDS required for individuals/HUFs when monthly rent ≤ ₹50,000.",
                    detail: "File Form 26QC within 30 days of month-end (no TAN required); higher rate if landlord PAN is missing.",
                    tip: "Give Form 16C to your landlord after filing Form 26QC.",
                    row: rent > 50000 ? 1 : 0
                };
            },
            "tds-on-salary-calculator": () => {
                const mo = textNum("resMonthlyTDS", 0);
                return {
                    badge: `Est. TDS: ${fmtINR(mo)}/mo`,
                    tone: mo > 0 ? "blue" : "green",
                    headline: mo > 0 ? `Employer deducts roughly ${fmtINR(mo)}/month across remaining paychecks.` : "Zero monthly salary TDS expected under your declared income & regime.",
                    detail: "Submit accurate investment proofs (if Old Regime) before your company's January cutoff to prevent steep Feb–Mar spikes.",
                    tip: "Always disclose previous-employer income (Form 12B) when switching jobs mid-year.",
                    row: 0
                };
            },
            "trust-tax-calculator": () => {
                const pct = textPct("resPct", 0);
                const ok = pct >= 85;
                return {
                    badge: ok ? `Applied ${pct.toFixed(1)}% (≥85%)` : `Shortfall: ${(85 - pct).toFixed(1)}%`,
                    tone: ok ? "green" : "amber",
                    headline: ok ? `Trust meets the 85% charitable application rule — income stays exempt u/s 11.` : `Application (${pct.toFixed(1)}%) sits below 85% — shortfall is taxable unless Form 9A/10 is filed on time.`,
                    detail: "Up to 15% of gross receipts can be accumulated freely without Form 10.",
                    tip: "Submit Form 9A or Form 10 at least 2 months prior to the ITR filing due date to avoid losing exemption.",
                    row: ok ? 0 : 2
                };
            }
        };
        if (OPT_C[slug]) return OPT_C[slug];

        // ---- NEXT-TIER HIGH-TRAFFIC EXPANSION (32 tools) ----
        const OPT_D = {
            "car-loan": () => {
                const price = num("priceInput", 0);
                const down = num("downInput", 0);
                const y = Math.max(1, num("yearsInput", 5));
                const dpPct = price > 0 ? (down / price) * 100 : 0;
                const row = dpPct >= 20 && y <= 4 ? 0 : y <= 5 ? 1 : 2;
                return {
                    badge: dpPct >= 20 && y <= 4 ? "Follows 20/4/10 Rule" : y > 5 ? "Long Tenure Warning" : "Check Down Payment",
                    tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                    headline: `Down payment is ${dpPct.toFixed(0)}% on a ${y}-yr loan — cars lose ~15%–20% value in Year 1.`,
                    detail: "Golden rule: ≥20% down payment, ≤4-yr tenure, and EMI + running costs ≤10% of gross monthly pay.",
                    tip: "Avoid stretching to 7 years just to trim EMI — total interest balloons while resale falls fast.",
                    row
                };
            },
            "home-affordability": () => {
                const dti = textPct("dtiDisp", 0);
                const row = dti <= 35 ? 0 : dti <= 45 ? 1 : 2;
                return {
                    badge: `EMI Ratio: ${dti.toFixed(0)}%`,
                    tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                    headline: `This estimate assumes ${dti.toFixed(1)}% of monthly income goes toward total loan EMIs.`,
                    detail: "Budget an extra 10%–12% beyond property price for stamp duty, registration, interiors, and moving costs.",
                    tip: "Leave room for floating-rate hikes (+1%) and ongoing SIPs so you don't become house-poor.",
                    row
                };
            },
            "lumpsum": () => {
                const y = Math.max(1, num("yearsInput", 10));
                const r = num("rateInput", 12);
                const p = num("principalInput", 0);
                const plus1 = p * Math.pow(1 + (r + 1) / 100, y);
                const base = p * Math.pow(1 + r / 100, y);
                const row = y < 3 ? 0 : y <= 7 ? 1 : 2;
                return {
                    badge: y < 3 ? "Short (<3 Yrs)" : y <= 7 ? "Medium (3–7 Yrs)" : "Long-Term (7+ Yrs)",
                    tone: row === 0 ? "amber" : row === 1 ? "blue" : "green",
                    headline: `A +1% return lift adds ${fmtCompact(Math.max(0, plus1 - base))} over ${y} years.`,
                    detail: y < 5 ? "Deploying a large equity lump sum for <5 yrs carries timing risk — consider STP over 6–12 months." : "Longer horizons let compounding dominate entry-timing risk.",
                    tip: "Check real purchasing power after ~6% inflation and LTCG tax (12.5% above ₹1.25L/yr equity gain).",
                    row
                };
            },
            "nps": () => {
                const yrs = Math.max(1, num("retirementAge", 60) - num("currentAge", 30));
                const r = num("returnInput", 10);
                const row = r >= 10 ? 0 : r >= 8.5 ? 1 : 2;
                return {
                    badge: `${yrs} Yrs to Age ${num("retirementAge", 60)}`,
                    tone: "blue",
                    headline: `At ${r}% assumed return, your NPS mix aligns with a ${r >= 10 ? "higher-equity (growth)" : r >= 8.5 ? "moderate balanced" : "conservative"} allocation.`,
                    detail: "At maturity, up to 60% lump sum is tax-free while at least 40% buys a taxable annuity pension.",
                    tip: "Employer NPS u/s 80CCD(2) (up to 14% of Basic) works under the FY 2026-27 New Tax Regime too.",
                    row
                };
            },
            "ctc-to-in-hand": () => {
                const ctc = num("ctcInput", 0);
                const ann = textNum("annualResult", 0);
                const pct = ctc > 0 ? (ann / ctc) * 100 : 0;
                const row = pct >= 80 ? 0 : pct >= 70 ? 1 : 2;
                return {
                    badge: `${pct.toFixed(1)}% Cash Take-Home`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: `You take home ${pct.toFixed(1)}% of CTC annually (${fmtCompact(Math.max(0, ctc - ann))}/yr locked in tax, PF, or non-cash perks).`,
                    detail: "Separate guaranteed fixed monthly cash from variable bonus, employer PF, gratuity, and ESOPs.",
                    tip: "Compare offers on net fixed monthly cash + employer PF, not headline CTC alone.",
                    row
                };
            },
            "capital-gains-tax": () => {
                const at = val("assetType");
                const row = /equity|mf/i.test(at) ? 0 : /property|real|land|gold/i.test(at) ? 1 : 2;
                return {
                    badge: "Post-Budget Rules",
                    tone: "blue",
                    headline: `Verify holding period & exact purchase date — listed equity (>12 mo) enjoys ₹1.25L/yr LTCG exemption at 12.5%.`,
                    detail: "Listed equity STCG is 20%; other long-term assets generally attract 12.5% LTCG (pre-23 Jul 2024 property gets grandfathering option).",
                    tip: "Remember Section 87A rebate does NOT cancel special-rate LTCG (12.5%) or STCG (20%) tax.",
                    row
                };
            },
            "term-insurance-calculator": () => {
                const gap = textNum("r_coverGap", 0);
                const inc = Math.max(1, num("annualIncome", 1));
                const need = textNum("recCoverAmt", 0);
                const mult = need / inc;
                const row = gap <= 0 ? 0 : gap > need * 0.4 ? 2 : 1;
                return {
                    badge: gap <= 0 ? "Adequately Covered" : `Gap: ${fmtCompact(gap)}`,
                    tone: gap <= 0 ? "green" : row === 2 ? "red" : "amber",
                    headline: gap > 0 ? `Your family needs ${fmtCompact(gap)} more pure term cover (~${mult.toFixed(1)}× annual income total).` : "Existing cover meets your calculated income-replacement and liability target.",
                    detail: "Employer group life cover ends the day you switch jobs — rely mainly on personal pure term insurance.",
                    tip: "Pick a simple level pure term plan till age 60–65 instead of return-of-premium or ULIP combos.",
                    row
                };
            },
            "20-4-10-car-affordability-calculator": () => {
                const cap = num("capPctInput", 10);
                const row = cap <= 10 ? 2 : 1;
                return {
                    badge: cap <= 10 ? "Strict 20/4/10 Cap" : `Stretched (${cap}%)`,
                    tone: cap <= 10 ? "green" : "amber",
                    headline: `All three guardrails keep car EMI + fuel + insurance capped at ${cap}% of monthly income.`,
                    detail: "Aim for ≥20% down payment so depreciation never pushes loan balance above resale value.",
                    tip: "Compare the final car budget against your core SIP & emergency-fund goals before upgrading.",
                    row
                };
            },
            "50-30-20-rule": () => {
                const savPct = textPct("savingsPctLabel", 20);
                const row = savPct >= 25 ? 0 : savPct >= 15 ? 1 : 2;
                return {
                    badge: `${savPct.toFixed(0)}% Savings Rate`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: `Targeting ${savPct.toFixed(0)}% savings puts you on a ${row === 0 ? "strong wealth-building" : row === 1 ? "steady balanced" : "tight — review fixed costs"} trajectory.`,
                    detail: "Automate SIPs on salary day ('pay yourself first') before discretionary spending begins.",
                    tip: "In high-rent metros, even temporarily bending Needs to 55% works if Savings stays ≥20%.",
                    row
                };
            },
            "retirement": () => {
                const need = Math.max(1, textNum("corpusNeededDisp", 1));
                const proj = textNum("totalSavingsDisp", 0);
                const pct = (proj / need) * 100;
                const row = pct >= 100 ? 0 : pct >= 75 ? 1 : 2;
                return {
                    badge: `${pct.toFixed(0)}% Funded`,
                    tone: row === 0 ? "green" : row === 1 ? "amber" : "red",
                    headline: proj >= need ? `Projected corpus exceeds target by ${fmtCompact(proj - need)}.` : `Projected shortfall of ${fmtCompact(need - proj)} (${pct.toFixed(0)}% funded).`,
                    detail: "Even a 10% annual SIP step-up or 2–3 extra working years dramatically closes retirement gaps.",
                    tip: "Factor separate health insurance / medical buffer because healthcare inflates faster than general CPI.",
                    row
                };
            },
            "early-retirement": () => {
                const yrs = Math.max(1, num("retireAgeInput", 45) - num("ageInput", 30));
                const row = yrs >= 15 ? 0 : yrs >= 8 ? 1 : 2;
                return {
                    badge: `${yrs} Yrs to Retire`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: `Targeting early retirement in ${yrs} years requires keeping a strong savings rate and realistic SWR.`,
                    detail: "In India, stress-test 3.0%–3.5% safe withdrawal rates (28×–33× annual expenses) instead of 4%.",
                    tip: "Keep 2–3 years of expenses in liquid/debt funds at retirement to survive early market drops.",
                    row
                };
            },
            "solar-rooftop-calculator": () => {
                const pb = textNum("paybackDisplay", 0);
                const row = pb > 0 && pb <= 5 ? 0 : pb <= 7 ? 1 : 2;
                return {
                    badge: pb > 0 ? `Payback ~${pb.toFixed(1)} Yrs` : "Check Roof Sizing",
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: pb > 0 ? `System recovers net cost in ~${pb.toFixed(1)} years — leaving ~18–20 years of low-cost power.` : "Verify sanctioned load and net-metering rules with your local DISCOM.",
                    detail: "Check PM Surya Ghar Muft Bijli Yojana subsidy eligibility for residential rooftop installations.",
                    tip: "Compare actual daytime power use + net-metering export tariff before oversizing the array.",
                    row
                };
            },
            "ev-vs-petrol": () => {
                const km = num("monthlyKmInput", 1000);
                const row = km >= 1200 ? 0 : km >= 700 ? 1 : 2;
                return {
                    badge: `${km.toLocaleString("en-IN")} km / mo`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: km >= 1200 ? "High monthly usage maximizes EV fuel savings and shortens payback significantly." : km < 600 ? "Low monthly driving stretches EV payback past 6–8 years — check total price premium." : "Moderate usage — home charging access is the biggest swing factor in real-world savings.",
                    detail: "Factor realistic charging tariffs (home vs public DC fast charger) and Year 6–8 battery warranty.",
                    tip: "Don't forget lower routine EV servicing costs and state EV road-tax waivers where active.",
                    row
                };
            },
            "loan-prepayment": () => {
                const sav = textNum("interestSavedDisp", 0);
                const row = sav >= 200000 ? 0 : sav > 0 ? 1 : 2;
                return {
                    badge: `Interest Saved: ${fmtCompact(sav)}`,
                    tone: sav > 0 ? "green" : "blue",
                    headline: `This prepayment saves ${fmtCompact(sav)} in lifetime interest while shrinking your remaining tenure.`,
                    detail: "Early-tenure prepayments (Years 1–7) save far more because most of your EMI is interest early on.",
                    tip: "Compare loan APR vs expected post-tax SIP return before emptying long-term investments to prepay.",
                    row
                };
            },
            "rental-yield": () => {
                const gy = textPct("grossYieldDisp", 0);
                const ny = textPct("netYieldDisp", 0);
                const row = gy >= 4.5 ? 1 : gy >= 2.5 ? 0 : 2;
                return {
                    badge: `${gy.toFixed(2)}% Gross · ${ny.toFixed(2)}% Net`,
                    tone: ny >= 4 ? "green" : ny >= 2.5 ? "blue" : "amber",
                    headline: `After maintenance & property tax, net rental yield drops to ${ny.toFixed(2)}% p.a.`,
                    detail: "Indian residential gross yields typically range 2.5%–4% — long-term capital appreciation drives total return.",
                    tip: "Compare net yield + expected appreciation against a debt/equity portfolio before buying purely for rent.",
                    row
                };
            },
            "nsc-calculator": () => {
                const r = num("rateInput", 7.7);
                const real30 = r * 0.7 - 6;
                const row = real30 >= 0 ? 0 : r * 0.8 >= 6 ? 1 : 2;
                return {
                    badge: `${r.toFixed(1)}% Sovereign 5-Yr`,
                    tone: row === 0 ? "green" : "amber",
                    headline: `NSC interest compounds yearly (reinvested Years 1–4 qualify for 80C in Old Regime) and is taxed at slab.`,
                    detail: "Lock-in is 5 years with no premature closure except under specified conditions.",
                    tip: "Compare post-tax yield against PPF or bank tax-saver FDs if you're in the 20%–30% tax bracket.",
                    row
                };
            },
            "kvp-calculator": () => {
                const r = num("rateInput", 7.5);
                const yrs = textNum("yearsValue", 9.6);
                const row = r * 0.7 >= 6 ? 0 : r * 0.8 >= 6 ? 1 : 2;
                return {
                    badge: `Doubles in ~${yrs.toFixed(1)} Yrs`,
                    tone: "blue",
                    headline: `At ${r.toFixed(2)}% p.a., KVP doubles your lump sum in roughly ${yrs.toFixed(1)} years (interest taxable at slab).`,
                    detail: "No Section 80C deduction applies; minimum lock-in is 2.5 years (30 months).",
                    tip: "Confirm current quarterly Ministry of Finance notification before purchasing.",
                    row
                };
            },
            "pomis-calculator": () => {
                const r = num("rateInput", 7.4);
                const row = r * 0.7 >= 6 ? 0 : r * 0.8 >= 6 ? 1 : 2;
                return {
                    badge: "Monthly Cash Payout",
                    tone: "blue",
                    headline: `Generates steady monthly sovereign-backed income at ${r.toFixed(2)}% p.a. (interest taxable at slab).`,
                    detail: "Account caps: ₹9 Lakh single account · ₹15 Lakh joint account (5-year tenure).",
                    tip: "Senior citizens should compare SCSS first (typically higher interest rate & ₹30L cap).",
                    row
                };
            },
            "fixed-vs-floating-rate": () => {
                const sav = textNum("savingsDisplay", 0);
                const row = sav > 0 ? 0 : 1;
                return {
                    badge: `Cost Gap: ${fmtCompact(sav)}`,
                    tone: "blue",
                    headline: `Net interest difference between fixed and floating paths is ${fmtCompact(sav)} over the tenure.`,
                    detail: "Floating-rate retail home loans typically carry zero prepayment penalty — fixed loans often charge 2%–4%.",
                    tip: "Stress-test +1% to +1.5% floating rate hikes before assuming floating always stays cheaper.",
                    row
                };
            },
            "flat-vs-reducing-rate": () => {
                const fl = num("flatRateInput", 10);
                const approxEff = fl * 1.85;
                return {
                    badge: `Flat ${fl}% ≈ ${approxEff.toFixed(1)}% Eff.`,
                    tone: "amber",
                    headline: `A ${fl}% flat interest rate costs roughly ~${approxEff.toFixed(1)}% p.a. on a true reducing-balance basis.`,
                    detail: "Flat rates keep charging interest on the original principal even after you've repaid half the loan.",
                    tip: "Always insist on the lender's KFS (Key Facts Statement) showing true APR before signing.",
                    row: 1
                };
            },
            "salary-hike": () => {
                const h = num("hikeInput", 0);
                const row = h >= 15 ? 0 : h >= 8 ? 1 : 2;
                return {
                    badge: `+${h.toFixed(1)}% Nominal Hike`,
                    tone: h >= 10 ? "green" : h >= 6 ? "blue" : "amber",
                    headline: `After ~6% inflation, a ${h.toFixed(1)}% raise equals roughly ${h >= 6 ? "+" : ""}${(h - 6).toFixed(1)}% real purchasing-power growth.`,
                    detail: "Check whether crossing a tax slab or surcharge cliff reduces your net monthly gain.",
                    tip: "Channel at least 50% of any net monthly raise directly into a Step-Up SIP before lifestyle creep starts.",
                    row
                };
            },
            "leave-encashment-calculator": () => {
                const tax = textNum("taxableAmountVal", 0);
                const ex = textNum("exemptAmountVal", 0);
                return {
                    badge: tax === 0 ? "100% Tax-Exempt" : `${fmtCompact(tax)} Taxable`,
                    tone: tax === 0 ? "green" : "amber",
                    headline: `Exempt leave encashment is ${fmtINR(ex)} (non-govt retirement lifetime limit: ₹25,00,000).`,
                    detail: "Encashment taken *while still employed* is fully taxable as salary (except limited relief u/s 89(1)).",
                    tip: "The ₹25L exemption applies cumulatively across all employers at retirement/resignation.",
                    row: 0
                };
            },
            "fnf-full-and-final-settlement-calculator": () => {
                const rec = textNum("recVal", 0);
                return {
                    badge: `Est. F&F: ${fmtCompact(rec)}`,
                    tone: rec >= 0 ? "green" : "red",
                    headline: rec >= 0 ? `Projected net Full & Final payout is ${fmtINR(rec)} (check notice recovery & TDS lines).` : `Projected shortfall of ${fmtINR(Math.abs(rec))} payable to employer due to notice-period recovery.`,
                    detail: "Always verify pending earned leave days, pro-rated bonus, gratuity (if 5+ yrs), and loan deductions.",
                    tip: "Save your final payslip, Form 16, and relieving letter cleanly for your next employer's Form 12B.",
                    row: 0
                };
            },
            "bonus-calculator": () => {
                const net = textNum("netBonusResult", 0);
                const tax = textNum("taxBonusMobile", 0);
                return {
                    badge: `Net Bonus: ${fmtCompact(net)}`,
                    tone: "blue",
                    headline: `Roughly ${fmtINR(tax)} is deducted at your marginal slab rate — leaving ${fmtINR(net)} in hand.`,
                    detail: "Bonuses are taxed in the month paid, so a one-off payout can momentarily push your TDS spike higher.",
                    tip: "Plan your bonus intentionally: clear high-interest debt, fill emergency fund, then invest surplus.",
                    row: 0
                };
            },
            "esi-calculator": () => {
                const gross = num("grossInput", 0);
                const lim = checked("pwdCheck") ? 25000 : 21000;
                const elig = gross <= lim;
                return {
                    badge: elig ? "ESI Eligible" : `Above ₹${(lim / 1000).toFixed(0)}K Cap`,
                    tone: elig ? "green" : "amber",
                    headline: elig ? `Gross monthly wage (≤₹${lim.toLocaleString("en-IN")}) qualifies for ESI (0.75% employee + 3.25% employer).` : `Exceeds ₹${lim.toLocaleString("en-IN")}/mo ESI ceiling — verify employer private health insurance.`,
                    detail: "If your wage crosses ₹21K mid-contribution period, ESI continues till the end of that 6-month cycle.",
                    tip: "Remember ESI contributions cover medical care for the employee and eligible dependents.",
                    row: elig ? 0 : 2
                };
            },
            "professional-tax-calculator": () => {
                const ann = textNum("resAnnual", 0);
                return {
                    badge: `₹${Math.round(ann).toLocaleString("en-IN")} / yr`,
                    tone: ann <= 2500 ? "blue" : "amber",
                    headline: `Annual Professional Tax is ${fmtINR(ann)} (constitutional state ceiling: ₹2,500/year).`,
                    detail: "States like Delhi, Haryana, UP, and Rajasthan currently levy ₹0 Professional Tax.",
                    tip: "Separately deductible u/s 16(iii) ONLY under the Old Tax Regime.",
                    row: 0
                };
            },
            "credit-card-minimum-due": () => {
                const mo = textNum("payoffMonthsVal", 0);
                const ti = textNum("totalInterestPaidVal", 0);
                return {
                    badge: mo > 24 ? `Debt Trap (${Math.round(mo)} Mo)` : `${Math.round(mo)} Mo Payoff`,
                    tone: mo > 24 ? "red" : "amber",
                    headline: `Paying only minimum due drags payoff to ~${Math.round(mo)} months and costs ${fmtCompact(ti)} in interest.`,
                    detail: "Revolving card APR typically hits 36%–42% p.a. — plus GST on interest — and eliminates your interest-free grace period.",
                    tip: "Always pay Total Amount Due (100%) every month; if stuck, convert to a lower-rate personal loan.",
                    row: 2
                };
            },
            "credit-card-interest": () => {
                const intr = textNum("interestAmtDisp", 0);
                const r = num("rateInput", 3.5);
                return {
                    badge: `~${(r * 12).toFixed(0)}% Annualized APR`,
                    tone: "red",
                    headline: `Carrying this balance incurs ${fmtINR(intr)} in finance charges (before 18% GST on interest).`,
                    detail: "Any partial payment loses your entire interest-free period — even fresh purchases attract daily interest immediately.",
                    tip: "Stop putting new swipes on a revolving card until the balance returns cleanly to ₹0.",
                    row: 2
                };
            },
            "car-lease-vs-buy": () => {
                const v = (document.getElementById("verdictDesc")?.textContent || "").toLowerCase();
                const row = v.includes("lease") ? 0 : v.includes("close") ? 1 : 2;
                return {
                    badge: row === 0 ? "Lease Favored" : row === 1 ? "Close Call" : "Buy Favored",
                    tone: row === 0 ? "green" : row === 1 ? "amber" : "blue",
                    headline: "Check post-tax cash outflow, end-of-lease residual buyout, and how long you plan to keep the car.",
                    detail: "Leasing typically shines for 30%-slab salaried/business users upgrading every 3–4 years; buying wins over 6–8+ years.",
                    tip: "Watch mileage caps and excess wear-and-tear clauses before signing a corporate lease.",
                    row
                };
            },
            "crorepati-calculator": () => {
                const yrs = num("yearsInput", 15);
                const r = num("returnInput", 12);
                const sip = num("sipInput", 0);
                const row = yrs >= 15 ? 0 : yrs >= 10 ? 1 : 2;
                return {
                    badge: `Target Horizon: ${yrs} Yrs`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: `Remember ₹1 Crore in ${yrs} years equals ~${fmtCompact(10000000 / Math.pow(1.06, yrs))} in today's purchasing power (at 6% inflation).`,
                    detail: `At ${r}% p.a., ${fmtINR(sip)}/mo compounds powerfully once returns overtake total contributions around year 8–10.`,
                    tip: "Add a 10% annual step-up to hit your inflation-adjusted target years sooner.",
                    row
                };
            },
            "child-education-planner": () => {
                const yrs = Math.max(1, num("targetAge", 18) - num("currentAge", 5));
                const inf = num("inflationRate", 8);
                const row = yrs >= 10 ? 0 : yrs >= 5 ? 1 : 2;
                return {
                    badge: `${yrs} Yrs Left · ${inf}% Inf.`,
                    tone: row === 0 ? "green" : row === 1 ? "blue" : "amber",
                    headline: `Higher education inflates at ${inf}%/yr — shift gradually toward safer debt 2–3 years before college fees start.`,
                    detail: "Avoid keeping 100% in equity inside the final 3 years before admission deadlines.",
                    tip: "Compare dedicated equity SIPs vs Sukanya Samriddhi (girl child) or hybrid funds based on exact horizon.",
                    row
                };
            },
            "stp-calculator": () => {
                const ex = textNum("extraWealthVal", 0);
                const row = ex >= 0 ? 0 : 1;
                return {
                    badge: ex >= 0 ? `STP Gain: +${fmtCompact(ex)}` : "Timing Sensitive",
                    tone: ex >= 0 ? "green" : "blue",
                    headline: `Systematic Transfer Plan helps park cash in liquid/debt funds while staggering equity entry smoothly.`,
                    detail: "Each monthly STP transfer out of a debt fund counts as a redemption — factor short-term slab tax on debt gains.",
                    tip: "6 to 12 monthly STP tranches strike a solid balance between reducing crash risk and avoiding idle cash drag.",
                    row
                };
            }
        };
        if (OPT_D[slug]) return OPT_D[slug];

        return null;
    }

    function getSlug() {
        return window.location.pathname.replace(/^\/+|\/+$/g, "").toLowerCase();
    }

    function toneClasses(tone) {
        if (tone === "green") return { box: "bg-emerald-50 border-emerald-200 text-slate-800", pill: "bg-emerald-600 text-white" };
        if (tone === "amber") return { box: "bg-amber-50 border-amber-200 text-slate-800", pill: "bg-amber-600 text-white" };
        if (tone === "red") return { box: "bg-rose-50 border-rose-200 text-slate-800", pill: "bg-rose-600 text-white" };
        return { box: "bg-blue-50 border-blue-200 text-slate-800", pill: "bg-blue-600 text-white" };
    }

    function findAnchorCard() {
        return document.getElementById("resultCard") ||
            document.getElementById("copySummaryBtn")?.closest(".card-shadow, .rounded-2xl") ||
            document.getElementById("insightsBox")?.parentElement;
    }

    function highlightTableRow(rowIdx) {
        const sec = document.getElementById("how-to-use-read");
        if (!sec) return;
        sec.querySelectorAll("tbody tr").forEach(tr => {
            tr.classList.remove("arth-active-bench-row");
            tr.querySelectorAll(".arth-bench-badge").forEach(b => b.remove());
        });
        if (rowIdx === null || rowIdx === undefined || rowIdx < 0) return;
        const rows = sec.querySelectorAll("tbody tr");
        const target = rows[rowIdx];
        if (!target) return;
        target.classList.add("arth-active-bench-row");
        const firstTd = target.querySelector("td");
        if (firstTd) {
            const b = document.createElement("span");
            b.className = "arth-bench-badge";
            b.textContent = "Your Zone";
            firstTd.appendChild(b);
        }
    }

    function render() {
        const slug = getSlug();
        const fn = resolveRule(slug);
        if (!fn) return;
        const res = fn();
        if (!res) return;

        const card = findAnchorCard();
        if (!card) return;
        const tc = toneClasses(res.tone);

        let box = document.getElementById("arthLiveInterpretation");
        if (!box) {
            box = document.createElement("div");
            box.id = "arthLiveInterpretation";
            box.setAttribute("aria-live", "polite");
            const ins = document.getElementById("insightsBox") || document.getElementById("insightBox") || document.getElementById("arthProCharts");
            if (ins && ins.parentElement === card) card.insertBefore(box, ins);
            else {
                const actionBar = document.getElementById("copySummaryBtn")?.closest(".no-print");
                if (actionBar && actionBar.parentElement === card) card.insertBefore(box, actionBar);
                else card.appendChild(box);
            }
        }
        box.dataset.tone = res.tone;
        box.className = `rounded-xl border p-4 my-4 text-xs sm:text-sm leading-relaxed ${tc.box}`;
        box.innerHTML = `
            <div class="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <span class="text-[10px] font-extrabold uppercase tracking-wider text-slate-600">What This Answer Means For You</span>
                <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[10px] font-bold ${tc.pill}">${esc(res.badge)}</span>
            </div>
            <p class="font-bold text-slate-900">${esc(res.headline)}</p>
            <p class="text-slate-700 mt-1 text-xs">${esc(res.detail)}</p>
            <p class="text-slate-600 mt-1.5 pt-1.5 border-t border-slate-300/40 text-xs"><strong>Next Move:</strong> ${esc(res.tip)}</p>`;

        highlightTableRow(res.row);
    }

    let timer = null;
    function schedule() {
        clearTimeout(timer);
        timer = setTimeout(render, 80);
    }

    function boot() {
        if (!resolveRule(getSlug())) return;
        render();
        setTimeout(render, 350);
        const root = document.querySelector("#calculator, main") || document.body;
        root.addEventListener("input", schedule, true);
        root.addEventListener("change", schedule, true);
        root.addEventListener("click", (e) => {
            if (e.target && e.target.closest && e.target.closest("button, [data-preset]")) {
                schedule();
            }
        }, true);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", boot);
    } else {
        boot();
    }
})();
