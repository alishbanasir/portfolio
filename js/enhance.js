/* =========================================================
   enhance.js — interactive polish (no text changes)
   ========================================================= */
(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;

  /* ---------- Preloader ---------- */
  function hidePreloader() {
    var pre = document.querySelector(".ax-preloader");
    if (!pre || pre.classList.contains("done")) return;
    pre.classList.add("done");
    setTimeout(function () { pre.remove(); }, 600);
  }
  window.addEventListener("load", function () { setTimeout(hidePreloader, 250); });
  setTimeout(hidePreloader, 2500); // never block the page for long

  document.addEventListener("DOMContentLoaded", function () {
    /* ---------- Scroll progress, glass navbar, back-to-top ---------- */
    var bar = document.createElement("div");
    bar.className = "ax-progress";
    document.body.appendChild(bar);

    var topBtn = document.createElement("button");
    topBtn.className = "ax-top";
    topBtn.type = "button";
    topBtn.setAttribute("aria-label", "Back to top");
    topBtn.innerHTML = "&#8593;";
    topBtn.addEventListener("click", function () { window.scrollTo({ top: 0, behavior: "smooth" }); });
    document.body.appendChild(topBtn);

    var nav = document.querySelector(".navbar");
    var ticking = false;
    function onScroll() {
      var h = document.documentElement;
      var max = h.scrollHeight - h.clientHeight;
      var y = h.scrollTop || document.body.scrollTop;
      bar.style.width = (max > 0 ? (y / max) * 100 : 0) + "%";
      if (nav) nav.classList.toggle("ax-scrolled", y > 10);
      topBtn.classList.toggle("show", y > 600);
      ticking = false;
    }
    window.addEventListener("scroll", function () {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    /* ---------- Typing effect (types the existing text) ---------- */
    var typed = document.querySelector("[data-ax-type]");
    if (typed && !reduceMotion) {
      var full = typed.textContent.trim();
      typed.setAttribute("aria-label", full);
      typed.style.minHeight = typed.offsetHeight + "px"; // no layout jump
      typed.textContent = "";
      typed.classList.add("ax-typed");
      var i = 0;
      setTimeout(function step() {
        typed.textContent = full.slice(0, ++i);
        if (i < full.length) setTimeout(step, 32);
        else typed.classList.add("ax-typed-done");
      }, 700);
    }

    /* ---------- Count-up numbers ---------- */
    var counters = document.querySelectorAll("[data-count]");
    function runCount(el) {
      var target = parseInt(el.getAttribute("data-count"), 10);
      var suffix = el.getAttribute("data-suffix") || "";
      if (reduceMotion) { el.textContent = target + suffix; return; }
      var start = null;
      function frame(t) {
        if (!start) start = t;
        var p = Math.min((t - start) / 1400, 1);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) requestAnimationFrame(frame);
      }
      requestAnimationFrame(frame);
    }
    if (counters.length && "IntersectionObserver" in window) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { runCount(e.target); io.unobserve(e.target); }
        });
      }, { threshold: 0.4 });
      counters.forEach(function (c) { io.observe(c); });
    } else {
      counters.forEach(runCount);
    }

    /* ---------- "Live" badge on project cards ---------- */
    document.querySelectorAll(".universal-card").forEach(function (card) {
      var link = card.querySelector('a[href^="http"]');
      var top = card.querySelector(".project-category-top");
      if (!link || !top || top.querySelector(".ax-live")) return;
      var badge = document.createElement("span");
      badge.className = "ax-live";
      badge.innerHTML = '<span class="ax-dot"></span>Live';
      top.appendChild(badge);
    });

    /* ---------- Hover preview inside project screenshots ---------- */
    // Full-page captures of the live sites (tall images that scroll on hover).
    var fullPage = { "zks.png": 3.9, "blog1.png": 2.8, "furniture.png": 3.9, "olx.png": 3.9, "image.png": 1.2 };
    document.querySelectorAll(".universal-card .project-content-bottom > img").forEach(function (img) {
      var name = (img.getAttribute("src") || "").split("/").pop();
      var shot = document.createElement("div");
      shot.className = "ax-shot";
      img.parentNode.insertBefore(shot, img);
      shot.appendChild(img);
      if (fullPage[name]) {
        var layer = document.createElement("div");
        layer.className = "ax-shot-scroll";
        layer.setAttribute("aria-hidden", "true");
        layer.style.backgroundImage = "url('/assests/images/scroll/" + name.replace(".png", ".jpg") + "')";
        layer.style.setProperty("--ax-dur", Math.max(3, fullPage[name] * 2.2) + "s");
        shot.appendChild(layer);
      } else {
        shot.classList.add("ax-pan");
      }
    });

    /* ---------- Subtle 3D tilt (desktop only) ---------- */
    if (finePointer && !reduceMotion) {
      document.querySelectorAll(".universal-card").forEach(function (card) {
        card.addEventListener("mousemove", function (e) {
          var r = card.getBoundingClientRect();
          var x = (e.clientX - r.left) / r.width - 0.5;
          var y = (e.clientY - r.top) / r.height - 0.5;
          card.style.transform =
            "perspective(900px) translateY(-6px) rotateX(" + (-y * 6).toFixed(2) + "deg) rotateY(" + (x * 6).toFixed(2) + "deg)";
        });
        card.addEventListener("mouseleave", function () { card.style.transform = ""; });
      });
    }
  });
})();
