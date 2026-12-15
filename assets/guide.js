(function () {
  /* ---------- code + notes highlighting (scoped to each .cn block) ---------- */
  function lightLines(cn, sid, spec, shouldReveal) {
    cn.querySelectorAll(".cl.hl").forEach(function (l) { l.classList.remove("hl"); });
    var first = null;
    spec.split(",").forEach(function (r) {
      var p = r.split("-"), a = +p[0], b = +(p[1] || p[0]);
      for (var n = a; n <= b; n++) {
        var l = cn.querySelector('.cl[data-sid="' + sid + '"][data-n="' + n + '"]');
        if (l) { l.classList.add("hl"); if (!first) first = l; }
      }
    });
    if (first && shouldReveal) {
      var box = first.closest(".code");
      var boxRect = box.getBoundingClientRect();
      var lineRect = first.getBoundingClientRect();
      var top = box.scrollTop + lineRect.top - boxRect.top;
      if (top < box.scrollTop + 30 || top > box.scrollTop + box.clientHeight - 40) {
        box.scrollTo({ top: Math.max(0, top - 60), behavior: "auto" });
      }
    }
  }
  function noteNumber(b) {
    var marker = b.querySelector(".mk");
    return marker ? marker.textContent.trim() : "";
  }
  function syncPreview(b) {
    var preview = document.querySelector('.card-preview-map [data-note="' + noteNumber(b) + '"]');
    document.querySelectorAll(".card-preview-map .preview-region.on").forEach(function (x) {
      x.classList.remove("on"); x.setAttribute("aria-pressed", "false");
    });
    var out = document.querySelector(".card-preview-map .preview-selection");
    var title = b.querySelector("b"), text = b.querySelector(".nt");
    if (!preview) {
      if (out && title && text) out.innerHTML = '<b>Supporting logic · ' + title.innerHTML + '</b><span>' + text.innerHTML + ' This code supplies data or behavior rather than one bounded visible region.</span>';
      return;
    }
    preview.classList.add("on"); preview.setAttribute("aria-pressed", "true");
    if (out && title && text) out.innerHTML = '<b>' + title.innerHTML + '</b><span>' + text.innerHTML + '</span>';
  }
  function activate(b, options) {
    var cn = b.closest(".cn"); if (!cn) return;
    cn.querySelectorAll(".note-btn.on").forEach(function (x) { x.classList.remove("on"); });
    b.classList.add("on");
    lightLines(cn, b.dataset.sid, b.dataset.lines, !!(options && options.reveal));
    syncPreview(b);
  }
  var noteBtns = document.querySelectorAll(".cn .note-btn");
  noteBtns.forEach(function (b) {
    function go() { if (!b.classList.contains("on")) activate(b, { reveal: false }); }
    b.addEventListener("click", function () { activate(b, { reveal: true }); });
    b.addEventListener("mouseenter", go);
    b.addEventListener("focus", go);
  });
  // hovering a code line selects the note that covers it
  var lineToNote = {};
  noteBtns.forEach(function (b) {
    b.dataset.lines.split(",").forEach(function (r) {
      var p = r.split("-"), a = +p[0], bb = +(p[1] || p[0]);
      for (var n = a; n <= bb; n++) { var k = b.dataset.sid + ":" + n; if (!lineToNote[k]) lineToNote[k] = b; }
    });
  });
  document.querySelectorAll(".cn .code").forEach(function (code) {
    code.addEventListener("mouseover", function (e) {
      var l = e.target.closest(".cl"); if (!l) return;
      var b = lineToNote[l.dataset.sid + ":" + l.dataset.n];
      if (b && !b.classList.contains("on")) activate(b, { reveal: false });
    });
    code.addEventListener("click", function (e) {
      var l = e.target.closest(".cl"); if (!l) return;
      var b = lineToNote[l.dataset.sid + ":" + l.dataset.n];
      if (b) activate(b, { reveal: false });
    });
  });
  noteBtns.forEach(function (b) {
    var firstRange = b.dataset.lines.split(",")[0].split("-");
    var firstLine = b.closest(".cn").querySelector('.cl[data-sid="' + b.dataset.sid + '"][data-n="' + firstRange[0] + '"]');
    if (!firstLine) return;
    firstLine.classList.add("mapped"); firstLine.tabIndex = 0;
    firstLine.setAttribute("role", "button");
    firstLine.setAttribute("aria-label", "Show explanation " + noteNumber(b));
    firstLine.addEventListener("focus", function () { activate(b, { reveal: false }); });
    firstLine.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); activate(b, { reveal: false }); }
    });
  });

  /* ---------- reconstructed card preview ↔ code ↔ explanation maps ---------- */
  (function () {
    var file = (location.pathname.split("/").pop() || "").toLowerCase();
    var maps = {
      "gcard.html": { title: "Guest property card", sub: "Search result card", states: ["default", "selected", "photo loading", "signed out"], regions: [[9,"Photo carousel","display"],[10,"Favorite heart","action"],[12,"Property title","display"],[14,"Certified shield","state"],[15,"Type, guests & date","data"],[16,"Safety information link","action"],[17,"Certification badges","state"],[18,"Match badge & price","data"]] },
      "titlecard.html": { title: "Property title card", sub: "Public property detail header", states: ["certified", "in progress", "expired", "booking links missing"], regions: [[4,"Status banners","state"],[5,"Card inputs","data"],[6,"Expiry calculation","data"],[7,"Detail chips","display"],[8,"Status display","state"],[9,"Booking links","action"]] },
      "portal.html": { title: "Inspector portal", sub: "Role-aware navigation cards", states: ["loading", "qualified", "not qualified", "platform admin"], regions: [[8,"Qualification notice","state"],[10,"Shared portal card","display"],[11,"My Inspections","action"],[12,"Management","action"],[13,"Training","action"],[14,"Settings","action"],[15,"Admin tools","state"]] },
      "roadmap.html": { title: "Qualification roadmap", sub: "Inspector onboarding progress", states: ["identity pending", "training incomplete", "no company", "agreements stale"], regions: [[7,"Identity step","state"],[8,"Training step","state"],[9,"Company step","state"],[10,"Agreement step","state"],[11,"Remaining count","data"]] },
      "training.html": { title: "Training card", sub: "Training status and secure hand-off", states: ["incomplete", "complete", "token refresh", "new tab"], regions: [[3,"Completion status","state"],[4,"Completed tick","display"],[5,"Open training button","action"],[7,"Fresh session tokens","data"],[9,"Navigation choice","action"],[11,"Hidden token form","data"]] },
      "cotiers.html": { title: "Company information", sub: "Different fields by membership tier", states: ["public", "employee", "leadership"], regions: [[2,"General information","display"],[3,"Compliance panel","state"],[4,"Licenses & team","action"],[5,"Invitations","state"],[8,"Permission tier","data"],[9,"Public fields","data"],[10,"Employee fields","data"],[11,"Leadership fields","data"]] },
      "licenses.html": { title: "Licenses", sub: "Company credential list", states: ["loading", "error", "empty", "list"], regions: [[3,"Loading / error / empty","state"],[4,"License row","display"],[5,"Login gate","state"],[6,"Leadership gate","state"],[7,"Sensitive numbers removed","data"]] },
      "team.html": { title: "Company team", sub: "Filtered role and status list", states: ["pending", "active", "inactive", "non-leader view"], regions: [[4,"Role filter & sort","action"],[5,"Counts","data"],[6,"Leader controls","state"],[7,"Member row","display"],[11,"Pending actions","action"],[12,"Edit role","action"],[13,"Reinvite","action"],[16,"Restricted view","state"]] },
      "invites.html": { title: "Invitation card", sub: "Pending and accepted invitations", states: ["pending", "accepted", "cancelled"], regions: [[3,"Avatar tint","state"],[4,"Email & status","display"],[5,"Details popover","action"],[6,"Cancel invitation","state"],[8,"Status filter","action"],[10,"Card list","display"]] },
      "start.html": { title: "Inspection start", sub: "Choose or continue an inspection", states: ["new", "in progress", "completed", "locked"], regions: [[6,"Start new","action"],[7,"Continue","action"],[8,"Choice cards","display"],[9,"Locked notice","state"],[10,"Pre-check questions","action"],[12,"Start button","action"],[14,"Progress","data"],[16,"Selected details","state"]] },
      "room.html": { title: "Room inspection card", sub: "Questions, completion and conditional display", states: ["open", "complete", "conditional hidden", "unknown room"], regions: [[2,"Expand / collapse","action"],[4,"Completed collapse","state"],[5,"Conditional question","state"],[6,"Category groups","display"],[7,"Missing answers","data"],[9,"Complete room","action"],[11,"Border status","state"],[12,"Questions","display"],[13,"Footer","action"]] },
      "status.html": { title: "Inspection status", sub: "Progress, certification and visibility", states: ["not started", "in progress", "certified", "not certified"], regions: [[1,"Status mode","state"],[3,"In-progress wording","display"],[4,"Certified result","state"],[5,"Progress bar","data"],[6,"Badges","display"],[7,"Visibility switch","action"],[9,"Confirmation dialog","state"]] },
      "setname.html": { title: "Confirm name", sub: "Validated profile name form", states: ["loading", "editable", "saving", "locked"], regions: [[1,"Validation rules","data"],[4,"Loaded values","data"],[5,"First-time warning","state"],[6,"Save button","action"],[7,"Verified tag","state"],[8,"Action required","state"],[9,"Locked fields","state"],[10,"Warning dialog","action"]] },
      "photo.html": { title: "Profile photo", sub: "Preview, upload and visibility", states: ["placeholder", "preview", "uploading", "error"], regions: [[4,"Instant preview","display"],[5,"Upload & enable","action"],[6,"Visibility switch","action"],[7,"Photo / placeholder","state"],[8,"Image compression","data"],[9,"Replace fixed path","data"],[10,"Stored reference","data"]] },
      "verify.html": { title: "Verification & companies", sub: "Role and membership settings", states: ["not started", "pending", "complete", "needs review"], regions: [[2,"Verification state","state"],[3,"Selected roles","display"],[4,"Status message","state"],[5,"Change roles","action"],[6,"Inspector companies","display"],[7,"Membership manager","action"]] },
      "legal.html": { title: "Legal agreements", sub: "Current versions and signing status", states: ["loading", "empty", "current", "expired"], regions: [[3,"Loading / empty","state"],[4,"Agreement groups","display"],[5,"Version summary","data"],[6,"Latest document link","action"],[7,"Signed on behalf of","data"],[8,"Current / expired","state"]] },
      "product.html": { title: "Store product", sub: "Static product list backed by storage", states: ["loading image", "image missing", "ready"], regions: [[2,"Buy link","action"],[3,"Image states","state"],[4,"Category","display"],[5,"Product details","data"],[6,"Prime note & button","action"],[7,"Storage folder","data"],[8,"Public image link","data"]] }
    };
    var config = maps[file];
    if (!config || !noteBtns.length) return;
    var firstHeading = document.querySelector(".cnh"); if (!firstHeading || !firstHeading.parentNode) return;
    var section = document.createElement("section"); section.className = "card-preview-map"; section.setAttribute("aria-labelledby", "preview-map-title");
    var stateHtml = config.states.map(function (s) { return '<span>' + s + '</span>'; }).join("");
    var regionHtml = config.regions.map(function (r) { return '<button type="button" class="preview-region kind-' + r[2] + '" data-note="' + r[0] + '" aria-pressed="false"><span class="preview-kind">' + r[2] + '</span><b>' + r[1] + '</b><small>Explanation ' + r[0] + '</small></button>'; }).join("");
    section.innerHTML = '<div class="preview-map-head"><div><span class="preview-label">Reconstructed preview · not live data</span><h2 id="preview-map-title">' + config.title + '</h2><p>' + config.sub + '. Select a region to connect the visible UI, its code, and its explanation.</p></div><div class="preview-legend"><span class="kind-display">display</span><span class="kind-data">data</span><span class="kind-action">action</span><span class="kind-state">state</span></div></div><div class="preview-states" aria-label="Important states"><b>Important states</b>' + stateHtml + '</div><div class="preview-regions" role="group" aria-label="Mapped card regions">' + regionHtml + '</div><div class="preview-selection" aria-live="polite"><b>Choose a region</b><span>The matching explanation and exact code lines will highlight. Only a deliberate click scrolls a code pane.</span></div>';
    firstHeading.parentNode.insertBefore(section, firstHeading);
    section.querySelectorAll(".preview-region").forEach(function (region) {
      region.addEventListener("click", function () {
        var number = region.dataset.note;
        var note = Array.prototype.find.call(noteBtns, function (b) { return noteNumber(b) === number; });
        if (note) activate(note, { reveal: true });
      });
    });
  })();

  if (document.getElementById("sim-cache")) (function () {
  /* ---------- cache simulator ---------- */
  var S;
  function reset() {
    S = { t: 0, stale: 0, gc: 300, inspector: "A", open: false, cache: {}, log: [], why: "Start with <b>Open My Inspections</b>." };
    render();
  }
  function key(i) { return '["jobsByInspector", "' + i + '"]'; }
  function isFresh(e) { return !e.invalid && (S.t - e.at) < S.stale; }
  function log(cls, text) { S.log.unshift({ t: S.t, cls: cls, text: text }); }
  function fetchNow(k, reason) {
    log("net", "<b>Request to Supabase</b> for " + k + " (" + reason + ")");
    S.cache[k] = { at: S.t, invalid: false, unusedSince: null };
  }
  function show(k, bg) {
    var e = S.cache[k];
    if (!e) { fetchNow(k, "nothing cached"); S.screen = "Loading… then the list appears"; return "Nothing was cached for this key, so the screen waits for Supabase."; }
    e.unusedSince = null;
    if (isFresh(e)) { log("hit", "Served from cache. No request."); S.screen = "List shown instantly (fresh cache)"; return "The cached copy is still fresh, so TanStack answers without calling Supabase."; }
    log("hit", "Cached list shown instantly");
    fetchNow(k, bg);
    S.screen = "List shown instantly, quietly refreshed";
    return "The cached copy is stale, so it's shown right away and a fresh copy loads in the background. The user never sees a spinner.";
  }
  function tick(n) {
    S.t += n;
    Object.keys(S.cache).forEach(function (k) {
      var e = S.cache[k];
      if (e.unusedSince !== null && S.t - e.unusedSince >= S.gc) { delete S.cache[k]; log("gc", "Removed " + k + " (unused for 5 minutes)"); }
    });
  }
  var act = {
    open: function () {
      if (S.open) { S.why = "The page is already open."; return; }
      S.open = true; S.why = show(key(S.inspector), "stale on open");
    },
    close: function () {
      if (!S.open) { S.why = "The page isn't open."; return; }
      S.open = false; var e = S.cache[key(S.inspector)]; if (e) e.unusedSince = S.t;
      S.screen = "Page not open"; log("", "Left the page. The cache entry stays for now.");
      S.why = "Nothing is using the entry any more. It's kept for 5 minutes in case you come back.";
    },
    focus: function () {
      if (!S.open) { S.why = "Open the page first."; return; }
      var e = S.cache[key(S.inspector)];
      if (isFresh(e)) { log("hit", "Back on the tab: still fresh, no request"); S.why = "Coming back to the tab only refetches stale data."; }
      else { fetchNow(key(S.inspector), "came back to the tab"); S.why = "Returning to the tab refetches stale queries. This is how you'd see someone else's change without reloading."; }
    },
    switchI: function () {
      var old = key(S.inspector), oldE = S.cache[old];
      S.inspector = S.inspector === "A" ? "B" : "A";
      log("", "Now logged in as inspector " + S.inspector);
      if (S.open) { if (oldE) oldE.unusedSince = S.t; S.why = "The ID is part of the key, so this is a different cache entry. " + show(key(S.inspector), "stale"); }
      else S.why = "Switched inspector. Open the page to see what happens.";
    },
    accept: function () {
      if (!S.open) { S.why = "Open the page first."; return; }
      log("net", "<b>POST /api/jobs/accept</b> (the mutation)");
      log("", 'onSuccess → invalidateQueries({ queryKey: ["jobsByInspector"] })');
      Object.keys(S.cache).forEach(function (k) {
        var e = S.cache[k]; e.invalid = true;
        if (k === key(S.inspector)) fetchNow(k, "invalidated and on screen");
        else log("", k + " marked stale (not on screen, refetches next time it's used)");
      });
      S.screen = "Updated list with the accepted job";
      S.why = "Invalidating by the short key <b>[\"jobsByInspector\"]</b> matches every inspector's entry. The one on screen refetches now; the others refetch the next time they're shown.";
    },
    wait: function (n) { tick(n); S.why = "Waited " + (n >= 60 ? n / 60 + " min" : n + " s") + ". Nothing refetches just because time passed; staleness only matters at the next trigger (opening, returning to the tab, invalidating)."; }
  };
  function render() {
    var tb = document.getElementById("sim-cache"); tb.innerHTML = "";
    var ks = Object.keys(S.cache);
    if (!ks.length) tb.innerHTML = '<tr><td colspan="4" class="muted">Empty</td></tr>';
    ks.forEach(function (k) {
      var e = S.cache[k], fresh = isFresh(e), used = S.open && k === key(S.inspector);
      var tr = document.createElement("tr");
      tr.innerHTML = "<td><code>" + k + "</code></td><td>" + (S.t - e.at) + " s</td><td>" + (fresh ? '<span class="pill p-fresh">fresh</span>' : '<span class="pill p-stale">stale</span>') + "</td><td>" + (used ? "screen" : (e.unusedSince !== null ? "nobody (removed in " + Math.max(0, S.gc - (S.t - e.unusedSince)) + " s)" : "nobody")) + "</td>";
      tb.appendChild(tr);
    });
    document.getElementById("sim-screen").textContent = S.open ? (S.screen || "") : "Page not open";
    document.getElementById("sim-clock").textContent = "t = " + S.t + "s · inspector " + S.inspector;
    document.getElementById("sim-why").innerHTML = S.why;
    var ul = document.getElementById("sim-log"); ul.innerHTML = "";
    S.log.slice(0, 14).forEach(function (l) { var li = document.createElement("li"); li.className = l.cls; li.innerHTML = '<span class="t">' + l.t + "s</span>" + l.text; ul.appendChild(li); });
  }
  function bind(id, f) { document.getElementById(id).addEventListener("click", function () { f(); render(); }); }
  bind("b-open", act.open); bind("b-close", act.close); bind("b-focus", act.focus); bind("b-switch", act.switchI); bind("b-accept", act.accept);
  bind("b-w10", function () { act.wait(10); }); bind("b-w60", function () { act.wait(60); }); bind("b-w300", function () { act.wait(300); });
  bind("b-reset", reset);
  function setStale(v) {
    S.stale = v;
    document.getElementById("s-0").classList.toggle("on", v === 0);
    document.getElementById("s-30").classList.toggle("on", v === 30);
    S.why = v === 0 ? "staleTime 0: everything is stale immediately, so every trigger refetches." : "staleTime 30 s: for 30 seconds after a fetch, triggers are answered from the cache with no request.";
  }
  bind("s-0", function () { setStale(0); }); bind("s-30", function () { setStale(30); });
  reset();

  })();

  if (document.getElementById("seq")) (function () {
  /* ---------- webhook sequence ---------- */
  var P = ["Host's browser", "Checkout route", "Stripe", "Webhook route", "Supabase"];
  var M = [
    { f: 0, t: 1, l: "POST jobId, priceId", h: "Host clicks pay", x: "After the job is created (status pending_payment), the scheduling page asks the server for a checkout session, sending the host's login token.", w: "app/api/payments/checkout/inspection/route.ts" },
    { f: 1, t: 4, l: "read job, owner, promo", h: "Check the job and its discount", x: "Confirms the job exists and the host owns the property, and reads the promo discount from the database rather than trusting the browser.", w: "same route, lines 19–47" },
    { f: 1, t: 2, l: "coupon + Checkout session", h: "Create the Stripe session", x: "Makes a one-time coupon if there's a partial discount, then a Checkout session with <b>job_id</b> in its metadata.", w: "same route, lines 49–87" },
    { f: 1, t: 0, l: "client_secret", h: "Show the payment form", x: "The browser uses the client secret to show Stripe's embedded payment form.", w: "app/schedule-inspection/" },
    { f: 0, t: 2, l: "card details", h: "Host pays", x: "Card details go straight to Stripe. GuestGuard's servers never see them.", w: "Stripe embedded checkout" },
    { f: 2, t: 3, l: "checkout.session.completed", h: "Stripe calls the webhook", x: "Stripe sends a signed event to GuestGuard's webhook URL. This happens server to server, even if the host closed the tab.", w: "app/api/payments/stripe/webhook/route.ts" },
    { f: 3, t: 3, l: "verify signature", h: "Is it really from Stripe?", x: "Checks the signature with the webhook secret (live, then test). A fake request fails here with a 400.", w: "webhook route, lines 27–68" },
    { f: 3, t: 2, l: "get charge ID", h: "Look up the charge", x: "Retrieves the payment to get its charge ID, which later funds the payout.", w: "webhook route, lines 122–137" },
    { f: 3, t: 4, l: "job: paid, open, charge ID", h: "Mark the job paid", x: "Updates the job only if it isn't already paid, so a repeated event changes nothing. In test mode the job goes to the sandbox company instead.", w: "webhook route, lines 157–176" },
    { f: 3, t: 4, l: "promo count, host task, emails", h: "Tidy up", x: "Counts the promo code use, completes the host's task linked to this job, and queues emails in <b>scheduled_emails</b>.", w: "webhook route, lines 186–258" },
    { f: 3, t: 2, l: "200 OK", h: "Tell Stripe it worked", x: "Any error response (like a 500) makes Stripe send the event again later, which is why the job update is safe to repeat.", w: "webhook route" }
  ];
  var W = 760, colW = W / P.length, top = 46, gapY = 46, H = top + 30 + M.length * gapY;
  var ns = "http://www.w3.org/2000/svg";
  var svg = document.createElementNS(ns, "svg");
  svg.setAttribute("viewBox", "0 0 " + W + " " + H); svg.setAttribute("role", "img"); svg.setAttribute("aria-label", "Sequence diagram of the Stripe payment webhook");
  function el(n, a, p) { var e = document.createElementNS(ns, n); for (var k in a) e.setAttribute(k, a[k]); (p || svg).appendChild(e); return e; }
  function cx(i) { return colW * i + colW / 2; }
  P.forEach(function (p, i) {
    el("rect", { x: cx(i) - 66, y: 6, width: 132, height: 30, rx: 7, class: "pbox" });
    var t = el("text", { x: cx(i), y: 26, "text-anchor": "middle", class: "ptext" }); t.textContent = p;
    el("line", { x1: cx(i), y1: 36, x2: cx(i), y2: H - 6, class: "life" });
  });
  var groups = [];
  M.forEach(function (m, i) {
    var y = top + 24 + i * gapY, g = el("g", { class: "msg", tabindex: "0", role: "button", "aria-label": "Step " + (i + 1) + ": " + m.h });
    var x1 = cx(m.f), x2 = cx(m.t);
    if (m.f === m.t) {
      el("path", { d: "M" + x1 + " " + (y - 8) + " h 46 v 20 h -40" }, g);
      el("path", { d: "M" + (x1 + 6) + " " + (y + 12) + " l 8 -5 v 10 z", class: "head" }, g);
      var tt = el("text", { x: x1 + 54, y: y + 6 }, g); tt.textContent = m.l;
    } else {
      var dir = x2 > x1 ? 1 : -1;
      el("line", { x1: x1, y1: y, x2: x2 - dir * 8, y2: y }, g);
      el("path", { d: "M" + x2 + " " + y + " l " + (-dir * 9) + " -5 v 10 z", class: "head" }, g);
      var t2 = el("text", { x: (x1 + x2) / 2 + (x2 > x1 ? 8 : -8), y: y - 13, "text-anchor": "middle" }, g); t2.textContent = m.l;
    }
    el("circle", { cx: x1 - (m.f === m.t ? 0 : (x2 > x1 ? -0 : 0)), cy: y, r: 9, class: "num" }, g);
    var nt = el("text", { x: x1, y: y + 4, "text-anchor": "middle", class: "numt" }, g); nt.textContent = i + 1;
    el("rect", { x: Math.min(x1, x2) - 12, y: y - 22, width: Math.abs(x2 - x1) + 70, height: 34, class: "hit" }, g);
    g.addEventListener("click", function () { setStep(i); });
    g.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setStep(i); } });
    groups.push(g);
  });
  document.getElementById("seq").appendChild(svg);
  var cur = 0;
  function setStep(i) {
    cur = Math.max(0, Math.min(M.length - 1, i));
    groups.forEach(function (g, j) { g.classList.toggle("on", j === cur); });
    var m = M[cur];
    document.getElementById("seq-step").textContent = "Step " + (cur + 1) + " of " + M.length + " · " + P[m.f] + (m.f === m.t ? "" : " → " + P[m.t]);
    document.getElementById("seq-title").textContent = m.h;
    document.getElementById("seq-text").innerHTML = m.x;
    document.getElementById("seq-where").innerHTML = "Where: <code>" + m.w + "</code>";
    document.getElementById("seq-prev").disabled = cur === 0;
    document.getElementById("seq-next").disabled = cur === M.length - 1;
  }
  document.getElementById("seq-prev").addEventListener("click", function () { setStep(cur - 1); });
  document.getElementById("seq-next").addEventListener("click", function () { setStep(cur + 1); });
  setStep(0);

  })();

  /* ---------- async pair catalog ---------- */
  (function () {
    var q = document.getElementById("cat-q"); if (!q) return;
    var st = { kind: "all", via: "all", used: false, bw: false };
    var items = Array.prototype.slice.call(document.querySelectorAll(".hk"));
    var groups = Array.prototype.slice.call(document.querySelectorAll(".cat-group"));
    function apply() {
      var words = q.value.toLowerCase().trim().split(/\s+/).filter(Boolean), shown = 0;
      items.forEach(function (d) {
        var ok = (st.kind === "all" || d.dataset.kind === st.kind)
          && (st.via === "all" || (" " + d.dataset.via + " ").indexOf(" " + st.via + " ") >= 0)
          && (!st.used || d.dataset.unused === "0")
          && (!st.bw || d.dataset.bw === "1")
          && words.every(function (w) { return d.dataset.s.indexOf(w) >= 0; });
        d.hidden = !ok; if (ok) shown++;
      });
      groups.forEach(function (g) { g.hidden = !g.querySelector(".hk:not([hidden])"); });
      document.getElementById("cat-count").textContent = "Showing " + shown + " of " + items.length + " hooks";
      document.getElementById("cat-empty").hidden = shown > 0;
    }
    q.addEventListener("input", apply);
    document.querySelectorAll(".cat-ctrl [data-kind]").forEach(function (b) {
      b.addEventListener("click", function () { st.kind = b.dataset.kind; document.querySelectorAll(".cat-ctrl [data-kind]").forEach(function (x) { x.classList.toggle("on", x === b); }); apply(); });
    });
    document.querySelectorAll(".cat-ctrl [data-via]").forEach(function (b) {
      b.addEventListener("click", function () { st.via = b.dataset.via; document.querySelectorAll(".cat-ctrl [data-via]").forEach(function (x) { x.classList.toggle("on", x === b); }); apply(); });
    });
    document.querySelectorAll(".cat-ctrl [data-flag]").forEach(function (b) {
      b.addEventListener("click", function () { var f = b.dataset.flag; st[f] = !st[f]; b.classList.toggle("on", st[f]); b.setAttribute("aria-pressed", st[f]); apply(); });
    });
    var openBtn = document.getElementById("cat-open"), allOpen = false;
    openBtn.addEventListener("click", function () {
      allOpen = !allOpen;
      items.forEach(function (d) { if (!d.hidden) d.open = allOpen; });
      openBtn.textContent = allOpen ? "Collapse all" : "Expand all shown";
    });
    apply();
  })();

})();
