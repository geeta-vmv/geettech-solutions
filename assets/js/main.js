/* ==========================================================================
   GeetTech Solutions — Shared JavaScript
   ========================================================================== */

const GT_CONFIG = {
  whatsapp: "917666050253",
  email: "geetatodmal00@gmail.com",
  brand: "GeetTech Solutions"
};

document.addEventListener("DOMContentLoaded", () => {
  initHeader();
  initScrollReveal();
  initImageFallbacks();
  initYear();
  initContactPage();
});

function initHeader() {
  const header = document.querySelector(".site-header");
  const toggle = document.querySelector("[data-menu-toggle]");
  const nav = document.querySelector("[data-nav]");

  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  if (toggle && nav) {
    const closeMenu = () => {
      nav.classList.remove("open");
      toggle.setAttribute("aria-expanded", "false");
    };

    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });

    nav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeMenu();
    });
  }
}

function initScrollReveal() {
  const items = document.querySelectorAll(".reveal");
  if (!items.length) return;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) {
    items.forEach((el) => el.classList.add("is-visible"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.1, rootMargin: "0px 0px -30px 0px" }
  );

  items.forEach((el) => observer.observe(el));
}

function initImageFallbacks() {
  document.querySelectorAll("img[data-fallback]").forEach((img) => {
    const fallbackId = img.getAttribute("data-fallback");
    const fallbackEl = fallbackId ? document.getElementById(fallbackId) : null;

    const showFallback = () => {
      img.style.display = "none";
      if (fallbackEl) fallbackEl.style.display = "";
    };

    const showImage = () => {
      img.style.display = "";
      if (fallbackEl) fallbackEl.style.display = "none";
    };

    if (img.complete) {
      if (img.naturalWidth === 0) showFallback();
      else showImage();
    }

    img.addEventListener("error", showFallback);
    img.addEventListener("load", showImage);
  });
}

function initYear() {
  const year = String(new Date().getFullYear());
  document.querySelectorAll("[data-year]").forEach((el) => {
    el.textContent = year;
  });
}

/* ==========================================================================
   Contact & Project Enquiry Forms (Client-Side Validation + Honest Handoff)
   ========================================================================== */
function initContactPage() {
  const tabs = document.querySelectorAll("[data-form-tab]");
  const panels = document.querySelectorAll("[data-form-panel]");
  if (!tabs.length) return;

  const activateTab = (tabName) => {
    tabs.forEach((t) => {
      const active = t.getAttribute("data-form-tab") === tabName;
      t.classList.toggle("active", active);
      t.setAttribute("aria-selected", String(active));
    });
    panels.forEach((p) => {
      p.classList.toggle("active", p.getAttribute("data-form-panel") === tabName);
    });
  };

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => activateTab(tab.getAttribute("data-form-tab")));
  });

  // Pre-select service & switch to enquiry tab if URL has ?service= or ?tab=enquiry
  const params = new URLSearchParams(window.location.search);
  const requestedService = params.get("service");
  const requestedTab = params.get("tab");

  if (requestedService || requestedTab === "enquiry") {
    activateTab("enquiry");
    if (requestedService) {
      const select = document.getElementById("eq-service");
      if (select) {
        for (const opt of select.options) {
          if (opt.value.toLowerCase() === requestedService.toLowerCase()) {
            select.value = opt.value;
            break;
          }
        }
      }
    }
  }

  bindValidatedForm("contact-form", {
    fields: [
      { id: "ct-name", required: true, minLen: 2, msg: "Please enter your full name." },
      { id: "ct-email", required: true, type: "email", msg: "Please enter a valid email address." },
      { id: "ct-phone", required: false, type: "phone", msg: "Please enter a valid 10-digit phone number." },
      { id: "ct-message", required: true, minLen: 10, msg: "Please write a brief message (at least 10 characters)." }
    ],
    buildMessage: (v) =>
      `Hello GeetTech Solutions,\n\nName: ${v["ct-name"]}\nEmail: ${v["ct-email"]}${v["ct-phone"] ? `\nPhone: ${v["ct-phone"]}` : ""}\n\nMessage:\n${v["ct-message"]}`,
    subject: (v) => `General Contact — ${v["ct-name"]} | GeetTech Solutions`
  });

  bindValidatedForm("enquiry-form", {
    fields: [
      { id: "eq-name", required: true, minLen: 2, msg: "Please enter the client name." },
      { id: "eq-phone", required: true, type: "phone", msg: "Please enter a valid phone number (10+ digits)." },
      { id: "eq-email", required: true, type: "email", msg: "Please enter a valid email address." },
      { id: "eq-service", required: true, msg: "Please select the required service." },
      { id: "eq-desc", required: true, minLen: 15, msg: "Please describe your project (at least 15 characters)." }
    ],
    buildMessage: (v) =>
      `Hello GeetTech Solutions,\nI would like to request a quote for the following project:\n\nClient Name: ${v["eq-name"]}\nPhone: ${v["eq-phone"]}\nEmail: ${v["eq-email"]}\nRequired Service: ${v["eq-service"]}\n\nProject Description:\n${v["eq-desc"]}`,
    subject: (v) => `Project Enquiry: ${v["eq-service"]} — ${v["eq-name"]}`
  });
}

