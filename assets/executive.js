(function () {
  var links = Array.prototype.slice.call(document.querySelectorAll(".exec-aside nav a[href^='#']"));
  var sections = links.map(function (a) { return document.querySelector(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) { a.classList.toggle("on", a.getAttribute("href") === "#" + entry.target.id); });
      });
    }, { rootMargin: "-18% 0px -70%", threshold: 0 });
    sections.forEach(function (section) { observer.observe(section); });
  }

  document.querySelectorAll("[data-copy-path]").forEach(function (button) {
    button.addEventListener("click", function () {
      var path = button.getAttribute("data-copy-path");
      if (!navigator.clipboard || !path) return;
      navigator.clipboard.writeText(path).then(function () {
        var old = button.textContent; button.textContent = "Copied";
        setTimeout(function () { button.textContent = old; }, 1300);
      });
    });
  });

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var revealItems = Array.prototype.slice.call(document.querySelectorAll(".exec-section, .exec-hero, .pattern"));
  if (!reduceMotion && "IntersectionObserver" in window) {
    document.documentElement.classList.add("exec-motion-ready");
    revealItems.forEach(function (item) { item.classList.add("exec-reveal"); });
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("in-view");
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -7%", threshold: .04 });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  }
})();
