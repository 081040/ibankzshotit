const menuButton = document.querySelector(".menu-button");
const menu = document.querySelector(".menu");

menuButton.addEventListener("click", () => {
  const isOpen = menu.classList.toggle("open");
  menuButton.setAttribute("aria-expanded", String(isOpen));
});

document.querySelectorAll(".menu a").forEach((link) => {
  link.addEventListener("click", () => {
    menu.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
  });
});

const revealObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry, index) => {
    if (entry.isIntersecting) {
      window.setTimeout(() => entry.target.classList.add("visible"), index * 45);
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll(".reveal").forEach((element) => {
  revealObserver.observe(element);
});

const heroGrid = document.querySelector(".hero-grid");

document.querySelectorAll(".gallery-tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    collapseListCards();
    document.querySelectorAll(".gallery-tab").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-selected", "false");
    });

    tab.classList.add("active");
    tab.setAttribute("aria-selected", "true");
    const filter = tab.dataset.filter;
    heroGrid.classList.toggle("is-filtered", filter !== "all");

    document.querySelectorAll(".hero-card").forEach((card) => {
      card.classList.toggle("hidden", filter !== "all" && card.dataset.category !== filter);
    });
  });
});

document.querySelectorAll(".view-button").forEach((button) => {
  button.addEventListener("click", () => {
    if (button.dataset.view !== "list") collapseListCards();
    document.querySelectorAll(".view-button").forEach((item) => {
      item.classList.remove("active");
      item.setAttribute("aria-pressed", "false");
    });

    button.classList.add("active");
    button.setAttribute("aria-pressed", "true");
    heroGrid.dataset.layout = button.dataset.view;
    updateListCardAccessibility(button.dataset.view === "list");
  });
});

function collapseListCards() {
  document.querySelectorAll(".hero-card").forEach((card) => {
    card.classList.remove("expanded");
    card.setAttribute("aria-expanded", "false");
  });
}

function updateListCardAccessibility(isList) {
  document.querySelectorAll(".hero-card").forEach((card) => {
    if (isList) {
      const [number, title] = Array.from(card.querySelectorAll("figcaption > span"), (span) => span.textContent.trim());
      card.setAttribute("role", "button");
      card.setAttribute("tabindex", "0");
      card.setAttribute("aria-expanded", String(card.classList.contains("expanded")));
      card.setAttribute("aria-label", `${number}: ${title}`);
      return;
    }

    card.removeAttribute("role");
    card.removeAttribute("tabindex");
    card.removeAttribute("aria-expanded");
    card.removeAttribute("aria-label");
  });
}

document.querySelectorAll(".hero-card").forEach((card) => {
  card.addEventListener("click", () => {
    if (heroGrid.dataset.layout !== "list") return;

    const shouldExpand = !card.classList.contains("expanded");
    collapseListCards();

    if (shouldExpand) {
      card.classList.add("expanded");
      card.setAttribute("aria-expanded", "true");
    }
  });

  card.addEventListener("keydown", (event) => {
    if (heroGrid.dataset.layout !== "list" || (event.key !== "Enter" && event.key !== " ")) return;
    event.preventDefault();
    card.click();
  });
});

const themeDock = document.querySelector(".theme-dock");
const themeOptions = document.querySelectorAll(".theme-option");

function setTheme(theme) {
  const isDark = theme === "dark";
  document.body.classList.toggle("dark-mode", isDark);
  themeDock.classList.toggle("dark", isDark);
  themeOptions.forEach((option) => {
    option.setAttribute("aria-pressed", String(option.dataset.theme === theme));
  });
  document.querySelector('meta[name="theme-color"]').setAttribute("content", isDark ? "#111111" : "#f2f1ed");
  localStorage.setItem("ibankzshotit-theme", theme);
}

themeOptions.forEach((option) => {
  option.addEventListener("click", () => setTheme(option.dataset.theme));
});

const savedTheme = localStorage.getItem("ibankzshotit-theme");
if (savedTheme) {
  setTheme(savedTheme);
}

const galleryPhotos = [
  ["Birthday 8.jpeg", ["birthday", "portrait"]],
  ["Birthday Shoot 5.jpeg", ["birthday", "portrait"]],
  ["Birthday Shoot.jpeg", ["birthday", "portrait"]],
  ["Birthday shoot 1.jpeg", ["birthday", "portrait"]],
  ["Birthday shoot 2.jpeg", ["birthday", "portrait"]],
  ["Birthday shoot 4.jpeg", ["birthday", "portrait"]],
  ["Birthday shoot 6.jpeg", ["birthday", "portrait"]],
  ["Birthday shoot 7.jpeg", ["birthday", "portrait"]],
  ["Celebration.jpeg", ["celebration", "portrait"]],
  ["Ceremony 1.jpeg", ["celebration", "portrait"]],
  ["Ceremony 2.jpeg", ["celebration", "portrait"]],
  ["Corper.jpeg", ["portrait", "graduation"]],
  ["Flex.jpeg", ["portrait", "editorial"]],
  ["Focus.jpeg", ["portrait", "graduation"]],
  ["Graduation 3.jpeg", ["graduation", "landscape", "portrait"]],
  ["Graduation.jpeg", ["graduation", "landscape", "portrait"]],
  ["Ibankz.jpeg", ["portrait", "editorial"]],
  ["Jubliation.jpeg", ["celebration", "graduation", "portrait"]],
  ["Kids 1.jpeg", ["portrait"]],
  ["Kids 2.jpeg", ["portrait"]],
  ["Kids 3.jpeg", ["portrait"]],
  ["Man 1.jpeg", ["portrait", "editorial"]],
  ["Man 2.jpeg", ["portrait", "editorial"]],
  ["Night Effect.jpeg", ["portrait", "editorial"]],
  ["Nightography.jpeg", ["landscape", "portrait"]],
  ["NYSC 1.jpeg", ["graduation", "portrait"]],
  ["NYSC.jpeg", ["graduation", "portrait"]],
  ["Outside Shot.jpeg", ["landscape", "portrait"]],
  ["POP 1.jpeg", ["landscape", "portrait"]],
  ["POP 2.jpeg", ["graduation", "portrait"]],
  ["Sign.jpeg", ["portrait", "editorial"]],
  ["Small Boy (2).jpeg", ["portrait"]],
  ["Small boy 3.jpeg", ["portrait"]],
  ["Small Boy.jpeg", ["portrait"]],
  ["Smiling.jpeg", ["portrait", "editorial"]]
];

