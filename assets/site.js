(function () {
  var ROOT = document.documentElement.getAttribute("data-root") || "";
  var INDEX = window.GG_INDEX || [];
  var KIND = { flow: "Flow", card: "Card", hook: "Hook", hooks: "Hooks", concept: "Concept", page: "Area" };
  INDEX.push(
    { t: "How GuestGuard Works: Platform overview", k: "page", u: "guide/overview.html", g: "How GuestGuard Works", d: "Plain-English tour of browsers, servers, APIs, databases, file storage, services, workflows, and roles.", w: ["overall platform", "nontechnical", "API", "database", "photos", "workflow", "TanStack", "host", "inspector", "guest", "company", "platform administrator"] },
    { t: "How GuestGuard Works: Services and access", k: "page", u: "guide/services-access.html", g: "How GuestGuard Works", d: "Connected services, APIs and webhooks, application accounts, service accounts, roles, permissions, and ownership register.", w: ["Supabase", "MongoDB", "Stripe", "AWS SES", "Persona", "Google Maps", "HubSpot", "training", "hCaptcha", "Cloudflare Stream", "accounts", "permissions"] },
    { t: "How GuestGuard Works: Data and configuration", k: "page", u: "guide/data-config.html", g: "How GuestGuard Works", d: "Public and secret configuration names, change impact, data placement, media lifecycle, and cross-system references.", w: ["API keys", "environment variables", "public", "secret", "storage", "configuration", "media", "backup"] },
    { t: "How GuestGuard Works: Communications and operations", k: "page", u: "guide/operations.html", g: "How GuestGuard Works", d: "Message triggers, email delivery and failure investigation, schedulers, maintenance, billing, backups, and recovery questions.", w: ["communications", "email", "failed delivery", "cron", "scheduled", "billing", "ownership", "backup", "restore", "credentials", "dependencies"] },
    { t: "How GuestGuard Works: Implementation patterns", k: "page", u: "guide/patterns.html", g: "How GuestGuard Works", d: "Recurring async hook, cache, API, form, card, upload, webhook, and styling patterns grounded in the supplied code.", w: ["patterns", "use hook", "query key", "invalidation", "API route", "form", "card", "file upload", "webhook", "styling"] }
  );

  var homeLink = document.querySelector(".gg-tree .gg-home");
  if (homeLink && !document.querySelector(".gg-boss-link")) {
    var bossLink = document.createElement("a");
    bossLink.className = "gg-home gg-boss-link";
    bossLink.href = ROOT + "guide/overview.html";
    bossLink.textContent = "How GuestGuard Works (start here)";
    homeLink.insertAdjacentElement("afterend", bossLink);
  }

  /* ---------- menu button (narrow screens) ---------- */
  var side = document.getElementById("gg-side"), menuBtn = document.getElementById("gg-menu-btn");
  if (menuBtn) menuBtn.addEventListener("click", function () {
    var open = side.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    menuBtn.textContent = open ? "Close" : "Menu";
  });

  /* keep the current page visible in the sidebar */
  var cur = document.querySelector(".gg-tree a.on");
  if (cur && cur.scrollIntoView) {
    var tree = document.getElementById("gg-tree");
    if (tree && tree.scrollHeight > tree.clientHeight) tree.scrollTop = Math.max(0, cur.offsetTop - tree.clientHeight / 3);
  }

  /* ---------- search ---------- */
  function escapeHtml(s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  INDEX.forEach(function (e) {
    e._t = e.t.toLowerCase();
    e._w = (e.w || []).map(function (x) { return String(x).toLowerCase(); });
    e._h = [e._t, (e.d || "").toLowerCase(), (e.g || "").toLowerCase()].concat(e._w).join("  ");
  });
  function search(q) {
    q = q.toLowerCase().trim(); if (!q) return [];
    var toks = q.split(/\s+/).filter(Boolean), out = [];
    INDEX.forEach(function (e) {
      if (!toks.every(function (t) { return e._h.indexOf(t) >= 0; })) return;
      var s = 0;
      if (e._t === q) s += 1000; else if (e._t.indexOf(q) === 0) s += 500; else if (e._t.indexOf(q) >= 0) s += 300;
      toks.forEach(function (t) { if (e._t.indexOf(t) >= 0) s += 40; });
      var best = null, bestN = 0;
      e._w.forEach(function (w, i) {
        var n = toks.filter(function (t) { return w.indexOf(t) >= 0; }).length + (w.indexOf(q) >= 0 ? 2 : 0);
        if (n > bestN) { bestN = n; best = i; }
      });
      if (best !== null) s += 15 + bestN * 4 - Math.min(e._w[best].length, 80) / 40;
      if (e.k === "page") s -= 5;
      out.push({ e: e, s: s, m: (best !== null && e.k !== "hook" && e._t.indexOf(q) < 0) ? e.w[best] : null });
    });
    out.sort(function (a, b) { return b.s - a.s; });
    return out;
  }
  function renderResults(box, res, q) {
    if (!q.trim()) { box.hidden = true; box.innerHTML = ""; return; }
    if (!res.length) { box.innerHTML = '<p class="gg-rnone">Nothing matches “' + escapeHtml(q) + '”. Try part of a file name, a table or a route.</p>'; box.hidden = false; return; }
    var max = 40, html = "<ol>";
    res.slice(0, max).forEach(function (r, i) {
      var e = r.e;
      html += '<li><a href="' + ROOT + e.u + '"' + (i === 0 ? ' class="sel"' : "") + '><span class="gg-rk ' + e.k + '">' + KIND[e.k] + '</span><span class="gg-rt">' + escapeHtml(e.t) + "</span>"
        + (r.m ? '<span class="gg-rm">' + escapeHtml(r.m.length > 120 ? r.m.slice(0, 117) + "…" : r.m) + "</span>" : "")
        + '<span class="gg-rd">' + escapeHtml((e.g ? e.g + " · " : "") + (e.d || "").slice(0, 150)) + "</span></a></li>";
    });
    html += "</ol>";
    if (res.length > max) html += '<p class="gg-rmore">' + (res.length - max) + " more. Add another word to narrow it down.</p>";
    box.innerHTML = html; box.hidden = false;
  }
  document.querySelectorAll("[data-gg-search]").forEach(function (input) {
    var box = document.getElementById(input.getAttribute("data-gg-search"));
    var pop = box.classList.contains("gg-results-pop");
    function update() { renderResults(box, search(input.value), input.value); }
    input.addEventListener("input", update);
    input.addEventListener("focus", function () { if (input.value.trim()) update(); });
    input.addEventListener("keydown", function (ev) {
      var links = Array.prototype.slice.call(box.querySelectorAll("a"));
      var i = links.findIndex(function (a) { return a.classList.contains("sel"); });
      if (ev.key === "ArrowDown" || ev.key === "ArrowUp") {
        if (!links.length) return;
        ev.preventDefault();
        if (i >= 0) links[i].classList.remove("sel");
        i = ev.key === "ArrowDown" ? Math.min(links.length - 1, i + 1) : Math.max(0, i - 1);
        links[i].classList.add("sel"); links[i].scrollIntoView({ block: "nearest" });
      } else if (ev.key === "Enter") {
        if (links.length) { ev.preventDefault(); location.href = links[Math.max(0, i)].href; }
      } else if (ev.key === "Escape") {
        if (pop) { box.hidden = true; } else { input.value = ""; update(); }
      }
    });
    if (pop) document.addEventListener("click", function (ev) {
      if (!box.hidden && !box.contains(ev.target) && ev.target !== input) box.hidden = true;
    });
  });
  document.addEventListener("keydown", function (ev) {
    if (ev.key !== "/" || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    var t = ev.target; if (t && (t.tagName === "INPUT" || t.tagName === "TEXTAREA" || t.isContentEditable)) return;
    var input = document.getElementById("gg-q-home") || document.getElementById("gg-q-side");
    if (!input) return;
    ev.preventDefault();
    input.focus(); input.select();
  });

  /* ---------- open a hook when the address points at it ---------- */
  function openHash() {
    var id = decodeURIComponent(location.hash.slice(1)); if (!id) return;
    var el = document.getElementById(id); if (!el) return;
    if (el.tagName === "DETAILS") {
      el.hidden = false; el.open = true;
      var g = el.closest(".cat-group"); if (g) g.hidden = false;
      setTimeout(function () { el.scrollIntoView({ block: "start" }); }, 0);
    }
  }
  window.addEventListener("hashchange", openHash);
  openHash();

  /* ---------- calm, purposeful entrance motion ---------- */
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".panel, .schema-story, .gg-tile, .gg-area, .gg-ovg, .ixg, section.c, .toc > div"));
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("gg-motion-ready");
    revealItems.forEach(function (item) { item.classList.add("gg-reveal"); });
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -7%", threshold: .04 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add("in-view"); });
  }
})();
