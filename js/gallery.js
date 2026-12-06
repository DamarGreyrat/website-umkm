(() => {
  const filterButtons = Array.from(document.querySelectorAll("[data-gallery-filter]"));
  const sections = Array.from(document.querySelectorAll("[data-gallery-section]"));
  const statusEl = document.querySelector("#gallery-status");

  const dialog = document.querySelector("#gallery-lightbox");
  const lightboxImg = document.querySelector("#lightbox-img");
  const lightboxCaption = document.querySelector("#lightbox-caption");
  const lightboxCategory = document.querySelector("#lightbox-category");
  const lightboxCounter = document.querySelector("#lightbox-counter");
  const lightboxOrderLink = document.querySelector("#lightbox-order-link");
  const btnClose = document.querySelector("#lightbox-close");
  const btnPrev = document.querySelector("#lightbox-prev");
  const btnNext = document.querySelector("#lightbox-next");

  let activeTriggers = [];
  let currentIndex = 0;

  function getVisibleTriggers() {
    return Array.from(document.querySelectorAll("[data-lightbox-trigger]")).filter((trigger) => {
      const section = trigger.closest("[data-gallery-section]");
      return !section || !section.hidden;
    });
  }

  function applyFilter(filter) {
    let visibleCount = 0;

    sections.forEach((section) => {
      const matches = filter === "all" || section.dataset.gallerySection === filter;
      section.hidden = !matches;
      if (matches) {
        visibleCount += section.querySelectorAll("[data-lightbox-trigger]").length;
      }
    });

    filterButtons.forEach((button) => {
      const isSelected = button.dataset.galleryFilter === filter;
      button.classList.toggle("is-active", isSelected);
      button.setAttribute("aria-pressed", String(isSelected));
    });

    if (statusEl) {
      statusEl.textContent =
        filter === "all"
          ? `Showing all ${visibleCount} samples across ${sections.length} styles. Click any artwork to view full size.`
          : `Showing ${visibleCount} ${filter} samples. Click any artwork to view full size.`;
    }
  }

  function renderLightboxItem(index) {
    if (!activeTriggers.length || !lightboxImg) return;
    currentIndex = (index + activeTriggers.length) % activeTriggers.length;
    const trigger = activeTriggers[currentIndex];
    const img = trigger.querySelector("img");
    if (!img) return;

    const category = trigger.dataset.category || "";
    const caption = trigger.dataset.caption || img.alt || "";

    lightboxImg.src = img.currentSrc || img.src;
    lightboxImg.alt = img.alt;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCategory) lightboxCategory.textContent = category;
    if (lightboxCounter) lightboxCounter.textContent = `${currentIndex + 1} / ${activeTriggers.length}`;
    if (lightboxOrderLink && category) {
      lightboxOrderLink.href = `kontak.html?paket=${encodeURIComponent(category)}`;
    }

    const showNav = activeTriggers.length > 1;
    if (btnPrev) btnPrev.hidden = !showNav;
    if (btnNext) btnNext.hidden = !showNav;
  }

  function openLightbox(trigger) {
    if (!dialog || typeof dialog.showModal !== "function") return;
    activeTriggers = getVisibleTriggers();
    const index = activeTriggers.indexOf(trigger);
    if (index === -1) return;
    renderLightboxItem(index);
    dialog.showModal();
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyFilter(button.dataset.galleryFilter || "all");
    });
  });

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-lightbox-trigger]");
    if (trigger) {
      openLightbox(trigger);
    }
  });

  if (btnClose && dialog) {
    btnClose.addEventListener("click", () => dialog.close());
  }

  if (btnPrev) {
    btnPrev.addEventListener("click", () => renderLightboxItem(currentIndex - 1));
  }

  if (btnNext) {
    btnNext.addEventListener("click", () => renderLightboxItem(currentIndex + 1));
  }

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        dialog.close();
      }
    });

    dialog.addEventListener("keydown", (event) => {
      if (!dialog.open) return;
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        renderLightboxItem(currentIndex - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        renderLightboxItem(currentIndex + 1);
      }
    });
  }
})();
