function hideUnavailableMedia(media) {
  media.hidden = true;
  const parent = media.parentElement;
  if (parent?.matches(".runing-up, .runing-down")) {
    if ([...parent.querySelectorAll("img")].every(image => image.hidden)) {
      parent.hidden = true;
    }
    return;
  }
  parent?.classList.add("media-fallback");
}

document.querySelectorAll("img").forEach(img => {
  img.addEventListener("error", () => hideUnavailableMedia(img), { once: true });
  if (img.complete && img.naturalWidth === 0) hideUnavailableMedia(img);
});

const videos = [...document.querySelectorAll("video")];
function loadVideo(video) {
  const sources = [...video.querySelectorAll("source[data-src]")];
  if (!sources.length) return;
  sources.forEach(source => {
    source.src = source.dataset.src;
    source.removeAttribute("data-src");
  });
  video.load();
}

/* Bila semua source video gagal: poster tetap tampil (area tidak boleh kosong).
   Video tanpa poster disembunyikan dan parentnya memakai fallback. */
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
videos.forEach(video => {
  const sources = [...video.querySelectorAll("source")];
  const failFallback = () => {
    if (!video.hasAttribute("poster")) hideUnavailableMedia(video);
  };
  if (sources.length) {
    let failed = 0;
    sources.forEach(source => source.addEventListener("error", () => {
      failed++;
      if (failed >= sources.length) failFallback();
    }, { once: true }));
  } else {
    video.addEventListener("error", failFallback, { once: true });
  }
  video.addEventListener("loadeddata", () => video.classList.add("is-ready"), { once: true });
});

if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting || entry.intersectionRatio === 0) return;
      /* Reduced motion: video tidak dimuat sama sekali, poster statis yang tampil */
      if (!reduceMotion) loadVideo(entry.target);
      videoObserver.unobserve(entry.target);
    });
  }, { rootMargin: "0px" });
  videos.forEach(video => videoObserver.observe(video));
} else if (!reduceMotion) {
  videos.forEach(loadVideo);
}

const cursor = document.querySelector(".cursor");
if (cursor && window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
  /* Kursor kustom hanya dipakai di laptop/PC dengan mouse atau trackpad presisi. */
  document.documentElement.classList.add("has-custom-cursor");
  const glow = document.querySelector(".cursor-glow");
  const halo = document.querySelector(".cursor-halo");
  const trail = document.querySelector(".cursor-trail");
  const label = cursor.querySelector(".cursor-label");
  const effects = !reduceMotion;
  let pointerX = 0, pointerY = 0, lastX = 0, lastY = 0;
  let glowX = 0, glowY = 0, haloX = 0, haloY = 0;
  let speed = 0, lastSpark = 0, hasPointer = false, currentTheme = "";
  let cursorFrame = 0;

  function setPosition(el, x, y) {
    el.style.transform = `translate3d(${x}px, ${y}px, 0) translate(-50%, -50%)`;
  }

  function placeCursor(scale) {
    cursor.style.transform =
      `translate3d(${pointerX - 3}px, ${pointerY - 3}px, 0) scale(${scale})`;
  }

  function emitSpark(x, y, burst) {
    if (!effects || !trail) return;
    const spark = document.createElement("span");
    const theme = currentTheme ? " is-" + currentTheme : "";
    spark.className = "cursor-spark" + theme + (burst ? " is-burst" : "");
    const angle = Math.random() * Math.PI * 2;
    const distance = burst ? 22 + Math.random() * 26 : 4 + Math.random() * 10;
    spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
    spark.style.setProperty(
      "--dy",
      `${burst ? Math.sin(angle) * distance : -16 - Math.random() * 18}px`
    );
    spark.style.left = `${x}px`;
    spark.style.top = `${y}px`;
    trail.appendChild(spark);
    spark.addEventListener("animationend", () => spark.remove(), { once: true });
    if (trail.childElementCount > 24) trail.firstElementChild?.remove();
  }

  function animateCursor() {
    glowX += (pointerX - glowX) * 0.16;
    glowY += (pointerY - glowY) * 0.16;
    haloX += (pointerX - haloX) * 0.28;
    haloY += (pointerY - haloY) * 0.28;
    speed *= 0.86;

    if (glow) setPosition(glow, glowX, glowY);
    if (halo) setPosition(halo, haloX, haloY);
    placeCursor((1 + speed * 0.12).toFixed(3));
    cursor.classList.toggle("is-fast", speed > 0.45);

    const settling =
      Math.abs(pointerX - glowX) > 0.4 || Math.abs(pointerY - glowY) > 0.4 ||
      Math.abs(pointerX - haloX) > 0.4 || Math.abs(pointerY - haloY) > 0.4 ||
      speed > 0.02;
    cursorFrame = settling ? window.requestAnimationFrame(animateCursor) : 0;
  }

  function show() {
    cursor.classList.add("on");
    glow?.classList.add("on");
    halo?.classList.add("on");
  }
  function hide() {
    cursor.classList.remove("on");
    glow?.classList.remove("on");
    halo?.classList.remove("on");
  }
  function schedule() {
    if (!cursorFrame && !document.hidden) cursorFrame = window.requestAnimationFrame(animateCursor);
  }

  window.addEventListener("pointermove", event => {
    if (event.pointerType === "touch") return;
    pointerX = event.clientX;
    pointerY = event.clientY;
    if (!hasPointer) {
      glowX = haloX = lastX = pointerX;
      glowY = haloY = lastY = pointerY;
      hasPointer = true;
      show();
    }
    const distance = Math.hypot(pointerX - lastX, pointerY - lastY);
    lastX = pointerX;
    lastY = pointerY;
    speed = Math.min(1, distance / 30);
    placeCursor(1);

    const now = performance.now();
    if (effects && distance > 5 && now - lastSpark > 28) {
      emitSpark(pointerX, pointerY, false);
      lastSpark = now;
    }

    /* Cursor tema: di dalam dossier mengikuti karakter aktif;
       di luar dossier tetap seperti sebelumnya (Akaza = bulan). */
    const dossierEl = event.target.closest?.(".dossier");
    const dossierChar = dossierEl?.dataset?.character || "";
    const inDossier = Boolean(dossierEl);
    const charTheme = inDossier ? dossierChar : (event.target.closest?.(".akaza-bg, .akaza-card, .end-scene-akaza") ? "akaza" : "");

    ["is-moon", "is-akaza", "is-tanjiro", "is-shinobu", "is-giyu"].forEach(cls => {
      cursor.classList.toggle(cls, false);
      glow?.classList.toggle(cls, false);
      halo?.classList.toggle(cls, false);
    });
    currentTheme = charTheme;
    if (charTheme) {
      cursor.classList.add("is-" + charTheme);
      glow?.classList.add("is-" + charTheme);
      halo?.classList.add("is-" + charTheme);
      if (charTheme === "akaza") { cursor.classList.add("is-moon"); glow?.classList.add("is-moon"); halo?.classList.add("is-moon"); }
    }
    cursor.dataset.theme = charTheme;
    schedule();
  }, { passive: true });

  document.addEventListener("pointerover", event => {
    const target = event.target.closest("a, button, img");
    if (!target) return;
    const isImage = target.matches("img");
    cursor.classList.toggle("is-view", isImage);
    cursor.classList.add("is-active");
    halo?.classList.add("is-active");
    glow?.classList.add("is-active");
    label.textContent = isImage ? "Lihat" : target.matches("button") ? "Tekan" : "Buka";
  });
  document.addEventListener("pointerout", event => {
    const target = event.target.closest("a, button, img");
    const nextTarget = event.relatedTarget?.closest?.("a, button, img");
    if (!target || nextTarget) return;
    cursor.classList.remove("is-active", "is-view");
    halo?.classList.remove("is-active");
    glow?.classList.remove("is-active");
    label.textContent = "";
  });

  window.addEventListener("pointerdown", event => {
    if (event.pointerType === "touch" || event.button !== 0) return;
    cursor.classList.add("is-click");
    for (let i = 0; i < 7; i++) emitSpark(event.clientX, event.clientY, true);
    window.setTimeout(() => cursor.classList.remove("is-click"), 280);
  });

  document.addEventListener("pointerleave", hide);
  document.addEventListener("pointerenter", () => { if (hasPointer) show(); });
  window.addEventListener("blur", hide);
  window.addEventListener("focus", () => { if (hasPointer) show(); });
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      window.cancelAnimationFrame(cursorFrame);
      cursorFrame = 0;
    } else {
      schedule();
    }
  });
}

