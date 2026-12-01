// /schools/ page: loops the example "live round" so the mocks feel alive.
// Decorative only. Sends nothing, and stays still when the user prefers reduced motion.
(function () {
  var timers = document.querySelectorAll("[data-timer]");
  var bar = document.querySelector("[data-answered]");
  var count = document.querySelector("[data-answered-n]");
  var screen = document.querySelector(".screen");
  var TOTAL = 28, ROUND = 20;

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    if (screen) screen.classList.add("revealed");
    return;
  }

  var left = ROUND;
  function render() {
    var answered = Math.min(TOTAL, Math.round(((ROUND - left) / (ROUND - 4)) * TOTAL));
    timers.forEach(function (t) { t.textContent = "0:" + String(left).padStart(2, "0"); });
    if (count) count.textContent = answered;
    // Setting a style through the DOM is allowed by the page CSP; inline style attributes are not.
    if (bar) bar.style.width = (answered / TOTAL) * 100 + "%";
    if (screen) screen.classList.toggle("revealed", left === 0);
  }
  render();
  var hold = 0; // keep the revealed answer up for a few seconds before the next round
  setInterval(function () {
    if (left === 0 && hold < 4) { hold++; return; }
    if (left === 0) { hold = 0; left = ROUND; } else { left--; }
    render();
  }, 1000);
})();
