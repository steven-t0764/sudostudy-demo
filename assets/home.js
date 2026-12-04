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
    toggle.addEventListener("click", function () { drawer.classList.toggle("open"); });
    drawer.querySelectorAll("a").forEach(function (a) {
      a.addEventListener("click", function () { drawer.classList.remove("open"); });
    });
  }
})();
