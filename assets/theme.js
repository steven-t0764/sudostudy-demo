// Light/dark theme. Follows the system unless the visitor picks one; the pick is remembered in this browser.
(function () {
  var KEY = "sudostudy.demo.theme";
  var root = document.documentElement;
  try { var saved = localStorage.getItem(KEY); if (saved === "light" || saved === "dark") root.dataset.theme = saved; } catch (e) {}
  document.addEventListener("click", function (e) {
    var btn = e.target.closest && e.target.closest("[data-theme-toggle]");
    if (!btn) return;
    // A page can set data-default-theme="light" to start light (like the app) instead of following the system.
    var dark = root.dataset.theme ? root.dataset.theme === "dark" : root.dataset.defaultTheme ? root.dataset.defaultTheme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem(KEY, root.dataset.theme); } catch (e) {}
  });
})();
