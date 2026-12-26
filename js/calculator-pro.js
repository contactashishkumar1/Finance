/**
 * ArthCalculator.in - Pro Visualization, CSV Export & Shareable Scenario Engine
 * File Asset Location: /js/calculator-pro.js
 */
(function () {
    const CHART_CDN = "https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js";
    let chartLibPromise = null;
    let pendingConfig = null;
    let lastSeriesData = null;
    let donutInstance = null;
    let seriesInstance = null;

    function loadChartJs() {
        if (window.Chart) return Promise.resolve(window.Chart);
        if (chartLibPromise) return chartLibPromise;
        chartLibPromise = new Promise((resolve, reject) => {
            const s = document.createElement("script");
            s.src = CHART_CDN;
            s.async = true;
            s.onload = () => resolve(window.Chart);
            s.onerror = (e) => {
                chartLibPromise = null;
                reject(e);
            };
            document.head.appendChild(s);
        });
        return chartLibPromise;
    }

    function formatInrCompact(val) {
        const num = Number(val) || 0;
        const abs = Math.abs(num);
        const sign = num < 0 ? "-" : "";
        if (abs >= 10000000) return sign + "₹" + (abs / 10000000).toFixed(2) + " Cr";
        if (abs >= 100000) return sign + "₹" + (abs / 100000).toFixed(2) + " L";
        if (abs >= 1000) return sign + "₹" + (abs / 1000).toFixed(1) + "K";
        return sign + "₹" + Math.round(abs).toLocaleString("en-IN");
    }

    function formatInrFull(val) {
        const num = Math.round(Number(val) || 0);
        return (num < 0 ? "-₹" : "₹") + Math.abs(num).toLocaleString("en-IN");
    }

    function findResultCard() {
        const byId = document.getElementById("resultCard");
        if (byId) return byId;
        const copyBtn = document.getElementById("copySummaryBtn");
        if (copyBtn) {
            return copyBtn.closest(".card-shadow") || copyBtn.closest("div.bg-white") || copyBtn.parentElement;
        }
        return null;
    }

    function ensureChartContainer(hasSeries) {
        const card = findResultCard();
        if (!card) return null;

        let wrap = document.getElementById("arthProCharts");
        if (!wrap) {
            wrap = document.createElement("div");
            wrap.id = "arthProCharts";
            wrap.className = "mb-8 no-print";
            wrap.innerHTML = `
                <div id="arthProChartGrid" class="grid grid-cols-1 ${hasSeries ? "md:grid-cols-2" : ""} gap-4">
                    <div id="arthProDonutBox" class="bg-slate-50/70 border border-slate-100 rounded-xl p-4 hidden">
                        <h4 id="arthProDonutTitle" class="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 text-center"></h4>
                        <div class="relative h-52 w-full">
                            <canvas id="arthProDonutCanvas"></canvas>
                        </div>
                    </div>
                    <div id="arthProSeriesBox" class="bg-slate-50/70 border border-slate-100 rounded-xl p-4 hidden">
                        <h4 id="arthProSeriesTitle" class="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-3 text-center"></h4>
                        <div class="relative h-52 w-full">
                            <canvas id="arthProSeriesCanvas"></canvas>
                        </div>
                    </div>
                </div>`;

            const insertBeforeEl =
                card.querySelector("#tableSection") ||
                card.querySelector("#breakdownContainer") ||
                card.querySelector("#slabTableContainer") ||
                card.querySelector("table")?.closest("div.overflow-hidden, div.table-container, div") ||
                card.querySelector("#insightsBox") ||
                card.querySelector(".no-print");

            if (insertBeforeEl && insertBeforeEl.parentElement === card) {
                card.insertBefore(wrap, insertBeforeEl);
            } else if (insertBeforeEl && card.contains(insertBeforeEl)) {
                let topChild = insertBeforeEl;
                while (topChild.parentElement && topChild.parentElement !== card) {
                    topChild = topChild.parentElement;
                }
                card.insertBefore(wrap, topChild);
            } else {
                card.appendChild(wrap);
            }
        } else {
            const grid = document.getElementById("arthProChartGrid");
            if (grid) {
                grid.className = `grid grid-cols-1 ${hasSeries ? "md:grid-cols-2" : ""} gap-4`;
            }
        }
        return wrap;
    }

    function getChartPalette() {
        const isDark = document.documentElement.classList.contains("dark");
        return {
            isDark,
            borderColor: isDark ? "#171b24" : "#ffffff",
            legendColor: isDark ? "#a8b0be" : "#475569",
            tickColor: isDark ? "#8b94a5" : "#64748b",
            gridColor: isDark ? "rgba(255, 255, 255, 0.07)" : "#e2e8f0"
        };
    }

    function applyCharts(cfg) {
        if (!window.Chart || !cfg) return;
        const pal = getChartPalette();
        const hasDonut = cfg.donut && Array.isArray(cfg.donut.values) && cfg.donut.values.some(v => Number(v) > 0);
        const hasSeries = cfg.series && Array.isArray(cfg.series.labels) && cfg.series.labels.length > 0;
        if (!hasDonut && !hasSeries) return;

        ensureChartContainer(hasDonut && hasSeries);
        const donutBox = document.getElementById("arthProDonutBox");
        const seriesBox = document.getElementById("arthProSeriesBox");

        if (hasDonut && donutBox) {
            donutBox.classList.remove("hidden");
            const titleEl = document.getElementById("arthProDonutTitle");
            if (titleEl) titleEl.textContent = cfg.donut.title || "Breakdown";
            const ctx = document.getElementById("arthProDonutCanvas").getContext("2d");
            const cleanVals = cfg.donut.values.map(v => Math.max(0, Math.round(Number(v) || 0)));
            const colors = cfg.donut.colors || ["#3b82f6", "#10b981", "#f59e0b", "#ef4444"];

            if (donutInstance) {
                donutInstance.data.labels = cfg.donut.labels;
                donutInstance.data.datasets[0].data = cleanVals;
                donutInstance.data.datasets[0].backgroundColor = colors;
                donutInstance.data.datasets[0].borderColor = pal.borderColor;
                donutInstance.options.plugins.legend.labels.color = pal.legendColor;
                donutInstance.update("none");
            } else {
                donutInstance = new window.Chart(ctx, {
                    type: "doughnut",
                    data: {
                        labels: cfg.donut.labels,
                        datasets: [{
                            data: cleanVals,
                            backgroundColor: colors,
                            borderWidth: 2,
                            borderColor: pal.borderColor,
                            hoverOffset: 4
                        }]
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        cutout: "66%",
                        plugins: {
                            legend: {
                                position: "bottom",
                                labels: {
                                    boxWidth: 10,
                                    boxHeight: 10,
                                    padding: 12,
                                    font: { family: "Inter, sans-serif", size: 11, weight: "600" },
                                    color: pal.legendColor
                                }
                            },
                            tooltip: {
                                callbacks: {
                                    label: (context) => {
                                        const val = context.raw || 0;
                                        const total = context.dataset.data.reduce((a, b) => a + b, 0) || 1;
                                        const pct = ((val / total) * 100).toFixed(1);
                                        return ` ${context.label}: ${formatInrFull(val)} (${pct}%)`;
                                    }
                                }
                            }
                        }
                    }
                });
            }
        } else if (donutBox) {
            donutBox.classList.add("hidden");
        }

        if (hasSeries && seriesBox) {
            seriesBox.classList.remove("hidden");
            const titleEl = document.getElementById("arthProSeriesTitle");
            if (titleEl) titleEl.textContent = cfg.series.title || "Projection";
            const ctx = document.getElementById("arthProSeriesCanvas").getContext("2d");
            const datasets = cfg.series.datasets.map(ds => ({
                label: ds.label,
                data: ds.data.map(v => Math.round(Number(v) || 0)),
                backgroundColor: ds.color || "#3b82f6",
                borderColor: ds.color || "#3b82f6",
                borderRadius: cfg.series.stacked ? 3 : 4,
                maxBarThickness: 28
            }));
            const stacked = cfg.series.stacked !== false;

            if (seriesInstance) {
                seriesInstance.data.labels = cfg.series.labels;
                seriesInstance.data.datasets = datasets;
                seriesInstance.options.scales.x.stacked = stacked;
                seriesInstance.options.scales.x.ticks.color = pal.tickColor;
                seriesInstance.options.scales.y.stacked = stacked;
                seriesInstance.options.scales.y.ticks.color = pal.tickColor;
                seriesInstance.options.scales.y.grid.color = pal.gridColor;
                seriesInstance.options.plugins.legend.labels.color = pal.legendColor;
                seriesInstance.update("none");
            } else {
                seriesInstance = new window.Chart(ctx, {
                    type: "bar",
                    data: {
                        labels: cfg.series.labels,
                        datasets: datasets
                    },
                    options: {
                        responsive: true,
                        maintainAspectRatio: false,
                        interaction: { mode: "index", intersect: false },
                        scales: {
                            x: {
                                stacked: stacked,
                                grid: { display: false },
                                ticks: {
                                    maxTicksLimit: 8,
                                    font: { family: "Inter, sans-serif", size: 10 },
                                    color: pal.tickColor
                                }
                            },
                            y: {
                                stacked: stacked,
                                border: { display: false },
                                grid: { color: pal.gridColor },
                                ticks: {
                                    maxTicksLimit: 5,
                                    font: { family: "Inter, sans-serif", size: 10 },
                                    color: pal.tickColor,
                                    callback: (val) => formatInrCompact(val)
                                }
                            }
                        },
                        plugins: {
                            legend: {
                                position: "bottom",
                                labels: {
                                    boxWidth: 10,
                                    boxHeight: 10,
                                    padding: 12,
                                    font: { family: "Inter, sans-serif", size: 11, weight: "600" },
                                    color: pal.legendColor
                                }
                            },
                            tooltip: {
                                callbacks: {
                                    label: (context) => ` ${context.dataset.label}: ${formatInrFull(context.raw)}`
                                }
                            }
                        }
                    }
                });
            }
        } else if (seriesBox) {
            seriesBox.classList.add("hidden");
        }
    }

    function escapeCsvCell(text) {
        const s = String(text ?? "").replace(/\s+/g, " ").trim();
        if (/[",\n]/.test(s)) {
            return '"' + s.replace(/"/g, '""') + '"';
        }
        return s;
    }

    function downloadCsvFile(filename, rows) {
        const csvContent = "\uFEFF" + rows.map(r => r.map(escapeCsvCell).join(",")).join("\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(() => URL.revokeObjectURL(url), 1000);
    }

    function exportBestCsv() {
        const slug = (window.location.pathname.replace(/^\/+|\/+$/g, "") || "arthcalculator").replace(/[^a-z0-9-_]+/gi, "-");
        const card = findResultCard();
        const table = (card && card.querySelector("table")) || document.querySelector("main table");

        if (table && table.querySelectorAll("tbody tr").length > 0) {
            const rows = [];
            table.querySelectorAll("tr").forEach(tr => {
                const cells = Array.from(tr.querySelectorAll("th, td")).map(td => td.innerText);
                if (cells.length > 0 && cells.some(c => c.trim())) rows.push(cells);
            });
            if (rows.length > 0) {
                downloadCsvFile(`${slug}-schedule.csv`, rows);
                return;
            }
        }

        if (lastSeriesData && Array.isArray(lastSeriesData.labels) && lastSeriesData.labels.length > 0) {
            const headers = ["Period", ...lastSeriesData.datasets.map(ds => ds.label)];
            const rows = [headers];
            lastSeriesData.labels.forEach((lbl, idx) => {
                rows.push([lbl, ...lastSeriesData.datasets.map(ds => Math.round(Number(ds.data[idx]) || 0))]);
            });
            downloadCsvFile(`${slug}-projection.csv`, rows);
        }
    }

    function getStateFields() {
        const container = document.querySelector("#calculator, main") || document.body;
        return Array.from(
            container.querySelectorAll('input:not([type="range"]):not([type="button"]):not([type="submit"]):not([type="reset"]):not([type="hidden"]), select')
        ).filter(el => el.id && el.offsetParent !== null);
    }

    function serializeUrlState() {
        const url = new URL(window.location.href);
        url.search = "";
        const fields = getStateFields();
        fields.forEach(el => {
            if (el.type === "checkbox" || el.type === "radio") {
                url.searchParams.set(el.id, el.checked ? "1" : "0");
            } else if (el.value !== "") {
                url.searchParams.set(el.id, el.value);
            }
        });
        return url.toString();
    }

    function restoreUrlState() {
        const params = new URLSearchParams(window.location.search);
        if ([...params.keys()].length === 0) return false;

        let changed = false;
        params.forEach((val, key) => {
            const el = document.getElementById(key);
            if (!el || el.tagName === "SCRIPT") return;
            if (el.type === "checkbox" || el.type === "radio") {
                el.checked = val === "1" || val === "true";
            } else {
                el.value = val;
            }
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
            changed = true;
        });

        if (changed) {
            const calcBtn = document.getElementById("calcBtn") || document.getElementById("calculateBtn") || document.getElementById("btnCalculate");
            if (calcBtn) setTimeout(() => calcBtn.click(), 0);
        }
        return changed;
    }

    function getSlugKey() {
        return (window.location.pathname.replace(/^\/+|\/+$/g, "") || "home").replace(/[^a-z0-9-_]+/gi, "-");
    }

    function getToolTitle() {
        const h1 = document.querySelector("h1");
        return (h1 ? h1.innerText : document.title.split("|")[0]).replace(/\s+/g, " ").trim();
    }

    function getPrimarySummaryText() {
        const card = findResultCard();
        if (!card) return "";
        const el = card.querySelector("[data-copy-primary], #primaryVal, #maturityValue, #mainTaxDisplay, #monthlyEmiVal, #emiValDisp, #netProfitDisp, #cagrValue, #resNetSavings, #resTotal, .text-4xl, .text-3xl");
        if (!el) return "";
        const val = (el.innerText || "").replace(/\s+/g, " ").trim();
        return val && val.length <= 45 ? val : "";
    }

    function collectStateMap() {
        const out = {};
        getStateFields().forEach(el => {
            if (el.type === "checkbox" || el.type === "radio") {
                out[el.id] = el.checked ? "1" : "0";
            } else if (el.value !== "") {
                out[el.id] = el.value;
            }
        });
        return out;
    }

    function applyStateMap(map) {
        if (!map) return;
        Object.keys(map).forEach(id => {
            const el = document.getElementById(id);
            if (!el) return;
            if (el.type === "checkbox" || el.type === "radio") {
                el.checked = map[id] === "1" || map[id] === "true";
            } else {
                el.value = String(map[id]);
            }
            el.dispatchEvent(new Event("input", { bubbles: true }));
            el.dispatchEvent(new Event("change", { bubbles: true }));
        });
        const calcBtn = document.getElementById("calcBtn") || document.getElementById("calculateBtn") || document.getElementById("btnCalculate");
        if (calcBtn) setTimeout(() => calcBtn.click(), 0);
    }

    function savedKey() {
        return `arth_calc_saved_${getSlugKey()}`;
    }

    function loadSavedScenarios() {
        try {
            const parsed = JSON.parse(localStorage.getItem(savedKey()) || "[]");
            return Array.isArray(parsed) ? parsed : [];
        } catch (_) {
            return [];
        }
    }

    function writeSavedScenarios(list) {
        try {
            localStorage.setItem(savedKey(), JSON.stringify(list.slice(0, 5)));
        } catch (_) {}
    }

    function showProToast(msg) {
        if (window.ArthUI && typeof window.ArthUI.toast === "function") {
            window.ArthUI.toast(msg, "success");
            return;
        }
        const existing = document.getElementById("arthProToast");
        if (existing) existing.remove();
        const t = document.createElement("div");
        t.id = "arthProToast";
        t.className = "fixed bottom-5 right-5 z-[110] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg";
        t.textContent = msg;
        document.body.appendChild(t);
        setTimeout(() => t.remove(), 2200);
    }

    function renderSavedDrawer(bar) {
        const list = loadSavedScenarios();
        let drawer = document.getElementById("arthProSavedDrawer");
        if (list.length === 0) {
            if (drawer) drawer.classList.add("hidden");
            return;
        }
        if (!drawer) {
            drawer = document.createElement("div");
            drawer.id = "arthProSavedDrawer";
            drawer.className = "mt-3 pt-3 border-t border-slate-200/80 space-y-2 no-print";
            bar.insertAdjacentElement("afterend", drawer);
        }
        drawer.classList.remove("hidden");
        drawer.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                <span>Saved Scenarios (${list.length}/5)</span>
                <button type="button" id="arthProClearSavedBtn" class="text-[11px] font-semibold text-rose-600 hover:underline normal-case cursor-pointer">Clear all</button>
            </div>
            <div class="space-y-1.5">
                ${list.map((it, idx) => `
                    <div class="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs">
                        <div class="min-w-0">
                            <div class="font-bold text-slate-800 truncate">${String(it.label || "Scenario").replace(/[<>&"]/g, "")}</div>
                            <div class="text-slate-600 truncate">${String(it.summary || "").replace(/[<>&"]/g, "")}</div>
                        </div>
                        <div class="flex items-center gap-1.5 shrink-0">
                            <button type="button" data-pro-load="${idx}" class="px-2 py-1 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 cursor-pointer">Load</button>
                            <button type="button" data-pro-del="${idx}" aria-label="Delete saved scenario" class="px-1.5 py-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-rose-600 cursor-pointer">&times;</button>
                        </div>
                    </div>`).join("")}
            </div>`;
        const clr = drawer.querySelector("#arthProClearSavedBtn");
        if (clr) {
            clr.addEventListener("click", () => {
                writeSavedScenarios([]);
                renderSavedDrawer(bar);
            });
        }
        drawer.querySelectorAll("[data-pro-load]").forEach(btn => {
            btn.addEventListener("click", () => {
                const it = loadSavedScenarios()[Number(btn.getAttribute("data-pro-load"))];
                if (it && it.values) {
                    applyStateMap(it.values);
                    showProToast("Scenario loaded");
                }
            });
        });
        drawer.querySelectorAll("[data-pro-del]").forEach(btn => {
            btn.addEventListener("click", () => {
                const curr = loadSavedScenarios();
                curr.splice(Number(btn.getAttribute("data-pro-del")), 1);
                writeSavedScenarios(curr);
                renderSavedDrawer(bar);
            });
        });
    }

    function enhanceActionBar() {
        const copyBtn = document.getElementById("copySummaryBtn");
        if (!copyBtn) return;
        const bar = copyBtn.closest(".no-print") || copyBtn.parentElement;
        if (!bar) return;

        const card = findResultCard();
        const hasTable = Boolean((card && card.querySelector("table")) || document.querySelector("main table"));
        if ((hasTable || lastSeriesData) && !document.getElementById("arthProCsvBtn")) {
            const csvBtn = document.createElement("button");
            csvBtn.type = "button";
            csvBtn.id = "arthProCsvBtn";
            csvBtn.className = "flex-1 min-w-[96px] inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer";
            csvBtn.innerHTML = `
                <svg class="w-3.5 h-3.5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"></path></svg>
                <span>Export CSV</span>`;
            csvBtn.addEventListener("click", exportBestCsv);
            const shareExisting = document.getElementById("arthProShareBtn");
            if (shareExisting) bar.insertBefore(csvBtn, shareExisting);
            else bar.appendChild(csvBtn);
        }

        if (bar.dataset.arthProEnhanced === "1") return;
        bar.dataset.arthProEnhanced = "1";
        bar.classList.add("flex-wrap", "gap-2");

        const shareBtn = document.createElement("button");
        shareBtn.type = "button";
        shareBtn.id = "arthProShareBtn";
        shareBtn.className = "flex-1 min-w-[96px] inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-xl border border-blue-200 transition-colors cursor-pointer";
        shareBtn.innerHTML = `
            <svg class="w-3.5 h-3.5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"></path></svg>
            <span id="arthProShareText">Share Link</span>`;
        shareBtn.addEventListener("click", async () => {
            const shareUrl = serializeUrlState();
            try {
                window.history.replaceState({}, "", shareUrl);
            } catch (e) {}
            try {
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    await navigator.clipboard.writeText(shareUrl);
                } else {
                    const ta = document.createElement("textarea");
                    ta.value = shareUrl;
                    ta.style.position = "fixed";
                    ta.style.left = "-9999px";
                    document.body.appendChild(ta);
                    ta.select();
                    document.execCommand("copy");
                    document.body.removeChild(ta);
                }
                const txt = document.getElementById("arthProShareText");
                if (txt) {
                    const orig = txt.textContent;
                    txt.textContent = "✓ Link Copied!";
                    setTimeout(() => { txt.textContent = orig; }, 2000);
                }
            } catch (err) {
                console.error("Share copy failed:", err);
            }
        });
        bar.appendChild(shareBtn);

        // WhatsApp Share (matches Decision Makers UX)
        const waBtn = document.createElement("button");
        waBtn.type = "button";
        waBtn.id = "arthProWaBtn";
        waBtn.className = "flex-1 min-w-[96px] inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 text-xs font-semibold rounded-xl border border-emerald-200 transition-colors cursor-pointer";
        waBtn.innerHTML = `<span>WhatsApp</span>`;
        waBtn.title = "Share this calculation on WhatsApp";
        waBtn.addEventListener("click", () => {
            const shareUrl = serializeUrlState();
            const summary = getPrimarySummaryText();
            const text = `${getToolTitle()}${summary ? `\nResult: ${summary}` : ""}\n\nOpen with my numbers:\n${shareUrl}`;
            window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
        });
        bar.appendChild(waBtn);

        // Save Scenario (compare up to 5)
        const saveBtn = document.createElement("button");
        saveBtn.type = "button";
        saveBtn.id = "arthProSaveBtn";
        saveBtn.className = "flex-1 min-w-[96px] inline-flex items-center justify-center gap-1.5 py-2 px-3 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-xl border border-slate-200 transition-colors cursor-pointer";
        saveBtn.innerHTML = `<span>Save</span>`;
        saveBtn.title = "Save and compare up to 5 scenarios";
        saveBtn.addEventListener("click", () => {
            const curr = loadSavedScenarios();
            const maxNum = curr.reduce((m, it) => {
                const match = /^Scenario (\d+)\b/.exec(it && it.label || "");
                return match ? Math.max(m, Number(match[1])) : m;
            }, 0);
            const summary = getPrimarySummaryText() || "Saved calculation";
            curr.unshift({
                label: `Scenario ${maxNum + 1} (${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })})`,
                summary,
                values: collectStateMap()
            });
            writeSavedScenarios(curr);
            renderSavedDrawer(bar);
            showProToast("Scenario saved for comparison");
        });
        bar.appendChild(saveBtn);

        renderSavedDrawer(bar);
    }

    window.ArthPro = {
        render: function (cfg) {
            if (!cfg) return;
            pendingConfig = cfg;
            if (cfg.series) lastSeriesData = cfg.series;
            enhanceActionBar();
            if (window.Chart) {
                applyCharts(cfg);
            } else {
                loadChartJs()
                    .then(() => {
                        if (pendingConfig) applyCharts(pendingConfig);
                    })
                    .catch(() => {});
            }
        },
        exportCsv: exportBestCsv
    };

    function parseInrText(txt) {
        if (!txt) return 0;
        const clean = String(txt).replace(/,/g, "").trim();
        const m = clean.match(/₹\s*([\d.]+)\s*(cr|crore|l|lakh|lac|k)?/i);
        if (!m) return 0;
        let num = parseFloat(m[1]);
        if (!isFinite(num) || num <= 0) return 0;
        const unit = (m[2] || "").toLowerCase();
        if (unit === "cr" || unit === "crore") num *= 1e7;
        else if (unit === "l" || unit === "lakh" || unit === "lac") num *= 1e5;
        else if (unit === "k") num *= 1e3;
        return num;
    }

    function renderAutoSplitBar() {
        const card = findResultCard();
        if (!card) return;
        // Skip if calculator already renders a visual chart/canvas/bar
        if (card.querySelector("#arthProCharts:not(.hidden), canvas, [role='progressbar'], #arthAutoSplitBar")) return;

        const textPairs = [
            { aLabel: "Principal", bLabel: "Total Interest", aRe: /^(principal|loan amount)$/i, bRe: /^(total interest|interest payable|interest)$/i, aCol: "bg-blue-600", bCol: "bg-amber-500" },
            { aLabel: "Invested", bLabel: "Estimated Gain", aRe: /^(total invested|invested|investment|amount invested)$/i, bRe: /^(wealth gain|wealth gained|estimated returns|total interest|interest earned|est\.?\s*returns?)$/i, aCol: "bg-blue-600", bCol: "bg-emerald-500" },
            { aLabel: "Take-Home", bLabel: "Taxes & Deductions", aRe: /^(net|in-hand|take-home|post-tax)/i, bRe: /^(total tax|tax payable|taxes|income tax)/i, aCol: "bg-emerald-500", bCol: "bg-rose-500" }
        ];

        const rows = Array.from(card.querySelectorAll(".flex.justify-between, .grid > div"));
        const metrics = [];
        rows.forEach(r => {
            if (r.closest(".no-print") || r.closest("#insightsBox")) return;
            const kids = Array.from(r.children).filter(c => c.innerText && c.innerText.trim());
            if (kids.length !== 2) return;
            const lbl = kids[0].innerText.replace(/\s+/g, " ").trim().replace(/[:：]$/, "");
            const val = parseInrText(kids[1].innerText);
            if (lbl && val > 0 && lbl.length < 30) {
                metrics.push({ lbl, val });
            }
        });
        if (metrics.length < 2) return;

        let chosen = null;
        for (const p of textPairs) {
            const a = metrics.find(m => p.aRe.test(m.lbl));
            const b = metrics.find(m => p.bRe.test(m.lbl));
            if (a && b && a.val > 0 && b.val > 0) {
                chosen = { a, b, ...p };
                break;
            }
        }
        if (!chosen) return;
        const tot = chosen.a.val + chosen.b.val;
        const pctA = Math.max(4, Math.min(96, Math.round((chosen.a.val / tot) * 100)));
        const pctB = 100 - pctA;

        const box = document.createElement("div");
        box.id = "arthAutoSplitBar";
        box.className = "mt-4 mb-4 p-3.5 rounded-xl bg-slate-50 border border-slate-200/80 no-print";
        box.innerHTML = `
            <div class="flex items-center justify-between text-[11px] font-semibold text-slate-600 mb-2">
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full ${chosen.aCol}"></span>${chosen.aLabel}: <strong>${pctA}%</strong></span>
                <span class="flex items-center gap-1.5"><span class="w-2.5 h-2.5 rounded-full ${chosen.bCol}"></span>${chosen.bLabel}: <strong>${pctB}%</strong></span>
            </div>
            <div class="w-full h-2.5 rounded-full overflow-hidden flex bg-slate-200">
                <div class="${chosen.aCol} h-full transition-all duration-300" style="width:${pctA}%"></div>
                <div class="${chosen.bCol} h-full transition-all duration-300" style="width:${pctB}%"></div>
            </div>`;
        const anchor = card.querySelector("#insightsBox") || card.querySelector(".no-print");
        if (anchor && anchor.parentElement === card) card.insertBefore(box, anchor);
        else card.appendChild(box);
    }

    function initPro() {
        enhanceActionBar();
        restoreUrlState();
        setTimeout(renderAutoSplitBar, 250);
        window.addEventListener("arth:themechange", () => {
            if (window.Chart && pendingConfig) applyCharts(pendingConfig);
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", () => setTimeout(initPro, 0));
    } else {
        setTimeout(initPro, 0);
    }
})();
