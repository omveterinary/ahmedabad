(function () {
  var root = document.documentElement;

  // Theme toggle (saved in this browser).
  var themeBtn = document.getElementById("theme-toggle");
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  }
  function syncThemeBtn() {
    var dark = currentTheme() === "dark";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  themeBtn.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    root.dataset.theme = next;
    try { localStorage.setItem("ovh-theme", next); } catch (e) { /* storage blocked */ }
    syncThemeBtn();
  });
  syncThemeBtn();

  // Mobile menu.
  var menuBtn = document.getElementById("menu-btn");
  var links = document.getElementById("nav-links");
  function setMenu(open) {
    links.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }
  menuBtn.addEventListener("click", function () { setMenu(!links.classList.contains("open")); });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });

  // Header shadow after scrolling.
  var header = document.getElementById("header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Reveal on scroll.
  var items = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); } });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(function (el) { el.classList.add("in"); });
  }

  // Open/closed status in India time (UTC+5:30), from the listed hours.
  var SLOTS = [[9 * 60 + 30, 13 * 60 + 30], [15 * 60 + 30, 21 * 60 + 30]];
  function fmt(min) {
    var h = Math.floor(min / 60), m = min % 60, ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return h + ":" + (m < 10 ? "0" + m : m) + " " + ap;
  }
  function updateStatus() {
    var now = new Date(Date.now() + (5.5 * 60 + new Date().getTimezoneOffset()) * 60000);
    var mins = now.getHours() * 60 + now.getMinutes();
    var day = now.getDay();
    document.querySelectorAll(".hours tr").forEach(function (tr) { tr.classList.toggle("today", Number(tr.dataset.day) === day); });
    var el = document.getElementById("open-status");
    var open = SLOTS.find(function (s) { return mins >= s[0] && mins < s[1]; });
    if (open) {
      el.className = "open-status is-open";
      el.textContent = "Open now · closes at " + fmt(open[1]);
    } else {
      var next = SLOTS.find(function (s) { return mins < s[0]; });
      el.className = "open-status is-closed";
      el.textContent = "Closed now · opens at " + fmt((next || SLOTS[0])[0]) + (next ? " today" : " tomorrow") + ". For emergencies, call.";
    }
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  document.getElementById("year").textContent = String(new Date().getFullYear());
})();
