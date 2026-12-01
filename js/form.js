const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const fields = ["nama", "email", "telepon", "paket", "pesan", "setuju"].map((id) =>
  document.querySelector(`#${id}`)
);
const topikInputs = Array.from(document.querySelectorAll('input[name="topik"]'));

const STORAGE_KEY = "nesztyopage-contact-preferences";

function getValidPaketOptions() {
  const paketSelect = document.querySelector("#paket");
  if (!paketSelect) return [];
  return Array.from(paketSelect.options)
    .map((option) => option.value)
    .filter((value) => value !== "");
}

function getValidTopikOptions() {
  return topikInputs.map((input) => input.value);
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

function validasiTopik() {
  const topikError = document.querySelector("#topik-error");
  const topikValid = topikInputs.some((input) => input.checked);
  const pesan = topikValid ? "" : "This field is required.";

  topikInputs.forEach((input) => {
    input.setCustomValidity(pesan);
    input.setAttribute("aria-invalid", pesan ? "true" : "false");
  });

  if (topikError) {
    topikError.textContent = pesan;
  }

  return topikValid;
}

function tampilkanPreview() {
  const data = new FormData(form);
  preview.textContent = [
    `Name: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `Phone: ${data.get("telepon")}`,
    `Commission Type: ${data.get("paket")}`,
    `Topic: ${data.get("topik")}`,
    `Message: ${data.get("pesan")}`,
  ].join("\n");

  formFeedback.textContent = "Form is valid. Preview generated successfully.";
  formFeedback.classList.add("success");
}

function updatePreferensiUI(preferensi) {
  const statusEl = document.querySelector("#preferensi-status");
  if (!statusEl) return;

  if (preferensi && (preferensi.paket || preferensi.topik)) {
    statusEl.textContent = `Saved: Commission Type "${preferensi.paket || "-"}", Topic "${preferensi.topik || "-"}".`;
  } else {
    statusEl.textContent = "No preferences saved on this device yet.";
  }
}

function simpanPreferensi() {
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket"),
    topik: data.get("topik"),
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
    const validTopik = getValidTopikOptions();

    const paketVal = typeof preferensi.paket === "string" && validPaket.includes(preferensi.paket)
      ? preferensi.paket
      : "";
    const topikVal = typeof preferensi.topik === "string" && validTopik.includes(preferensi.topik)
      ? preferensi.topik
      : "";

    if (!paketVal && !topikVal) {
      throw new Error("Stored preferences contain no valid option values.");
    }

    const paketSelect = document.querySelector("#paket");
    if (paketSelect && paketVal) {
      paketSelect.value = paketVal;
    }

    const matchedTopik = topikInputs.find((input) => input.value === topikVal);
    if (matchedTopik) {
      matchedTopik.checked = true;
    }

    updatePreferensiUI({ paket: paketVal, topik: topikVal });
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
    const topikValid = validasiTopik();

    if (!semuaValid || !topikValid || !form.checkValidity()) {
      formFeedback.textContent = "Please review the highlighted fields.";
      formFeedback.classList.remove("success");
      if (preview) {
        preview.textContent = "";
      }
      form.querySelector(":invalid")?.focus();
      return;
    }

    simpanPreferensi();
    tampilkanPreview();
  });

  fields.forEach((field) => {
    if (!field) return;
    field.addEventListener("input", () => {
      if (field.getAttribute("aria-invalid") === "true") {
        validasiField(field);
      }
    });
    field.addEventListener("blur", () => {
      validasiField(field);
    });
  });

  topikInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validasiTopik();
    });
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
    topikInputs.forEach((input) => {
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
