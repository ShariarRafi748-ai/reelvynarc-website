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

  // Site search with live suggestions (client-side index of real site content only)
  var SEARCH_INDEX = [
    { title: "Reelvyn ARC", desc: "Free AI video clipping studio for Windows — turn long videos into viral Shorts.", href: "#top", tag: "App", keywords: "reelvyn arc app download windows free home clipping clipper" },
    { title: "AI-Powered Moment Detection", desc: "Speech, audio and visual analysis ranks the most engaging moments for you.", href: "#feature-moment-detection", tag: "Feature", keywords: "ai clipping clip highlight detection moment detection auto clipping stream highlights find moments ai highlights" },
    { title: "Automatic Shorts Generation", desc: "Turn one long video into up to 25 Shorts per run, each 10–90 seconds.", href: "#feature-auto-shorts", tag: "Feature", keywords: "auto clipping clip generator shorts generator generate clips viral clips auto shorts" },
    { title: "Smart Captions", desc: "Burned-in captions with word-by-word highlighting, plus an SRT file with every clip.", href: "#feature-captions", tag: "Feature", keywords: "captions subtitles srt burned-in captions word highlight subtitle" },
    { title: "Vertical Video Export", desc: "Export 9:16 videos at 1080×1920 for YouTube Shorts, Reels and TikTok.", href: "#feature-vertical", tag: "Feature", keywords: "9:16 vertical export youtube shorts reels tiktok 1080x1920 4:5 1:1 16:9" },
    { title: "Custom Editing", desc: "Facecam layouts, reaction zoom, your logo watermark and a streamer credit badge.", href: "#feature-editing", tag: "Feature", keywords: "video editing edit facecam layout split screen picture-in-picture reaction zoom watermark logo streamer credit customize" },
    { title: "Batch Export", desc: "Render several Shorts from one video in a single run, or download them all as a ZIP.", href: "#feature-batch", tag: "Feature", keywords: "batch zip export multiple bulk download all" },
    { title: "Add Your Video", desc: "Paste a YouTube or Twitch VOD link, or pick a local video file.", href: "#step-add-video", tag: "How it works", keywords: "youtube clips twitch clips twitch vod stream clipper add video youtube link local file mp4 mkv mov" },
    { title: "Discover Moments", desc: "Review ranked clip candidates with scores, categories and transcript snippets.", href: "#step-discover", tag: "How it works", keywords: "stream highlights discover ranked scores candidates moments" },
    { title: "How It Works", desc: "From long video to Shorts in five steps — the AI does the searching, you keep control.", href: "#how-it-works", tag: "Guide", keywords: "how it works steps tutorial guide get started" },
    { title: "What is Reelvyn ARC?", desc: "A desktop AI video clipping studio for Windows that turns streams and long videos into Shorts.", href: "#about", tag: "About", keywords: "what is about overview" },
    { title: "System Requirements", desc: "Windows 10/11 (64-bit), AVX2 CPU, 8 GB RAM minimum — 16 GB recommended.", href: "#system-requirements", tag: "About", keywords: "system requirements windows 10 windows 11 ram specs requirements" },
    { title: "Download for Windows", desc: "Get the free installer (v1.0.0, 324 MB) for Windows 10 / 11 (64-bit).", href: "#download", tag: "Download", keywords: "download installer exe install setup windows get" },
    { title: "Follow Reelvyn ARC", desc: "Get updates, tips and new releases on YouTube, Facebook and Instagram.", href: "#community", tag: "Community", keywords: "community follow youtube facebook instagram social" },
    { title: "Video Preview", desc: "Watch a real 9:16 Short made with Reelvyn ARC — captions and branding included.", href: "#top", tag: "Preview", keywords: "preview demo watch example sample short video" },
    { title: "Free to Use", desc: "No subscription, no account, no license key — Reelvyn ARC is free.", href: "#feature-free", tag: "Feature", keywords: "free price cost no subscription" },
    { title: "Local Processing", desc: "Transcription, scoring and rendering run on your PC — local files work fully offline.", href: "#feature-local", tag: "Feature", keywords: "local offline privacy on-device no cloud" },
    { title: "No Mandatory API Key", desc: "The built-in Local AI mode works out of the box; Gemini is optional.", href: "#feature-no-api-key", tag: "Feature", keywords: "api key gemini no api key" }
  ];
  var DEFAULT_SUGGESTIONS = ["AI-Powered Moment Detection", "Download for Windows", "Smart Captions", "How It Works", "Add Your Video"];

  var searchToggle = document.querySelector(".search-toggle");
  var searchPanel = document.getElementById("search-panel");
  var searchInput = document.getElementById("site-search-input");
  var searchResults = document.getElementById("search-results");
  var searchClear = document.getElementById("search-clear");
  var searchForm = document.querySelector(".search-form");

  function stemWord(w) {
    if (w.length > 4 && w.slice(-3) === "ies") return w.slice(0, -3) + "y";
    if (w.length > 3 && w.slice(-1) === "s" && w.slice(-2) !== "ss") return w.slice(0, -1);
    return w;
  }
  function normWords(s) {
    return (s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ").split(" ").filter(Boolean).map(stemWord);
  }
  function escapeHtml(s) {
    return s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
  }
  function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  }

  var entrySearch = SEARCH_INDEX.map(function (entry) {
    return {
      entry: entry,
      title: normWords(entry.title).join(" "),
      keys: normWords(entry.keywords).join(" "),
      desc: normWords(entry.desc).join(" ")
    };
  });

  function searchEntries(query) {
    var tokens = normWords(query);
    if (!tokens.length) return [];
    var phrase = tokens.join(" ");
    var scored = [];
    entrySearch.forEach(function (item) {
      var score = 0;
      tokens.forEach(function (tok) {
        if (item.title.indexOf(tok) !== -1) score += 10;
        if (item.keys.indexOf(tok) !== -1) score += 6;
        if (item.desc.indexOf(tok) !== -1) score += 2;
      });
      if (phrase.indexOf(" ") !== -1) {
        if (item.title.indexOf(phrase) !== -1) score += 15;
        else if (item.keys.indexOf(phrase) !== -1) score += 8;
      }
      if (score > 0) scored.push({ entry: item.entry, score: score });
    });
    scored.sort(function (a, b) { return b.score - a.score; });
    return scored.slice(0, 6).map(function (s) { return s.entry; });
  }

  var activeIndex = -1;
  var currentItems = [];

  function highlight(text, query) {
    var safe = escapeHtml(text);
    var tokens = normWords(query).filter(function (t) { return t.length > 1; });
    if (!tokens.length) return safe;
    var pattern = new RegExp("(" + tokens.map(escapeRegExp).join("|") + ")", "gi");
    return safe.replace(pattern, "<mark>$1</mark>");
  }

  function renderResults(list, query, label) {
    currentItems = list;
    activeIndex = -1;
    if (searchInput) searchInput.removeAttribute("aria-activedescendant");
    if (!list.length) {
      var safeQ = escapeHtml(query || "");
      searchResults.innerHTML =
        '<div class="search-empty"><p>No results for &ldquo;<strong>' + safeQ + '</strong>&rdquo;.</p>' +
        '<p>Try one of these:</p><div class="search-empty-links">' +
        '<button type="button" data-q="clipping">Clipping</button>' +
        '<button type="button" data-q="captions">Captions</button>' +
        '<button type="button" data-q="download">Download</button>' +
        "</div></div>";
      return;
    }
    var html = "";
    if (label) html += '<p class="search-hint">' + label + "</p>";
    list.forEach(function (item, i) {
      var external = item.href.indexOf("http") === 0;
      html +=
        '<a class="search-item" role="option" id="search-opt-' + i + '" href="' + item.href + '"' +
        (external ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" +
        '<span class="search-item-title">' + highlight(item.title, query) +
        '<span class="search-item-tag">' + item.tag + "</span></span>" +
        '<span class="search-item-desc">' + highlight(item.desc, query) + "</span></a>";
    });
    searchResults.innerHTML = html;
  }

  function renderDefaults() {
    var list = DEFAULT_SUGGESTIONS.map(function (title) {
      for (var i = 0; i < SEARCH_INDEX.length; i++) {
        if (SEARCH_INDEX[i].title === title) return SEARCH_INDEX[i];
      }
      return null;
    }).filter(Boolean);
    renderResults(list, "", "Popular searches");
  }

  function runSearch() {
    var q = searchInput ? searchInput.value : "";
    if (searchClear) searchClear.hidden = !q.trim();
    if (!q.trim()) {
      renderDefaults();
      if (searchInput) searchInput.setAttribute("aria-expanded", "false");
      return;
    }
    renderResults(searchEntries(q), q, "");
    if (searchInput) searchInput.setAttribute("aria-expanded", "true");
  }

  var searchDebounce = null;
  function queueSearch() {
    if (searchDebounce) clearTimeout(searchDebounce);
    searchDebounce = setTimeout(runSearch, 80);
  }

  function setActive(i) {
    var items = searchResults ? searchResults.querySelectorAll(".search-item") : [];
    if (!items.length) return;
    if (i < 0) i = items.length - 1;
    if (i >= items.length) i = 0;
    activeIndex = i;
    items.forEach(function (el, idx) {
      el.classList.toggle("active", idx === i);
      el.setAttribute("aria-selected", idx === i ? "true" : "false");
    });
    var active = items[i];
    if (active && searchInput) searchInput.setAttribute("aria-activedescendant", active.id);
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
  }

  function openSearch() {
    if (!searchPanel || !searchToggle) return;
    searchPanel.hidden = false;
    searchToggle.setAttribute("aria-expanded", "true");
    if (links && links.classList.contains("open")) setMenu(false);
    runSearch();
    if (searchInput) searchInput.focus();
  }
  function closeSearch(refocus) {
    if (!searchPanel || !searchToggle) return;
    searchPanel.hidden = true;
    searchToggle.setAttribute("aria-expanded", "false");
    if (searchInput) searchInput.setAttribute("aria-expanded", "false");
    if (refocus && searchToggle) searchToggle.focus();
  }
  function searchIsOpen() {
    return searchPanel && !searchPanel.hidden;
  }

  if (searchToggle && searchPanel && searchInput && searchResults) {
    searchToggle.addEventListener("click", function () {
      if (searchIsOpen()) closeSearch(false);
      else openSearch();
    });
    searchInput.addEventListener("input", queueSearch);
    if (searchClear) {
      searchClear.addEventListener("click", function () {
        searchInput.value = "";
        renderDefaults();
        searchClear.hidden = true;
        searchInput.focus();
      });
    }
    searchInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowDown") { e.preventDefault(); setActive(activeIndex + 1); }
      else if (e.key === "ArrowUp") { e.preventDefault(); setActive(activeIndex - 1); }
      else if (e.key === "Escape") { e.preventDefault(); closeSearch(true); }
      else if (e.key === "Enter") {
        e.preventDefault();
        var items = searchResults.querySelectorAll(".search-item");
        var target = activeIndex >= 0 ? items[activeIndex] : items[0];
        if (target) target.click();
      }
    });
    searchResults.addEventListener("click", function (e) {
      var quick = e.target.closest("[data-q]");
      if (quick) {
        searchInput.value = quick.getAttribute("data-q");
        runSearch();
        searchInput.focus();
        return;
      }
      var item = e.target.closest(".search-item");
      if (item) closeSearch(false);
    });
    document.addEventListener("click", function (e) {
      var wrap = searchToggle.closest(".site-search");
      if (searchIsOpen() && wrap && !wrap.contains(e.target)) closeSearch(false);
    });
    if (searchForm) {
      searchForm.addEventListener("submit", function (e) {
        e.preventDefault();
        var items = searchResults.querySelectorAll(".search-item");
        var target = activeIndex >= 0 ? items[activeIndex] : items[0];
        if (target) target.click();
      });
    }
    // Deep-link support: ?q= opens the search with that query (also powers the SearchAction in JSON-LD)
    try {
      var params = new URLSearchParams(window.location.search);
      var preset = params.get("q");
      if (preset) {
        searchInput.value = preset;
        openSearch();
      }
    } catch (err) { /* URLSearchParams unavailable — search still works normally */ }
  }

  // Footer year
  var y = document.getElementById("year");
  if (y) y.textContent = String(new Date().getFullYear());
})();
