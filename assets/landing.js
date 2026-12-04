// Waiting-list form + scroll reveal. Signups go to a Google Form (free, no server of ours).
(function () {
  var cfg = window.WAITLIST || {};
  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  document.querySelectorAll("form[data-waitlist]").forEach(function (form) {
    var msg = form.parentElement.querySelector(".wl-msg");
    function say(t, cls) { msg.textContent = t; msg.className = "wl-msg" + (cls ? " " + cls : ""); }
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var email = form.elements.email.value.trim();
      if (form.elements.company.value) return say("You're on the list. We'll email you when SudoStudy opens to schools.", "ok"); // honeypot: silently drop bots
      if (!EMAIL_RE.test(email) || email.length > 254) return say("Please enter a valid email address.", "err");
      if (!cfg.FORM_ID || !cfg.EMAIL_ENTRY) return say("The waitlist isn't open quite yet. Please check back soon.", "err");
      var btn = form.querySelector("button"); btn.disabled = true; say("Joining…");
      var body = new URLSearchParams(); body.set(cfg.EMAIL_ENTRY, email);
      // no-cors: Google doesn't send CORS headers, so we can't read the reply; a resolved fetch means it was sent.
      fetch("https://docs.google.com/forms/d/e/" + cfg.FORM_ID + "/formResponse", { method: "POST", mode: "no-cors", body: body })
        .then(function () { form.reset(); say("You're on the list. We'll email you when SudoStudy opens to schools.", "ok"); })
        .catch(function () { say("Something went wrong. Please try again in a moment.", "err"); })
        .then(function () { btn.disabled = false; });
    });
  });

  var els = document.querySelectorAll(".rv");
  if (!("IntersectionObserver" in window)) { els.forEach(function (n) { n.classList.add("in"); }); return; }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
  }, { threshold: 0.12 });
  els.forEach(function (n) { io.observe(n); });
})();
