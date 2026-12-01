document.addEventListener("DOMContentLoaded", () => {
  // Mobile hamburger navigation menu
  const navToggle = document.querySelector(".nav-toggle");
  const navMenu = document.querySelector("#primary-nav");

  if (navToggle && navMenu) {
    const toggleMenu = (open) => {
      const willOpen = typeof open === "boolean" ? open : !navMenu.classList.contains("is-open");
      navToggle.setAttribute("aria-expanded", String(willOpen));
      navToggle.setAttribute("aria-label", willOpen ? "Close navigation menu" : "Open navigation menu");
      navMenu.classList.toggle("is-open", willOpen);
    };

    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      toggleMenu();
    });

    // Close menu when clicking outside navigation
    document.addEventListener("click", (e) => {
      if (
        navMenu.classList.contains("is-open") &&
        !navMenu.contains(e.target) &&
        !navToggle.contains(e.target)
      ) {
        toggleMenu(false);
      }
    });

    // Close menu with Escape key and return focus to toggle
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navMenu.classList.contains("is-open")) {
        toggleMenu(false);
        navToggle.focus();
      }
    });

    // Close menu after clicking a navigation link on mobile
    navMenu.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        if (window.innerWidth < 672) {
          toggleMenu(false);
        }
      });
    });

    // Close menu if viewport grows past mobile breakpoint
    const mediaQuery = window.matchMedia("(min-width: 42rem)");
    mediaQuery.addEventListener("change", (e) => {
      if (e.matches) {
        toggleMenu(false);
      }
    });
  }
});
