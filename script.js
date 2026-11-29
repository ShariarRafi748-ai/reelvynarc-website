// Reelvyn ARC — small progressive-enhancement script (no dependencies).
(function () {
  "use strict";
  document.documentElement.classList.remove("no-js");

  // Sticky header style on scroll
  var header = document.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 12);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  // Mobile navigation
  var toggle = document.querySelector(".nav-toggle");
  var links = document.getElementById("nav-links");
  function setMenu(open) {
    if (!toggle || !links) return;
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    links.classList.toggle("open", open);
    if (header) header.classList.toggle("menu-open", open);
  }
  if (toggle && links) {
    toggle.addEventListener("click", function () {
      setMenu(toggle.getAttribute("aria-expanded") !== "true");
    });
    links.addEventListener("click", function (e) {
      if (e.target.closest("a")) setMenu(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("open")) {
        setMenu(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (links.classList.contains("open") && header && !header.contains(e.target)) {
        setMenu(false);
      }
    });
    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) setMenu(false);
    });
  }

  // Reveal-on-scroll
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  // Card hover glow follows the pointer
  document.querySelectorAll(".card").forEach(function (card) {
    card.addEventListener("pointermove", function (e) {
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (e.clientX - r.left) + "px");
      card.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  // Keep placeholder social links and unconfigured download buttons non-navigating
  document.querySelectorAll('[data-placeholder="true"], [aria-disabled="true"]').forEach(function (el) {
    el.addEventListener("click", function (e) { e.preventDefault(); });
    el.addEventListener("auxclick", function (e) { e.preventDefault(); });
    el.addEventListener("keydown", function (e) {
      if (e.key === "Enter" || e.key === " ") e.preventDefault();
    });
  });

  // Interactive Source Video preview player
  var pvSource = document.getElementById("pv-source");
  var pvVideo = document.getElementById("source-preview-video");
  var pvOverlay = document.getElementById("pv-play-overlay");
  var pvToggle = document.getElementById("pv-toggle-btn");
  var pvTimeline = document.getElementById("pv-timeline");
  var pvTime = document.getElementById("pv-time");
  var pvMute = document.getElementById("pv-mute-btn");

  if (pvSource && pvVideo && pvTimeline && pvTime) {
    var formatSec = function (sec) {
      if (!isFinite(sec) || sec < 0) sec = 0;
      var total = Math.floor(sec);
      var m = Math.floor(total / 60);
      var s = total % 60;
      return m + ":" + (s < 10 ? "0" : "") + s;
    };

    var syncUI = function () {
      var dur = isFinite(pvVideo.duration) && pvVideo.duration > 0 ? pvVideo.duration : 39;
      var cur = isFinite(pvVideo.currentTime) ? pvVideo.currentTime : 0;
      var pct = Math.max(0, Math.min(100, (cur / dur) * 100));
      pvTimeline.value = pct.toFixed(1);
      pvTimeline.style.setProperty("--progress", pct.toFixed(2) + "%");
      pvTime.textContent = formatSec(cur) + " / " + formatSec(dur);
    };

    var syncPlayState = function () {
      var playing = !pvVideo.paused && !pvVideo.ended;
      pvSource.classList.toggle("is-playing", playing);
      if (pvOverlay) pvOverlay.setAttribute("aria-label", playing ? "Pause source video preview" : "Play source video preview");
      if (pvToggle) pvToggle.setAttribute("aria-label", playing ? "Pause source video" : "Play source video");
    };

    var togglePlay = function () {
      if (pvVideo.paused || pvVideo.ended) {
        var p = pvVideo.play();
        if (p && typeof p.catch === "function") p.catch(function () {});
      } else {
        pvVideo.pause();
      }
    };

    if (pvOverlay) pvOverlay.addEventListener("click", togglePlay);
    if (pvToggle) pvToggle.addEventListener("click", togglePlay);
    pvVideo.addEventListener("click", togglePlay);

    pvVideo.addEventListener("play", syncPlayState);
    pvVideo.addEventListener("pause", syncPlayState);
    pvVideo.addEventListener("ended", function () {
      syncPlayState();
      syncUI();
    });
    pvVideo.addEventListener("loadedmetadata", syncUI);
    pvVideo.addEventListener("durationchange", syncUI);
    pvVideo.addEventListener("timeupdate", syncUI);

    pvTimeline.addEventListener("input", function () {
      var dur = isFinite(pvVideo.duration) && pvVideo.duration > 0 ? pvVideo.duration : 39;
      var pct = Math.max(0, Math.min(100, Number(pvTimeline.value) || 0));
      pvVideo.currentTime = (pct / 100) * dur;
      pvTimeline.style.setProperty("--progress", pct.toFixed(2) + "%");
      pvTime.textContent = formatSec(pvVideo.currentTime) + " / " + formatSec(dur);
    });

    if (pvMute) {
      pvMute.addEventListener("click", function () {
        pvVideo.muted = !pvVideo.muted;
        pvSource.classList.toggle("is-muted", pvVideo.muted);
        pvMute.setAttribute("aria-label", pvVideo.muted ? "Unmute audio" : "Mute audio");
      });
    }

    syncUI();
    syncPlayState();
  }

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
