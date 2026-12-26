/**
 * ArthCalculator Decision Engine (js/decision-engine.js)
 * Shared interactive helper for all Life & Financial Decision Makers.
 * Zero external dependencies, dark-mode compatible, URL-state & localStorage ready.
 */
(function () {
  "use strict";

  function formatINR(num, opts) {
    const n = Number(num) || 0;
    const sign = n < 0 ? "-" : "";
    const abs = Math.abs(n);
    if (opts && opts.compact) {
      if (abs >= 1e7) return `${sign}₹${(abs / 1e7).toFixed(2)} Cr`;
      if (abs >= 1e5) return `${sign}₹${(abs / 1e5).toFixed(2)} L`;
      if (abs >= 1e3) return `${sign}₹${(abs / 1e3).toFixed(1)}K`;
    }
    return `${sign}₹${Math.round(abs).toLocaleString("en-IN")}`;
  }

  function formatNum(num, decimals) {
    const n = Number(num) || 0;
    return n.toLocaleString("en-IN", {
      minimumFractionDigits: decimals || 0,
      maximumFractionDigits: decimals || 0
    });
  }

  function readUrlParams() {
    try {
      const sp = new URLSearchParams(window.location.search);
      const out = {};
      sp.forEach((v, k) => {
        out[k] = v;
      });
      return out;
    } catch (_) {
      return {};
    }
  }

  function buildShareUrl(params) {
    const url = new URL(window.location.href.split("?")[0]);
    Object.keys(params || {}).forEach((k) => {
      const v = params[k];
      if (v !== undefined && v !== null && v !== "") {
        url.searchParams.set(k, String(v));
      }
    });
    return url.toString();
  }

  function applyInputMap(map) {
    if (!map) return;
    Object.keys(map).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      if (el.type === "checkbox") {
        el.checked = map[id] === true || map[id] === "true" || map[id] === "1";
      } else {
        el.value = String(map[id]);
      }
    });
  }

  function collectInputs(ids) {
    const out = {};
    (ids || []).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      out[id] = el.type === "checkbox" ? (el.checked ? "1" : "0") : el.value;
    });
    return out;
  }

  function renderBars(containerId, items) {
    const el = document.getElementById(containerId);
    if (!el || !Array.isArray(items) || !items.length) return;
    const maxVal = Math.max(...items.map((x) => Math.max(0, Number(x.value) || 0)), 1);
    el.innerHTML = items
      .map((item) => {
        const val = Math.max(0, Number(item.value) || 0);
        const pct = Math.max(4, Math.min(100, (val / maxVal) * 100));
        const barColor = item.winner
          ? "bg-blue-600"
          : item.tone === "amber"
          ? "bg-amber-500"
          : item.tone === "indigo"
          ? "bg-indigo-500"
          : item.tone === "rose"
          ? "bg-rose-500"
          : "bg-slate-400";
        const badge = item.winner
          ? `<span class="ml-2 inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 uppercase tracking-wide">Best Option</span>`
          : "";
        return `
          <div class="space-y-1.5">
            <div class="flex items-center justify-between gap-2 text-xs sm:text-sm">
              <span class="font-semibold text-slate-800">${item.label}${badge}</span>
              <span class="font-bold text-slate-900 tabular-nums">${item.display || formatINR(val)}</span>
            </div>
            <div class="w-full h-3 bg-slate-100 rounded-full overflow-hidden">
              <div class="h-full ${barColor} rounded-full transition-all duration-300" style="width:${pct.toFixed(1)}%"></div>
            </div>
            ${item.note ? `<p class="text-[11px] text-slate-500">${item.note}</p>` : ""}
          </div>
        `;
      })
      .join("");

    // Render live Decision Confidence & Flip-Point Check inside the verdict card
    if (items.length >= 2) {
      const sorted = items
        .map((it) => ({ label: it.label || "Option", val: Number(it.value) || 0, winner: Boolean(it.winner) }))
        .sort((a, b) => (b.winner - a.winner) || (b.val - a.val));
      const top = sorted[0];
      const second = sorted[1];
      const denom = Math.max(Math.abs(top.val), Math.abs(second.val), 1);
      const absGap = Math.abs(top.val - second.val);
      const pctGap = (absGap / denom) * 100;

      const isClose = pctGap < 5;
      const isMod = pctGap >= 5 && pctGap < 15;
      const confLabel = isClose ? "Close Call (<5% gap)" : isMod ? "Moderate Lead (5–15%)" : "Clear Winner (>15%)";
      const confCls = isClose
        ? "bg-amber-100 text-amber-800 border-amber-200"
        : isMod
        ? "bg-blue-100 text-blue-800 border-blue-200"
        : "bg-emerald-100 text-emerald-800 border-emerald-200";
      const flipText = isClose
        ? `Only a ${pctGap.toFixed(1)}% spread separates <strong>${top.label}</strong> and <strong>${second.label}</strong>. Small changes in returns, taxes, or convenience can flip this verdict — test your top assumption below before deciding.`
        : isMod
        ? `<strong>${top.label}</strong> leads by ${pctGap.toFixed(1)}%. Check whether taxes, liquidity, or a ±1%–2% shift in your main rate/growth input narrows the gap.`
        : `<strong>${top.label}</strong> leads decisively by ${pctGap.toFixed(1)}%. Only major changes to your core assumptions (or non-financial constraints) would flip this result.`;

      const anchor = document.getElementById("decisionMetrics") || document.getElementById("decisionVerdictSub");
      if (anchor && anchor.parentElement) {
        let flipBox = document.getElementById("decisionFlipBox");
        if (!flipBox) {
          flipBox = document.createElement("div");
          flipBox.id = "decisionFlipBox";
          flipBox.className = "mt-4 rounded-xl border border-slate-200 bg-slate-50/90 p-3.5 text-xs text-slate-700 leading-relaxed";
          anchor.insertAdjacentElement("afterend", flipBox);
        }
        flipBox.innerHTML = `
          <div class="flex flex-wrap items-center justify-between gap-2 mb-1">
            <span class="font-bold text-slate-800">What Could Flip This Verdict?</span>
            <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${confCls}">${confLabel}</span>
          </div>
          <p>${flipText}</p>
        `;
      }
    }
  }

  function storageKey(slug) {
    return `arth_decision_saved_${slug}`;
  }

  function loadSaved(slug) {
    try {
      const raw = localStorage.getItem(storageKey(slug));
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch (_) {
      return [];
    }
  }

  function saveList(slug, list) {
    try {
      localStorage.setItem(storageKey(slug), JSON.stringify(list.slice(0, 5)));
    } catch (_) {}
  }

  function toast(msg) {
    const existing = document.getElementById("arthDecisionToast");
    if (existing) existing.remove();
    const div = document.createElement("div");
    div.id = "arthDecisionToast";
    div.className =
      "fixed bottom-5 right-5 z-[110] bg-slate-900 text-white text-xs font-semibold px-4 py-2.5 rounded-xl shadow-lg";
    div.textContent = msg;
    document.body.appendChild(div);
    setTimeout(() => div.remove(), 2200);
  }

  function bindDecisionTool(cfg) {
    const {
      slug,
      title,
      inputIds,
      defaults,
      presets,
      presetContainerId,
      savedContainerId,
      onCalculate,
      getSummary
    } = cfg;

    function runCalc() {
      const result = onCalculate();
      return result;
    }

    // Bind preset pills
    if (presets && presets.length && presetContainerId) {
      const box = document.getElementById(presetContainerId);
      if (box) {
        box.innerHTML = presets
          .map(
            (p, idx) => `
              <button type="button" data-preset-idx="${idx}"
                class="decision-preset-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-slate-200 bg-slate-50 text-slate-700 hover:bg-blue-50 hover:text-blue-700 hover:border-blue-400 transition cursor-pointer">
                ${p.label}
              </button>`
          )
          .join("");
        box.querySelectorAll(".decision-preset-btn").forEach((btn) => {
          btn.addEventListener("click", () => {
            const idx = Number(btn.getAttribute("data-preset-idx"));
            const preset = presets[idx];
            if (!preset) return;
            box.querySelectorAll(".decision-preset-btn").forEach((b) => {
              b.classList.remove("bg-blue-50", "text-blue-700", "border-blue-500");
              b.classList.add("bg-slate-50", "text-slate-700", "border-slate-200");
            });
            btn.classList.remove("bg-slate-50", "text-slate-700", "border-slate-200");
            btn.classList.add("bg-blue-50", "text-blue-700", "border-blue-500");
            applyInputMap(preset.values);
            runCalc();
          });
        });
      }
    }

    // Saved scenarios renderer
    function renderSaved() {
      if (!savedContainerId) return;
      const box = document.getElementById(savedContainerId);
      if (!box) return;
      const list = loadSaved(slug);
      if (!list.length) {
        box.innerHTML = `<p class="text-xs text-slate-500">No saved scenarios yet. Adjust inputs and click <strong>Save Scenario</strong> to compare up to 5 options.</p>`;
        return;
      }
      box.innerHTML = list
        .map(
          (item, idx) => `
            <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs">
              <div class="min-w-0">
                <p class="font-bold text-slate-800 truncate">${item.label}</p>
                <p class="text-slate-600 truncate">${item.summary}</p>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button type="button" data-load-idx="${idx}" class="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-semibold hover:bg-blue-700 cursor-pointer">Load</button>
                <button type="button" data-del-idx="${idx}" aria-label="Delete scenario" class="px-2 py-1 rounded-lg bg-white border border-slate-200 text-slate-500 hover:text-rose-600 hover:border-rose-200 cursor-pointer">&times;</button>
              </div>
            </div>`
        )
        .join("");
      box.querySelectorAll("[data-load-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const item = loadSaved(slug)[Number(btn.getAttribute("data-load-idx"))];
          if (item && item.values) {
            applyInputMap(item.values);
            runCalc();
            toast("Scenario loaded");
          }
        });
      });
      box.querySelectorAll("[data-del-idx]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const curr = loadSaved(slug);
          curr.splice(Number(btn.getAttribute("data-del-idx")), 1);
          saveList(slug, curr);
          renderSaved();
        });
      });
    }

    // Bind input listeners
    (inputIds || []).forEach((id) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener("input", runCalc);
      el.addEventListener("change", runCalc);
    });

    // Action buttons
    const waBtn = document.getElementById("decisionWhatsAppBtn");
    if (waBtn) {
      waBtn.addEventListener("click", () => {
        const vals = collectInputs(inputIds);
        const shareUrl = buildShareUrl(vals);
        const summary = getSummary ? getSummary() : title;
        const text = `${title}\n${summary}\n\nTry this scenario:\n${shareUrl}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
      });
    }

    const copyBtn = document.getElementById("decisionCopyBtn");
    if (copyBtn) {
      copyBtn.addEventListener("click", () => {
        const vals = collectInputs(inputIds);
        const shareUrl = buildShareUrl(vals);
        const summary = getSummary ? getSummary() : title;
        const payload = `${title} — ${summary}\n${shareUrl}`;
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(payload).then(() => toast("Result & link copied!")).catch(() => toast("Copy failed — copy URL from bar"));
        } else {
          toast("Copy URL from address bar");
        }
      });
    }

    const saveBtn = document.getElementById("decisionSaveBtn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        const vals = collectInputs(inputIds);
        const summary = getSummary ? getSummary() : "Saved scenario";
        const curr = loadSaved(slug);
        const maxNum = curr.reduce((m, item) => {
          const match = /^Scenario (\d+)\b/.exec(item && item.label || "");
          return match ? Math.max(m, Number(match[1])) : m;
        }, 0);
        const nextNum = maxNum + 1;
        curr.unshift({
          label: `Scenario ${nextNum} (${new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" })})`,
          summary,
          values: vals
        });
        saveList(slug, curr);
        renderSaved();
        toast("Scenario saved");
      });
    }

    const resetBtn = document.getElementById("decisionResetBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        if (defaults) applyInputMap(defaults);
        runCalc();
        toast("Reset to defaults");
      });
    }

    // Add tactile "Calculate" button feedback across all 50 decision tools (live auto-calc stays ON)
    if (!document.getElementById("arth-decision-btn-fx")) {
      const st = document.createElement("style");
      st.id = "arth-decision-btn-fx";
      st.textContent = `
        @keyframes arthDecPulse {
          0% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0.35); }
          50% { box-shadow: 0 0 0 6px rgba(37, 99, 235, 0.12); }
          100% { box-shadow: 0 0 0 0 rgba(37, 99, 235, 0); }
        }
        .arth-dec-pulse { animation: arthDecPulse 0.65s ease-out; }
        @keyframes arthDecSpin { to { transform: rotate(360deg); } }
        .arth-dec-spin {
          display: inline-block; width: 13px; height: 13px;
          border: 2px solid currentColor; border-right-color: transparent;
          border-radius: 9999px; animation: arthDecSpin 0.5s linear infinite;
          vertical-align: middle; margin-right: 6px;
        }
      `;
      document.head.appendChild(st);
    }

    let calcBtn = document.getElementById("decisionCalcBtn");
    if (!calcBtn && resetBtn && resetBtn.parentElement) {
      calcBtn = document.createElement("button");
      calcBtn.type = "button";
      calcBtn.id = "decisionCalcBtn";
      calcBtn.className = "px-4 py-2 rounded-xl text-xs font-bold bg-blue-600 text-white hover:bg-blue-700 shadow-sm transition cursor-pointer";
      calcBtn.textContent = "Calculate Verdict";
      resetBtn.parentElement.insertBefore(calcBtn, resetBtn);
    }
    if (calcBtn && !calcBtn.dataset.arthBound) {
      calcBtn.dataset.arthBound = "1";
      calcBtn.addEventListener("click", (e) => {
        runCalc();
        if (!e.isTrusted || calcBtn.dataset.arthBusy === "1") return;
        calcBtn.dataset.arthBusy = "1";
        const origHtml = calcBtn.innerHTML;
        const origMinW = calcBtn.style.minWidth;
        calcBtn.style.minWidth = calcBtn.offsetWidth + "px";
        calcBtn.innerHTML = `<span class="arth-dec-spin" aria-hidden="true"></span><span>Calculating…</span>`;
        setTimeout(() => {
          calcBtn.innerHTML = origHtml;
          calcBtn.style.minWidth = origMinW;
          calcBtn.dataset.arthBusy = "0";
          const vEl = document.getElementById("decisionVerdictTitle");
          const card = vEl ? (vEl.closest(".rounded-2xl") || vEl.parentElement) : null;
          if (card) {
            card.classList.remove("arth-dec-pulse");
            void card.offsetWidth;
            card.classList.add("arth-dec-pulse");
            setTimeout(() => card.classList.remove("arth-dec-pulse"), 700);
            if (window.innerWidth < 1024) {
              const rect = card.getBoundingClientRect();
              if (rect.top > window.innerHeight * 0.72 || rect.bottom < 0) {
                card.scrollIntoView({ behavior: "smooth", block: "start" });
              }
            }
          }
        }, 260);
      });
    }

    const printBtn = document.getElementById("decisionPrintBtn");
    if (printBtn) {
      printBtn.addEventListener("click", () => window.print());
    }

    // Apply URL query overrides first, then defaults if none
    const urlParams = readUrlParams();
    const mapped = {};
    let hasUrl = false;
    (inputIds || []).forEach((id) => {
      if (urlParams[id] !== undefined) {
        mapped[id] = urlParams[id];
        hasUrl = true;
      }
    });
    if (hasUrl) {
      applyInputMap(mapped);
    } else if (defaults) {
      applyInputMap(defaults);
    }

    renderSaved();
    runCalc();
  }

  window.ArthDecision = {
    formatINR,
    formatNum,
    renderBars,
    bindDecisionTool,
    applyInputMap,
    collectInputs
  };
})();
