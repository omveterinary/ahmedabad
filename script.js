(function () {
  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  var hasIO = "IntersectionObserver" in window;

  // Theme toggle (saved in this browser), with a smooth cross-fade where supported.
  var themeBtn = document.getElementById("theme-toggle");
  var systemDark = window.matchMedia("(prefers-color-scheme: dark)");
  function currentTheme() {
    if (root.dataset.theme) return root.dataset.theme;
    return systemDark.matches ? "dark" : "light";
  }
  function syncThemeBtn() {
    var dark = currentTheme() === "dark";
    themeBtn.setAttribute("aria-pressed", String(dark));
    themeBtn.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
  }
  themeBtn.addEventListener("click", function () {
    var next = currentTheme() === "dark" ? "light" : "dark";
    function apply() {
      root.dataset.theme = next;
      try { localStorage.setItem("ovh-theme", next); } catch (e) { /* storage blocked */ }
      syncThemeBtn();
    }
    if (document.startViewTransition && !reduceMotion.matches) document.startViewTransition(apply);
    else apply();
  });
  // Follow the system setting live while the visitor hasn't picked a theme.
  if (systemDark.addEventListener) systemDark.addEventListener("change", syncThemeBtn);
  syncThemeBtn();

  // Mobile menu: closes on link tap, Escape or a tap outside; focus moves into it on open.
  var menuBtn = document.getElementById("menu-btn");
  var links = document.getElementById("nav-links");
  function menuOpen() { return links.classList.contains("open"); }
  function setMenu(open) {
    links.classList.toggle("open", open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    if (open) { var first = links.querySelector("a"); if (first) first.focus({ preventScroll: true }); }
  }
  menuBtn.addEventListener("click", function () { setMenu(!menuOpen()); });
  links.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("click", function (e) {
    if (menuOpen() && !links.contains(e.target) && !menuBtn.contains(e.target)) setMenu(false);
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && menuOpen()) { setMenu(false); menuBtn.focus(); }
  });

  // Header shadow after scrolling.
  var header = document.getElementById("header");
  function onScroll() { header.classList.toggle("scrolled", window.scrollY > 10); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Stagger index for cards in a grid; restarts each row so later rows don't wait.
  [[".strip-grid", 4], [".services-grid", 3], [".facility-list", 2], [".why-grid", 4], [".review-grid", 3], [".advanced-grid", 3], [".branch-grid", 3]].forEach(function (g) {
    var el = document.querySelector(g[0]);
    if (!el) return;
    Array.prototype.forEach.call(el.children, function (child, i) { child.style.setProperty("--i", String(i % g[1])); });
  });

  // Reveal on scroll. Once the entrance is over, drop the delay so hovers feel instant.
  var items = document.querySelectorAll(".reveal");
  function revealed(el) {
    el.classList.add("in");
    var i = Number(el.style.getPropertyValue("--i")) || 0;
    setTimeout(function () { el.classList.add("done"); }, 750 + i * 90);
  }
  if (hasIO) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { revealed(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    items.forEach(function (el) { io.observe(el); });
  } else {
    items.forEach(revealed);
  }

  // Count-up for the hero numbers (the final value is already in the HTML).
  var counters = document.querySelectorAll("[data-count]");
  if (!reduceMotion.matches && window.requestAnimationFrame) {
    counters.forEach(function (el) {
      var end = parseFloat(el.dataset.count), dec = Number(el.dataset.dec || 0), start = null;
      function step(t) {
        // Starts on the first real frame, so the HTML value stays if frames never run.
        if (start === null) start = t;
        var p = Math.min(1, (t - start) / 1400);
        el.textContent = (end * (1 - Math.pow(1 - p, 3))).toFixed(dec);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    });
  }

  // Pause the hero's looping animations while it's off screen (saves battery).
  var hero = document.querySelector(".hero");
  if (hasIO && hero) {
    new IntersectionObserver(function (entries) { hero.classList.toggle("paused", !entries[0].isIntersecting); }).observe(hero);
  }

  // Scrollspy: highlight the nav link for the section in view.
  var navMap = {};
  links.querySelectorAll('a[href^="#"]').forEach(function (a) { navMap[a.getAttribute("href").slice(1)] = a; });
  if (hasIO) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        Object.keys(navMap).forEach(function (id) { navMap[id].classList.toggle("active", id === en.target.id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    document.querySelectorAll("main section[id]").forEach(function (s) { spy.observe(s); });
  }

  // Hide the floating mobile call button where it would cover the CTA or footer.
  var mobileCall = document.getElementById("mobile-call");
  if (hasIO && mobileCall) {
    var covering = new Set();
    var mio = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) covering.add(en.target); else covering.delete(en.target); });
      mobileCall.classList.toggle("is-hidden", covering.size > 0);
    });
    ["cta", "footer"].forEach(function (id) { var el = document.getElementById(id); if (el) mio.observe(el); });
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
    // OPD follows the listed hours; emergency care is open 24x7, so "closed" never means unavailable.
    if (open) {
      el.className = "open-status is-open";
      el.textContent = "OPD open now · closes at " + fmt(open[1]) + " · Emergency 24×7";
    } else {
      var next = SLOTS.find(function (s) { return mins < s[0]; });
      el.className = "open-status is-emergency";
      el.textContent = "Emergency care open now (24×7) · OPD opens at " + fmt((next || SLOTS[0])[0]) + (next ? " today" : " tomorrow");
    }
  }
  updateStatus();
  setInterval(updateStatus, 60000);

  document.getElementById("year").textContent = String(new Date().getFullYear());

  // Map loads only when asked for.
  var map = document.getElementById("map");
  document.getElementById("map-load").addEventListener("click", function () {
    var f = document.createElement("iframe");
    f.title = "Map showing Om Veterinary Hospital, Ratnakar Halcyon, Jodhpur, Ahmedabad";
    f.referrerPolicy = "no-referrer-when-downgrade";
    f.src = map.dataset.src;
    map.innerHTML = "";
    map.appendChild(f);
  });

  // Gallery filters: outgoing tiles fade first, then the new set staggers in.
  var grid = document.getElementById("gallery-grid");
  var chips = document.querySelectorAll(".gallery-filters .chip");
  function restagger() {
    var n = 0;
    grid.querySelectorAll(".g-item").forEach(function (li) { if (!li.hidden) li.style.setProperty("--i", String(n++)); });
  }
  restagger();
  if (hasIO) {
    var gio = new IntersectionObserver(function (entries) {
      if (entries[0].isIntersecting) { grid.classList.add("in"); gio.disconnect(); }
    }, { threshold: 0.08 });
    gio.observe(grid);
  } else {
    grid.classList.add("in");
  }
  chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
      var f = chip.dataset.filter;
      chips.forEach(function (c) { var on = c === chip; c.classList.toggle("active", on); c.setAttribute("aria-pressed", String(on)); });
      grid.classList.add("leaving");
      setTimeout(function () {
        grid.querySelectorAll(".g-item").forEach(function (li) { li.hidden = f !== "all" && li.dataset.cat !== f; });
        restagger();
        grid.classList.remove("leaving", "in");
        void grid.offsetWidth;
        grid.classList.add("in");
      }, reduceMotion.matches ? 0 : 170);
    });
  });

  // Lightbox: fade in/out, cross-fade between photos, swipe, keyboard, and the page behind made inert.
  var lb = document.getElementById("lightbox");
  var lbImg = lb.querySelector("img");
  var lbCap = lb.querySelector("figcaption");
  var behind = [document.querySelector(".topbar"), header, document.getElementById("main"), document.getElementById("footer"), mobileCall];
  var current = 0, opener = null;
  function visibleButtons() { return Array.prototype.filter.call(grid.querySelectorAll(".g-item button"), function (b) { return !b.closest(".g-item").hidden; }); }
  function preload(i) { var list = visibleButtons(); var b = list[(i + list.length) % list.length]; if (b) new Image().src = b.dataset.full; }
  function show(i, animate) {
    var list = visibleButtons();
    current = (i + list.length) % list.length;
    var b = list[current], img = b.querySelector("img");
    function swap() {
      lbImg.src = b.dataset.full;
      lbImg.alt = img.alt;
      lbCap.textContent = b.querySelector("span").textContent + " · " + (current + 1) + " / " + list.length;
      lbImg.classList.remove("swap");
    }
    if (animate && !reduceMotion.matches) { lbImg.classList.add("swap"); setTimeout(swap, 180); } else swap();
    preload(current + 1); preload(current - 1);
  }
  function setInert(on) { behind.forEach(function (el) { if (el) el.inert = on; }); }
  function closeLb() {
    if (lb.hidden) return;
    lb.classList.add("closing");
    setTimeout(function () {
      lb.hidden = true;
      lb.classList.remove("closing");
      setInert(false);
      document.body.style.overflow = "";
      if (opener) opener.focus();
    }, reduceMotion.matches ? 0 : 200);
  }
  grid.addEventListener("click", function (e) {
    var b = e.target.closest("button");
    if (!b) return;
    opener = b;
    show(visibleButtons().indexOf(b), false);
    lb.hidden = false;
    setInert(true);
    document.body.style.overflow = "hidden";
    lb.querySelector(".lb-close").focus();
  });
  lb.querySelector(".lb-close").addEventListener("click", closeLb);
  lb.querySelector(".lb-prev").addEventListener("click", function () { show(current - 1, true); });
  lb.querySelector(".lb-next").addEventListener("click", function () { show(current + 1, true); });
  lb.addEventListener("click", function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener("keydown", function (e) {
    if (lb.hidden) return;
    if (e.key === "Escape") closeLb();
    else if (e.key === "ArrowLeft") show(current - 1, true);
    else if (e.key === "ArrowRight") show(current + 1, true);
  });
  // Swipe left/right on touch screens.
  var startX = null;
  lb.addEventListener("pointerdown", function (e) { if (e.pointerType !== "mouse") startX = e.clientX; });
  lb.addEventListener("pointerup", function (e) {
    if (startX === null) return;
    var dx = e.clientX - startX;
    startX = null;
    if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1), true);
  });
})();
