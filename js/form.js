const form = document.querySelector("#form-kontak");
const preview = document.querySelector("#preview-form");
const formFeedback = document.querySelector("#form-feedback");
const paketSelect = document.querySelector("#paket");
const framingSelect = document.querySelector("#framing");
const paketHint = document.querySelector("#paket-hint");
const framingHint = document.querySelector("#framing-hint");
const usageHint = document.querySelector("#usage-hint");
const pesanCounter = document.querySelector("#pesan-counter");
const previewOrderId = document.querySelector("#preview-order-id");
const btnCopyPreview = document.querySelector("#btn-copy-preview");
const btnOpenWhatsApp = document.querySelector("#btn-open-whatsapp");
const btnResetForm = document.querySelector("#btn-reset-form");
const fields = ["nama", "email", "telepon", "paket", "framing", "pesan", "setuju"].map((id) =>
  document.querySelector(`#${id}`)
);
const usageInputs = Array.from(document.querySelectorAll('input[name="usage"]'));
const paymentInputs = Array.from(document.querySelectorAll('input[name="payment"]'));

const STORAGE_KEY = "nesztyopage-contact-preferences";
const WHATSAPP_NUMBER = "6281200000000";

const PAKET_HINTS = {
  "Normal Full Render": "Starting from Rp60.000 (Headshot to Full Body).",
  "Chibi Full Render": "Starting from Rp40.000 (Headshot to Full Body).",
  "Simple Chibi": "Starting from Rp15.000 (Headshot to Full Body).",
};

const USAGE_HINTS = {
  "Personal Use": "Personal use is included in the base price (avatars, personal display, non-profit sharing with credit).",
  "Commercial Use": "Commercial use requires prior discussion and an additional fee on top of the base price.",
};

const FRAMING_OPTIONS = {
  "Normal Full Render": [
    { value: "Headshot", price: 60000 },
    { value: "Bust Up", price: 70000 },
    { value: "Half Body", price: 80000 },
    { value: "Knee Up", price: 100000 },
    { value: "Full Body", price: 150000 },
  ],
  "Chibi Full Render": [
    { value: "Headshot", price: 40000 },
    { value: "Half Body", price: 60000 },
    { value: "Full Body", price: 80000 },
  ],
  "Simple Chibi": [
    { value: "Headshot", price: 15000 },
    { value: "Half Body", price: 20000 },
    { value: "Full Body", price: 30000 },
  ],
};

function formatRupiah(amount) {
  return `Rp${new Intl.NumberFormat("id-ID").format(amount)}`;
}

function getFramingPrice(paket, framing) {
  const options = FRAMING_OPTIONS[paket] || [];
  const match = options.find((item) => item.value === framing);
  return match ? match.price : null;
}

function generateOrderId() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const randomCode = String(Math.floor(1000 + Math.random() * 9000));
  return `NSZ-${y}${m}${d}-${randomCode}`;
}

function getSelectedRadioValue(inputs) {
  const checked = inputs.find((input) => input.checked);
  return checked ? checked.value : "";
}

function updatePaketHint() {
  if (!paketSelect || !paketHint) return;
  const selected = paketSelect.value;
  paketHint.textContent = PAKET_HINTS[selected] || "Choose a style to see its starting rate.";
}

function updateFramingHint() {
  if (!paketSelect || !framingSelect || !framingHint) return;
  const paketVal = paketSelect.value;
  const framingVal = framingSelect.value;

  if (!paketVal) {
    framingHint.textContent = "Choose a commission type first to view available framing options.";
    return;
  }

  const price = getFramingPrice(paketVal, framingVal);
  if (price !== null) {
    framingHint.textContent = `Estimated base price: ${formatRupiah(price)} (final quote confirmed before 100% upfront payment).`;
  } else {
    framingHint.textContent = "Select a framing option to see its estimated base price.";
  }
}

function updateUsageHint() {
  if (!usageHint) return;
  const selected = getSelectedRadioValue(usageInputs);
  usageHint.textContent =
    USAGE_HINTS[selected] ||
    "Personal use is included in the base price; commercial use requires prior discussion and an additional fee.";
}

