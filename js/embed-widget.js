/**
 * ArthCalculator.in - Lightweight Embed Widget & ?embed=1 Mode
 * Loaded on flagship interactive calculators to allow partner/blog embedding
 * with clean attribution backlinks and compact ?embed=1 viewport layout.
 */
(function () {
    'use strict';

    function getCanonicalUrl() {
        var link = document.querySelector('link[rel="canonical"]');
        if (link && link.href) return link.href;
        return window.location.origin + window.location.pathname;
    }

    function getToolTitle() {
        var h1 = document.querySelector('h1');
        if (h1) return h1.innerText.replace(/\s+/g, ' ').trim();
        return document.title.split('|')[0].split('–')[0].trim();
    }

    function applyEmbedMode() {
        var params = new URLSearchParams(window.location.search);
        if (params.get('embed') !== '1') return;

        document.documentElement.classList.add('arth-embed-mode');

        var hideSelectors = [
            '#navbar',
            '#footer',
            '#arthcalculatorLinkingHub',
            'header',
            'main > section',
            'main > article',
            'main > div:not(:has(.lg\\:grid-cols-12)):not(.lg\\:grid-cols-12)',
            'body > section',
            'body > div > section'
        ];

        // Hide chrome and educational prose cleanly via DOM + fallback stylesheet
        var style = document.createElement('style');
        style.textContent = [
            'html.arth-embed-mode body { background: #f8fafc !important; padding: 10px 0 16px !important; margin: 0 !important; }',
            'html.arth-embed-mode #navbar, html.arth-embed-mode #footer, html.arth-embed-mode #arthcalculatorLinkingHub, html.arth-embed-mode header, html.arth-embed-mode .no-embed { display: none !important; }',
            'html.arth-embed-mode main { padding-top: 8px !important; padding-bottom: 8px !important; }',
            'html.arth-embed-mode main > section, html.arth-embed-mode main > article, html.arth-embed-mode main > div > section, html.arth-embed-mode main > div > article { display: none !important; }',
            'html.arth-embed-mode #arthEmbedBar { display: flex !important; }'
        ].join('\n');
        document.head.appendChild(style);

        // Hide non-calculator top banners inside <main>
        var main = document.querySelector('main');
        var grid = main ? main.querySelector('.grid.lg\\:grid-cols-12, .grid.grid-cols-1') : null;
        if (main && grid) {
            Array.from(main.children).forEach(function (child) {
                if (child !== grid && !child.contains(grid)) {
                    child.style.display = 'none';
                }
            });
        }

        // Render compact attribution header/footer bar
        var url = getCanonicalUrl();
        var title = getToolTitle();
        var bar = document.createElement('div');
        bar.id = 'arthEmbedBar';
        bar.style.cssText = 'max-width:72rem;margin:10px auto 0;padding:10px 16px;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;font-family:Inter,system-ui,sans-serif;font-size:12px;color:#475569;';
        bar.innerHTML =
            '<span><strong style="color:#0f172a;">' + escapeHtml(title) + '</strong></span>' +
            '<a href="' + escapeAttr(url) + '" target="_blank" rel="noopener" style="color:#2563eb;font-weight:700;text-decoration:none;">Powered by ArthCalculator &rarr;</a>';

        if (grid && grid.parentNode) {
            grid.parentNode.insertBefore(bar, grid.nextSibling);
        } else if (main) {
            main.appendChild(bar);
        }
    }

    function escapeHtml(s) {
        return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function escapeAttr(s) {
        return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }

    function buildEmbedSnippet(heightPx) {
        var url = getCanonicalUrl();
        var sep = url.indexOf('?') === -1 ? '?' : '&';
        var embedSrc = url + sep + 'embed=1';
        var title = getToolTitle();
        return '<iframe src="' + embedSrc + '" title="' + escapeAttr(title) + ' — ArthCalculator" width="100%" height="' + heightPx + '" style="border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;" loading="lazy"></iframe>\n<p style="font-size:12px;color:#64748b;margin-top:6px;">Calculator powered by <a href="' + url + '" target="_blank" rel="noopener">ArthCalculator.in</a></p>';
    }

    function openEmbedModal() {
        var existing = document.getElementById('arthEmbedModal');
        if (existing) {
            existing.style.display = 'flex';
            return;
        }

        var modal = document.createElement('div');
        modal.id = 'arthEmbedModal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-labelledby', 'arthEmbedModalTitle');
        modal.style.cssText = 'position:fixed;inset:0;z-index:9999;background:rgba(15,23,42,0.62);backdrop-filter:blur(3px);display:flex;align-items:center;justify-content:center;padding:16px;';

        var title = getToolTitle();
        modal.innerHTML =
            '<div style="background:#ffffff;border:1px solid #e2e8f0;border-radius:18px;max-width:560px;width:100%;padding:22px;box-shadow:0 24px 48px rgba(15,23,42,0.2);font-family:Inter,system-ui,sans-serif;">' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:10px;">' +
                    '<h3 id="arthEmbedModalTitle" style="margin:0;font-size:17px;font-weight:800;color:#0f172a;">Embed ' + escapeHtml(title) + '</h3>' +
                    '<button type="button" id="arthEmbedCloseBtn" aria-label="Close embed dialog" style="border:1px solid #e2e8f0;background:#f8fafc;color:#475569;border-radius:8px;width:30px;height:30px;font-size:16px;cursor:pointer;font-weight:700;">&times;</button>' +
                '</div>' +
                '<p style="margin:0 0 14px;font-size:13px;line-height:1.5;color:#475569;">Copy this HTML snippet to embed an interactive, ad-free version of this calculator on your blog, WordPress site, or financial guide.</p>' +
                '<div style="display:flex;align-items:center;gap:8px;margin-bottom:12px;font-size:12px;">' +
                    '<span style="font-weight:700;color:#334155;">Height:</span>' +
                    '<button type="button" class="arth-h-opt" data-h="560" style="padding:4px 10px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-weight:600;cursor:pointer;">560px (Compact)</button>' +
                    '<button type="button" class="arth-h-opt" data-h="660" style="padding:4px 10px;border-radius:999px;border:1px solid #2563eb;background:#eff6ff;color:#1d4ed8;font-weight:700;cursor:pointer;">660px (Default)</button>' +
                    '<button type="button" class="arth-h-opt" data-h="760" style="padding:4px 10px;border-radius:999px;border:1px solid #cbd5e1;background:#f8fafc;color:#334155;font-weight:600;cursor:pointer;">760px (Tall)</button>' +
                '</div>' +
                '<textarea id="arthEmbedCodeBox" readonly rows="5" style="width:100%;box-sizing:border-box;padding:12px;border:1px solid #cbd5e1;border-radius:12px;background:#0f172a;color:#e2e8f0;font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;line-height:1.5;resize:vertical;"></textarea>' +
                '<div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:14px;">' +
                    '<a href="' + escapeAttr(getCanonicalUrl()) + '?embed=1" target="_blank" rel="noopener" style="font-size:12px;font-weight:600;color:#2563eb;text-decoration:none;">Preview Embed View &rarr;</a>' +
                    '<button type="button" id="arthEmbedCopyBtn" style="padding:9px 16px;border-radius:10px;border:none;background:#2563eb;color:#ffffff;font-size:13px;font-weight:700;cursor:pointer;">Copy Embed Code</button>' +
                '</div>' +
            '</div>';

        document.body.appendChild(modal);

        var codeBox = document.getElementById('arthEmbedCodeBox');
        codeBox.value = buildEmbedSnippet(660);

        modal.querySelectorAll('.arth-h-opt').forEach(function (btn) {
            btn.addEventListener('click', function () {
                modal.querySelectorAll('.arth-h-opt').forEach(function (b) {
                    b.style.borderColor = '#cbd5e1';
                    b.style.background = '#f8fafc';
                    b.style.color = '#334155';
                    b.style.fontWeight = '600';
                });
                btn.style.borderColor = '#2563eb';
                btn.style.background = '#eff6ff';
                btn.style.color = '#1d4ed8';
                btn.style.fontWeight = '700';
                codeBox.value = buildEmbedSnippet(btn.getAttribute('data-h'));
            });
        });

        function closeModal() {
            modal.style.display = 'none';
        }

        document.getElementById('arthEmbedCloseBtn').addEventListener('click', closeModal);
        modal.addEventListener('click', function (e) {
            if (e.target === modal) closeModal();
        });
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && modal.style.display !== 'none') closeModal();
        });

        var copyBtn = document.getElementById('arthEmbedCopyBtn');
        copyBtn.addEventListener('click', function () {
            codeBox.select();
            var done = function () {
                copyBtn.textContent = 'Copied Embed Snippet!';
                copyBtn.style.background = '#059669';
                setTimeout(function () {
                    copyBtn.textContent = 'Copy Embed Code';
                    copyBtn.style.background = '#2563eb';
                }, 2200);
            };
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(codeBox.value).then(done).catch(function () {
                    document.execCommand('copy');
                    done();
                });
            } else {
                document.execCommand('copy');
                done();
            }
        });
    }

    function injectEmbedButton() {
        var params = new URLSearchParams(window.location.search);
        if (params.get('embed') === '1') return;

        var printBtn = document.querySelector('button[onclick*="window.print"]');
        if (!printBtn || !printBtn.parentElement) return;
        if (document.getElementById('arthEmbedTriggerBtn')) return;

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.id = 'arthEmbedTriggerBtn';
        var isDark = printBtn.className.indexOf('text-white') !== -1;
        btn.className = isDark
            ? 'flex-1 inline-flex items-center justify-center gap-1 py-2.5 px-3 bg-white/10 hover:bg-white/20 text-white text-xs font-semibold rounded-xl transition-colors'
            : 'flex-1 inline-flex items-center justify-center gap-1.5 py-2.5 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-semibold rounded-xl border border-blue-200 transition-colors';
        btn.innerHTML = '<span>&lt;/&gt; Embed</span>';
        btn.title = 'Embed this calculator on your website or blog';
        btn.addEventListener('click', openEmbedModal);

        printBtn.parentElement.appendChild(btn);
    }

    function init() {
        applyEmbedMode();
        injectEmbedButton();
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }
})();
