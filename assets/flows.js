(function () {
  function parse(spec) {
    var out = [];
    spec.split(",").forEach(function (part) {
      var m = part.trim().match(/^(\w+):(\d+)(?:-(\d+))?$/);
      if (!m) return;
      var a = +m[2], b = m[3] ? +m[3] : a;
      out.push({ key: m[1], a: a, b: b });
    });
    return out;
  }
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  function inView(el, pad) {
    var r = el.getBoundingClientRect();
    return r.top >= pad && r.bottom <= window.innerHeight - pad;
  }
  function activate(btn, opts) {
    opts = opts || {};
    var panel = btn.closest(".panel");
    var code = panel.querySelector(".code");
    panel.querySelectorAll(".step.active").forEach(function (s) { s.classList.remove("active"); });
    panel.querySelectorAll(".cl.hl").forEach(function (l) { l.classList.remove("hl"); });
    var step = btn.closest(".step");
    step.classList.add("active");
    var first = null;
    btn._ranges.forEach(function (r) {
      for (var n = r.a; n <= r.b; n++) {
        var l = code.querySelector('.cl[data-k="' + r.key + ":" + n + '"]');
        if (l) { l.classList.add("hl"); if (!first) first = l; }
      }
    });
    if (opts.scrollCode && first) {
      var codeRect = code.getBoundingClientRect(), lineRect = first.getBoundingClientRect();
      var top = code.scrollTop + lineRect.top - codeRect.top, view = code.scrollTop, h = code.clientHeight;
      if (top < view + 40 || top > view + h - 60) {
        code.scrollTo({ top: Math.max(0, top - 48), behavior: reduceMotion ? "auto" : "smooth" });
      }
    }
    if (opts.scrollStep) {
      var pane = panel.querySelector(".flowcol");
      var paneScrolls = getComputedStyle(pane).overflowY === "auto" && pane.scrollHeight > pane.clientHeight;
      if (paneScrolls) {
        var top = step.offsetTop, h = pane.clientHeight;
        if (top < pane.scrollTop + 10 || top + step.offsetHeight > pane.scrollTop + h - 10) {
          pane.scrollTo({ top: Math.max(0, top - h / 2 + step.offsetHeight / 2), behavior: reduceMotion ? "auto" : "smooth" });
        }
      } else if (opts.fromClick && !inView(step, 24)) {
        step.scrollIntoView({ block: "center", behavior: reduceMotion ? "auto" : "smooth" });
      }
    }
  }
  document.querySelectorAll(".panel").forEach(function (panel) {
    var boxes = panel.querySelectorAll(".box");
    // map each code line to the most specific step that covers it
    var lineToBox = {};
    boxes.forEach(function (b) {
      b._ranges = parse(b.dataset.hl);
      var size = b._ranges.reduce(function (s, r) { return s + (r.b - r.a + 1); }, 0);
      b._ranges.forEach(function (r) {
        for (var n = r.a; n <= r.b; n++) {
          var k = r.key + ":" + n;
          if (!lineToBox[k] || lineToBox[k].size > size) lineToBox[k] = { box: b, size: size };
        }
      });
      b.addEventListener("click", function () { activate(b, { scrollCode: true }); });
      // Keyboard focus highlights the mapping without overriding a reader's manual scroll.
      // Activating the button (click, Enter, or Space) is the deliberate reveal action.
      b.addEventListener("focus", function () { activate(b, { scrollCode: false }); });
    });
    var code = panel.querySelector(".code");
    code.querySelectorAll(".cl").forEach(function (l) {
      var hit = lineToBox[l.dataset.k];
      if (hit) { l.classList.add("mapped"); l._box = hit.box; }
    });
    var current = null, pending = null;
    code.addEventListener("mouseover", function (e) {
      var l = e.target.closest(".cl");
      if (!l || !l._box || l._box === current) return;
      current = l._box;
      if (pending) cancelAnimationFrame(pending);
      pending = requestAnimationFrame(function () { activate(current, { scrollStep: false }); });
    });
    code.addEventListener("click", function (e) {
      var l = e.target.closest(".cl");
      if (l && l._box) { current = l._box; activate(l._box, { scrollStep: true, fromClick: true }); }
    });
    if (boxes[0]) activate(boxes[0], {});
  });

  document.querySelectorAll("[data-schema-story]").forEach(function (story) {
    var buttons = Array.prototype.slice.call(story.querySelectorAll("[data-schema-view]"));
    var nodes = Array.prototype.slice.call(story.querySelectorAll(".schema-node[data-groups]"));
    var stages = Array.prototype.slice.call(story.querySelectorAll(".schema-stage[data-groups]"));
    function belongs(el, view) {
      return view === "all" || (el.getAttribute("data-groups") || "").split(/\s+/).indexOf(view) >= 0;
    }
    function select(view) {
      story.setAttribute("data-view", view);
      buttons.forEach(function (button) {
        var on = button.getAttribute("data-schema-view") === view;
        button.classList.toggle("on", on);
        button.setAttribute("aria-pressed", on ? "true" : "false");
      });
      nodes.forEach(function (node) {
        var focus = belongs(node, view);
        node.classList.toggle("is-focus", view !== "all" && focus);
        node.classList.toggle("is-dim", view !== "all" && !focus);
      });
      stages.forEach(function (stage) {
        stage.classList.toggle("is-dim", view !== "all" && !belongs(stage, view));
      });
    }
    buttons.forEach(function (button) {
      button.addEventListener("click", function () { select(button.getAttribute("data-schema-view")); });
    });
    select("all");

    var panel = story.closest(".panel");
    var fullMap = panel && panel.querySelector(".erd");
    var fullLegend = panel && panel.querySelector(".legend-row");
    if (fullMap) {
      fullMap.setAttribute("data-collapsed", "true");
      if (fullLegend) fullLegend.setAttribute("data-collapsed", "true");
      var toggle = document.createElement("button");
      toggle.type = "button";
      toggle.className = "schema-map-toggle";
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Show the full foreign-key map";
      fullMap.insertAdjacentElement("beforebegin", toggle);
      toggle.addEventListener("click", function () {
        var open = toggle.getAttribute("aria-expanded") !== "true";
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
        toggle.textContent = open ? "Hide the full foreign-key map" : "Show the full foreign-key map";
        fullMap.setAttribute("data-collapsed", open ? "false" : "true");
        if (fullLegend) fullLegend.setAttribute("data-collapsed", open ? "false" : "true");
      });
    }
  });
})();
