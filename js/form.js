const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const paketHint = document.querySelector("#paket-hint");
const pesanCounter = document.querySelector("#pesan-counter");
const btnCopyPreview = document.querySelector("#btn-copy-preview");
const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"].map((id) =>
  document.querySelector(`#${id}`)
);
const paymentInputs = Array.from(document.querySelectorAll('input[name="payment"]'));

const STORAGE_KEY = "nesztyopage-contact-preferences";
const PAKET_HINTS = {
  "Normal Full Render": "Starting from Rp60.000 (Headshot to Full Body).",
  "Chibi Full Render": "Starting from Rp40.000 (Headshot to Full Body).",
  "Simple Chibi": "Starting from Rp15.000 (Headshot to Full Body).",
};

function updatePaketHint() {
  const paketSelect = document.querySelector("#paket");
  if (!paketSelect || !paketHint) return;
  const selected = paketSelect.value;
  paketHint.textContent = PAKET_HINTS[selected] || "Choose a style to see its starting rate.";
}

function updatePesanCounter() {
  const pesanField = document.querySelector("#pesan");
  if (!pesanField || !pesanCounter) return;
  const len = pesanField.value.length;
  const min = pesanField.minLength > 0 ? pesanField.minLength : 20;
  if (len >= min) {
    pesanCounter.textContent = `${len} characters`;
    pesanCounter.classList.add("is-ready");
  } else {
    pesanCounter.textContent = `${len} / ${min} min`;
    pesanCounter.classList.remove("is-ready");
  }
}

function setCopyButtonState(enabled) {
  if (!btnCopyPreview) return;
  btnCopyPreview.disabled = !enabled;
  const label = btnCopyPreview.querySelector("span");
  if (label && !enabled) {
    label.textContent = "Copy Summary";
  }
}

function getValidPaketOptions() {
  const paketSelect = document.querySelector("#paket");
  if (!paketSelect) return [];
  return Array.from(paketSelect.options)
    .map((option) => option.value)
    .filter((value) => value !== "");
}

function getValidPaymentOptions() {
  return paymentInputs.map((input) => input.value);
}

function getFieldError(field) {
  const validity = field.validity;

  if (validity.valueMissing) return "This field is required.";
  if (validity.typeMismatch) return "Invalid format.";
  if (validity.tooShort || (field.minLength > 0 && field.value && field.value.length < field.minLength)) {
    return `Please enter at least ${field.minLength} characters.`;
  }
  if (validity.patternMismatch) return "Format does not match the requested example.";

  return "";
}

function tampilkanError(field, pesan) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setCustomValidity(pesan);
  field.setAttribute("aria-invalid", pesan ? "true" : "false");

  if (error) {
    error.textContent = pesan;
  }
}

function validasiField(field) {
  field.setCustomValidity("");
  const pesan = getFieldError(field);
  tampilkanError(field, pesan);
  return pesan === "";
}

function validasiPayment() {
  const paymentError = document.querySelector("#payment-error");
  const paymentValid = paymentInputs.some((input) => input.checked);
  const pesan = paymentValid ? "" : "This field is required.";

  paymentInputs.forEach((input) => {
    input.setCustomValidity(pesan);
    input.setAttribute("aria-invalid", pesan ? "true" : "false");
  });

  if (paymentError) {
    paymentError.textContent = pesan;
  }

  return paymentValid;
}

