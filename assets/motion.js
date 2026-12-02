// Home page motion. Each animation plays once, when its element scrolls into view, and shows
// something the product does (a student finishing a lab, the prompt typing itself). Nothing loops.
// With reduced motion, no IntersectionObserver, or no JS, the final state is already in the HTML.
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (reduce || !("IntersectionObserver" in window)) return;

  function once(el, threshold, fn) {
    if (!el) return;
    var io = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { io.disconnect(); fn(); }
    }, { threshold: threshold });
    io.observe(el);
  }

  // Swap a value with a short fade and rise (CSS class .tick does the motion).
  function setText(el, text) {
    if (!el) return;
    el.classList.remove("tick");
    void el.offsetWidth; // restart the CSS animation
    el.textContent = text;
    el.classList.add("tick");
  }

  // Teacher view: Jordan works through the last checks and finishes; the summary updates to match.
  var dash = document.querySelector("[data-dash]");
  if (dash) {
    var checks = dash.querySelector("[data-jordan-checks]");
    var chip = dash.querySelector("[data-jordan-status]");
    var passed = dash.querySelector("[data-passed]");
    var working = dash.querySelector("[data-working]");
    // Start from the earlier state, then play forward to what the HTML says.
    checks.textContent = "3/5"; chip.textContent = "Working"; chip.className = "st work";
    passed.textContent = "18"; working.textContent = "4";
    once(dash, 0.45, function () {
      setTimeout(function () { setText(checks, "4/5"); }, 700);
      setTimeout(function () {
        setText(checks, "5/5");
        chip.textContent = "Done"; chip.className = "st done";
        setText(passed, "19"); setText(working, "3");
      }, 1600);
    });
  }

  // Divider: type "sudo" after the prompt, once. The cursor stays still afterwards.
  document.querySelectorAll("[data-type]").forEach(function (el) {
    var word = el.textContent;
    el.textContent = "";
    once(el, 1, function () {
      var i = 0;
      var t = setInterval(function () {
        el.textContent = word.slice(0, ++i);
        if (i >= word.length) clearInterval(t);
      }, 90);
    });
  });
})();
