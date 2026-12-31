/* ==========================================================================
   forms.js — Contact form validation + submission integration point

   HONESTY RULE: success is shown ONLY when a real endpoint responds OK.
   If SITE_CONFIG.formEndpoint is empty, the form validates and then tells
   the visitor to use email/WhatsApp instead. It never fakes a success.

   Markup (built in Stage 8):
   <form class="form" data-contact-form novalidate>
     <div class="field">
       <label class="field__label" for="name">Full name</label>
       <input class="field__input" id="name" name="name" required
              aria-describedby="name-error">
       <p class="field__error" id="name-error"></p>
     </div>
     …
     <div class="alert" data-form-status role="status" hidden></div>
     <button class="btn btn--primary" type="submit">Send enquiry</button>
   </form>

   WordPress: replace this file with the form plugin's own handling
   (Fluent Forms / Contact Form 7) and keep the .field / .alert classes.
   ========================================================================== */

(function () {
  "use strict";

  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const config = window.SITE_CONFIG || {};
  const status = form.querySelector("[data-form-status]");
  const submitBtn = form.querySelector('[type="submit"]');

  /* ---------- Preselect service from ?service=slug (links on service pages) ---------- */
  const requested = new URLSearchParams(location.search).get("service");
  const serviceSelect = form.elements.service;
  if (requested && serviceSelect && serviceSelect.querySelector('option[value="' + CSS.escape(requested) + '"]')) {
    serviceSelect.value = requested;
  }

  /* ---------- Validation rules ---------- */
  const messages = {
    name: "Please enter your full name.",
    email: "Please enter a valid email address, e.g. name@example.com.",
    phone: "Please enter a valid phone number (10–15 digits).",
    service: "Please choose the service you need.",
    message: "Please tell us a little about your project (at least 20 characters).",
  };

  const validators = {
    name: (v) => v.trim().length >= 2,
    email: (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()),
    phone: (v) => v.trim() === "" || /^\+?[\d\s-]{10,18}$/.test(v.trim()),
    service: (v) => v !== "",
    message: (v) => v.trim().length >= 20,
  };

  const validateField = (field) => {
    const check = validators[field.name];
    if (!check) return true;

    const valid = check(field.value);
    const errorEl = document.getElementById(field.name + "-error");

    field.setAttribute("aria-invalid", String(!valid));
    if (errorEl) errorEl.textContent = valid ? "" : messages[field.name];
    return valid;
  };

  // Validate on blur; re-validate while typing once a field has shown an error
  form.addEventListener("focusout", (e) => {
    if (e.target.name in validators) validateField(e.target);
  });

  form.addEventListener("input", (e) => {
    if (e.target.getAttribute("aria-invalid") === "true") validateField(e.target);
  });

  /* ---------- Status message ---------- */
  const showStatus = (type, text) => {
    if (!status) return;
    status.className = "alert alert--" + type;
    status.textContent = text;
    status.hidden = false;
  };

  /* ---------- Submit ---------- */
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const fields = Array.from(form.elements).filter((el) => el.name in validators);
    const invalid = fields.filter((field) => !validateField(field));

    if (invalid.length) {
      showStatus("error", "Please correct the highlighted fields and try again.");
      invalid[0].focus();
      return;
    }

    // Spam honeypot: real visitors never fill this hidden field
    if (form.elements.website && form.elements.website.value) return;

    if (!config.formEndpoint) {
      // INTEGRATION POINT NOT CONFIGURED — be honest with the visitor
      showStatus(
        "info",
        "This is a demo website, so messages are not sent yet."
      );
      return;
    }

    submitBtn.disabled = true;
    submitBtn.setAttribute("aria-busy", "true");

    try {
      const data = new FormData(form);
      if (config.formAccessKey) data.append("access_key", config.formAccessKey);

      const response = await fetch(config.formEndpoint, {
        method: "POST",
        body: data,
        headers: { Accept: "application/json" },
      });

      if (!response.ok) throw new Error("HTTP " + response.status);

      form.reset();
      fields.forEach((field) => field.removeAttribute("aria-invalid"));
      showStatus("success", "Thank you — your enquiry has been sent. We will get back to you personally.");
    } catch (err) {
      showStatus(
        "error",
        "Sorry, your message could not be sent. Please try again or contact us by email or WhatsApp."
      );
    } finally {
      submitBtn.disabled = false;
      submitBtn.removeAttribute("aria-busy");
    }
  });
})();
