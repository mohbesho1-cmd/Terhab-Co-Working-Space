const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const navMenu = document.querySelector(".nav-menu");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function closeMenu() {
  if (!menuToggle || !navMenu) return;
  menuToggle.setAttribute("aria-expanded", "false");
  menuToggle.setAttribute("aria-label", "Open navigation menu");
  navMenu.classList.remove("is-open");
  document.body.classList.remove("menu-open");
}

menuToggle?.addEventListener("click", () => {
  const isOpen = menuToggle.getAttribute("aria-expanded") === "true";
  menuToggle.setAttribute("aria-expanded", String(!isOpen));
  menuToggle.setAttribute("aria-label", isOpen ? "Open navigation menu" : "Close navigation menu");
  navMenu.classList.toggle("is-open", !isOpen);
  document.body.classList.toggle("menu-open", !isOpen);
});

navMenu?.querySelectorAll("a").forEach((link) => link.addEventListener("click", closeMenu));
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuToggle?.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuToggle.focus();
  }
});

function updateHeader() {
  header?.classList.toggle("is-scrolled", window.scrollY > 24);
}

updateHeader();
window.addEventListener("scroll", updateHeader, { passive: true });

const revealItems = document.querySelectorAll(".section-reveal");
if ("IntersectionObserver" in window && !reducedMotion.matches) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const bannerImage = document.querySelector(".heritage-banner__image");
let parallaxFrame = 0;
function updateParallax() {
  if (!bannerImage || reducedMotion.matches || window.innerWidth < 761) return;
  if (parallaxFrame) cancelAnimationFrame(parallaxFrame);
  parallaxFrame = requestAnimationFrame(() => {
    const offset = Math.max(-14, Math.min(14, (window.scrollY - 100) * 0.035));
    bannerImage.style.setProperty("--parallax-y", `${offset}px`);
    parallaxFrame = 0;
  });
}
window.addEventListener("scroll", updateParallax, { passive: true });
window.addEventListener("resize", updateParallax);

const photoCarousel = document.querySelector(".home-place-strip");
if (photoCarousel) {
  const slides = Array.from(photoCarousel.querySelectorAll(".place-slide"));
  const dots = Array.from(photoCarousel.querySelectorAll("[data-carousel-dot]"));
  const currentLabel = photoCarousel.querySelector("[data-carousel-current]");
  const previousButton = photoCarousel.querySelector("[data-carousel-previous]");
  const nextButton = photoCarousel.querySelector("[data-carousel-next]");
  let activeSlide = 0;

  function showSlide(index) {
    activeSlide = (index + slides.length) % slides.length;
    slides.forEach((slide, slideIndex) => {
      const isActive = slideIndex === activeSlide;
      slide.classList.toggle("is-active", isActive);
      slide.setAttribute("aria-hidden", String(!isActive));
      dots[slideIndex].setAttribute("aria-pressed", String(isActive));
    });
    currentLabel.textContent = String(activeSlide + 1).padStart(2, "0");
  }

  previousButton.addEventListener("click", () => showSlide(activeSlide - 1));
  nextButton.addEventListener("click", () => showSlide(activeSlide + 1));
  dots.forEach((dot, index) => {
    dot.addEventListener("click", () => showSlide(index));
  });
}

const contactForm = document.querySelector("#contact-form");
const contactStatus = document.querySelector("#form-status");
const submitButton = contactForm?.querySelector(".submit-button");
const egyptianPhonePattern = /^(?:(?:\+|00)?20)?0?1[0125]\d{8}$/;
const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function setFieldError(field, message) {
  const error = document.querySelector(`#${field.id}-error`);
  field.setAttribute("aria-invalid", message ? "true" : "false");
  if (error) error.textContent = message;
}

function getFieldError(field) {
  if (field.name === "name" && !field.value.trim()) return "Please tell us your name.";
  if (field.name === "email" && !emailPattern.test(field.value.trim())) return "Please enter a valid email address.";
  if (field.name === "phone" && !egyptianPhonePattern.test(field.value.replace(/[\s()-]/g, ""))) {
    return "Please enter an Egyptian mobile number, like 01X XXX XXXX.";
  }
  if (field.name === "interest" && !field.value) return "Please choose what you’re interested in.";
  if (field.name === "message" && !field.value.trim()) return "Please add a short message.";
  return "";
}

function validateContactForm() {
  const fields = ["name", "email", "phone", "interest", "message"].map((name) => contactForm.elements[name]);
  const checks = fields.map((field) => [field, getFieldError(field)]);
  checks.forEach(([field, error]) => setFieldError(field, error));
  const firstInvalid = checks.find(([, error]) => error)?.[0];
  if (firstInvalid) firstInvalid.focus();
  return !firstInvalid;
}

contactForm?.querySelectorAll("input, select, textarea").forEach((field) => {
  field.addEventListener("input", () => {
    if (field.getAttribute("aria-invalid") === "true") setFieldError(field, getFieldError(field));
  });
  field.addEventListener("change", () => {
    if (field.getAttribute("aria-invalid") === "true") setFieldError(field, getFieldError(field));
  });
});

contactForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  contactStatus.textContent = "";
  if (!validateContactForm()) return;

  submitButton.disabled = true;
  submitButton.classList.add("is-loading");
  submitButton.querySelector(".button-label").textContent = "Sending…";

  window.setTimeout(() => {
    const name = contactForm.elements.name.value.trim();
    contactStatus.textContent = `Thanks, ${name} — your note is ready. As this page isn’t connected to an inbox yet, please email info@terhabco-space.com to send it to our team.`;
    contactForm.reset();
    contactForm.querySelectorAll("[aria-invalid]").forEach((field) => field.removeAttribute("aria-invalid"));
    submitButton.disabled = false;
    submitButton.classList.remove("is-loading");
    submitButton.querySelector(".button-label").textContent = "Send Message";
  }, 650);
});

const newsletterForm = document.querySelector("#newsletter-form");
const newsletterEmail = document.querySelector("#newsletter-email");
const newsletterStatus = document.querySelector("#newsletter-status");
newsletterForm?.addEventListener("submit", (event) => {
  event.preventDefault();
  const email = newsletterEmail.value.trim();
  if (!emailPattern.test(email)) {
    newsletterEmail.setAttribute("aria-invalid", "true");
    newsletterStatus.textContent = "Please enter a valid email address.";
    newsletterEmail.focus();
    return;
  }
  newsletterEmail.removeAttribute("aria-invalid");
  newsletterStatus.textContent = "Thank you! This page isn’t connected to a mailing list yet.";
  newsletterForm.reset();
});
newsletterEmail?.addEventListener("input", () => {
  newsletterEmail.removeAttribute("aria-invalid");
  newsletterStatus.textContent = "";
});