function populateFramingOptions(preferredFraming = "") {
  if (!paketSelect || !framingSelect) return;
  const paketVal = paketSelect.value;
  const options = FRAMING_OPTIONS[paketVal] || [];

  framingSelect.replaceChildren();

  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = options.length ? "Select framing" : "Select commission type first";
  framingSelect.append(placeholder);

  options.forEach((opt) => {
    const optionEl = document.createElement("option");
    optionEl.value = opt.value;
    optionEl.textContent = `${opt.value} (${formatRupiah(opt.price)})`;
    framingSelect.append(optionEl);
  });

  const isPreferredValid = options.some((opt) => opt.value === preferredFraming);
  framingSelect.value = isPreferredValid ? preferredFraming : "";
  updateFramingHint();
}

function updatePesanCounter() {
  const pesanField = document.querySelector("#pesan");
  if (!pesanField || !pesanCounter) return;
  const len = pesanField.value.trim().length;
  const min = pesanField.minLength > 0 ? pesanField.minLength : 20;
  if (len >= min) {
    pesanCounter.textContent = `${len} characters`;
    pesanCounter.classList.add("is-ready");
  } else {
    pesanCounter.textContent = `${len} / ${min} min`;
    pesanCounter.classList.remove("is-ready");
  }
}

function setFormFeedback(text, variant = "") {
  if (!formFeedback) return;
  formFeedback.textContent = text;
  formFeedback.classList.remove("success", "info");
  if (variant) {
    formFeedback.classList.add(variant);
  }
}

