(function () {
  "use strict";

  var ROOT_ID = "codex-right-outline";
  var ACTIVE_CLASS = "codex-right-outline-active";
  var MIN_WIDTH = 1280;
  var started = false;
  var writeObserver = null;
  var themeObserver = null;
  var resizeBound = false;
  var scrollBound = false;
  var rebuildTimer = null;

  function hasThemeSupport() {
    var styles = window.getComputedStyle(document.documentElement);
    return (
      Boolean(styles.getPropertyValue("--codex-right-outline-width").trim()) &&
      Boolean(styles.getPropertyValue("--codex-right-outline-top").trim())
    );
  }

  function shouldShow() {
    return hasThemeSupport() && window.innerWidth >= MIN_WIDTH;
  }

  function ensureRoot() {
    var root = document.getElementById(ROOT_ID);
    if (root) return root;

    root = document.createElement("aside");
    root.id = ROOT_ID;
    root.hidden = true;
    root.setAttribute("aria-label", "Outline");
    root.innerHTML =
      '<div class="codex-right-outline__title">Outline</div>' +
      '<div class="codex-right-outline__scroll">' +
      '<nav class="codex-right-outline__nav" aria-label="Outline"></nav>' +
      "</div>";
    document.body.appendChild(root);
    return root;
  }

  function getContent() {
    return document.querySelector("content");
  }

  function getWrite() {
    return document.getElementById("write");
  }

  function getHeadings() {
    var write = getWrite();
    if (!write) return [];

    return Array.prototype.slice
      .call(write.querySelectorAll("h1, h2, h3, h4, h5, h6"))
      .map(function (heading, index) {
        var text = String(heading.textContent || "").replace(/\u200b/g, "").trim();
        var level = Number(heading.tagName.slice(1)) || 1;

        if (!text) return null;

        if (!heading.dataset.codexOutlineId) {
          heading.dataset.codexOutlineId = "codex-outline-" + index;
        }

        return {
          id: heading.dataset.codexOutlineId,
          level: Math.min(Math.max(level, 1), 6),
          text: text,
          element: heading,
        };
      })
      .filter(Boolean);
  }

  function getNav() {
    return ensureRoot().querySelector(".codex-right-outline__nav");
  }

  function setVisible(visible) {
    var root = ensureRoot();
    root.hidden = !visible;
    document.body.classList.toggle(ACTIVE_CLASS, visible);
  }

  function buildOutline() {
    var nav = getNav();
    var headings = getHeadings();
    var visible = shouldShow() && headings.length > 0;

    setVisible(visible);
    if (!visible) {
      nav.innerHTML = "";
      return;
    }

    var frag = document.createDocumentFragment();

    headings.forEach(function (item) {
      var button = document.createElement("button");
      button.type = "button";
      button.className =
        "codex-right-outline__item codex-right-outline__item--h" + item.level;
      button.dataset.targetId = item.id;
      button.textContent = item.text;
      button.addEventListener("click", function () {
        scrollToHeading(item.element);
      });
      frag.appendChild(button);
    });

    nav.innerHTML = "";
    nav.appendChild(frag);
    updateActiveHeading();
  }

  function scrollToHeading(target) {
    var content = getContent();
    if (!content || !target) return;

    var contentRect = content.getBoundingClientRect();
    var targetRect = target.getBoundingClientRect();
    var nextTop = targetRect.top - contentRect.top + content.scrollTop - 24;

    content.scrollTo({
      top: Math.max(0, nextTop),
      behavior: "smooth",
    });
  }

  function updateActiveHeading() {
    var root = document.getElementById(ROOT_ID);
    var content = getContent();
    if (!root || root.hidden || !content) return;

    var items = Array.prototype.slice.call(
      root.querySelectorAll(".codex-right-outline__item")
    );
    if (!items.length) return;

    var threshold = content.getBoundingClientRect().top + 120;
    var activeId = items[0].dataset.targetId;

    items.forEach(function (item) {
      var heading = document.querySelector(
        '[data-codex-outline-id="' + item.dataset.targetId + '"]'
      );
      if (!heading) return;
      if (heading.getBoundingClientRect().top <= threshold) {
        activeId = item.dataset.targetId;
      }
    });

    items.forEach(function (item) {
      item.classList.toggle("is-active", item.dataset.targetId === activeId);
    });
  }

  function scheduleBuild() {
    clearTimeout(rebuildTimer);
    rebuildTimer = window.setTimeout(buildOutline, 120);
  }

  function bindScroll() {
    if (scrollBound) return;
    var content = getContent();
    if (!content) return;

    content.addEventListener("scroll", updateActiveHeading, { passive: true });
    scrollBound = true;
  }

  function bindResize() {
    if (resizeBound) return;
    window.addEventListener("resize", scheduleBuild, { passive: true });
    resizeBound = true;
  }

  function bindWriteObserver() {
    if (writeObserver) return;
    var write = getWrite();
    if (!write) return;

    writeObserver = new MutationObserver(scheduleBuild);
    writeObserver.observe(write, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  }

  function bindThemeObserver() {
    if (themeObserver) return;
    var themeLink = document.getElementById("theme_css");
    if (!themeLink) return;

    themeObserver = new MutationObserver(scheduleBuild);
    themeObserver.observe(themeLink, {
      attributes: true,
      attributeFilter: ["href"],
    });
  }

  function start() {
    if (started) return true;
    if (!document.body || !getWrite() || !getContent()) return false;

    started = true;
    ensureRoot();
    bindScroll();
    bindResize();
    bindWriteObserver();
    bindThemeObserver();
    scheduleBuild();
    return true;
  }

  function boot() {
    if (start()) return;

    var tries = 0;
    var timer = window.setInterval(function () {
      tries += 1;
      if (start() || tries > 120) {
        window.clearInterval(timer);
      }
    }, 250);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot, { once: true });
  } else {
    boot();
  }
})();