function tampilkanPreview() {
  const data = new FormData(form);
  preview.textContent = [
    `Name: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `Phone: ${data.get("telepon")}`,
    `Commission Type: ${data.get("paket")}`,
    `Payment: ${data.get("payment")}`,
    `Message: ${data.get("pesan")}`,
  ].join("\n");

  setCopyButtonState(true);
  formFeedback.textContent = "Form is valid. Preview generated — you can copy it below.";
  formFeedback.classList.add("success");
}

function updatePreferensiUI(preferensi) {
  const statusEl = document.querySelector("#preferensi-status");
  if (!statusEl) return;

  if (preferensi && (preferensi.paket || preferensi.payment)) {
    statusEl.textContent = `Saved: Commission Type "${preferensi.paket || "-"}", Payment "${preferensi.payment || "-"}".`;
  } else {
    statusEl.textContent = "No preferences saved on this device yet.";
  }
}

function simpanPreferensi() {
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket"),
    payment: data.get("payment"),
    updatedAt: new Date().toISOString(),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(preferensi));
    updatePreferensiUI(preferensi);
  } catch (error) {
    console.warn("Unable to save preferences to localStorage.", error);
  }
}

function muatPreferensi() {
  try {
    const tersimpan = localStorage.getItem(STORAGE_KEY);
    if (!tersimpan) {
      updatePreferensiUI(null);
      return;
    }

    const preferensi = JSON.parse(tersimpan);
    if (!preferensi || typeof preferensi !== "object" || Array.isArray(preferensi)) {
      throw new Error("Stored preferences must be a JSON object.");
    }

    const validPaket = getValidPaketOptions();
    const validPayment = getValidPaymentOptions();

    const paketVal = typeof preferensi.paket === "string" && validPaket.includes(preferensi.paket)
      ? preferensi.paket
      : "";
    const paymentVal = typeof preferensi.payment === "string" && validPayment.includes(preferensi.payment)
      ? preferensi.payment
      : "";

    if (!paketVal && !paymentVal) {
      throw new Error("Stored preferences contain no valid option values.");
    }

    const paketSelect = document.querySelector("#paket");
    if (paketSelect && paketVal) {
      paketSelect.value = paketVal;
    }

    const matchedPayment = paymentInputs.find((input) => input.value === paymentVal);
    if (matchedPayment) {
      matchedPayment.checked = true;
    }

    updatePreferensiUI({ paket: paketVal, payment: paymentVal });
  } catch (error) {
    console.warn("Invalid preferences data cleared.", error);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    updatePreferensiUI(null);
  }
}

function terapkanPaketDariURL() {
  const params = new URLSearchParams(window.location.search);
  const paketParam = params.get("paket");
  if (!paketParam) return;

  const validPaket = getValidPaketOptions();
  const paketSelect = document.querySelector("#paket");
  if (paketSelect && validPaket.includes(paketParam)) {
    paketSelect.value = paketParam;
  }
}

function hapusPreferensi() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  updatePreferensiUI(null);
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fieldResults = fields.map((field) => (field ? validasiField(field) : true));
    const semuaValid = fieldResults.every(Boolean);
    const paymentValid = validasiPayment();

    if (!semuaValid || !paymentValid || !form.checkValidity()) {
      formFeedback.textContent = "Please review the highlighted fields.";
      formFeedback.classList.remove("success");
      if (preview) {
        preview.textContent = "";
      }
      setCopyButtonState(false);
      form.querySelector(":invalid")?.focus();
      return;
    }

    simpanPreferensi();
    tampilkanPreview();
  });

  fields.forEach((field) => {
    if (!field) return;
    field.addEventListener("input", () => {
      if (field.id === "pesan") {
        updatePesanCounter();
      }
      if (field.getAttribute("aria-invalid") === "true") {
        validasiField(field);
      }
    });
    field.addEventListener("change", () => {
      if (field.id === "paket") {
        updatePaketHint();
      }
    });
    field.addEventListener("blur", () => {
      validasiField(field);
    });
  });

  paymentInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validasiPayment();
    });
  });
}

if (btnCopyPreview && preview) {
  btnCopyPreview.addEventListener("click", async () => {
    const summaryText = preview.textContent.trim();
    if (!summaryText) return;

    const label = btnCopyPreview.querySelector("span");
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(summaryText);
      } else {
        const temp = document.createElement("textarea");
        temp.value = summaryText;
        temp.setAttribute("readonly", "");
        temp.style.position = "absolute";
        temp.style.left = "-9999px";
        document.body.append(temp);
        temp.select();
        document.execCommand("copy");
        temp.remove();
      }
      if (label) {
        label.textContent = "Copied!";
        setTimeout(() => {
          if (!btnCopyPreview.disabled) {
            label.textContent = "Copy Summary";
          }
        }, 2000);
      }
    } catch {
      if (label) {
        label.textContent = "Copy failed";
      }
    }
  });
}

const btnHapusPreferensi = document.querySelector("#btn-hapus-preferensi");
if (btnHapusPreferensi) {
  btnHapusPreferensi.addEventListener("click", () => {
    hapusPreferensi();
    const paketSelect = document.querySelector("#paket");
    if (paketSelect) {
      paketSelect.value = "";
    }
    updatePaketHint();
    paymentInputs.forEach((input) => {
      input.checked = false;
    });
    const statusEl = document.querySelector("#preferensi-status");
    if (statusEl) {
      statusEl.textContent = "Preferences cleared.";
    }
  });
}

muatPreferensi();
terapkanPaketDariURL();
updatePaketHint();
updatePesanCounter();
setCopyButtonState(false);
