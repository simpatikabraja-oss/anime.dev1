const cards = Array.from(document.querySelectorAll("[data-universe]"));
const arrows = document.querySelectorAll("[data-direction]");
const exploreLink = document.querySelector("[data-explore-link]");
const positionLabel = document.querySelector("[data-current-position]");
const announcement = document.querySelector("[data-selection-announcement]");
const track = document.querySelector(".carousel-track");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const destinations = {
  akaza: {
    href: "demonslayer.html",
    label: "Akaza Universe",
  },
  naruto: {
    href: "naruto/index.html",
    label: "Naruto Universe",
  },
};

function selectUniverse(card, shouldScroll = false) {
  const selectedUniverse = card.dataset.universe;
  const selectedIndex = cards.indexOf(card);
  const destination = destinations[selectedUniverse];

  cards.forEach((item, index) => {
    const isSelected = item === card;
    item.setAttribute("aria-pressed", String(isSelected));
    item.querySelector("[data-selection-label]").textContent = isSelected
      ? "Selected"
      : "Select universe";

    if (isSelected) {
      positionLabel.textContent = String(index + 1).padStart(2, "0");
    }
  });

  exploreLink.href = destination.href;
  announcement.textContent = `${destination.label} selected`;

  if (shouldScroll && window.matchMedia("(max-width: 900px)").matches) {
    card.scrollIntoView({
      behavior: reduceMotion.matches ? "auto" : "smooth",
      block: "nearest",
      inline: "center",
    });
  }
}

cards.forEach((card) => {
  card.addEventListener("click", () => selectUniverse(card));
});

arrows.forEach((arrow) => {
  arrow.addEventListener("click", () => {
    const selectedIndex = cards.findIndex(
      (card) => card.getAttribute("aria-pressed") === "true",
    );
    const direction = Number(arrow.dataset.direction);
    const nextIndex = (selectedIndex + direction + cards.length) % cards.length;
    selectUniverse(cards[nextIndex], true);
  });
});

track.addEventListener("keydown", (event) => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;

  event.preventDefault();
  const direction = event.key === "ArrowRight" ? 1 : -1;
  const selectedIndex = cards.findIndex(
    (card) => card.getAttribute("aria-pressed") === "true",
  );
  const nextIndex = (selectedIndex + direction + cards.length) % cards.length;
  selectUniverse(cards[nextIndex], true);
  cards[nextIndex].focus();
});

if ("IntersectionObserver" in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      if (!window.matchMedia("(max-width: 900px)").matches) return;

      const mostVisibleCard = entries
        .filter((entry) => entry.isIntersecting)
        .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

      if (mostVisibleCard) selectUniverse(mostVisibleCard.target);
    },
    {
      root: track,
      threshold: [0.6, 0.8],
    },
  );

  cards.forEach((card) => observer.observe(card));
}
