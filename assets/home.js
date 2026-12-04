// Home page: product preview tabs and the phone menu. The waitlist form lives in landing.js.
(function () {
  var tabs = document.querySelectorAll(".preview-tab[data-panel]");
  tabs.forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".preview-panel").forEach(function (el) { el.classList.remove("active"); });
      tabs.forEach(function (t) { t.classList.remove("active"); });
      var target = document.getElementById("preview-" + btn.getAttribute("data-panel"));
      if (target) target.classList.add("active");
      btn.classList.add("active");
    });
  });

  var drawer = document.getElementById("mobile-drawer");
  var toggle = document.querySelector("[data-menu-toggle]");
  if (drawer && toggle) {
    var setMenu = function (open) {
      drawer.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "Close" : "Menu";
    };
    toggle.addEventListener("click", function () { setMenu(!drawer.classList.contains("open")); });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && drawer.classList.contains("open")) { setMenu(false); toggle.focus(); }
    });
  }
})();