if (typeof window.gsap === "undefined" || typeof window.ScrollTrigger === "undefined") {
  document.querySelector(".loader")?.remove();
  document.querySelectorAll(".stat b").forEach(stat => { stat.textContent = stat.dataset.n; });
  document.querySelector(".duel")?.classList.add("is-static");
} else {
gsap.registerPlugin(ScrollTrigger);

const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Nav: tandai link section yang sedang terlihat */
const navLinks = [...document.querySelectorAll(".nav a")];
["#akaza", "#tanjiro", "#duel", "#shinobu", "#giyu", "#dossier", "#end"].forEach(id => {
  const link = navLinks.find(a => a.getAttribute("href") === id);
  const section = document.querySelector(id);
  if (!link || !section) return;
  ScrollTrigger.create({
    trigger: section,
    start: "top 55%",
    end: "bottom 55%",
    onToggle: self => link.classList.toggle("is-current", self.isActive)
  });
});

/* Posisi scroll untuk tiap kartu duel (panel intro tidak dihitung). */
function duelCardStops(track) {
  const maxScroll = Math.max(track.scrollWidth - window.innerWidth, 1);
  const trackLeft = track.getBoundingClientRect().left;
  return [...track.querySelectorAll(".panel.card")].map(card => {
    const left = card.getBoundingClientRect().left - trackLeft;
    return Math.min(maxScroll, Math.max(0, left - (window.innerWidth - card.offsetWidth) / 2));
  });
}
function nearestDuelCard(stops, position) {
  return stops.reduce((best, stop, i) =>
    Math.abs(stop - position) < Math.abs(stops[best] - position) ? i : best, 0);
}

/* Tombol prev/next panel duel: lompat ke posisi kartu */
function duelStep(dir) {
  const track = document.querySelector(".duel-track");
  const dotsCount = document.querySelectorAll(".duel-dots li").length;
  if (!track || dotsCount < 2) return;
  const hTween = gsap.getTweensOf(track).find(t => t.scrollTrigger);
  if (!hTween) return;
  const st = hTween.scrollTrigger;
  const stops = duelCardStops(track);
  if (!stops.length) return;
  const current = nearestDuelCard(stops, st.scroll() - st.start);
  const target = Math.min(stops.length - 1, Math.max(0, current + dir));
  window.scrollTo({ top: st.start + stops[target], behavior: "smooth" });
}
document.getElementById("duelPrev")?.addEventListener("click", () => duelStep(-1));
document.getElementById("duelNext")?.addEventListener("click", () => duelStep(1));

/* Pecah teks jadi huruf (untuk .split) */
document.querySelectorAll(".split").forEach(el => {
  const text = el.textContent;
  el.setAttribute("aria-label", text);
  el.innerHTML = text.split(" ").map(w =>
    `<span class="w">${[...w].map(c => `<span class="ch" aria-hidden="true">${c}</span>`).join("")}</span>`
  ).join(" ");
});

/* Loader lalu intro hero */
function heroIntro() {
  if (reduce) return;
  const tl = gsap.timeline();
  tl.from(".nav", { y: -60, opacity: 0, duration: 0.8, ease: "power3.out" })
    .fromTo(".title span", { yPercent: 120, rotate: 8, opacity: 0 },
      { yPercent: 0, rotate: 0, opacity: 1, duration: 1.2, stagger: 0.12, ease: "expo.out" }, 0.2)
    .fromTo(".sub", { x: -30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.8 }, 0.6)
    .fromTo(".scroll-hint", { opacity: 0 }, { opacity: 1, duration: 0.8 }, 1);
  gsap.to(".scroll-hint i", { scaleY: 0.2, repeat: -1, yoyo: true, duration: 1, ease: "sine.inOut" });
}

const counter = { v: 0 };
const countEl = document.getElementById("count");
if (reduce) {
  document.querySelector(".loader")?.remove();
} else {
  gsap.timeline({ onComplete: () => document.querySelector(".loader")?.remove() })
    .to(counter, {
      v: 100, duration: 1.1, ease: "power2.out",
      onUpdate: () => { countEl.textContent = Math.round(counter.v); }
    })
    .to(".loader-bar i", { width: "100%", duration: 1.1, ease: "power2.out" }, 0)
    .to(".loader", { yPercent: -100, opacity: 0, duration: 0.7, ease: "power4.inOut" })
    .call(heroIntro, null, "-=0.35");
}

if (!reduce) {
  /* Progress bar scroll */
  gsap.to(".progress", {
    scaleX: 1, ease: "none",
    scrollTrigger: { trigger: document.body, start: "top top", end: "bottom bottom", scrub: 0.3 }
  });

  /* Parallax video */
  document.querySelectorAll(".parallax-video").forEach(v => {
    gsap.to(v, {
      yPercent: -12, ease: "none",
      scrollTrigger: { trigger: v.parentElement, start: "top bottom", end: "bottom top", scrub: true }
    });
  });
  gsap.fromTo(".shinobu-bg", { "--shinobu-parallax": "4%" }, {
    "--shinobu-parallax": "-4%", ease: "none",
    scrollTrigger: { trigger: ".shinobu-bg", start: "top bottom", end: "bottom top", scrub: true }
  });

  /* Judul AKAZA menghilang saat scroll */
  gsap.to(".akaza-content", {
    yPercent: -60, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".akaza-bg", start: "top top", end: "bottom top", scrub: true }
  });

  /* Teks huruf per huruf */
  document.querySelectorAll(".split").forEach(el => {
    gsap.from(el.querySelectorAll(".ch"), {
      yPercent: 110, opacity: 0, rotate: 6,
      duration: 0.9, stagger: 0.03, ease: "power4.out",
      scrollTrigger: { trigger: el, start: "top 85%", toggleActions: "play reverse play reverse" }
    });
  });

  /* Panel Tanjiro */
  gsap.from(".tanjiro-content", {
    opacity: 0, scale: 0.85, z: -150, duration: 1.2, ease: "power3.out",
    scrollTrigger: { trigger: ".tanjiro-bg", start: "top 60%", toggleActions: "play reverse play reverse" }
  });

  /* Galeri berjalan tanpa putus (gandakan isi lalu geser setengahnya) */
  function marquee(sel, dir) {
    const row = document.querySelector(sel);
    if (row.hidden || !row.children.length) return;
    const original = row.innerHTML;
    /* Salin strip dalam jumlah genap: jarak antar foto tetap sama saat loop,
       dan tiap foto cuma lewat sekali per putaran penuh. */
    row.innerHTML = original + original;
    while (row.scrollWidth < window.innerWidth * 2) row.innerHTML += original + original;
    const half = row.scrollWidth / 2;
    gsap.fromTo(row,
      { x: dir > 0 ? -half : 0 },
      { x: dir > 0 ? 0 : -half, duration: half / 30, ease: "none", repeat: -1 });
  }
  window.addEventListener("load", () => {
    marquee(".runing-up", 1);
    marquee(".runing-down", -1);
  });

  /* Duel: horizontal hanya untuk desktop dengan pointer presisi */
  const duelMedia = gsap.matchMedia();
  function animateDuelCards(containerAnimation) {
    document.querySelectorAll(".card").forEach(card => {
      const inner = card.querySelector(".c-inner");
      const st = {
        trigger: card,
        start: containerAnimation ? "left 85%" : "top 85%",
        toggleActions: "play none none reverse"
      };
      if (containerAnimation) st.containerAnimation = containerAnimation;
      gsap.set(inner, { transformPerspective: 900 });
      gsap.from(inner, { y: 70, opacity: 0, rotationY: -14, duration: 1, ease: "power3.out", scrollTrigger: st });
      gsap.from(card.querySelectorAll(".c-body > *"), { y: 30, opacity: 0, stagger: 0.1, duration: 0.8, delay: 0.2, scrollTrigger: st });
      gsap.from(card.querySelectorAll(".bar i"), { scaleX: 0, transformOrigin: "left", duration: 1.2, stagger: 0.15, delay: 0.6, ease: "power3.out", scrollTrigger: st });

      if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
        const rx = gsap.quickTo(inner, "rotationY", { duration: 0.5, ease: "power3" });
        const ry = gsap.quickTo(inner, "rotationX", { duration: 0.5, ease: "power3" });
        card.addEventListener("mousemove", e => {
          const r = inner.getBoundingClientRect();
          const px = (e.clientX - r.left) / r.width, py = (e.clientY - r.top) / r.height;
          rx((px - 0.5) * 10); ry(-(py - 0.5) * 10);
          inner.style.setProperty("--mx", px * 100 + "%");
          inner.style.setProperty("--my", py * 100 + "%");
        });
        card.addEventListener("mouseleave", () => { rx(0); ry(0); });
      }
    });
  }

  duelMedia.add("(min-width: 701px) and (hover: hover) and (pointer: fine)", () => {
    const track = document.querySelector(".duel-track");
    const indicator = document.querySelector(".duel-progress");
    const fill = document.querySelector(".duel-progress-fill");
    const dots = [...document.querySelectorAll(".duel-dots li")];
    const countTxt = document.querySelector(".duel-count");
    const scrollDist = () => Math.max(track.scrollWidth - window.innerWidth, 1);
    const hScroll = gsap.to(track, {
      x: () => -scrollDist(), ease: "none",
      scrollTrigger: {
        trigger: ".duel", pin: true, scrub: 0.8,
        start: "top top", end: () => "+=" + scrollDist(),
        invalidateOnRefresh: true,
        onUpdate: self => {
          const stops = duelCardStops(track);
          const total = stops.length || 1;
          const current = nearestDuelCard(stops, self.progress * scrollDist());
          fill.style.transform = `translateY(-50%) scaleX(${self.progress})`;
          indicator.setAttribute("aria-valuemax", total - 1);
          indicator.setAttribute("aria-valuenow", current);
          indicator.setAttribute("aria-valuetext", `Kartu ${current + 1} dari ${total}`);
          dots.forEach((dot, index) => dot.classList.toggle("is-current", index === current));
          if (countTxt) countTxt.textContent = `${current + 1} / ${total}`;
        }
      }
    });
    animateDuelCards(hScroll);
  });

  duelMedia.add("(max-width: 700px), (hover: none), (pointer: coarse)", () => {
    document.querySelector(".duel-hint").textContent = "Scroll untuk melihat kartu satu per satu.";
    gsap.from(".panel.intro > *", {
      y: 36, opacity: 0, stagger: 0.12, duration: 0.8, ease: "power3.out",
      scrollTrigger: { trigger: ".panel.intro", start: "top 80%", toggleActions: "play none none reverse" }
    });
    animateDuelCards(null);
  });

  /* Hitung angka statistik */
  document.querySelectorAll(".stat b").forEach(b => {
    const target = +b.dataset.n;
    const o = { v: 0 };
    gsap.to(o, {
      v: target, duration: 2, ease: "power2.out",
      onUpdate: () => b.textContent = Math.round(o.v),
      scrollTrigger: { trigger: b, start: "top 85%", once: true }
    });
  });
  gsap.from(".stat", {
    y: 36, opacity: 0, stagger: 0.14, duration: 0.8, ease: "power3.out",
    scrollTrigger: { trigger: ".stats", start: "top 78%", toggleActions: "play none none reverse" }
  });


  /* Band kanji: jalan terus, makin cepat saat scroll kencang */
  const bandRow = document.querySelector(".band-row");
  bandRow.innerHTML += bandRow.innerHTML;
  const bandTween = gsap.to(bandRow, { xPercent: -50, duration: 25, ease: "none", repeat: -1 });
  ScrollTrigger.create({
    onUpdate: self => {
      bandTween.timeScale(1 + Math.abs(self.getVelocity()) / 200);
      gsap.to(bandTween, { timeScale: 1, duration: 0.6, overwrite: true });
    }
  });

  /* Kutipan: kata menyala mengikuti scroll */
  const q = document.getElementById("quoteText");
  q.innerHTML = q.textContent.split(" ").map(w => `<span class="qw">${w}</span>`).join("");
  gsap.fromTo(".qw", { opacity: 0.4 }, {
    opacity: 1, stagger: 0.06, ease: "none",
    scrollTrigger: { trigger: ".quote", start: "top 85%", end: "bottom 20%", scrub: 0.5 }
  });

  /* Timeline: garis tergambar, item masuk dari kanan */
  gsap.from(".tl-line", {
    scaleY: 0, ease: "none",
    scrollTrigger: { trigger: ".tl", start: "top 70%", end: "bottom 70%", scrub: true }
  });
  gsap.utils.toArray(".tl-item").forEach(it => {
    gsap.from(it, {
      y: 60, opacity: 0, duration: 0.9, ease: "power3.out",
      scrollTrigger: { trigger: it, start: "top 85%", toggleActions: "play none none reverse" }
    });
  });


  /* Foto timeline: terbuka dari kiri + zoom keluar */
  gsap.utils.toArray(".tl-item figure").forEach(f => {
    const img = f.querySelector("img");
    gsap.fromTo(f, { clipPath: "inset(0 100% 0 0)" }, {
      clipPath: "inset(0 0% 0 0)", duration: 1.2, ease: "power4.out",
      scrollTrigger: { trigger: f, start: "top 85%", toggleActions: "play none none reverse" }
    });
    if (img) {
      gsap.fromTo(img, { scale: 1.35 }, { scale: 1, ease: "none",
        scrollTrigger: { trigger: f, start: "top bottom", end: "bottom 40%", scrub: true } });
    }
  });


  /* Shinobu */
  const shTrig = { trigger: ".shinobu-bg", start: "top 40%", toggleActions: "play reverse play reverse" };
  gsap.fromTo(".title2 span", { yPercent: 120, rotate: 8, opacity: 0 },
    { yPercent: 0, rotate: 0, opacity: 1, duration: 1.2, stagger: 0.12, ease: "expo.out", scrollTrigger: shTrig });
  gsap.fromTo(".shinobu-content .char-eyebrow", { x: -30, opacity: 0 },
    { x: 0, opacity: 1, duration: 0.8, delay: 0.3, scrollTrigger: shTrig });
  gsap.from(".shinobu-content .shinobu-bio, .shinobu-content .shinobu-stat", {
    y: 24, opacity: 0, stagger: 0.1, duration: 0.7, ease: "power3.out", scrollTrigger: shTrig
  });
  gsap.to(".shinobu-content", {
    yPercent: -60, opacity: 0, ease: "none",
    scrollTrigger: { trigger: ".shinobu-bg", start: "center top", end: "bottom top", scrub: true }
  });

  /* Giyu: kolase parallax + grid muncul berurutan */
  gsap.utils.toArray(".gc").forEach(f => {
    gsap.to(f, {
      y: +f.dataset.speed, ease: "none",
      scrollTrigger: { trigger: ".giyu-top", start: "top bottom", end: "bottom top", scrub: true }
    });
  });
  gsap.from(".giyu-copy > *:not(.giyu-name)", {
    y: 40, opacity: 0, stagger: 0.12, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: ".giyu-copy", start: "top 75%", toggleActions: "play none none reverse" }
  });
  gsap.from(".giyu-grid figure", {
    y: 70, opacity: 0, scale: 0.94, stagger: 0.15, duration: 0.9, ease: "power3.out",
    scrollTrigger: { trigger: ".giyu-grid", start: "top 85%", toggleActions: "play none none reverse" }
  });

  /* Bagian akhir */
  gsap.from(".big span", {
    yPercent: 100, opacity: 0, stagger: 0.2, duration: 1.2, ease: "expo.out",
    scrollTrigger: { trigger: ".end", start: "top 60%", toggleActions: "play reverse play reverse" }
  });

  /* Tombol magnet */
  const btn = document.getElementById("btnTop");
  btn.addEventListener("mousemove", e => {
    const r = btn.getBoundingClientRect();
    gsap.to(btn, { x: (e.clientX - r.left - r.width / 2) * 0.35, y: (e.clientY - r.top - r.height / 2) * 0.35, duration: 0.3 });
  });
  btn.addEventListener("mouseleave", () => gsap.to(btn, { x: 0, y: 0, duration: 0.6, ease: "elastic.out(1, 0.4)" }));
} else {
  document.querySelectorAll(".stat b").forEach(stat => { stat.textContent = stat.dataset.n; });
  document.querySelector(".duel").classList.add("is-static");
}