const gallery = document.querySelector("#gallery");
const fullGallery = document.querySelector("#full-gallery");
const galleryCount = document.querySelector("#gallery-count");
const galleryLightbox = document.querySelector("#gallery-lightbox");
const lightboxImage = galleryLightbox.querySelector("img");
const lightboxCaption = galleryLightbox.querySelector("figcaption");
let visibleGalleryPhotos = [...galleryPhotos];
let activeLightboxIndex = 0;

function titleFromFilename(filename) {
  return filename.replace(/\.[^.]+$/, "").replace(/\s+/g, " ");
}

function renderGallery(filter = "all") {
  const filteredPhotos = filter === "all"
    ? galleryPhotos
    : galleryPhotos.filter((photo) => photo[1].includes(filter));

  visibleGalleryPhotos = filteredPhotos;
  galleryCount.textContent = String(filteredPhotos.length);
  fullGallery.innerHTML = filteredPhotos.map((photo, index) => `
    <figure class="gallery-item reveal" data-gallery-index="${index}" tabindex="0">
      <img src="assets/${encodeURI(photo[0])}" alt="${titleFromFilename(photo[0])}" loading="lazy">
      <figcaption>
        <span>${String(index + 1).padStart(2, "0")}</span>
        <span>${titleFromFilename(photo[0])}</span>
      </figcaption>
    </figure>
  `).join("");

  fullGallery.querySelectorAll(".gallery-item").forEach((item) => {
    item.addEventListener("click", () => openLightbox(Number(item.dataset.galleryIndex)));
    item.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openLightbox(Number(item.dataset.galleryIndex));
      }
    });
  });

  fullGallery.querySelectorAll(".reveal").forEach((item) => revealObserver.observe(item));
}

function openLightbox(index) {
  activeLightboxIndex = index;
  const photo = visibleGalleryPhotos[index];
  lightboxImage.src = `assets/${encodeURI(photo[0])}`;
  lightboxImage.alt = titleFromFilename(photo[0]);
  lightboxCaption.textContent = `${String(index + 1).padStart(2, "0")} — ${titleFromFilename(photo[0])}`;
  galleryLightbox.showModal();
}

function moveLightbox(direction) {
  activeLightboxIndex = (activeLightboxIndex + direction + visibleGalleryPhotos.length) % visibleGalleryPhotos.length;
  openLightbox(activeLightboxIndex);
}

document.querySelectorAll(".gallery-filter").forEach((filterButton) => {
  filterButton.addEventListener("click", () => {
    document.querySelectorAll(".gallery-filter").forEach((button) => {
      button.classList.remove("active");
      button.setAttribute("aria-selected", "false");
    });
    filterButton.classList.add("active");
    filterButton.setAttribute("aria-selected", "true");
    renderGallery(filterButton.dataset.galleryFilter);
  });
});

galleryLightbox.querySelector(".lightbox-close").addEventListener("click", () => galleryLightbox.close());
galleryLightbox.querySelector(".lightbox-prev").addEventListener("click", () => moveLightbox(-1));
galleryLightbox.querySelector(".lightbox-next").addEventListener("click", () => moveLightbox(1));

galleryLightbox.addEventListener("click", (event) => {
  if (event.target === galleryLightbox) galleryLightbox.close();
});

window.addEventListener("keydown", (event) => {
  if (galleryLightbox.open) {
    if (event.key === "ArrowLeft") moveLightbox(-1);
    if (event.key === "ArrowRight") moveLightbox(1);
    return;
  }

  if (event.key === "Escape" && !gallery.hidden) closeGallery(true);
});

renderGallery();

const galleryNavToggle = document.querySelector(".gallery-nav-toggle");
const galleryCloseButton = document.querySelector(".gallery-close");

function openGallery() {
  gallery.hidden = false;
  galleryNavToggle.setAttribute("aria-expanded", "true");
  gallery.scrollIntoView({ behavior: "smooth", block: "start" });
}

function closeGallery(returnToArchive = false) {
  gallery.hidden = true;
  galleryNavToggle.setAttribute("aria-expanded", "false");
  if (returnToArchive) {
    document.querySelector("#archive").scrollIntoView({ behavior: "smooth", block: "start" });
    galleryNavToggle.focus({ preventScroll: true });
  }
}

galleryNavToggle.addEventListener("click", () => {
  const isOpen = !gallery.hidden;
  if (isOpen) {
    closeGallery(true);
  } else {
    openGallery();
  }

  menu.classList.remove("open");
  menuButton.setAttribute("aria-expanded", "false");
});

galleryCloseButton.addEventListener("click", () => closeGallery(true));
