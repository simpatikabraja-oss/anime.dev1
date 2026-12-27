/* ==========================================================================
   Naruto Universe — interactions
   Every feature degrades gracefully: no GSAP, no build step, no autoplay.
   ========================================================================== */

(() => {
  "use strict";

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- Deterministic spread so particles do not jump between reloads ------ */
  const rand = (index, salt) => {
    const value = Math.sin(index * 12.9898 + salt * 78.233) * 43758.5453;
    return value - Math.floor(value);
  };

  /* --- Scene: chakra motes and drifting leaves ---------------------------- */

  const scene = document.querySelector(".scene");
  const motesLayer = document.querySelector("[data-motes]");

  if (motesLayer) {
    const narrow = window.innerWidth < 720;
    const moteCount = narrow ? 4 : 8;
    const leafCount = narrow ? 0 : 4;
    const fragment = document.createDocumentFragment();

    for (let i = 0; i < moteCount; i += 1) {
      const mote = document.createElement("span");
      mote.className = i % 3 === 0 ? "mote is-chakra" : "mote";
      mote.style.setProperty("--x", (rand(i, 1) * 100).toFixed(2) + "%");
      mote.style.setProperty("--size", (3 + rand(i, 2) * 4).toFixed(1) + "px");
      mote.style.setProperty("--dur", (14 + rand(i, 3) * 12).toFixed(1) + "s");
      mote.style.setProperty("--delay", (-rand(i, 4) * 20).toFixed(1) + "s");
      mote.style.setProperty("--drift", (rand(i, 5) * 120 - 60).toFixed(0) + "px");
      fragment.append(mote);
    }

    for (let i = 0; i < leafCount; i += 1) {
      const leaf = document.createElement("span");
      leaf.className = i % 4 === 0 ? "leaf is-lit" : "leaf";
      leaf.style.setProperty("--x", (rand(i, 6) * 100).toFixed(2) + "%");
      leaf.style.setProperty("--dur", (16 + rand(i, 7) * 14).toFixed(1) + "s");
      leaf.style.setProperty("--delay", (-rand(i, 8) * 26).toFixed(1) + "s");
      leaf.style.setProperty("--drift", (rand(i, 9) * 160 - 40).toFixed(0) + "px");
      fragment.append(leaf);
    }

    motesLayer.append(fragment);

    /* Stop the CSS animations entirely when the tab is hidden. */
    document.addEventListener("visibilitychange", () => {
      const paused = document.hidden;
      if (scene) scene.classList.toggle("is-paused", paused);
      if (motesLayer) motesLayer.classList.toggle("is-paused", paused);
    });
  }

  /* --- Reading progress --------------------------------------------------- */

  const progressBar = document.querySelector("[data-progress]");
  let progressQueued = false;

  const paintProgress = () => {
    progressQueued = false;
    if (!progressBar) return;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const amount = max > 0 ? window.scrollY / max : 0;
    progressBar.style.transform = "scaleX(" + Math.min(1, Math.max(0, amount)).toFixed(4) + ")";
  };

  const queueProgress = () => {
    if (progressQueued) return;
    progressQueued = true;
    window.requestAnimationFrame(paintProgress);
  };

  if (progressBar) {
    window.addEventListener("scroll", queueProgress, { passive: true });
    window.addEventListener("resize", queueProgress);
    paintProgress();
  }

  /* --- Reveal on scroll --------------------------------------------------- */

  const revealTargets = document.querySelectorAll(".reveal");

  if ("IntersectionObserver" in window && !reduceMotion) {
    const revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-in");
          revealObserver.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -12% 0px", threshold: 0.08 }
    );
    revealTargets.forEach((target) => revealObserver.observe(target));
  } else {
    revealTargets.forEach((target) => target.classList.add("is-in"));
  }

  /* --- Section marker in the navigation and on the timeline rows ---------- */

  if ("IntersectionObserver" in window) {
    const navLinks = [...document.querySelectorAll(".nav-links a")];
    if (navLinks.length) {
      const navObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            navLinks.forEach((link) => {
              link.classList.toggle("is-current", link.hash === "#" + entry.target.id);
            });
          });
        },
        { rootMargin: "-45% 0px -50% 0px" }
      );
      navLinks.forEach((link) => {
        const target = document.querySelector(link.hash);
        if (target) navObserver.observe(target);
      });
    }

    const phaseObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("is-near", entry.isIntersecting);
        });
      },
      { rootMargin: "-35% 0px -45% 0px" }
    );
    document.querySelectorAll(".phase").forEach((phase) => phaseObserver.observe(phase));
  }

  /* --- Back to top -------------------------------------------------------- */

  const toTop = document.querySelector("[data-to-top]");

  if (toTop) {
    const toggleToTop = () => {
      toTop.hidden = window.scrollY < window.innerHeight * 0.9;
    };
    window.addEventListener("scroll", toggleToTop, { passive: true });
    toggleToTop();

    toTop.addEventListener("click", () => {
      const hero = document.getElementById("hero");
      if (hero) hero.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
    });
  }

  /* --- Character filters -------------------------------------------------- */

  const filters = [...document.querySelectorAll("[data-filter]")];
  const cards = [...document.querySelectorAll(".card")];
  const filterStatus = document.querySelector("[data-filter-status]");
  const emptyNote = document.querySelector("[data-empty]");

  const applyFilter = (group) => {
    let shown = 0;
    cards.forEach((card) => {
      const match = group === "all" || card.dataset.group === group;
      card.hidden = !match;
      if (match) shown += 1;
    });

    if (filterStatus) {
      filterStatus.textContent =
        "Menampilkan " + shown + " dari " + cards.length + " karakter.";
    }
    if (emptyNote) emptyNote.hidden = shown !== 0;
  };

  filters.forEach((filter) => {
    filter.addEventListener("click", () => {
      filters.forEach((other) => {
        const active = other === filter;
        other.classList.toggle("is-active", active);
        other.setAttribute("aria-pressed", String(active));
      });
      applyFilter(filter.dataset.filter || "all");
    });
  });

  /* --- Spoiler toggle ----------------------------------------------------- */

  const spoilerToggle = document.querySelector("[data-spoiler-toggle]");

  const wireSpoilerToggle = (button) => {
    if (!button) return;
    const detail = button.closest(".card-detail");
    const panel = detail ? detail.querySelector("[data-spoiler-body]") : null;
    const guard = detail ? detail.querySelector("[data-spoiler]") : null;
    if (!panel) return;

    button.addEventListener("click", () => {
      const open = panel.hidden;
      panel.hidden = !open;
      if (guard) guard.hidden = open;
      button.setAttribute("aria-expanded", String(open));
      button.textContent = open ? "Sembunyikan detail" : "Tampilkan detail";
    });
  };

  wireSpoilerToggle(spoilerToggle);

  /* --- Seamless galleries ----------------------------------------------- */

  document.querySelectorAll("[data-gallery-track]").forEach((track) => {
    const sequence = track.querySelector(".gallery-sequence");
    const viewport = track.closest("[data-gallery-viewport]");
    if (!sequence || !viewport) return;

    if (!reduceMotion) {
      const duplicate = sequence.cloneNode(true);
      duplicate.setAttribute("aria-hidden", "true");
      duplicate.dataset.galleryDuplicate = "true";
      duplicate.querySelectorAll("button").forEach((button) => {
        button.removeAttribute("data-zoom");
        button.removeAttribute("data-zoom-group");
        button.tabIndex = -1;
      });
      track.append(duplicate);
      track.classList.add("is-looping");
    }

    let resumeTimer = 0;
    const pause = () => {
      track.classList.add("is-paused");
      window.clearTimeout(resumeTimer);
    };
    const resume = () => {
      window.clearTimeout(resumeTimer);
      resumeTimer = window.setTimeout(() => track.classList.remove("is-paused"), 450);
    };

    viewport.addEventListener("pointerdown", pause, { passive: true });
    viewport.addEventListener("pointerup", resume, { passive: true });
    viewport.addEventListener("pointercancel", resume, { passive: true });
    viewport.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      const shots = [...sequence.querySelectorAll("[data-zoom]")];
      const currentIndex = shots.indexOf(event.target.closest("[data-zoom]"));
      if (currentIndex < 0) return;

      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      const nextIndex = (currentIndex + direction + shots.length) % shots.length;
      shots[nextIndex].focus();
      shots[nextIndex].scrollIntoView({
        behavior: reduceMotion ? "auto" : "smooth",
        block: "nearest",
        inline: "center",
      });
    });
  });

  if ("IntersectionObserver" in window) {
    const galleryObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const track = entry.target.querySelector("[data-gallery-track]");
          if (track) track.classList.toggle("is-offscreen", !entry.isIntersecting);
        });
      },
      { rootMargin: "80px 0px" },
    );
    document.querySelectorAll("[data-gallery-viewport]").forEach((viewport) => {
      galleryObserver.observe(viewport);
    });
  }

  /* --- Modal and lightbox ------------------------------------------------- */

  const modal = document.querySelector("[data-modal]");
  const modalTitle = document.querySelector("[data-modal-title]");
  const modalEpithet = document.querySelector("[data-modal-epithet]");
  const modalBody = document.querySelector("[data-modal-body]");
  const lightbox = document.querySelector("[data-lightbox]");
  const lightboxTitle = document.querySelector("[data-lightbox-title]");
  const lightboxImg = document.querySelector("[data-lightbox-img]");
  const lightboxCount = document.querySelector("[data-lightbox-count]");
  const lightboxPrev = document.querySelector("[data-lightbox-prev]");
  const lightboxNext = document.querySelector("[data-lightbox-next]");

  let lastFocused = null;
  let scrollLock = 0;
  let activeLightboxItems = [];
  let activeLightboxIndex = 0;

  const renderLightboxImage = () => {
    const trigger = activeLightboxItems[activeLightboxIndex];
    if (!trigger || !lightboxImg) return;

    const image = trigger.querySelector("img");
    lightboxImg.src = trigger.dataset.zoomSrc || "";
    lightboxImg.alt = image ? image.alt : "";
    if (lightboxTitle) lightboxTitle.textContent = trigger.dataset.zoomTitle || "Gambar";
    if (lightboxCount) {
      lightboxCount.textContent =
        String(activeLightboxIndex + 1).padStart(2, "0") +
        " / " +
        String(activeLightboxItems.length).padStart(2, "0");
    }
    if (lightboxPrev) lightboxPrev.disabled = activeLightboxItems.length < 2;
    if (lightboxNext) lightboxNext.disabled = activeLightboxItems.length < 2;
  };

  const moveLightbox = (direction) => {
    if (activeLightboxItems.length < 2) return;
    activeLightboxIndex =
      (activeLightboxIndex + direction + activeLightboxItems.length) %
      activeLightboxItems.length;
    renderLightboxImage();
  };

  const lockScroll = () => {
    scrollLock = window.scrollY;
    const gap = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.position = "fixed";
    document.body.style.top = "-" + scrollLock + "px";
    document.body.style.width = "100%";
    if (gap > 0) document.body.style.paddingRight = gap + "px";
  };

  const unlockScroll = () => {
    document.body.style.position = "";
    document.body.style.top = "";
    document.body.style.width = "";
    document.body.style.paddingRight = "";
    window.scrollTo(0, scrollLock);
  };

  const openOverlay = (element, focusTarget) => {
    lastFocused = document.activeElement;
    element.hidden = false;
    lockScroll();
    window.requestAnimationFrame(() => {
      const target = focusTarget || element.querySelector(".overlay-close");
      if (target) target.focus();
    });
  };

  const closeOverlay = (element) => {
    if (!element || element.hidden) return;
    element.hidden = true;
    unlockScroll();
    if (element === lightbox) {
      activeLightboxItems = [];
      activeLightboxIndex = 0;
    }
    if (lastFocused && typeof lastFocused.focus === "function") lastFocused.focus();
    lastFocused = null;
  };

  const trapFocus = (event, element) => {
    if (event.key !== "Tab") return;
    const focusables = [
      ...element.querySelectorAll(
        'a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ),
    ].filter((node) => !node.hasAttribute("hidden") && node.offsetParent !== null);

    if (!focusables.length) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];

    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  /* Character detail modal, built from the card markup itself. */
  document.querySelectorAll("[data-open]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      const card = trigger.closest(".card");
      const detail = card ? card.querySelector(".card-detail") : null;
      if (!detail || !modal || !modalBody) return;

      const name = card.querySelector(".card-name");
      const epithet = card.querySelector(".card-epithet");
      const group = card.dataset.group || "";

      if (modalTitle) modalTitle.textContent = name ? name.textContent : "Karakter";
      if (modalEpithet) {
        modalEpithet.textContent = (epithet ? epithet.textContent : "") + (group ? " · " + group : "");
      }

      modalBody.replaceChildren(detail.cloneNode(true));
      modalBody.querySelector("[hidden]")?.removeAttribute("hidden");
      const clonedBody = modalBody.querySelector("[data-spoiler-body]");
      if (card.hasAttribute("data-spoiler-card")) {
        if (clonedBody) clonedBody.hidden = true;
        const clonedGuard = modalBody.querySelector("[data-spoiler]");
        if (clonedGuard) clonedGuard.hidden = false;
        const clonedToggle = modalBody.querySelector("[data-spoiler-toggle]");
        if (clonedToggle) {
          clonedToggle.setAttribute("aria-expanded", "false");
          clonedToggle.textContent = "Tampilkan detail";
          clonedToggle.addEventListener("click", () => {
            if (!clonedBody) return;
            const open = clonedBody.hidden;
            clonedBody.hidden = !open;
            if (clonedGuard) clonedGuard.hidden = open;
            clonedToggle.setAttribute("aria-expanded", String(open));
            clonedToggle.textContent = open ? "Sembunyikan detail" : "Tampilkan detail";
          });
        }
      }

      openOverlay(modal);
    });
  });

  /* Timeline and gallery lightbox. */
  document.querySelectorAll("[data-zoom]").forEach((trigger) => {
    trigger.addEventListener("click", () => {
      if (!lightbox || !lightboxImg) return;
      const group = trigger.dataset.zoomGroup;
      activeLightboxItems = group
        ? [...document.querySelectorAll("[data-zoom]")].filter(
            (item) => item.dataset.zoomGroup === group,
          )
        : [trigger];
      activeLightboxIndex = Math.max(0, activeLightboxItems.indexOf(trigger));
      renderLightboxImage();
      openOverlay(lightbox);
    });
  });

  if (lightboxPrev) lightboxPrev.addEventListener("click", () => moveLightbox(-1));
  if (lightboxNext) lightboxNext.addEventListener("click", () => moveLightbox(1));

  document.querySelectorAll("[data-close-modal]").forEach((button) => {
    button.addEventListener("click", () => closeOverlay(modal));
  });

  document.querySelectorAll("[data-close-lightbox]").forEach((button) => {
    button.addEventListener("click", () => closeOverlay(lightbox));
  });

  document.addEventListener("keydown", (event) => {
    const openModal = modal && !modal.hidden ? modal : null;
    const openLightbox = lightbox && !lightbox.hidden ? lightbox : null;

    if (event.key === "Escape") {
      if (openModal) closeOverlay(modal);
      else if (openLightbox) closeOverlay(lightbox);
      return;
    }

    if (openModal) trapFocus(event, openModal);
    else if (openLightbox) {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        moveLightbox(-1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        moveLightbox(1);
      } else {
        trapFocus(event, openLightbox);
      }
    }
  });

  /* Enter and space on the card footer should behave like a click. */
  document.querySelectorAll(".card-open").forEach((button) => {
    button.addEventListener("keydown", (event) => {
      if (event.key !== "Enter") return;
      event.preventDefault();
      button.click();
    });
  });
})();