function bindValidatedForm(formId, config) {
  const form = document.getElementById(formId);
  if (!form) return;

  const feedback = form.querySelector(".form-feedback");

  const clearError = (input) => {
    input.classList.remove("is-invalid");
    const err = document.getElementById(`${input.id}-error`);
    if (err) {
      err.textContent = "";
      err.classList.remove("visible");
    }
  };

  config.fields.forEach((f) => {
    const el = document.getElementById(f.id);
    if (el) {
      el.addEventListener("input", () => clearError(el));
      el.addEventListener("change", () => clearError(el));
    }
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const values = {};
    let firstInvalid = null;
    let hasError = false;

    config.fields.forEach((f) => {
      const el = document.getElementById(f.id);
      if (!el) return;
      const val = el.value.trim();
      values[f.id] = val;
      clearError(el);

      let valid = true;
      if (f.required && !val) {
        valid = false;
      } else if (val && f.minLen && val.length < f.minLen) {
        valid = false;
      } else if (val && f.type === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        valid = false;
      } else if (val && f.type === "phone" && val.replace(/\D/g, "").length < 10) {
        valid = false;
      }

      if (!valid) {
        hasError = true;
        el.classList.add("is-invalid");
        const err = document.getElementById(`${f.id}-error`);
        if (err) {
          err.textContent = f.msg;
          err.classList.add("visible");
        }
        if (!firstInvalid) firstInvalid = el;
      }
    });

    if (hasError) {
      if (feedback) {
        feedback.className = "form-feedback error show";
        feedback.innerHTML = "<strong>Please check the highlighted fields.</strong>All required details must be valid before preparing your message.";
      }
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    const messageText = config.buildMessage(values);
    const waUrl = `https://wa.me/${GT_CONFIG.whatsapp}?text=${encodeURIComponent(messageText)}`;
    const mailUrl = `mailto:${GT_CONFIG.email}?subject=${encodeURIComponent(config.subject(values))}&body=${encodeURIComponent(messageText)}`;

    if (feedback) {
      feedback.className = "form-feedback ready show";
      feedback.innerHTML = `
        <strong>Details validated — ready to send!</strong>
        <span>No backend email server is connected to this static site, so nothing has been submitted automatically. Choose how you would like to send your prepared message directly to Geeta Todmal:</span>
        <div class="feedback-actions">
          <a class="btn btn-whatsapp btn-sm" href="${waUrl}" target="_blank" rel="noopener">Send via WhatsApp</a>
          <a class="btn btn-navy btn-sm" href="${mailUrl}">Open in Email App</a>
        </div>
      `;
    }
  });
}
