const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const loader = document.querySelector(".loader");
const loaderCount = document.querySelector("[data-loader-count]");
const progress = document.querySelector(".progress");

function finishLoading() {
  if (!loader || loader.classList.contains("is-done")) return;
  if (loaderCount) loaderCount.textContent = "100";
  loader.querySelector(".loader-bar i")?.style.setProperty("width", "100%");
  window.setTimeout(() => loader.classList.add("is-done"), 180);
}

window.addEventListener("load", finishLoading, { once: true });
window.setTimeout(finishLoading, 1200);

const year = document.querySelector("[data-year]");
if (year) year.textContent = String(new Date().getFullYear());

function updateProgress() {
  if (!progress) return;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const amount = maxScroll > 0 ? window.scrollY / maxScroll : 0;
  progress.style.transform = "scaleX(" + Math.max(0, Math.min(1, amount)) + ")";
}

window.addEventListener("scroll", updateProgress, { passive: true });
window.addEventListener("resize", updateProgress);
updateProgress();

const navLinks = [...document.querySelectorAll(".nav a")];
if ("IntersectionObserver" in window) {
  const navObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(link => {
        link.classList.toggle("is-current", link.hash === "#" + entry.target.id);
      });
    });
  }, { rootMargin: "-40% 0px -50% 0px" });

  navLinks.forEach(link => {
    const target = document.querySelector(link.hash);
    if (target) navObserver.observe(target);
  });
}

const tabs = [...document.querySelectorAll(".dossier-tab")];
const panels = [...document.querySelectorAll(".dossier-panel")];
const count = document.querySelector("[data-count]");
let activeCharacter = 0;

function selectCharacter(index, focusTab = false) {
  if (!tabs.length || !panels.length) return;
  activeCharacter = (index + tabs.length) % tabs.length;

  tabs.forEach((tab, tabIndex) => {
    const active = tabIndex === activeCharacter;
    tab.classList.toggle("is-active", active);
    tab.setAttribute("aria-selected", String(active));
    tab.tabIndex = active ? 0 : -1;
  });

  panels.forEach((panel, panelIndex) => {
    panel.hidden = panelIndex !== activeCharacter;
  });

  if (count) {
    count.textContent =
      String(activeCharacter + 1).padStart(2, "0") + " / " +
      String(tabs.length).padStart(2, "0");
  }
  if (focusTab) tabs[activeCharacter].focus();
}

tabs.forEach(tab => {
  tab.addEventListener("click", () => selectCharacter(Number(tab.dataset.character)));
  tab.addEventListener("keydown", event => {
    let nextIndex = null;
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = activeCharacter + 1;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = activeCharacter - 1;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = tabs.length - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      selectCharacter(nextIndex, true);
    }
  });
});

document.querySelector("[data-prev]")?.addEventListener("click", () => {
  selectCharacter(activeCharacter - 1);
});
document.querySelector("[data-next]")?.addEventListener("click", () => {
  selectCharacter(activeCharacter + 1);
});

const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
const cursor = document.querySelector(".cursor");
const cursorGlow = document.querySelector(".cursor-glow");

if (finePointer && cursor && cursorGlow && !reduceMotion) {
  window.addEventListener("pointermove", event => {
    const position = "translate3d(" + event.clientX + "px, " + event.clientY + "px, 0)";
    cursor.style.transform = position + " translate(-50%, -50%)";
    cursorGlow.style.transform = position + " translate(-50%, -50%)";
    cursor.classList.add("is-visible");
    cursorGlow.classList.add("is-visible");
  }, { passive: true });
}

const bond = document.querySelector(".bond");
const bondViewport = document.querySelector(".bond-viewport");
const bondTrack = document.querySelector(".bond-track");

if (bond && bondViewport && bondTrack && window.gsap && window.ScrollTrigger) {
  window.gsap.registerPlugin(window.ScrollTrigger);
  const getDistance = () => Math.max(0, bondTrack.scrollWidth - bondViewport.clientWidth);
  const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  let tween = null;

  function updateBondAnimation() {
    const shouldPin = !motionQuery.matches && window.innerWidth > 760 && getDistance() > 0;
    if (shouldPin && !tween) {
      bond.classList.add("has-scroll-animation");
      tween = window.gsap.to(bondTrack, {
        x: () => -getDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: bond,
          start: "top top",
          end: () => "+=" + getDistance(),
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true
        }
      });
    } else if (!shouldPin && tween) {
      tween.scrollTrigger?.kill();
      tween.kill();
      window.gsap.set(bondTrack, { clearProps: "transform" });
      bond.classList.remove("has-scroll-animation");
      tween = null;
    } else if (tween) {
      window.ScrollTrigger.refresh();
    }
  }

  updateBondAnimation();
  window.addEventListener("resize", updateBondAnimation);
  motionQuery.addEventListener("change", updateBondAnimation);
}
