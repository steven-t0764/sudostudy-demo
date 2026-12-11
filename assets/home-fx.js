// Home page effects: a soft glow that follows the mouse over cards, and the
// "How it works" line that fills as you scroll. Both are decoration only:
// without this script every card and step is fully visible.
(function () {
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Glow: CSS paints it from --mx/--my. Mouse only; touch has no hover.
  if (window.matchMedia("(hover: hover)").matches && !reduce) {
    var frame = 0, last = null;
    document.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      last = e;
      if (frame) return;
      frame = requestAnimationFrame(function () {
        frame = 0;
        var card = last.target.closest && last.target.closest(".glow");
        if (!card) return;
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", last.clientX - r.left + "px");
        card.style.setProperty("--my", last.clientY - r.top + "px");
      });
    }, { passive: true });
  }

  // Scroll line: fill follows how far the steps have been scrolled into view.
  var grid = document.querySelector(".steps-grid");
  if (!grid || reduce) return;
  var steps = Array.prototype.slice.call(grid.querySelectorAll(".step-card"));
  grid.classList.add("fx");
  var ticking = false;
  function update() {
    ticking = false;
    var h = window.innerHeight, mark = h * 0.72;
    var rect = grid.getBoundingClientRect();
    var p = Math.min(1, Math.max(0, (mark - rect.top) / Math.max(1, rect.height)));
    grid.style.setProperty("--p", p.toFixed(3));
    steps.forEach(function (s) {
      s.classList.toggle("on", s.getBoundingClientRect().top < mark);
    });
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(update); }
  }, { passive: true });
  window.addEventListener("resize", update);
  update();
})();
