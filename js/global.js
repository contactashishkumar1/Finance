(function () {
  function applyTheme(theme) {
    const isDark = theme === "dark";
    document.documentElement.classList.toggle("dark", isDark);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) metaTheme.setAttribute("content", isDark ? "#0a0c10" : "#2563eb");
    document.querySelectorAll('[data-theme-toggle="1"]').forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.setAttribute("title", isDark ? "Switch to light mode" : "Switch to dark mode");
      btn.setAttribute("aria-label", isDark ? "Switch to light mode" : "Switch to dark mode");
      const moon = btn.querySelector(".theme-icon-moon");
      const sun = btn.querySelector(".theme-icon-sun");
      if (moon) moon.classList.toggle("hidden", isDark);
      if (sun) sun.classList.toggle("hidden", !isDark);
    });
    try {
      window.dispatchEvent(new CustomEvent("arth:themechange", { detail: { theme: isDark ? "dark" : "light" } }));
    } catch (_) {}
  }

  function getSavedTheme() {
    try {
      return localStorage.getItem("arth_theme") === "dark" ? "dark" : "light";
    } catch (_) {
      return document.documentElement.classList.contains("dark") ? "dark" : "light";
    }
  }

  function toggleTheme() {
    const next = document.documentElement.classList.contains("dark") ? "light" : "dark";
    try { localStorage.setItem("arth_theme", next); } catch (_) {}
    applyTheme(next);
  }

  // Apply saved theme immediately before DOMContentLoaded
  try {
    if (localStorage.getItem("arth_theme") === "dark") {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  } catch (_) {}

  // Single delegated listener so clicking desktop/mobile toggle (or its inner SVG) always works
  if (!window.__arthThemeListenerBound) {
    window.__arthThemeListenerBound = true;
    document.addEventListener("click", (e) => {
      const btn = e.target && e.target.closest ? e.target.closest('[data-theme-toggle="1"]') : null;
      if (!btn) return;
      e.preventDefault();
      toggleTheme();
    });
    // Keep icons & theme synced on bfcache back/forward navigation
    window.addEventListener("pageshow", () => {
      applyTheme(getSavedTheme());
    });
    // Keep multiple tabs in sync
    window.addEventListener("storage", (e) => {
      if (e.key === "arth_theme") {
        applyTheme(e.newValue === "dark" ? "dark" : "light");
      }
    });
  }

  function bindNavbarInteractions() {
    applyTheme(getSavedTheme());
    document.querySelectorAll('[data-theme-toggle="1"]').forEach((tBtn) => {
      tBtn.dataset.themeBound = "1";
    });

    const btn = document.getElementById("menuBtn");
    const menu = document.getElementById("mobileMenu");
    if (btn && menu && !btn.dataset.navBound) {
      btn.dataset.navBound = "1";
      btn.addEventListener("click", () => {
        const isOpen = menu.classList.toggle("hidden") === false;
        btn.setAttribute("aria-expanded", String(isOpen));
        btn.setAttribute("aria-label", isOpen ? "Close navigation menu" : "Open navigation menu");
      });
    }

    const popBtn = document.getElementById("popularCalcBtn");
    const popMenu = document.getElementById("popularCalcMenu");
    if (popBtn && popMenu && !popBtn.dataset.navBound) {
      popBtn.dataset.navBound = "1";
      const setDropdown = (open) => {
        popBtn.setAttribute("aria-expanded", String(open));
        popMenu.classList.toggle("opacity-100", open);
        popMenu.classList.toggle("visible", open);
        popMenu.classList.toggle("scale-100", open);
        popMenu.classList.toggle("opacity-0", !open);
        popMenu.classList.toggle("invisible", !open);
        popMenu.classList.toggle("scale-95", !open);
      };
      popBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        const currentlyOpen = popBtn.getAttribute("aria-expanded") === "true";
        setDropdown(!currentlyOpen);
      });
      document.addEventListener("click", (e) => {
        if (!popBtn.contains(e.target) && !popMenu.contains(e.target)) {
          if (popBtn.getAttribute("aria-expanded") === "true") setDropdown(false);
        }
      });
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && popBtn.getAttribute("aria-expanded") === "true") {
          setDropdown(false);
          popBtn.focus();
        }
      });
    }

    const path = (window.location.pathname || "/").toLowerCase();
    document.querySelectorAll("#navbar a.nav-link").forEach((link) => {
      const href = (link.getAttribute("href") || "").toLowerCase();
      if (href && href !== "/" && path.startsWith(href)) {
        link.classList.add("active");
      }
    });
  }

  function initLayout() {
    const navbarEl = document.getElementById("navbar");
    if (navbarEl) {
      if (navbarEl.querySelector("nav")) {
        bindNavbarInteractions();
      } else {
        fetch("/navbar.html")
          .then((res) => res.text())
          .then((data) => {
            navbarEl.innerHTML = data;
            bindNavbarInteractions();
          })
          .catch((err) => console.error("Error loading navbar:", err));
      }
    }

    const footerEl = document.getElementById("footer");
    if (footerEl && !footerEl.querySelector("footer")) {
      fetch("/footer.html")
        .then((res) => res.text())
        .then((data) => {
          footerEl.innerHTML = data;
        })
        .catch((err) => console.error("Error loading footer:", err));
    }
  }

  function registerPwa() {
    if (!document.querySelector('link[rel="manifest"]')) {
      const link = document.createElement("link");
      link.rel = "manifest";
      link.href = "/manifest.webmanifest";
      document.head.appendChild(link);
    }
    if ("serviceWorker" in navigator) {
      const isLocal = window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1";
      window.addEventListener("load", () => {
        if (isLocal) {
          navigator.serviceWorker.getRegistrations().then((regs) => {
            regs.forEach((r) => r.unregister());
          }).catch(() => {});
        } else if (window.location.protocol === "https:") {
          navigator.serviceWorker.register("/sw.js").catch(() => {});
        }
      });
    }
  }

  function trackRecentCalculator() {
    try {
      const isCalcPage = Boolean(document.querySelector('#calculator-actions, script[src*="calculator-actions.js"], script[src*="decision-engine.js"]'));
      if (!isCalcPage) return;
      let path = window.location.pathname || "/";
      if (!path.endsWith("/")) path += "/";
      if (path === "/" || path.startsWith("/calculators/") || path.startsWith("/blog/") || path.startsWith("/money-transfer/")) return;

      const h1 = document.querySelector("main h1, header h1, h1");
      let name = (h1 ? h1.textContent : document.title.split("|")[0].split("-")[0]).replace(/\s+/g, " ").trim();
      if (!name) return;
      if (name.length > 34) name = name.slice(0, 32).trim() + "…";

      const key = "arth_recent_tools";
      const existing = JSON.parse(localStorage.getItem(key) || "[]");
      const filtered = (Array.isArray(existing) ? existing : []).filter((item) => item && item.url !== path && item.name);
      filtered.unshift({ name, url: path });
      localStorage.setItem(key, JSON.stringify(filtered.slice(0, 6)));
    } catch (_) {}
  }

  function renderRecentToolsBar() {
    try {
      const bar = document.getElementById("recentToolsBar");
      if (!bar) return;
      const items = JSON.parse(localStorage.getItem("arth_recent_tools") || "[]");
      if (!Array.isArray(items) || items.length === 0) return;

      bar.replaceChildren();
      const label = document.createElement("span");
      label.className = "text-slate-400 font-semibold text-[11px] shrink-0";
      label.textContent = "Recent:";
      bar.appendChild(label);

      items.slice(0, 4).forEach((item) => {
        if (!item || typeof item.url !== "string" || typeof item.name !== "string") return;
        const a = document.createElement("a");
        a.href = item.url;
        a.className = "px-2.5 py-1 rounded-full bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 font-medium text-xs transition-colors truncate max-w-[180px]";
        a.textContent = item.name;
        bar.appendChild(a);
      });

      if (bar.children.length > 1) {
        bar.classList.remove("hidden");
      }
    } catch (_) {}
  }

  function initAll() {
    const skipLink = document.getElementById("skipToMainLink");
    if (skipLink) {
      const mainEl = document.querySelector("main");
      if (mainEl && mainEl.id) {
        skipLink.setAttribute("href", "#" + mainEl.id);
      }
    }
    initLayout();
    registerPwa();
    trackRecentCalculator();
    renderRecentToolsBar();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initAll);
  } else {
    initAll();
  }
})();
