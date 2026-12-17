/* Particle Blog — shared behaviour
 * - zh / en language toggle (persisted in localStorage)
 * - renders the post cards from window.BLOG_POSTS (see blog/posts.js)
 * - Discord invites and reading progress on article pages
 */
(function () {
    "use strict";

    var STORAGE_KEY = "particle-blog-lang";
    var SUPPORTED = ["zh", "en"];

    // Keep tag keys stable for saved filters and shared URLs.
    var TAG_LABELS = new Map([
        ["科普", { zh: "科普", en: "Explainers" }],
        ["入门", { zh: "入门", en: "Getting Started" }],
        ["PCIe", { zh: "PCIe 总线", en: "PCIe Bus" }],
        ["IOMMU", { zh: "IOMMU 内存管理", en: "IOMMU" }],
        ["VT-d", { zh: "VT-d 设备虚拟化", en: "Intel VT-d" }],
        ["公告", { zh: "公告", en: "Announcement" }]
    ]);

    function tagLabel(key) {
        return pick(TAG_LABELS.get(key)) || key;
    }

    var I18N = {
        zh: {
            "pageTitle.index": "DMA 作弊与检测笔记 · Particle Blog",
            "nav.label": "主导航",
            "nav.home": "首页",
            "nav.posts": "文章",
            "nav.discord": "加入 Discord",
            "lang.label": "切换语言",
            "hero.title": "DMA 作弊与检测笔记",
            "hero.desc": "记录 DMA 作弊案例，梳理检测向量，讲解背后的硬件原理。",
            "posts.title": "文章",
            "community.title": "合作伙伴",
            "posts.searchPlaceholder": "搜索文章…",
            "posts.searchLabel": "搜索文章",
            "posts.filterLabel": "按标签筛选",
            "posts.filterAll": "全部标签",
            "posts.noResults": "没有匹配的文章，换个关键词或标签试试。",
            "posts.noResultsReset": "清除筛选",
            "empty.title": "还没有文章",
            "empty.desc": "第一篇文章正在写入内存，敬请期待。",
            "empty.back": "返回首页",
            "post.back": "返回全部文章",
            "post.end": "感谢阅读",
            "post.endHint": "想看更多内容，欢迎加入我们的 Discord 社区。",
            "footer.rights": "© {year} Particle. 保留所有权利。",
            "footer.home": "首页"
        },
        en: {
            "pageTitle.index": "DMA Cheating and Detection Notes · Particle Blog",
            "nav.label": "Main navigation",
            "nav.home": "Home",
            "nav.posts": "Posts",
            "nav.discord": "Join Discord",
            "lang.label": "Switch language",
            "hero.title": "DMA Cheating and Detection Notes",
            "hero.desc": "Case notes on DMA cheating, anti-cheat detection vectors and the hardware behind them, explained in plain language.",
            "posts.title": "Articles",
            "community.title": "Partners",
            "posts.searchPlaceholder": "Search posts…",
            "posts.searchLabel": "Search posts",
            "posts.filterLabel": "Filter by tag",
            "posts.filterAll": "All tags",
            "posts.noResults": "No matching posts. Try another keyword or tag.",
            "posts.noResultsReset": "Clear filters",
            "empty.title": "No posts yet",
            "empty.desc": "The first post is being written to memory. Check back soon.",
            "empty.back": "Back to home",
            "post.back": "Back to all posts",
            "post.end": "Thanks for reading",
            "post.endHint": "For more updates, come join our Discord community.",
            "footer.rights": "© {year} Particle. All rights reserved.",
            "footer.home": "Home"
        }
    };

    /* --- language --------------------------------------------------------- */

    function detectLang() {
        var stored = null;
        try {
            stored = localStorage.getItem(STORAGE_KEY);
        } catch (e) { /* storage may be unavailable */ }
        if (stored && SUPPORTED.indexOf(stored) !== -1) return stored;
        return "en";
    }

    var currentLang = detectLang();

    function t(key, vars) {
        var dict = I18N[currentLang] || I18N.zh;
        var str = dict[key];
        if (str === undefined) str = I18N.zh[key];
        if (str === undefined) str = key;
        if (vars) {
            Object.keys(vars).forEach(function (k) {
                str = str.replace(new RegExp("\\{" + k + "\\}", "g"), vars[k]);
            });
        }
        return str;
    }

    function applyLang(lang) {
        if (SUPPORTED.indexOf(lang) === -1) lang = "en";
        currentLang = lang;
        var root = document.documentElement;
        root.lang = lang === "zh" ? "zh-CN" : "en";
        root.setAttribute("data-lang", lang);

        var commonVars = { year: new Date().getFullYear() };
        document.querySelectorAll("[data-i18n]").forEach(function (el) {
            el.textContent = t(el.getAttribute("data-i18n"), commonVars);
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach(function (el) {
            el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
        });
        document.querySelectorAll("[data-i18n-aria-label]").forEach(function (el) {
            el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria-label")));
        });
        document.querySelectorAll("[data-tag-key]").forEach(function (el) {
            el.textContent = tagLabel(el.getAttribute("data-tag-key"));
        });
        var language = document.getElementById("language");
        if (language) language.value = lang;

        renderTagFilter();
        renderPosts();
    }

    function setLang(lang) {
        if (SUPPORTED.indexOf(lang) === -1) return;
        try {
            localStorage.setItem(STORAGE_KEY, lang);
        } catch (e) { /* ignore */ }
        applyLang(lang);
    }

    /* --- post index ------------------------------------------------------- */

    var state = { tag: "", query: "" };
    var allPosts = [];

    function readUrlState() {
        try {
            var params = new URLSearchParams(window.location.search);
            var q = params.get("q");
            var tag = params.get("tag");
            if (q) state.query = q;
            if (tag) state.tag = tag;
        } catch (e) { /* ignore */ }
    }

    function syncUrl() {
        try {
            var params = new URLSearchParams();
            var query = state.query.trim();
            if (query) params.set("q", query);
            if (state.tag) params.set("tag", state.tag);
            var qs = params.toString();
            var next = window.location.pathname + (qs ? "?" + qs : "") + window.location.hash;
            window.history.replaceState(null, "", next);
        } catch (e) { /* ignore */ }
    }

    function normaliseText(value, fallback) {
        if (typeof value === "string") return { zh: value, en: value };
        if (value && typeof value === "object") {
            var zh = typeof value.zh === "string" ? value.zh : "";
            var en = typeof value.en === "string" ? value.en : "";
            var shared = zh || en || fallback;
            return { zh: zh || shared, en: en || shared };
        }
        return { zh: fallback, en: fallback };
    }

    function pick(value) {
        if (!value) return "";
        return value[currentLang] || value.zh || value.en || "";
    }

    function loadPosts() {
        var raw = Array.isArray(window.BLOG_POSTS) ? window.BLOG_POSTS : [];
        allPosts = raw
            .filter(function (p) { return p && typeof p.slug === "string" && p.slug; })
            .map(function (p, i) {
                return {
                    slug: p.slug,
                    cover: typeof p.cover === "string" ? p.cover.trim() : "",
                    date: typeof p.date === "string" ? p.date : "",
                    tags: Array.isArray(p.tags) ? p.tags.filter(function (x) { return typeof x === "string" && x; }) : [],
                    title: normaliseText(p.title, p.slug),
                    excerpt: normaliseText(p.excerpt, ""),
                    order: i
                };
            })
            .sort(function (a, b) {
                return (b.date || "").localeCompare(a.date || "") || a.order - b.order;
            });
    }

    function esc(s) {
        return String(s).replace(/[&<>"']/g, function (c) {
            return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
        });
    }

    function formatDate(iso) {
        var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || "");
        if (!m) return iso || "";
        var d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
        try {
            return new Intl.DateTimeFormat(currentLang === "zh" ? "zh-CN" : "en-US", {
                year: "numeric",
                month: currentLang === "zh" ? "long" : "short",
                day: "numeric"
            }).format(d);
        } catch (e) {
            return iso;
        }
    }

    function getFiltered() {
        var q = state.query.trim().toLowerCase();
        return allPosts.filter(function (p) {
            if (state.tag && p.tags.indexOf(state.tag) === -1) return false;
            if (!q) return true;
            var hay = [pick(p.title), pick(p.excerpt), p.tags.map(tagLabel).join(" "), p.slug].join(" ").toLowerCase();
            return hay.indexOf(q) !== -1;
        });
    }

    function postHtml(p) {
        var date = formatDate(p.date);
        var excerpt = pick(p.excerpt);
        var cover = p.cover || "media/covers/transfer.webp";
        return '<a class="post-card" href="posts/' + encodeURIComponent(p.slug) + '.html">' +
            '<div class="card-art"><img src="' + esc(cover) + '" width="960" height="540" alt="" loading="lazy" decoding="async"></div>' +
            '<div class="card-copy">' +
                '<h3>' + esc(pick(p.title)) + '</h3>' +
                (excerpt ? '<p>' + esc(excerpt) + '</p>' : '') +
                '<div class="card-meta">' +
                    (p.tags.length ? '<span>' + esc(tagLabel(p.tags[0])) + '</span>' : '') +
                    (date ? '<time datetime="' + esc(p.date) + '">' + esc(date) + '</time>' : '') +
                '</div>' +
            '</div></a>';
    }

    function renderPosts() {
        var list = document.getElementById("post-list");
        if (!list) return;
        var empty = document.getElementById("empty-state");
        var filterbar = document.getElementById("filterbar");
        var noResults = document.getElementById("no-results");
        var hasPosts = allPosts.length > 0;
        var items = getFiltered();
        if (empty) empty.hidden = hasPosts;
        if (filterbar) filterbar.hidden = !hasPosts;
        if (noResults) noResults.hidden = !hasPosts || items.length > 0;
        list.innerHTML = items.map(postHtml).join("");
    }

    function renderTagFilter() {
        var box = document.getElementById("tag-filter");
        if (!box) return;
        var tags = [];
        allPosts.forEach(function (p) {
            p.tags.forEach(function (tg) {
                if (tags.indexOf(tg) === -1) tags.push(tg);
            });
        });
        if (state.tag && tags.indexOf(state.tag) === -1) state.tag = "";

        box.replaceChildren(new Option(t("posts.filterAll"), ""));
        tags.forEach(function (tag) { box.add(new Option(tagLabel(tag), tag)); });
        box.value = state.tag;
        box.hidden = !tags.length;
    }

    /* --- article Discord invites ------------------------------------------ */

    function initDiscordInvites() {
        var shell = document.querySelector("main > .article-shell");
        var nav = document.querySelector(".topbar .nav");
        if (!shell || !nav) return;

        var panel = document.createElement("aside");
        panel.id = "discord-invites";
        panel.className = "discord-invites";
        panel.setAttribute("data-i18n-aria-label", "nav.discord");
        var action = '<span class="invite-action"><span data-i18n="nav.discord"></span>' +
            '<svg aria-hidden="true" viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M3 13 13 3M4 3h9v9"/></svg></span>';
        panel.innerHTML =
            '<a class="invite-link" href="https://discord.gg/83DxUEvSX4" target="_blank" rel="noopener noreferrer">' +
                '<img src="../../media/logo.png" alt="" width="36" height="36">' +
                '<span>Particle' + action + '</span></a>' +
            '<a class="invite-link invite-sensory" href="https://discord.gg/nHgqRAUpQj" target="_blank" rel="noopener noreferrer">' +
                '<img src="../media/sensorydma.png" alt="" width="36" height="36">' +
                '<span>SensoryDMA' + action + '</span></a>';
        shell.before(panel);

        var originalLink = nav.querySelector('a[data-i18n="nav.discord"]');
        var toggle = document.createElement("button");
        toggle.type = "button";
        toggle.className = "discord-toggle";
        toggle.setAttribute("popovertarget", panel.id);
        toggle.setAttribute("data-i18n-aria-label", "nav.discord");
        toggle.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" width="21" height="21" fill="currentColor" fill-rule="evenodd">' +
            '<path d="M20.3 4.4a20 20 0 0 0-5-1.6l-.6 1.3a19 19 0 0 0-5.4 0l-.6-1.3a20 20 0 0 0-5 1.6Q-.5 10.7.1 18a20 20 0 0 0 6.1 3.1q.8-1 1.3-2.1l-2-1 .5-.4q6 2.8 12 0l.5.4-2 1q.5 1.1 1.3 2.1a20 20 0 0 0 6.1-3.1q.6-7.3-3.6-13.6ZM8 15.6a2.2 2.6 0 1 1 0-5.2 2.2 2.6 0 1 1 0 5.2Zm8 0a2.2 2.6 0 1 1 0-5.2 2.2 2.6 0 1 1 0 5.2Z"/></svg>' +
            '<span>Discord</span>';
        nav.insertBefore(toggle, nav.querySelector(".lang"));

        // Use one pair of links in both layouts. Older browsers keep them inline.
        var wide = window.matchMedia("(min-width: 1200px) and (min-height: 360px)");
        function placeInvites() {
            var compact = !wide.matches && "showPopover" in panel;
            shell.parentElement.classList.toggle("has-invite-rail", wide.matches);
            panel.toggleAttribute("popover", compact);
            toggle.hidden = !compact;
            if (originalLink) originalLink.hidden = compact;
        }
        panel.addEventListener("click", function (event) {
            if (panel.hasAttribute("popover") && event.target.closest("a")) panel.hidePopover();
        });
        wide.addEventListener("change", placeInvites);
        placeInvites();
    }

    /* --- reading progress (article pages) -------------------------------- */

    function initReadingProgress() {
        var bar = document.getElementById("reading-progress");
        if (!bar) return;
        var ticking = false;

        function update() {
            ticking = false;
            var doc = document.documentElement;
            var max = doc.scrollHeight - window.innerHeight;
            var progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
            bar.style.transform = "scaleX(" + progress.toFixed(4) + ")";
        }

        window.addEventListener("scroll", function () {
            if (!ticking) {
                ticking = true;
                window.requestAnimationFrame(update);
            }
        }, { passive: true });
        window.addEventListener("resize", update);
        update();
    }

    /* --- init ------------------------------------------------------------- */

    function init() {
        readUrlState();
        loadPosts();

        var language = document.getElementById("language");
        if (language) {
            language.addEventListener("change", function () { setLang(language.value); });
        }

        var input = document.getElementById("post-search");
        if (input) {
            if (state.query) input.value = state.query;
            input.addEventListener("input", function () {
                state.query = input.value;
                syncUrl();
                renderPosts();
            });
        }

        var filter = document.getElementById("tag-filter");
        if (filter) {
            filter.addEventListener("change", function () {
                state.tag = filter.value;
                renderPosts();
                syncUrl();
            });
        }

        var reset = document.getElementById("no-results-reset");
        if (reset) {
            reset.addEventListener("click", function () {
                state.tag = "";
                state.query = "";
                if (input) input.value = "";
                renderTagFilter();
                renderPosts();
                syncUrl();
            });
        }

        initDiscordInvites();
        applyLang(currentLang);
        initReadingProgress();
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
