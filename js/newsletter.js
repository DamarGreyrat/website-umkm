(() => {
  const formNewsletter = document.querySelector("#form-newsletter");
  if (!formNewsletter) return;

  const emailInput = formNewsletter.querySelector("#newsletter-email");
  const errorEl = formNewsletter.querySelector("#newsletter-error");
  const feedbackEl = formNewsletter.querySelector("#newsletter-feedback");
  const STORAGE_KEY_NEWSLETTER = "nesztyopage-newsletter-preference";
  const LEGACY_KEY_NEWSLETTER = "nesztyopage-newsletter-email";

  function getNewsletterError(input) {
    const validity = input.validity;
    if (validity.valueMissing) return "Email is required to subscribe.";
    if (validity.typeMismatch) return "Invalid email format.";
    return "";
  }

  function validasiNewsletter() {
    if (!emailInput) return true;
    emailInput.setCustomValidity("");
    const pesan = getNewsletterError(emailInput);
    emailInput.setCustomValidity(pesan);
    emailInput.setAttribute("aria-invalid", pesan ? "true" : "false");

    if (errorEl) {
      errorEl.textContent = pesan;
    }
    return pesan === "";
  }

  function simpanPreferensiNewsletter() {
    const data = {
      subscribed: true,
      updatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY_NEWSLETTER, JSON.stringify(data));
  }

  function muatPreferensiNewsletter() {
    try {
      // Clean up legacy key if present so no raw email PII remains in localStorage
      if (localStorage.getItem(LEGACY_KEY_NEWSLETTER)) {
        localStorage.removeItem(LEGACY_KEY_NEWSLETTER);
      }

      const tersimpan = localStorage.getItem(STORAGE_KEY_NEWSLETTER);
      if (!tersimpan) return;

      const data = JSON.parse(tersimpan);
      if (!data || typeof data !== "object" || data.subscribed !== true) {
        throw new Error("Invalid newsletter preference format.");
      }

      if (feedbackEl) {
        feedbackEl.textContent = "Subscribed to commission slot updates on this device.";
        feedbackEl.classList.add("success");
      }
    } catch (error) {
      console.warn("Invalid newsletter preference cleared.", error);
      try {
        localStorage.removeItem(STORAGE_KEY_NEWSLETTER);
      } catch {
        // Ignore storage access errors
      }
    }
  }

  if (emailInput) {
    emailInput.addEventListener("input", () => {
      if (emailInput.getAttribute("aria-invalid") === "true") {
        validasiNewsletter();
      }
    });

    emailInput.addEventListener("blur", () => {
      validasiNewsletter();
    });
  }

  formNewsletter.addEventListener("submit", (event) => {
    event.preventDefault();
    const isValid = validasiNewsletter();

    if (!isValid || !formNewsletter.checkValidity()) {
      if (feedbackEl) {
        feedbackEl.textContent = "Invalid email format. Please check again.";
        feedbackEl.classList.remove("success");
      }
      emailInput?.focus();
      return;
    }

    try {
      simpanPreferensiNewsletter();
    } catch (error) {
      console.warn("Failed to save newsletter preference.", error);
    }

    if (feedbackEl) {
      feedbackEl.textContent = "Thank you! You have successfully subscribed to updates.";
      feedbackEl.classList.add("success");
    }

    formNewsletter.reset();
    emailInput?.setAttribute("aria-invalid", "false");
  });

  muatPreferensiNewsletter();
})();