/* Navigasi, CTA jalur, & tombol atas pakai scroll GSAP-friendly.
   Offset scroll-margin-top tiap section ikut dihitung agar nav tidak menutupi konten. */
document.querySelectorAll(".nav a, .end-cta a").forEach(a => {
  a.addEventListener("click", e => {
    e.preventDefault();
    const t = document.querySelector(a.getAttribute("href"));
    const offset = parseFloat(getComputedStyle(t).scrollMarginTop) || 0;
    window.scrollTo({ top: t.getBoundingClientRect().top + window.scrollY - offset, behavior: "smooth" });
  });
});
document.getElementById("btnTop").addEventListener("click", () => {
  window.scrollTo({ top: 0, behavior: "smooth" });
});
}

/* ===== dossier.js merged ===== */
/* =========================================================
   BRAJA DESIGN — TITAN CHARACTER DOSSIER
   Data karakter, render panel, navigasi, ability index,
   skill modal, gallery lightbox, dan animasi.
   Vanilla JavaScript. Tanpa dependency baru.
   ========================================================= */

(function () {
  "use strict";

  /* ---------- Ikon SVG ---------- */
  const ICONS = {
    target:
      '<circle cx="12" cy="12" r="8"></circle><circle cx="12" cy="12" r="3"></circle><path d="M12 2v3M12 19v3M2 12h3M19 12h3"></path>',
    fist:
      '<path d="M7 11V7a2 2 0 0 1 4 0v4M11 11V5a2 2 0 0 1 4 0v6M15 11V7a2 2 0 0 1 4 0v7a6 6 0 0 1-6 6h-2a6 6 0 0 1-6-6v-2a2 2 0 0 1 4 0v2"></path>',
    bolt: '<path d="m13 2-9 12h7l-1 8 9-12h-7l1-8Z"></path>',
    moon:
      '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"></path>',
    wave:
      '<path d="M2 8c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2M2 14c2.5 0 2.5 2 5 2s2.5-2 5-2 2.5 2 5 2 2.5-2 5-2"></path>',
    flame:
      '<path d="M12 22c4 0 7-3 7-7 0-3-2-5-4-7 0 2-1 3-2 4-1-3-3-5-5-6 1 4-3 6-3 9 0 4 3 7 7 7Z"></path>',
    drop:
      '<path d="M12 2s6 7 6 12a6 6 0 0 1-12 0c0-5 6-12 6-12Z"></path>',
    needle:
      '<path d="m4 20 11-11M14 4l6 6M9 9l6 6"></path><circle cx="18" cy="6" r="2"></circle>',
    butterfly:
      '<path d="M12 12c-2-4-5-6-8-4-2 2 0 6 4 7-4 1-6 5-4 7 3 2 6 0 8-4 2 4 5 6 8 4 2-2 0-6-4-7 4-1 6-5 4-7-3-2-6 0-8 4Z"></path>',
    star:
      '<path d="m12 2 3 6.5 7 .9-5.2 4.8 1.4 7L12 17.8 5.8 21.2l1.4-7L2 9.4l7-.9L12 2Z"></path>',
    wind:
      '<path d="M3 8h11a3 3 0 1 0-3-3M3 12h15a3 3 0 1 1-3 3M3 16h7a2.5 2.5 0 1 1-2.5 2.5"></path>',
    eye:
      '<path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z"></path><circle cx="12" cy="12" r="2.5"></circle>',
    shield:
      '<path d="M12 2 20 6v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6l8-4Z"></path>',
    blade:
      '<path d="M14.5 3.5 20.5 9.5 9 21H3v-6L14.5 3.5Z"></path><path d="m12 6 6 6"></path>',
    hex: '<path d="m12 2 8.7 5v10L12 22l-8.7-5V7L12 2Z"></path>'
  };

  function icon(name) {
    const path = ICONS[name] || ICONS.star;
    return '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + path + "</svg>";
  }

  /* ---------- Util ---------- */
  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      }[character];
    });
  }

  function pad(value) {
    return String(value).padStart(2, "0");
  }

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* =========================================================
     SATU SUMBER DATA KARAKTER
     Statistik, ability, skill, dan galeri semua berasal dari sini.
     Nilai statistik adalah estimasi fan-made.
     ========================================================= */
  const CHARACTERS = [
    {
      id: "akaza",
      name: "Akaza",
      fullName: "Hakuji",
      epithet: 'Upper Moon Three — <b>Kompas Kematian</b>',
      rank: "Upper Moon Three",
      rankShort: "Upper 03",
      kanji: "破壊殺",
      accent: "#ff3b6b",
      accent2: "#6f7bff",
      soft: "rgba(255, 59, 107, 0.18)",
      background: "img/akaza6.webp",
      bio:
        "Mantan manusia bernama Hakuji yang kehilangan segalanya, lalu kembali sebagai Upper Moon Three. Ia memuja kekuatan lawan dan menganggap setiap pertarungan sebagai bentuk penghormatan tertinggi. Dengan kompas di hatinya, Akaza membaca gerakan lawan sebelum terjadi—lalu menutup jarak dalam sekejap.",
      identity: [
        ["Nama lengkap", "Hakuji"],
        ["Afiliasi", "Twelve Kizuki"],
        ["Peringkat", "Upper Moon Three"],
        ["Senjata", "Tangan kosong"]
      ],
      overall: 95,
      stats: [
        { label: "Power", value: 98 },
        { label: "Speed", value: 92 },
        { label: "Agility", value: 95 },
        { label: "Defense", value: 90 },
        { label: "Intelligence", value: 88 },
        { label: "Combat", value: 99 },
        { label: "Technique", value: 96 }
      ],
      combat: {
        code: "破壊殺 / Destructive Death",
        title: "Destructive Death",
        text:
          "Taijutsu murni tanpa senjata. Setiap pukulan membawa gelombang kejut, dan kompas di hatinya mengubah insting menjadi prediksi. Akaza tidak menunggu lawan bergerak—ia sudah berada di titik tujuan.",
        tags: ["Taijutsu", "Kompas Kematian", "Regenerasi"]
      },
      artwork: {
        src: "img/akaza6.webp",
        alt: "Akaza, Upper Moon Three, dalam posisi bertarung",
        label: "Artwork utama",
        caption: "Upper Moon Three"
      },
      artwork3d: {
        src: "img/akaza6.webp",
        model: "models/akaza.glb",
        alt: "Render 3D Akaza",
        caption: "3D View — Akaza"
      },
      abilities: [
        {
          icon: "target",
          name: "Kompas Kematian",
          type: "Pasif · Insting",
          desc:
            "Kompas di dalam hatinya berputar mengikuti titik terlemah lawan. Selama pertarungan berlangsung, Akaza dapat membaca arah serangan sebelum terjadi.",
          effect: 98,
          tags: ["Pasif", "Prediksi"]
        },
        {
          icon: "fist",
          name: "Destructive Death",
          type: "Gaya bertarung",
          desc:
            "Rangkaian pukulan taijutsu yang menghancurkan pertahanan. Setiap ayunan membawa gelombang kejut yang menekan lawan dari jarak dekat.",
          effect: 99,
          tags: ["Taijutsu", "Serangan"]
        },
        {
          icon: "bolt",
          name: "Shockwave",
          type: "Teknik",
          desc:
            "Tekanan udara dari pukulan Akaza meledak di permukaan tanah dan tubuh lawan, menciptakan gelombang kejut yang sulit dihindari.",
          effect: 92,
          tags: ["AoE", "Tekanan"]
        },
        {
          icon: "moon",
          name: "Regenerasi Iblis",
          type: "Sifat iblis",
          desc:
            "Tubuh iblis Upper Moon pulih jauh lebih cepat daripada manusia. Akaza mampu melanjutkan pertarungan meski menerima luka berat.",
          effect: 90,
          tags: ["Regenerasi", "Ketahanan"]
        }
      ],
      skills: [
        {
          no: "01",
          name: "Destructive Death: Annihilation",
          category: "Serangan pamungkas",
          short: "Rentetan pukulan yang menghancurkan ruang di sekitar lawan.",
          detail:
            "Akaza melepaskan rangkaian pukulan cepat yang berakhir pada satu titik hancur. Teknik ini menggabungkan kecepatan, tenaga, dan kompas kematian untuk memastikan lawan tidak punya celah.",
          img: "img/akaza7.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Sangat tinggi" },
          tags: ["Taijutsu", "Upper Moon"]
        },
        {
          no: "02",
          name: "Compass Needle",
          category: "Pasif",
          short: "Kompas di hatinya membaca titik terlemah lawan.",
          detail:
            "Sebuah kompas spiritual berputar di dalam dada Akaza. Selama ia bisa merasakan kehadiran lawan, arah serangan lawan tercermin sebagai getaran yang hanya bisa ia baca.",
          img: "img/akaza2.webp",
          meta: { type: "Pasif", range: "Semua jarak", impact: "Prediktif" },
          tags: ["Insting", "Kompas"]
        },
        {
          no: "03",
          name: "Air Hand",
          category: "Teknik",
          short: "Pukulan tekanan yang membelah udara.",
          detail:
            "Pukulan lurus yang dilepaskan dengan distorsi udara di sekitar tangan. Tekanannya cukup untuk membelah pertahanan dan mendorong lawan menjauh.",
          img: "img/akaza3.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Tinggi" },
          tags: ["Tekanan", "Pukulan"]
        },
        {
          no: "04",
          name: "Shockwave",
          category: "Teknik area",
          short: "Gelombang kejut dari pukulan ke tanah.",
          detail:
            "Akaza menghantamkan pukulan ke permukaan tanah. Gelombang kejut menyebar cepat, memaksa lawan melompat atau menahan tekanan dari bawah.",
          img: "img/akaza4.webp",
          meta: { type: "Area", range: "Dekat–menengah", impact: "Tinggi" },
          tags: ["AoE", "Tanah"]
        }
      ],
      gallery: [
        { src: "img/akaza1.webp", alt: "Akaza menatap lawan", caption: "Wajah tanpa ragu" },
        { src: "img/akaza2.webp", alt: "Akaza menghadap lawan", caption: "Menghadap lawan" },
        { src: "img/akaza3.webp", alt: "Akaza dalam posisi bertarung", caption: "Posisi bertarung" },
        { src: "img/akaza4.webp", alt: "Akaza dengan aura tempur", caption: "Tekad yang membara" },
        { src: "img/akaza5.webp", alt: "Akaza sebelum pertarungan", caption: "Sebelum badai" },
        { src: "img/akaza6.webp", alt: "Akaza Upper Moon Three", caption: "Upper Moon Three" },
        { src: "img/akaza7.webp", alt: "Akaza dengan ekspresi serius", caption: "Kompas kematian" },
        { src: "img/akaza8.webp", alt: "Akaza dalam cahaya bulan", caption: "Bayangan bulan" }
      ],
      galleryNote:
        "Delapan momen dari perjalanan Akaza. Klik gambar untuk membuka pratinjau layar penuh."
    },
    {
      id: "tanjiro",
      name: "Tanjiro",
      fullName: "Kamado Tanjiro",
      epithet: 'Pembawa Napas Api — <b>Hinokami Kagura</b>',
      rank: "Demon Slayer",
      rankShort: "Pemburu",
      kanji: "炎",
      accent: "#ff8a2b",
      accent2: "#e0243c",
      soft: "rgba(255, 138, 43, 0.18)",
      background: "img/tanjiro3.webp",
      bio:
        "Anak penjual arang yang kehilangan keluarganya, lalu memilih terus berjalan demi adiknya. Napas air yang tenang dan Hinokami Kagura yang membara membuatnya bertahan di depan lawan yang jauh lebih kuat. Tanjiro bertarung bukan karena kebencian, tetapi karena tidak ingin kehilangan siapa pun lagi.",
      identity: [
        ["Nama lengkap", "Kamado Tanjiro"],
        ["Afiliasi", "Korps Pemburu Iblis"],
        ["Peringkat", "Pemburu Iblis"],
        ["Senjata", "Katana Nichirin"]
      ],
      overall: 88,
      stats: [
        { label: "Power", value: 86 },
        { label: "Speed", value: 89 },
        { label: "Agility", value: 91 },
        { label: "Defense", value: 82 },
        { label: "Intelligence", value: 84 },
        { label: "Combat", value: 92 },
        { label: "Technique", value: 90 }
      ],
      combat: {
        code: "水の呼吸 / 炎の呼吸",
        title: "Water Breathing & Hinokami Kagura",
        text:
          "Napas air mengajarkan gerakan mengalir dan ekonomis. Hinokami Kagura menambahkan daya hancur api yang diwarisi dari ayahnya. Tanjiro memadukannya dengan penciuman tajam dan ketahanan yang menolak menyerah.",
        tags: ["Napas Air", "Hinokami Kagura", "Penciuman"]
      },
      artwork: {
        src: "img/tanjiro3.webp",
        alt: "Tanjiro menggunakan Hinokami Kagura",
        label: "Artwork utama",
        caption: "Hinokami Kagura"
      },
      artwork3d: {
        src: "img/tanjiro-3d.jpeg",
        model: "models/tanjiro_kamado_demon_slayer.glb",
        alt: "Render 3D Tanjiro",
        caption: "3D View — Tanjiro"
      },
      abilities: [
        {
          icon: "eye",
          name: "Penciuman Luar Biasa",
          type: "Pasif · Indera",
          desc:
            "Indera penciumannya mampu membedakan jalur emosi dan menemukan celah dalam pertahanan lawan. Ia bisa membaca niat sebelum tubuh lawan bergerak.",
          effect: 96,
          tags: ["Pasif", "Persepsi"]
        },
        {
          icon: "wave",
          name: "Napas Air",
          type: "Gaya bertarung",
          desc:
            "Sepuluh bentuk teknik berbasis gerakan mengalir. Setiap tebasan mengikuti arah arus, membuat serangan Tanjiro sulit diprediksi.",
          effect: 91,
          tags: ["Napas", "Teknik"]
        },
        {
          icon: "flame",
          name: "Hinokami Kagura",
          type: "Teknik warisan",
          desc:
            "Tarian api warisan keluarga Kamado. Semakin lama bertarung, semakin panas dan tajam gerakannya—api mengikuti tekad Tanjiro.",
          effect: 95,
          tags: ["Api", "Warisan"]
        },
        {
          icon: "shield",
          name: "Ketahanan Tekad",
          type: "Sifat",
          desc:
            "Tanjiro menolak menyerah selama masih ada alasan untuk berdiri. Rasa sakit dan kelelahan tidak menghentikan langkahnya.",
          effect: 94,
          tags: ["Tekad", "Ketahanan"]
        }
      ],
      skills: [
        {
          no: "01",
          name: "Napas Air: Tarian Air",
          category: "Bentuk dasar",
          short: "Tebasan mengalir yang menutup celah pertahanan.",
          detail:
            "Bentuk pertama Napas Air. Tanjiro mengalirkan tenaganya seperti arus sungai, memotong pertahanan lawan dengan gerakan yang terus berubah.",
          img: "img/tanjiro1.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Tinggi" },
          tags: ["Napas Air", "Tebasan"]
        },
        {
          no: "02",
          name: "Hinokami Kagura: Tarian Api",
          category: "Teknik warisan",
          short: "Tarian api yang membakar jalur serangan.",
          detail:
            "Tanjiro menari dengan pedang yang membara. Setiap putaran meningkatkan panas dan kecepatan, membuat serangan terakhir jauh lebih kuat daripada yang pertama.",
          img: "img/tanjiro3.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Sangat tinggi" },
          tags: ["Api", "Hinokami"]
        },
        {
          no: "03",
          name: "Napas Air: Tebasan Permukaan",
          category: "Serangan",
          short: "Satu tarikan yang membelah air dan udara.",
          detail:
            "Tebasan yang dimulai dari posisi rendah lalu naik seperti ombak. Tanjiro memakainya untuk menembus pertahanan yang terlalu rapat.",
          img: "img/tanjiro4.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Tinggi" },
          tags: ["Napas Air", "Tebasan"]
        },
        {
          no: "04",
          name: "Bau Celah",
          category: "Pasif",
          short: "Membaca jalur emosi dan celah lawan.",
          detail:
            "Dengan penciuman yang tajam, Tanjiro dapat merasakan perubahan emosi lawan. Dari situ ia menemukan celah kecil yang bisa diubah menjadi serangan.",
          img: "img/tanjiro2.webp",
          meta: { type: "Pasif", range: "Semua jarak", impact: "Prediktif" },
          tags: ["Indera", "Celah"]
        }
      ],
      gallery: [
        { src: "img/tanjiro1.webp", alt: "Tanjiro dengan Napas Air", caption: "Aliran pertama" },
        { src: "img/tanjiro2.webp", alt: "Tanjiro dengan tekad menyala", caption: "Tekad yang menyala" },
        { src: "img/tanjiro3.webp", alt: "Tanjiro menggunakan Hinokami Kagura", caption: "Tarian api" },
        { src: "img/tanjiro4.webp", alt: "Tanjiro bertarung", caption: "Di tengah pertarungan" },
        { src: "img/tanjiro5.webp", alt: "Tanjiro dalam pertarungan", caption: "Ketika air berhadapan dengan api" },
        { src: "img/tanjiro6.webp", alt: "Tanjiro dalam pose siaga", caption: "Siaga" },
        { src: "img/tanjiro7.webp", alt: "Tanjiro dengan tekad menyala", caption: "Tidak mundur" },
        { src: "img/tanjiro8.webp", alt: "Tanjiro dengan aura menyala", caption: "Nyala terakhir" }
      ],
      galleryNote:
        "Delapan momen Tanjiro: dari Napas Air yang tenang hingga Hinokami Kagura yang membara."
    },
    {
      id: "shinobu",
      name: "Shinobu",
      fullName: "Kocho Shinobu",
      epithet: 'Insect Hashira — <b>Racun Wisteria</b>',
      rank: "Hashira Serangga",
      rankShort: "Hashira",
      kanji: "蝶",
      accent: "#c77dff",
      accent2: "#ff8fc8",
      soft: "rgba(199, 125, 255, 0.18)",
      background: "img/shinobu1.webp",
      bio:
        "Dengan senyum tenang dan gerakan secepat kilat, Shinobu memakai racun wisteria dan tusukan presisi untuk mengalahkan iblis—meski ia tak memiliki kekuatan fisik untuk memenggal mereka. Di balik kelembutannya, tersimpan perhitungan dingin dan tekad yang tidak pernah goyah.",
      identity: [
        ["Nama lengkap", "Kocho Shinobu"],
        ["Afiliasi", "Korps Pemburu Iblis"],
        ["Peringkat", "Hashira Serangga"],
        ["Senjata", "Katana suntik"]
      ],
      overall: 87,
      stats: [
        { label: "Power", value: 58 },
        { label: "Speed", value: 96 },
        { label: "Agility", value: 94 },
        { label: "Defense", value: 62 },
        { label: "Intelligence", value: 98 },
        { label: "Combat", value: 84 },
        { label: "Technique", value: 95 }
      ],
      combat: {
        code: "蟲の呼吸 / Insect Breathing",
        title: "Insect Breathing",
        text:
          "Shinobu mengubah keterbatasan fisik menjadi keunggulan. Katana jarum suntiknya menyuntikkan racun wisteria, sementara gerakannya yang ringan membuat lawan sulit menangkap satu titik pun.",
        tags: ["Racun Wisteria", "Kecepatan", "Presisi"]
      },
      artwork: {
        src: "img/shinobu1.webp",
        alt: "Shinobu Kocho tersenyum",
        label: "Artwork utama",
        caption: "Insect Hashira"
      },
      artwork3d: {
        src: "img/shinobu1.webp",
        model: "models/shinobu__demonslayer.glb",
        alt: "Render 3D Shinobu",
        caption: "3D View — Shinobu"
      },
      abilities: [
        {
          icon: "butterfly",
          name: "Napas Serangga",
          type: "Gaya bertarung",
          desc:
            "Teknik yang meniru gerakan serangga. Shinobu menyerang dari sudut yang tidak terduga, dengan tusukan cepat yang hampir tidak terlihat.",
          effect: 95,
          tags: ["Napas", "Kecepatan"]
        },
        {
          icon: "drop",
          name: "Racun Wisteria",
          type: "Racun",
          desc:
            "Racun wisteria yang dimurnikan untuk melumpuhkan iblis. Bahkan luka kecil dari katana suntiknya bisa menjadi akhir bagi lawan yang lengah.",
          effect: 98,
          tags: ["Racun", "Wisteria"]
        },
        {
          icon: "needle",
          name: "Tusukan Presisi",
          type: "Teknik",
          desc:
            "Matanya membaca titik lemah lawan. Satu tusukan yang tepat dapat menyalurkan racun ke tempat yang paling sulit dipulihkan.",
          effect: 94,
          tags: ["Presisi", "Katana"]
        },
        {
          icon: "eye",
          name: "Analisis Dingin",
          type: "Pasif",
          desc:
            "Shinobu menghitung jarak, sudut, dan reaksi lawan dalam sekejap. Senyumnya menyembunyikan perhitungan yang selalu selangkah lebih maju.",
          effect: 97,
          tags: ["Analisis", "Pasif"]
        }
      ],
      skills: [
        {
          no: "01",
          name: "Napas Serangga: Tusukan Lebah",
          category: "Teknik",
          short: "Tusukan cepat yang meniru sengat lebah.",
          detail:
            "Shinobu bergerak rendah lalu melesat masuk. Katana jarum suntiknya menusuk titik lemah lawan sebelum sempat bereaksi.",
          img: "img/shinobu3.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Tinggi" },
          tags: ["Napas Serangga", "Racun"]
        },
        {
          no: "02",
          name: "Racun Wisteria",
          category: "Racun",
          short: "Racun yang melumpuhkan dari dalam.",
          detail:
            "Racun wisteria pekat yang disimpan Shinobu. Ia tidak perlu memenggal lawan; ia hanya perlu memastikan racunnya masuk.",
          img: "img/shinobu5.webp",
          meta: { type: "Racun", range: "Kontak", impact: "Mematikan" },
          tags: ["Wisteria", "Racun"]
        },
        {
          no: "03",
          name: "Tarian Kupu-kupu",
          category: "Gerakan",
          short: "Gerakan ringan yang membingungkan lawan.",
          detail:
            "Shinobu berputar di sekitar lawan seperti kupu-kupu. Setiap perubahan arah membuka celah kecil untuk tusukan berikutnya.",
          img: "img/shinobu8.webp",
          meta: { type: "Mobilitas", range: "Dekat–menengah", impact: "Tinggi" },
          tags: ["Agility", "Evasi"]
        },
        {
          no: "04",
          name: "Tusukan Katana Suntik",
          category: "Serangan",
          short: "Satu tusukan yang menyalurkan racun.",
          detail:
            "Ujung katana Shinobu berbentuk jarum suntik. Tusukan yang tampak kecil ini membawa dosis racun yang cukup untuk mengakhiri pertarungan.",
          img: "img/shinobu4.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Kritis" },
          tags: ["Katana", "Racun"]
        }
      ],
      gallery: [
        { src: "img/shinobu1.webp", alt: "Shinobu tersenyum", caption: "Tenang di permukaan" },
        { src: "img/shinobu9.webp", alt: "Shinobu Kocho", caption: "Gerak secepat kilat" },
        { src: "img/shinobu3.webp", alt: "Shinobu dengan pedang", caption: "Tusukan presisi" },
        { src: "img/shinobu4.webp", alt: "Shinobu dengan katana Nichirin", caption: "Ujung yang mematikan" },
        { src: "img/shinobu5.webp", alt: "Shinobu dengan racun wisteria", caption: "Racun wisteria" },
        { src: "img/shinobu8.webp", alt: "Shinobu bersama Giyu", caption: "Momen tenang" }
      ],
      galleryNote:
        "Enam sisi Shinobu: kelembutan, kecepatan, dan racun yang tersembunyi di balik senyum."
    },
    {
      id: "giyu",
      name: "Giyu",
      fullName: "Tomioka Giyu",
      epithet: 'Water Hashira — <b>Arus yang Tenang</b>',
      rank: "Hashira Air",
      rankShort: "Hashira",
      kanji: "水",
      accent: "#4aa8ff",
      accent2: "#2ee6c8",
      soft: "rgba(74, 168, 255, 0.18)",
      background: "img/giyu.webp",
      bio:
        "Pendekar air yang pendiam. Gerakannya setenang arus sungai, tetapi tebasannya tegas dan tidak ragu. Ia jarang bicara, tetapi selalu hadir saat dibutuhkan. Giyu memilih jalan yang benar meski harus berjalan sendirian.",
      identity: [
        ["Nama lengkap", "Tomioka Giyu"],
        ["Afiliasi", "Korps Pemburu Iblis"],
        ["Peringkat", "Hashira Air"],
        ["Senjata", "Katana Nichirin"]
      ],
      overall: 91,
      stats: [
        { label: "Power", value: 88 },
        { label: "Speed", value: 90 },
        { label: "Agility", value: 88 },
        { label: "Defense", value: 94 },
        { label: "Intelligence", value: 86 },
        { label: "Combat", value: 93 },
        { label: "Technique", value: 92 }
      ],
      combat: {
        code: "水の呼吸 / Water Breathing",
        title: "Water Breathing",
        text:
          "Napas air yang tenang dan adaptif. Giyu membaca arus pertarungan seperti membaca sungai, lalu menutup jarak dengan tebasan yang presisi. Bentuk kesebelasnya adalah pertahanan yang nyaris tanpa celah.",
        tags: ["Napas Air", "Pertahanan", "Presisi"]
      },
      artwork: {
        src: "img/giyu.webp",
        alt: "Giyu Tomioka, Water Hashira",
        label: "Artwork utama",
        caption: "Water Hashira"
      },
      artwork3d: {
        src: "img/giyu.webp",
        model: "models/Giyu/SK_P0010_V00_C00.gltf",
        alt: "Render 3D Giyu",
        caption: "3D View — Giyu"
      },
      abilities: [
        {
          icon: "wave",
          name: "Napas Air",
          type: "Gaya bertarung",
          desc:
            "Sepuluh bentuk teknik yang mengikuti arus air. Giyu memadukannya dengan pertahanan yang stabil dan serangan yang tiba-tiba.",
          effect: 93,
          tags: ["Napas", "Teknik"]
        },
        {
          icon: "moon",
          name: "Bentuk Kesebelas",
          type: "Teknik",
          desc:
            "Pertahanan tanpa celah yang meniru permukaan air yang tenang. Giyu menahan serangan dengan gerakan minimal, lalu membalas pada saat yang tepat.",
          effect: 96,
          tags: ["Pertahanan", "Bentuk"]
        },
        {
          icon: "blade",
          name: "Tebasan Permukaan Air",
          type: "Serangan",
          desc:
            "Tebasan cepat yang memotong seperti permukaan air. Giyu menutup jarak dalam satu tarikan, lalu meninggalkan lawan tanpa celah.",
          effect: 92,
          tags: ["Serangan", "Tebasan"]
        },
        {
          icon: "shield",
          name: "Ketenangan",
          type: "Sifat",
          desc:
            "Giyu tidak mudah goyah oleh tekanan. Kesabarannya membuatnya membaca pertarungan lebih jernih daripada lawan yang terburu-buru.",
          effect: 90,
          tags: ["Mental", "Ketenangan"]
        }
      ],
      skills: [
        {
          no: "01",
          name: "Napas Air: Tarian Air",
          category: "Bentuk dasar",
          short: "Tebasan mengalir yang menutup celah pertahanan.",
          detail:
            "Bentuk pertama Napas Air. Giyu mengalirkan tebasannya seperti arus sungai, menutup celah pertahanan lawan dengan gerakan yang tenang.",
          img: "img/giyu4.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Tinggi" },
          tags: ["Napas Air", "Tebasan"]
        },
        {
          no: "02",
          name: "Bentuk Kesebelas: Tenang",
          category: "Pertahanan",
          short: "Pertahanan tanpa celah yang meniru air tenang.",
          detail:
            "Giyu berdiri seperti permukaan danau yang tidak beriak. Serangan lawan ditahan dengan gerakan minimal, lalu dipatahkan pada saat yang tepat.",
          img: "img/giyu.webp",
          meta: { type: "Pertahanan", range: "Jarak dekat", impact: "Sangat tinggi" },
          tags: ["Bentuk 11", "Pertahanan"]
        },
        {
          no: "03",
          name: "Tebasan Permukaan Air",
          category: "Serangan",
          short: "Satu tarikan yang membelah air dan udara.",
          detail:
            "Tebasan yang dimulai dari posisi rendah lalu naik seperti ombak. Giyu memakainya untuk menembus pertahanan yang terlalu rapat.",
          img: "img/giyu5.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Tinggi" },
          tags: ["Napas Air", "Ombak"]
        },
        {
          no: "04",
          name: "Arus Deras",
          category: "Serangan",
          short: "Rangkaian tebasan yang tidak memberi jeda.",
          detail:
            "Giyu melepaskan tebasan beruntun seperti arus deras. Lawan yang mencoba mundur akan menemukan bahwa jarak sudah tertutup.",
          img: "img/giyu6.webp",
          meta: { type: "Ofensif", range: "Jarak dekat", impact: "Tinggi" },
          tags: ["Kombo", "Arus"]
        }
      ],
      gallery: [
        { src: "img/giyu.webp", alt: "Giyu Tomioka", caption: "Sunyi" },
        { src: "img/giyu1.webp", alt: "Giyu menoleh", caption: "Pandangan pertama" },
        { src: "img/giyu3.webp", alt: "Giyu siaga", caption: "Siaga" },
        { src: "img/giyu4.webp", alt: "Giyu menghunus pedang", caption: "Menghunus" },
        { src: "img/giyu5.webp", alt: "Giyu dengan Napas Air", caption: "Mengalir" },
        { src: "img/giyu6.webp", alt: "Giyu bertarung", caption: "Arus yang tenang" }
      ],
      galleryNote:
        "Enam momen Giyu: dari kesunyian sebelum bertarung hingga arus yang tidak memberi celah."
    }
  ];

  /* ---------- Elemen utama ---------- */
  const section = document.getElementById("dossier");
  if (!section) return;

  const tabsEl = section.querySelector("[data-dossier-tabs]");
  const panelsEl = section.querySelector("[data-dossier-panels]");
  const countEl = section.querySelector("[data-dossier-count]");
  const statusEl = section.querySelector("[data-dossier-status]");
  const prevBtn = section.querySelector("[data-dossier-prev]");
  const nextBtn = section.querySelector("[data-dossier-next]");
  const bgLayers = section.querySelectorAll("[data-bg-layer]");
  const particlesEl = section.querySelector("[data-dossier-particles]");

  if (!tabsEl || !panelsEl) return;

  /* ---------- State ---------- */
  const abilityState = {};
  const state = {
    index: 0,
    ability: abilityState,
    lightbox: { items: [], index: 0, open: false },
    skill: { open: false, lastFocus: null },
    lightboxLastFocus: null,
    activeBg: 0,
    swipe: null
  };

  /* ---------- Render ---------- */
  function renderAbilityDetail(ability) {
    return (
      '<div class="dossier-ability-detail-top">' +
      '<span class="dossier-ability-detail-icon">' + icon(ability.icon) + "</span>" +
      "<div>" +
      "<h4>" + escapeHTML(ability.name) + "</h4>" +
      '<span class="dossier-ability-kicker">' + escapeHTML(ability.type) + "</span>" +
      "</div></div>" +
      "<p>" + escapeHTML(ability.desc) + "</p>" +
      '<div class="dossier-ability-effect">' +
      "<span>Dampak</span><b>" + ability.effect + "</b>" +
      '<div class="dossier-bar"><i style="--d-effect:' + ability.effect / 100 + '"></i></div>' +
      "</div>" +
      '<div class="dossier-ability-tags">' +
      ability.tags.map(function (tag) { return "<span>" + escapeHTML(tag) + "</span>"; }).join("") +
      "</div>"
    );
  }

  function renderMeta(items) {
    return items.map(function (item) {
      return (
        '<div class="dossier-meta-item"><span>' + escapeHTML(item[0]) + "</span>" +
        "<strong>" + escapeHTML(item[1]) + "</strong></div>"
      );
    }).join("");
  }

  function renderStats(character) {
    const circumference = 264;
    const offset = Math.round(circumference - (circumference * character.overall) / 100);
    const bars = character.stats.map(function (stat) {
      return (
        '<div class="dossier-stat">' +
        '<span class="dossier-stat-label">' + escapeHTML(stat.label) + "</span>" +
        '<div class="dossier-bar"><i style="--d-value:' + stat.value + '%"></i></div>' +
        '<span class="dossier-stat-value">' + stat.value + "</span>" +
        "</div>"
      );
    }).join("");

    return (
      '<div class="dossier-stats" aria-label="Statistik ' + escapeHTML(character.name) + '">' +
      '<div class="dossier-overall" style="--d-ring-offset:' + offset + '">' +
      '<svg viewBox="0 0 100 100" aria-hidden="true" focusable="false">' +
      '<circle class="dossier-ring-bg" cx="50" cy="50" r="42"></circle>' +
      '<circle class="dossier-ring-fill" cx="50" cy="50" r="42"></circle>' +
      "</svg>" +
      '<div class="dossier-overall-text"><b>' + character.overall + "</b><span>Overall</span></div>" +
      "</div>" +
      '<div class="dossier-stat-list">' + bars + "</div>" +
      '<p class="dossier-disclaimer">Statistik adalah estimasi fan-made untuk kebutuhan showcase, bukan data resmi dari seri.</p>' +
      "</div>"
    );
  }

  function renderPanel(character, index) {
    const abilityItems = character.abilities.map(function (ability, abilityIndex) {
      return (
        '<button class="dossier-ability' + (abilityIndex === 0 ? " is-active" : "") + '"' +
        ' type="button" data-ability="' + abilityIndex + '"' +
        ' aria-pressed="' + (abilityIndex === 0 ? "true" : "false") + '">' +
        '<span class="dossier-ability-icon">' + icon(ability.icon) + "</span>" +
        '<span class="dossier-ability-text"><strong>' + escapeHTML(ability.name) + "</strong>" +
        "<span>" + escapeHTML(ability.type) + "</span></span>" +
        '<span class="dossier-ability-dot" aria-hidden="true"></span>' +
        "</button>"
      );
    }).join("");

    const skillCards = character.skills.map(function (skill, skillIndex) {
      return (
        '<button class="dossier-skill-card" type="button" data-skill="' + skillIndex + '"' +
        ' aria-label="Lihat detail skill ' + escapeHTML(skill.name) + '">' +
        '<span class="dossier-skill-thumb">' +
        '<img src="' + escapeHTML(skill.img) + '" alt="" aria-hidden="true" loading="lazy" width="480" height="300">' +
        '<span class="dossier-skill-no">' + escapeHTML(skill.no) + "</span></span>" +
        '<span class="dossier-skill-body">' +
        '<span class="dossier-skill-cat">' + escapeHTML(skill.category) + "</span>" +
        '<strong class="dossier-skill-name">' + escapeHTML(skill.name) + "</strong>" +
        '<span class="dossier-skill-desc">' + escapeHTML(skill.short) + "</span>" +
        '<span class="dossier-skill-more">Lihat detail</span>' +
        "</span></button>"
      );
    }).join("");

    const galleryItems = character.gallery.map(function (image, galleryIndex) {
      return (
        '<button class="dossier-gallery-item" type="button" data-gallery="' + galleryIndex + '"' +
        ' aria-label="Perbesar gambar: ' + escapeHTML(image.caption) + '">' +
        '<img src="' + escapeHTML(image.src) + '" alt="' + escapeHTML(image.alt) + '" loading="lazy" width="736" height="552">' +
        '<span class="dossier-gallery-zoom" aria-hidden="true">⤢</span>' +
        '<span class="dossier-gallery-caption"><span>' + pad(galleryIndex + 1) + "</span>" +
        escapeHTML(image.caption) + "</span></button>"
      );
    }).join("");

    return (
      '<article class="dossier-panel" id="dossier-panel-' + character.id + '"' +
      ' role="tabpanel" aria-labelledby="dossier-tab-' + character.id + '"' +
      ' tabindex="0" data-index="' + index + '"' + (index === 0 ? "" : " hidden") + ">" +

      '<div class="dossier-grid">' +
      '<div class="dossier-col">' +
      '<div class="dossier-ident">' +
      '<span class="dossier-eyebrow">' + escapeHTML(character.rank) + "</span>" +
      '<h2 class="dossier-rank">' + escapeHTML(character.name) +
      '<span class="dossier-rank-ghost" aria-hidden="true">' + escapeHTML(character.kanji) + "</span></h2>" +
      '<p class="dossier-epithet">' + character.epithet + "</p>" +
      '<p class="dossier-bio">' + escapeHTML(character.bio) + "</p>" +
      '<div class="dossier-meta">' + renderMeta(character.identity) + "</div>" +
      "</div>" +

      renderStats(character) +

      '<div class="dossier-combat">' +
      '<div class="dossier-section-title"><h3>Combat Style</h3><span>' +
      escapeHTML(character.combat.code) + "</span></div>" +
      "<p>" + escapeHTML(character.combat.text) + "</p>" +
      '<div class="dossier-chips">' +
      character.combat.tags.map(function (tag) { return '<span class="dossier-chip">' + escapeHTML(tag) + "</span>"; }).join("") +
      "</div></div>" +
      "</div>" +

      '<div class="dossier-col dossier-visual-col">' +
      '<figure class="dossier-art" data-3d-open role="button" tabindex="0" aria-label="Buka tampilan 3D ' + escapeHTML(character.name) + '">' +
      '<img src="' + escapeHTML(character.artwork.src) + '" alt="' + escapeHTML(character.artwork.alt) + '"' +
      ' loading="' + (index === 0 ? "eager" : "lazy") + '" width="736" height="920">' +
      '<span class="dossier-art-ghost" aria-hidden="true">' + escapeHTML(character.kanji) + "</span>" +
      '<span class="dossier-art-hint">Klik untuk 3D View</span>' +
      '<button class="dossier-art-3d-btn" type="button" data-3d-open-btn aria-label="Buka 3D View ' + escapeHTML(character.name) + '"><span aria-hidden="true">3D</span> View</button>' +
      '<figcaption class="dossier-art-caption">' +
      "<div><span>" + escapeHTML(character.artwork.label) + "</span><p>" +
      escapeHTML(character.artwork.caption) + "</p></div>" +
      '<span class="dossier-art-badge">' + escapeHTML(character.rankShort) + "</span>" +
      "</figcaption></figure>" +

      '<aside class="dossier-abilities" aria-label="Ability index ' + escapeHTML(character.name) + '">' +
      '<div class="dossier-ability-head"><h3>Ability Index</h3>' +
      '<span class="dossier-ability-count">' + character.abilities.length + " kemampuan</span></div>" +
      '<div class="dossier-ability-list">' + abilityItems + "</div>" +
      '<div class="dossier-ability-detail" data-ability-detail aria-live="polite">' +
      renderAbilityDetail(character.abilities[0]) +
      "</div></aside>" +
      "</div></div>" +

      '<section class="dossier-block" aria-labelledby="dossier-skills-' + character.id + '">' +
      '<div class="dossier-block-head">' +
      '<h3 id="dossier-skills-' + character.id + '">Skill Arsenal</h3>' +
      "<p>Empat teknik utama " + escapeHTML(character.name) + ". Klik kartu untuk membaca detail dan artwork pendukung.</p>" +
      "</div>" +
      '<div class="dossier-skill-grid">' + skillCards + "</div></section>" +

      '<section class="dossier-block" aria-labelledby="dossier-gallery-' + character.id + '">' +
      '<div class="dossier-gallery-head">' +
      '<h3 id="dossier-gallery-' + character.id + '">Gallery</h3>' +
      "<p>" + escapeHTML(character.galleryNote) + "</p>" +
      "</div>" +
      '<div class="dossier-gallery-grid">' + galleryItems + "</div></section>" +

      "</article>"
    );
  }

  /* ---------- Bangun tabs & panel ---------- */
  tabsEl.innerHTML = CHARACTERS.map(function (character, index) {
    return (
      '<button class="dossier-tab" id="dossier-tab-' + character.id + '" role="tab"' +
      ' type="button" data-index="' + index + '"' +
      ' aria-selected="' + (index === 0 ? "true" : "false") + '"' +
      ' aria-controls="dossier-panel-' + character.id + '"' +
      ' tabindex="' + (index === 0 ? "0" : "-1") + '">' +
      escapeHTML(character.name) + "</button>"
    );
  }).join("");

  panelsEl.innerHTML = CHARACTERS.map(renderPanel).join("");

  /* ---------- Modal skill & lightbox (di luar section agar fixed bekerja) ---------- */
  const skillModal = document.createElement("div");
  skillModal.className = "dossier-modal";
  skillModal.id = "dossierSkillModal";
  skillModal.setAttribute("role", "dialog");
  skillModal.setAttribute("aria-modal", "true");
  skillModal.setAttribute("aria-labelledby", "dossierSkillTitle");
  skillModal.setAttribute("aria-hidden", "true");
  skillModal.innerHTML =
    '<div class="dossier-modal-card" role="document">' +
    '<button class="dossier-modal-close" type="button" data-skill-close aria-label="Tutup detail skill">×</button>' +
    '<div class="dossier-modal-grid">' +
    '<div class="dossier-modal-art"><img data-skill-image src="" alt="" aria-hidden="true"></div>' +
    '<div class="dossier-modal-body">' +
    '<span class="dossier-modal-kicker" data-skill-kicker></span>' +
    '<h3 id="dossierSkillTitle" data-skill-title></h3>' +
    '<p data-skill-desc></p>' +
    '<div class="dossier-modal-tags" data-skill-tags></div>' +
    '<div class="dossier-modal-meta" data-skill-meta></div>' +
    "</div></div></div>";
  document.body.appendChild(skillModal);

  const lightbox = document.createElement("div");
  lightbox.className = "dossier-lightbox";
  lightbox.id = "dossierLightbox";
  lightbox.setAttribute("role", "dialog");
  lightbox.setAttribute("aria-modal", "true");
  lightbox.setAttribute("aria-labelledby", "dossierLightboxTitle");
  lightbox.setAttribute("aria-hidden", "true");
  lightbox.innerHTML =
    '<div class="dossier-lightbox-top">' +
    '<span class="dossier-lightbox-title" id="dossierLightboxTitle">Character Gallery</span>' +
    '<button class="dossier-lightbox-close" type="button" data-lightbox-close aria-label="Tutup galeri">×</button>' +
    "</div>" +
    '<div class="dossier-lightbox-stage" data-lightbox-stage>' +
    '<button class="dossier-lightbox-arrow dossier-lightbox-prev" type="button" data-lightbox-prev aria-label="Gambar sebelumnya">‹</button>' +
    '<img data-lightbox-image src="" alt="" aria-hidden="true">' +
    '<button class="dossier-lightbox-arrow dossier-lightbox-next" type="button" data-lightbox-next aria-label="Gambar berikutnya">›</button>' +
    "</div>" +
    '<div class="dossier-lightbox-bottom">' +
    '<span class="dossier-lightbox-caption" data-lightbox-caption></span>' +
    '<span class="dossier-lightbox-count" data-lightbox-count></span>' +
    "</div>";
  document.body.appendChild(lightbox);

  const view3d = document.createElement("div");
  view3d.className = "dossier-modal dossier-3d-modal";
  view3d.id = "dossier3DModal";
  view3d.setAttribute("role", "dialog");
  view3d.setAttribute("aria-modal", "true");
  view3d.setAttribute("aria-labelledby", "dossier3DTitle");
  view3d.setAttribute("aria-hidden", "true");
  view3d.innerHTML =
    '<div class="dossier-modal-card dossier-3d-card" role="document">' +
    '<button class="dossier-modal-close" type="button" data-3d-close aria-label="Tutup 3D View">×</button>' +
    '<div class="dossier-3d-body">' +
    '<span class="dossier-modal-kicker" data-3d-kicker>3D Character View</span>' +
    '<h3 id="dossier3DTitle" data-3d-title></h3>' +
    '<div class="dossier-3d-stage" data-3d-stage>' +
    '<model-viewer data-3d-model class="dossier-3d-model" camera-controls touch-action="pan-y" auto-rotate rotation-per-second="18deg" shadow-intensity="0.7" exposure="1" interaction-prompt="auto" hidden></model-viewer>' +
    '<img data-3d-image src="" alt="" aria-hidden="true" loading="lazy">' +
    '<div class="dossier-3d-fallback" data-3d-fallback hidden>' +
    '<p>Render 3D belum tersedia.</p>' +
    '<span>Tambahkan file gambar ke <code data-3d-path></code> atau model <code>.glb</code> untuk menampilkannya di sini.</span>' +
    "</div></div>" +
    '<p class="dossier-3d-note" data-3d-note>Geser untuk memutar model 3D. Scroll/pinch untuk zoom.</p>' +
    "</div></div>";
  document.body.appendChild(view3d);

  /* ---------- Util DOM ---------- */
  function getPanel(index) {
    return panelsEl.querySelector('[data-index="' + index + '"]');
  }

  function getTab(index) {
    return tabsEl.querySelector('[data-index="' + index + '"]');
  }

  function applyAccent(element, character) {
    element.style.setProperty("--d-accent", character.accent);
    element.style.setProperty("--d-accent-2", character.accent2);
    element.style.setProperty("--d-accent-soft", character.soft);
  }

  function setBackground(character) {
    if (!bgLayers.length) return;
    const current = bgLayers[state.activeBg];
    const next = bgLayers[1 - state.activeBg];

    if (next.style.backgroundImage !== 'url("' + character.background + '")') {
      next.style.backgroundImage = 'url("' + character.background + '")';
      next.classList.remove("is-visible");
      /* Paksa reflow agar crossfade tetap terjadi saat gambar sama. */
      void next.offsetWidth;
      next.classList.add("is-visible");
      current.classList.remove("is-visible");
      state.activeBg = 1 - state.activeBg;
    } else if (!next.classList.contains("is-visible")) {
      next.classList.add("is-visible");
      current.classList.remove("is-visible");
      state.activeBg = 1 - state.activeBg;
    }
  }

  function setReady(panel) {
    panel.classList.remove("is-ready");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () {
        panel.classList.add("is-ready");
      });
    });
  }

  function animatePanel(panel) {
    if (!panel || reduceMotion || typeof window.gsap === "undefined") return;
    const targets = panel.querySelectorAll(
      ".dossier-ident, .dossier-stats, .dossier-combat, .dossier-visual-col"
    );
    if (!targets.length) return;
    window.gsap.killTweensOf(targets);
    window.gsap.fromTo(targets,
      { y: 22, opacity: 0 },
      { y: 0, opacity: 1, duration: 0.62, stagger: 0.055, ease: "power3.out", overwrite: true }
    );
  }

  function updateStatus(character) {
    if (statusEl) {
      statusEl.textContent = "Menampilkan profil " + character.name + ", " + character.rank + ".";
    }
  }

  function switchCharacter(index, options) {
    const settings = options || {};
    const total = CHARACTERS.length;
    const nextIndex = ((index % total) + total) % total;
    if (nextIndex === state.index && !settings.force) return;

    const character = CHARACTERS[nextIndex];
    state.index = nextIndex;
    section.dataset.character = character.id;
    applyAccent(section, character);
    setBackground(character);

    Array.prototype.forEach.call(tabsEl.querySelectorAll(".dossier-tab"), function (tab) {
      const tabIndex = Number(tab.dataset.index);
      const selected = tabIndex === nextIndex;
      tab.setAttribute("aria-selected", selected ? "true" : "false");
      tab.tabIndex = selected ? 0 : -1;
    });

    Array.prototype.forEach.call(panelsEl.querySelectorAll(".dossier-panel"), function (panel) {
      const panelIndex = Number(panel.dataset.index);
      const visible = panelIndex === nextIndex;
      panel.hidden = !visible;
      if (visible) {
        setReady(panel);
        animatePanel(panel);
      } else {
        panel.classList.remove("is-ready");
      }
    });

    const panel = getPanel(nextIndex);
    if (panel) {
      const abilityIndex = abilityState[character.id] || 0;
      activateAbility(panel, abilityIndex, false);
    }

    if (countEl) countEl.textContent = pad(nextIndex + 1) + " / " + pad(total);
    updateStatus(character);

    if (settings.focusTab && getTab(nextIndex)) {
      getTab(nextIndex).focus();
    }
  }

  /* ---------- Ability ---------- */
  function activateAbility(panel, abilityIndex, focus) {
    if (!panel) return;
    const character = CHARACTERS[Number(panel.dataset.index)];
    if (!character || !character.abilities[abilityIndex]) return;

    const list = panel.querySelector(".dossier-ability-list");
    const detail = panel.querySelector("[data-ability-detail]");
    if (!list || !detail) return;

    Array.prototype.forEach.call(list.querySelectorAll(".dossier-ability"), function (button) {
      const active = Number(button.dataset.ability) === abilityIndex;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", active ? "true" : "false");
    });

    const ability = character.abilities[abilityIndex];
    detail.innerHTML = renderAbilityDetail(ability);
    abilityState[character.id] = abilityIndex;

    if (focus) {
      const activeButton = list.querySelector('[data-ability="' + abilityIndex + '"]');
      if (activeButton) activeButton.focus();
    }
  }

  /* ---------- Skill modal ---------- */
  function getFocusable(container) {
    return Array.prototype.filter.call(
      container.querySelectorAll(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ),
      function (element) {
        return !element.disabled && element.offsetParent !== null;
      }
    );
  }

  function trapFocus(container, event) {
    if (event.key !== "Tab") return;
    const focusable = getFocusable(container);
    if (!focusable.length) {
      event.preventDefault();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (!container.contains(document.activeElement)) {
      event.preventDefault();
      first.focus();
      return;
    }
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  }

  function focusSoon(element) {
    if (!element) return;
    function tryFocus() {
      const dialog = element.closest(".dossier-modal, .dossier-lightbox");
      if (dialog && !dialog.classList.contains("is-open")) return;
      if (document.activeElement !== element) {
        element.focus({ preventScroll: true });
      }
    }
    tryFocus();
    window.setTimeout(tryFocus, 340);
  }

  function openSkill(character, skillIndex) {
    const skill = character.skills[skillIndex];
    if (!skill) return;

    state.skill.lastFocus = document.activeElement;
    applyAccent(skillModal, character);

    const image = skillModal.querySelector("[data-skill-image]");
    resetImageFallback(skillModal);
    image.src = skill.img;
    image.alt = skill.name;
    bindImageFallback(skillModal);
    skillModal.querySelector("[data-skill-kicker]").textContent =
      character.name + " · " + skill.category + " · " + skill.no;
    skillModal.querySelector("[data-skill-title]").textContent = skill.name;
    skillModal.querySelector("[data-skill-desc]").textContent = skill.detail;
    skillModal.querySelector("[data-skill-tags]").innerHTML = skill.tags
      .map(function (tag) { return "<span>" + escapeHTML(tag) + "</span>"; })
      .join("");
    skillModal.querySelector("[data-skill-meta]").innerHTML =
      "<div><span>Tipe</span><b>" + escapeHTML(skill.meta.type) + "</b></div>" +
      "<div><span>Jangkauan</span><b>" + escapeHTML(skill.meta.range) + "</b></div>" +
      "<div><span>Dampak</span><b>" + escapeHTML(skill.meta.impact) + "</b></div>" +
      "<div><span>Karakter</span><b>" + escapeHTML(character.name) + "</b></div>";

    skillModal.classList.add("is-open");
    skillModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("dossier-overlay-open");

    const closeButton = skillModal.querySelector("[data-skill-close]");
    focusSoon(closeButton);
  }

  function closeSkill() {
    if (!skillModal.classList.contains("is-open")) return;
    skillModal.classList.remove("is-open");
    if (state.skill.lastFocus && typeof state.skill.lastFocus.focus === "function") {
      state.skill.lastFocus.focus();
    }
    skillModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("dossier-overlay-open");
    state.skill.lastFocus = null;
  }

  /* ---------- Lightbox ---------- */
  function lightboxImage() {
    return lightbox.querySelector("[data-lightbox-image]");
  }

  function renderLightbox() {
    const item = state.lightbox.items[state.lightbox.index];
    if (!item) return;
    const image = lightboxImage();
    resetImageFallback(lightbox);
    image.src = item.src;
    image.alt = item.alt;
    bindImageFallback(lightbox);
    const caption = lightbox.querySelector("[data-lightbox-caption]");
    caption.textContent = item.caption;
    const count = lightbox.querySelector("[data-lightbox-count]");
    count.textContent = pad(state.lightbox.index + 1) + " / " + pad(state.lightbox.items.length);
  }

  function showLightboxImage(index, animate) {
    const total = state.lightbox.items.length;
    if (!total) return;
    state.lightbox.index = ((index % total) + total) % total;
    const stage = lightbox.querySelector("[data-lightbox-stage]");
    const image = lightboxImage();

    if (animate && !reduceMotion) {
      stage.classList.add("is-changing");
      if (state.lightbox.timer) window.clearTimeout(state.lightbox.timer);
      state.lightbox.timer = window.setTimeout(function () {
        renderLightbox();
        stage.classList.remove("is-changing");
        state.lightbox.timer = null;
      }, 160);
    } else {
      renderLightbox();
      stage.classList.remove("is-changing");
    }
  }

  function openLightbox(character, index) {
    state.lightbox.items = character.gallery;
    state.lightbox.index = index;
    state.lightboxLastFocus = document.activeElement;
    applyAccent(lightbox, character);

    const title = lightbox.querySelector("#dossierLightboxTitle");
    title.textContent = character.name + " — Gallery";

    renderLightbox();
    lightbox.classList.add("is-open");
    lightbox.setAttribute("aria-hidden", "false");
    document.body.classList.add("dossier-overlay-open");

    const closeButton = lightbox.querySelector("[data-lightbox-close]");
    focusSoon(closeButton);
  }

  function closeLightbox() {
    if (!lightbox.classList.contains("is-open")) return;
    lightbox.classList.remove("is-open");
    if (state.lightboxLastFocus && typeof state.lightboxLastFocus.focus === "function") {
      state.lightboxLastFocus.focus();
    }
    lightbox.setAttribute("aria-hidden", "true");
    document.body.classList.remove("dossier-overlay-open");
    if (state.lightbox.timer) {
      window.clearTimeout(state.lightbox.timer);
      state.lightbox.timer = null;
    }
    state.lightboxLastFocus = null;
  }

  function nextLightbox(direction) {
    showLightboxImage(state.lightbox.index + direction, true);
  }

  /* ---------- 3D view ---------- */
  let view3dLastFocus = null;
  let modelViewerPromise = null;
  function ensureModelViewer() {
    if (window.customElements && window.customElements.get("model-viewer")) {
      return Promise.resolve();
    }
    if (!modelViewerPromise) {
      modelViewerPromise = import("https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js")
        .catch(function (error) {
          modelViewerPromise = null;
          throw error;
        })
        .then(function () {
          if (window.customElements && window.customElements.whenDefined) {
            return window.customElements.whenDefined("model-viewer");
          }
        });
    }
    return modelViewerPromise;
  }
  async function open3D(character) {
    const data = character.artwork3d;
    if (!data) return;
    view3dLastFocus = document.activeElement;
    applyAccent(view3d, character);
    view3d.querySelector("[data-3d-kicker]").textContent = character.rank + " · 3D Character View";
    view3d.querySelector("[data-3d-title]").textContent = character.name;

    const img = view3d.querySelector("[data-3d-image]");
    const model = view3d.querySelector("[data-3d-model]");
    const fallback = view3d.querySelector("[data-3d-fallback]");
    const pathEl = view3d.querySelector("[data-3d-path]");
    const note = view3d.querySelector("[data-3d-note]");

    img.hidden = true;
    model.hidden = true;
    fallback.hidden = true;
    img.onerror = null;
    img.onload = null;
    model.removeAttribute("src");

    view3d.classList.add("is-open");
    view3d.setAttribute("aria-hidden", "false");
    document.body.classList.add("dossier-overlay-open");
    focusSoon(view3d.querySelector("[data-3d-close]"));

    if (data.model) {
      model.setAttribute("alt", data.alt || ("Model 3D " + character.name));
      model.setAttribute("camera-controls", "");
      model.setAttribute("auto-rotate", "");
      pathEl.textContent = data.model;
      note.textContent = "Memuat model 3D...";

      if (data.src) {
        img.hidden = false;
        img.alt = data.alt || ("Render 3D " + character.name);
        img.src = data.src;
        img.onerror = function () { img.hidden = true; };
        img.onload = function () { img.hidden = false; };
      }

      try {
        await ensureModelViewer();
      } catch (error) {
        console.error("Gagal memuat library model-viewer:", error);
        model.hidden = true;
        if (!data.src) fallback.hidden = false;
        note.textContent = "Model 3D tidak dapat dimuat.";
        return;
      }

      if (!view3d.classList.contains("is-open")) return;
      model.hidden = false;
      if (img.complete && img.naturalWidth > 0) img.hidden = true;
      model.setAttribute("src", data.model);
      model.setAttribute("alt", data.alt || ("Model 3D " + character.name));
      model.setAttribute("camera-controls", "");
      model.setAttribute("auto-rotate", "");
      pathEl.textContent = data.model;
      note.textContent = "Geser untuk memutar model 3D. Scroll/pinch untuk zoom.";
      model.addEventListener("error", function onErr() {
        model.hidden = true;
        fallback.hidden = false;
        model.removeEventListener("error", onErr);
      }, { once: true });
    } else if (data.src) {
      img.hidden = false;
      img.alt = data.alt || ("Render 3D " + character.name);
      img.src = data.src;
      pathEl.textContent = data.src;
      note.textContent = "Preview 3D bergaya render dari artwork karakter.";
      img.onerror = function () { img.hidden = true; fallback.hidden = false; };
      img.onload = function () { img.hidden = false; fallback.hidden = true; };
    } else {
      fallback.hidden = false;
      pathEl.textContent = "img/" + character.id + "-3d.glb";
    }

  }

  function close3D() {
    if (!view3d.classList.contains("is-open")) return;
    view3d.classList.remove("is-open");
    const model = view3d.querySelector("[data-3d-model]");
    if (model) model.removeAttribute("src");
    if (view3dLastFocus && typeof view3dLastFocus.focus === "function") view3dLastFocus.focus();
    view3d.setAttribute("aria-hidden", "true");
    document.body.classList.remove("dossier-overlay-open");
    view3dLastFocus = null;
  }

  /* ---------- Event listeners ---------- */
  tabsEl.addEventListener("click", function (event) {
    const tab = event.target.closest(".dossier-tab");
    if (!tab) return;
    switchCharacter(Number(tab.dataset.index), { focusTab: true });
  });

  tabsEl.addEventListener("keydown", function (event) {
    const tab = event.target.closest(".dossier-tab");
    if (!tab) return;
    const total = CHARACTERS.length;
    let nextIndex = null;

    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      nextIndex = (Number(tab.dataset.index) + 1) % total;
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      nextIndex = (Number(tab.dataset.index) - 1 + total) % total;
    } else if (event.key === "Home") {
      nextIndex = 0;
    } else if (event.key === "End") {
      nextIndex = total - 1;
    }

    if (nextIndex !== null) {
      event.preventDefault();
      event.stopPropagation();
      switchCharacter(nextIndex, { focusTab: true });
    }
  });

  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      switchCharacter(state.index - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      switchCharacter(state.index + 1);
    });
  }

  /* Delegasi klik panel: ability, skill, gallery */
  panelsEl.addEventListener("click", function (event) {
    const panel = event.target.closest(".dossier-panel");
    if (!panel) return;

    const abilityButton = event.target.closest(".dossier-ability");
    if (abilityButton) {
      activateAbility(panel, Number(abilityButton.dataset.ability), true);
      return;
    }

    const skillButton = event.target.closest(".dossier-skill-card");
    if (skillButton) {
      const character = CHARACTERS[Number(panel.dataset.index)];
      openSkill(character, Number(skillButton.dataset.skill));
      return;
    }

    const galleryButton = event.target.closest(".dossier-gallery-item");
    if (galleryButton) {
      const character = CHARACTERS[Number(panel.dataset.index)];
      openLightbox(character, Number(galleryButton.dataset.gallery));
      return;
    }

    const art3d = event.target.closest("[data-3d-open-btn]") || event.target.closest(".dossier-art");
    if (art3d) {
      const character = CHARACTERS[Number(panel.dataset.index)];
      open3D(character);
    }
  });

  panelsEl.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    const art = event.target.closest(".dossier-art");
    if (!art) return;
    event.preventDefault();
    const panel = art.closest(".dossier-panel");
    if (!panel) return;
    open3D(CHARACTERS[Number(panel.dataset.index)]);
  });

  /* Swipe pada artwork: pointer/touch. Dipasang sekali per figure. */
  function bindArtSwipe() {
    section.querySelectorAll(".dossier-art").forEach(function (art) {
      if (art.dataset.swipeBound === "true") return;
      art.dataset.swipeBound = "true";
      art.addEventListener("dragstart", function (event) {
        event.preventDefault();
      });
      art.addEventListener("pointerdown", function (event) {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        state.swipe = {
          x: event.clientX,
          y: event.clientY,
          id: event.pointerId
        };
      });
      art.addEventListener("pointerup", function (event) {
        if (!state.swipe || state.swipe.id !== event.pointerId) return;
        const deltaX = event.clientX - state.swipe.x;
        const deltaY = event.clientY - state.swipe.y;
        state.swipe = null;
        if (Math.abs(deltaX) < 56 || Math.abs(deltaX) < Math.abs(deltaY) * 1.25) return;
        switchCharacter(state.index + (deltaX < 0 ? 1 : -1));
      });
      art.addEventListener("pointercancel", function () {
        state.swipe = null;
      });
    });
  }

  /* Swipe pada lightbox */
  const lightboxStage = lightbox.querySelector("[data-lightbox-stage]");
  lightboxStage.addEventListener("pointerdown", function (event) {
    state.swipe = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  lightboxStage.addEventListener("pointerup", function (event) {
    if (!state.swipe || state.swipe.id !== event.pointerId) return;
    const deltaX = event.clientX - state.swipe.x;
    const deltaY = event.clientY - state.swipe.y;
    state.swipe = null;
    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return;
    nextLightbox(deltaX < 0 ? 1 : -1);
  });
  lightboxStage.addEventListener("pointercancel", function () {
    state.swipe = null;
  });

  /* Skill modal */
  skillModal.addEventListener("click", function (event) {
    if (event.target === skillModal) {
      closeSkill();
      return;
    }
    if (event.target.closest("[data-skill-close]")) {
      closeSkill();
    }
  });
  skillModal.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeSkill();
    }
  });

  /* Lightbox */
  lightbox.addEventListener("click", function (event) {
    if (event.target === lightbox) {
      closeLightbox();
      return;
    }
    if (event.target.closest("[data-lightbox-close]")) {
      closeLightbox();
      return;
    }
    if (event.target.closest("[data-lightbox-prev]")) {
      nextLightbox(-1);
      return;
    }
    if (event.target.closest("[data-lightbox-next]")) {
      nextLightbox(1);
    }
  });
  lightbox.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      event.preventDefault();
      closeLightbox();
      return;
    }
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      nextLightbox(-1);
      return;
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      nextLightbox(1);
    }
  });

  view3d.addEventListener("click", function (event) {
    if (event.target === view3d || event.target.closest("[data-3d-close]")) close3D();
  });

  /* Escape dan focus trap di level dokumen agar tetap bekerja
     meskipun fokus sempat berada di luar dialog. */
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      if (view3d.classList.contains("is-open")) { event.preventDefault(); close3D(); return; }
      if (lightbox.classList.contains("is-open")) { event.preventDefault(); closeLightbox(); return; }
      if (skillModal.classList.contains("is-open")) { event.preventDefault(); closeSkill(); return; }
    }

    if (event.key === "Tab") {
      if (view3d.classList.contains("is-open")) { trapFocus(view3d, event); return; }
      if (lightbox.classList.contains("is-open")) { trapFocus(lightbox, event); return; }
      if (skillModal.classList.contains("is-open")) { trapFocus(skillModal, event); }
    }
  });

  /* Klik gambar yang gagal dimuat: sembunyikan gambar, beri latar fallback */
  function bindImageFallback(root) {
    root.querySelectorAll("img").forEach(function (image) {
      if (image.dataset.fallbackBound === "true") return;
      if (!image.getAttribute("src")) return;
      image.dataset.fallbackBound = "true";
      image.draggable = false;
      image.addEventListener("error", function () {
        image.classList.add("is-broken");
        if (image.parentElement) image.parentElement.classList.add("has-broken-image");
      }, { once: true });
    });
  }

  function resetImageFallback(container) {
    container.querySelectorAll("img").forEach(function (image) {
      image.classList.remove("is-broken");
      if (image.parentElement) image.parentElement.classList.remove("has-broken-image");
    });
  }

  bindImageFallback(panelsEl);

  /* ---------- Partikel ---------- */
  function buildParticles() {
    if (!particlesEl || reduceMotion) return;
    const count = 18;
    const fragment = document.createDocumentFragment();
    for (let index = 0; index < count; index += 1) {
      const particle = document.createElement("i");
      particle.className = "dossier-particle";
      particle.style.left = (Math.random() * 100).toFixed(2) + "%";
      particle.style.top = (18 + Math.random() * 76).toFixed(2) + "%";
      particle.style.animationDuration = (8 + Math.random() * 10).toFixed(2) + "s";
      particle.style.animationDelay = (-Math.random() * 14).toFixed(2) + "s";
      const size = (2 + Math.random() * 3).toFixed(2);
      particle.style.width = size + "px";
      particle.style.height = size + "px";
      fragment.appendChild(particle);
    }
    particlesEl.appendChild(fragment);
  }

  /* ---------- Scroll reveal untuk blok skill/gallery ---------- */
  function setupReveal() {
    if (reduceMotion || !("IntersectionObserver" in window)) return;
    section.classList.add("dossier-anim-ready");
    const observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add("is-inview");
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.12 });
    section.querySelectorAll(".dossier-block").forEach(function (block) {
      observer.observe(block);
    });
  }

  /* ---------- Animasi awal / parallax ---------- */
  function setupGsap() {
    if (reduceMotion || typeof window.gsap === "undefined") return;

    if (typeof window.ScrollTrigger !== "undefined") {
      window.gsap.to(".dossier-bg", {
        backgroundPosition: "center 36%",
        ease: "none",
        scrollTrigger: {
          trigger: section,
          start: "top bottom",
          end: "bottom top",
          scrub: true
        }
      });
    }

    if (typeof window.ScrollTrigger !== "undefined") {
      window.gsap.from(".dossier-head", {
        y: 22,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
        scrollTrigger: {
          trigger: section,
          start: "top 78%",
          once: true
        }
      });
    }
  }

  /* ---------- Inisialisasi ---------- */
  function init() {
    section.dataset.character = CHARACTERS[0].id;
    applyAccent(section, CHARACTERS[0]);
    applyAccent(skillModal, CHARACTERS[0]);
    applyAccent(lightbox, CHARACTERS[0]);
    setBackground(CHARACTERS[0]);

    if (countEl) countEl.textContent = "01 / " + pad(CHARACTERS.length);

    const firstPanel = getPanel(0);
    if (firstPanel) {
      activateAbility(firstPanel, 0, false);
      setReady(firstPanel);
    }

    buildParticles();
    setupReveal();
    setupGsap();
    bindArtSwipe();

    /* Hormati reduced motion: jangan animasikan panel. */
    if (!reduceMotion) {
      animatePanel(firstPanel);
    }
  }

  init();
})();