function setPreviewActionState(enabled, summaryText = "", orderId = "") {
  if (btnCopyPreview) {
    btnCopyPreview.disabled = !enabled;
    const label = btnCopyPreview.querySelector("span");
    if (label && !enabled) {
      label.textContent = "Copy Summary";
    }
  }

  if (previewOrderId) {
    if (enabled && orderId) {
      previewOrderId.textContent = orderId;
      previewOrderId.hidden = false;
    } else {
      previewOrderId.textContent = "";
      previewOrderId.hidden = true;
    }
  }

  if (btnOpenWhatsApp) {
    if (enabled && summaryText) {
      const whatsappMessage = [
        "Hello nesztyopage! I would like to place a commission order:",
        "",
        summaryText,
        "",
        "I will attach my character reference images here as well.",
      ].join("\n");
      btnOpenWhatsApp.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(whatsappMessage)}`;
      btnOpenWhatsApp.setAttribute("target", "_blank");
      btnOpenWhatsApp.setAttribute("rel", "noopener noreferrer");
      btnOpenWhatsApp.removeAttribute("role");
      btnOpenWhatsApp.removeAttribute("aria-disabled");
      btnOpenWhatsApp.removeAttribute("tabindex");
    } else {
      btnOpenWhatsApp.removeAttribute("href");
      btnOpenWhatsApp.removeAttribute("target");
      btnOpenWhatsApp.removeAttribute("rel");
      btnOpenWhatsApp.setAttribute("role", "link");
      btnOpenWhatsApp.setAttribute("aria-disabled", "true");
      btnOpenWhatsApp.setAttribute("tabindex", "-1");
    }
  }
}

function getValidPaketOptions() {
  if (!paketSelect) return [];
  return Array.from(paketSelect.options)
    .map((option) => option.value)
    .filter((value) => value !== "");
}

function getValidFramingOptions(paket) {
  return (FRAMING_OPTIONS[paket] || []).map((opt) => opt.value);
}

function getValidUsageOptions() {
  return usageInputs.map((input) => input.value);
}

function getValidPaymentOptions() {
  return paymentInputs.map((input) => input.value);
}

function getFieldError(field) {
  const validity = field.validity;
  const isTextLike = field.tagName === "TEXTAREA" || field.type === "text";
  const trimmedLength = isTextLike ? field.value.trim().length : field.value.length;

  if (validity.valueMissing || (isTextLike && field.required && trimmedLength === 0)) {
    return "This field is required.";
  }
  if (validity.typeMismatch) return "Invalid format.";
  if (validity.tooShort || (field.minLength > 0 && trimmedLength > 0 && trimmedLength < field.minLength)) {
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

function validasiRadioGroup(inputs, errorSelector) {
  const errorEl = document.querySelector(errorSelector);
  const isValid = inputs.some((input) => input.checked);
  const pesan = isValid ? "" : "This field is required.";

  inputs.forEach((input) => {
    input.setCustomValidity(pesan);
    input.setAttribute("aria-invalid", pesan ? "true" : "false");
  });

  if (errorEl) {
    errorEl.textContent = pesan;
  }

  return isValid;
}

function clearRadioGroupError(inputs, errorSelector) {
  const errorEl = document.querySelector(errorSelector);
  inputs.forEach((input) => {
    input.setCustomValidity("");
    input.setAttribute("aria-invalid", "false");
  });
  if (errorEl) {
    errorEl.textContent = "";
  }
}

function validasiUsage() {
  return validasiRadioGroup(usageInputs, "#usage-error");
}

function validasiPayment() {
  return validasiRadioGroup(paymentInputs, "#payment-error");
}

function tampilkanPreview() {
  const data = new FormData(form);
  const orderId = generateOrderId();
  const paketVal = String(data.get("paket") || "");
  const framingVal = String(data.get("framing") || "");
  const usageVal = String(data.get("usage") || "");
  const basePrice = getFramingPrice(paketVal, framingVal);
  const isCommercial = usageVal === "Commercial Use";

  const priceLine =
    basePrice !== null
      ? isCommercial
        ? `Estimated Base Price: ${formatRupiah(basePrice)} (+ commercial fee to be discussed)`
        : `Estimated Base Price: ${formatRupiah(basePrice)}`
      : null;

  const lines = [
    `Order ID: ${orderId}`,
    `Name: ${data.get("nama")}`,
    `Email: ${data.get("email")}`,
    `Phone: ${data.get("telepon")}`,
    `Commission Type: ${paketVal}`,
    `Framing: ${framingVal}`,
    `Usage Type: ${usageVal}`,
    ...(priceLine ? [priceLine] : []),
    `Payment: ${data.get("payment")} (100% upfront before work begins)`,
    `Message: ${data.get("pesan")}`,
  ];

  const summaryText = lines.join("\n");
  preview.textContent = summaryText;

  setPreviewActionState(true, summaryText, orderId);
  setFormFeedback(
    `Order ${orderId} is ready — copy the summary or click Open WhatsApp, then attach your reference images in chat.`,
    "success"
  );
}

function updatePreferensiUI(preferensi) {
  const statusEl = document.querySelector("#preferensi-status");
  if (!statusEl) return;

  if (preferensi && (preferensi.paket || preferensi.framing || preferensi.usage || preferensi.payment)) {
    const styleText = preferensi.framing
      ? `${preferensi.paket || "-"} (${preferensi.framing})`
      : preferensi.paket || "-";
    const parts = [`Commission "${styleText}"`];
    if (preferensi.usage) {
      parts.push(`Usage "${preferensi.usage}"`);
    }
    parts.push(`Payment "${preferensi.payment || "-"}"`);
    statusEl.textContent = `Saved: ${parts.join(", ")}.`;
  } else {
    statusEl.textContent = "No preferences saved on this device yet.";
  }
}

function simpanPreferensi() {
  const data = new FormData(form);
  const preferensi = {
    paket: data.get("paket"),
    framing: data.get("framing"),
    usage: data.get("usage"),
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
      populateFramingOptions("");
      updatePreferensiUI(null);
      return;
    }

    const preferensi = JSON.parse(tersimpan);
    if (!preferensi || typeof preferensi !== "object" || Array.isArray(preferensi)) {
      throw new Error("Stored preferences must be a JSON object.");
    }

    const validPaket = getValidPaketOptions();
    const validUsage = getValidUsageOptions();
    const validPayment = getValidPaymentOptions();

    const paketVal = typeof preferensi.paket === "string" && validPaket.includes(preferensi.paket)
      ? preferensi.paket
      : "";
    const validFraming = getValidFramingOptions(paketVal);
    const framingVal = typeof preferensi.framing === "string" && validFraming.includes(preferensi.framing)
      ? preferensi.framing
      : "";
    const usageVal = typeof preferensi.usage === "string" && validUsage.includes(preferensi.usage)
      ? preferensi.usage
      : "";
    const paymentVal = typeof preferensi.payment === "string" && validPayment.includes(preferensi.payment)
      ? preferensi.payment
      : "";

    if (!paketVal && !usageVal && !paymentVal) {
      throw new Error("Stored preferences contain no valid option values.");
    }

    if (paketSelect && paketVal) {
      paketSelect.value = paketVal;
    }
    populateFramingOptions(framingVal);

    const matchedUsage = usageInputs.find((input) => input.value === usageVal);
    if (matchedUsage) {
      matchedUsage.checked = true;
    }

    const matchedPayment = paymentInputs.find((input) => input.value === paymentVal);
    if (matchedPayment) {
      matchedPayment.checked = true;
    }

    updatePreferensiUI({ paket: paketVal, framing: framingVal, usage: usageVal, payment: paymentVal });
  } catch (error) {
    console.warn("Invalid preferences data cleared.", error);
    try {
      localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage access errors
    }
    populateFramingOptions("");
    updatePreferensiUI(null);
  }
}

function terapkanPaketDariURL() {
  const params = new URLSearchParams(window.location.search);
  const paketParam = params.get("paket");
  const framingParam = params.get("framing") || "";
  if (!paketParam) return;

  const validPaket = getValidPaketOptions();
  if (paketSelect && validPaket.includes(paketParam)) {
    paketSelect.value = paketParam;
    populateFramingOptions(framingParam);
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

function resetOrderForm() {
  if (!form) return;
  form.reset();

  if (paketSelect) {
    paketSelect.value = "";
  }
  populateFramingOptions("");

  fields.forEach((field) => {
    if (field) {
      tampilkanError(field, "");
    }
  });
  clearRadioGroupError(usageInputs, "#usage-error");
  clearRadioGroupError(paymentInputs, "#payment-error");

  if (preview) {
    preview.textContent = "";
  }
  setPreviewActionState(false);
  updatePaketHint();
  updateFramingHint();
  updateUsageHint();
  updatePesanCounter();
  setFormFeedback("Form cleared.", "info");
}

if (form) {
  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const fieldResults = fields.map((field) => (field ? validasiField(field) : true));
    const semuaValid = fieldResults.every(Boolean);
    const usageValid = validasiUsage();
    const paymentValid = validasiPayment();

    if (!semuaValid || !usageValid || !paymentValid || !form.checkValidity()) {
      setFormFeedback("Please review the highlighted fields.");
      if (preview) {
        preview.textContent = "";
      }
      setPreviewActionState(false);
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
        const previousFraming = framingSelect ? framingSelect.value : "";
        updatePaketHint();
        populateFramingOptions(previousFraming);
        if (framingSelect && framingSelect.getAttribute("aria-invalid") === "true") {
          validasiField(framingSelect);
        }
      } else if (field.id === "framing") {
        updateFramingHint();
        if (field.getAttribute("aria-invalid") === "true") {
          validasiField(field);
        }
      }
    });
    field.addEventListener("blur", () => {
      validasiField(field);
    });
  });

  usageInputs.forEach((input) => {
    input.addEventListener("change", () => {
      updateUsageHint();
      validasiUsage();
    });
  });

  paymentInputs.forEach((input) => {
    input.addEventListener("change", () => {
      validasiPayment();
    });
  });
}

if (btnResetForm) {
  btnResetForm.addEventListener("click", () => {
    resetOrderForm();
  });
}

if (btnOpenWhatsApp) {
  btnOpenWhatsApp.addEventListener("click", (event) => {
    if (btnOpenWhatsApp.getAttribute("aria-disabled") === "true") {
      event.preventDefault();
    }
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
    if (paketSelect) {
      paketSelect.value = "";
    }
    populateFramingOptions("");
    updatePaketHint();
    usageInputs.forEach((input) => {
      input.checked = false;
    });
    updateUsageHint();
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
updateFramingHint();
updateUsageHint();
updatePesanCounter();
setPreviewActionState(false);
