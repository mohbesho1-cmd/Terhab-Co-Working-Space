const accessForm = document.querySelector("#access-form");

if (accessForm) {
  const spaceSelect = accessForm.elements.space;
  const spaceFields = document.querySelector("#space-specific-fields");
  const nameLabel = document.querySelector("#access-name-label");
  const emailLabel = document.querySelector("#access-email-label");
  const phoneLabel = document.querySelector("#access-phone-label");
  const roomImage = document.querySelector("#room-image");
  const roomCaption = document.querySelector("#room-caption");
  const estimateLabel = document.querySelector("#estimate-label");
  const estimatePrice = document.querySelector("#estimate-price");
  const checkout = document.querySelector("#demo-checkout");
  const checkoutSpace = document.querySelector("#checkout-space");
  const checkoutPriceLabel = document.querySelector("#checkout-price-label");
  const checkoutPrice = document.querySelector("#checkout-price");
  const checkoutDetails = document.querySelector("#checkout-details");
  const checkoutStatus = document.querySelector("#checkout-status");
  const demoComplete = document.querySelector("#demo-complete");
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  const egyptianPhonePattern = /^(?:(?:\+|00)?20)?(?:0?1[0125]\d{8}|0?[2-3]\d{7,8})$/;
  const spaces = {
    "individual-workspace": { name: "Individual", price: "EGP 200", priceLabel: "Price", caption: "A concept for focused individual work", image: "image6.jpg", alt: "Illustrative concept of an individual workspace with a personal desk" },
    "private-room": { name: "Private Room", price: "EGP 500", priceLabel: "Price", caption: "A concept for a quiet private room", image: "image7.jpg", alt: "Illustrative concept for a quiet private room with desk and door" },
    "shared-workspace": { name: "Shared Workspace", price: "EGP 100", priceLabel: "Price", caption: "A concept for working around a shared table", image: "image8.jpg", alt: "Illustrative concept of a shared table in a sunlit workspace" },
    startup: { name: "Startup (Whole Floor)", price: "EGP 50,000", priceLabel: "Price", caption: "A concept for a whole-floor company workspace", image: "image9.jpg", alt: "Illustrative whole-floor office with several team workstations", nameLabel: "Contact person", emailLabel: "Work email address", phoneLabel: "Company contact number" },
    "youth-hub": { name: "Youth Hub", price: "EGP 150 - 300", priceLabel: "Price", caption: "A concept for creative group sessions", image: "image10.jpg", alt: "Illustrative concept for a creative youth hub with a group table" },
    restaurant: { name: "Restaurant", price: "EGP 200", priceLabel: "Minimum charge", caption: "A concept for dining and gathering", image: "image11.jpg", alt: "Illustrative concept for a restaurant with dining tables and pendant lights" },
    theatre: { name: "Theatre", price: "EGP 350", priceLabel: "Price", caption: "A concept for a small theatre and stage", image: "image12.jpg", alt: "Illustrative theatre with stage, screen, and rows of seating" }
  };

  function showFieldError(field, message) {
    const error = document.querySelector(`#${field.id}-error`);
    field.setAttribute("aria-invalid", message ? "true" : "false");
    if (error) error.textContent = message;
  }

  function updateSpacePreview() {
    const space = spaces[spaceSelect.value];
    if (!space) {
      estimateLabel.textContent = "Choose a space to see its price";
      estimatePrice.textContent = "—";
      roomCaption.textContent = "An illustrative workspace preview";
      roomImage.src = "Images/image13.jpg";
      roomImage.alt = "Terhab workspace preview";
    } else {
      estimateLabel.textContent = `${space.name} · ${space.priceLabel.toLowerCase()}`;
      estimatePrice.textContent = space.price;
      roomCaption.textContent = space.caption;
      roomImage.src = `Images/${space.image}`;
      roomImage.alt = space.alt;
    }

    const template = space && document.querySelector(`#fields-${spaceSelect.value}`);
    spaceFields.replaceChildren();
    if (template) spaceFields.append(template.content.cloneNode(true));
    nameLabel.textContent = space?.nameLabel || "Your name";
    emailLabel.textContent = space?.emailLabel || "Email address";
    phoneLabel.textContent = space?.phoneLabel || "Phone number";
    checkout.hidden = true;
    checkoutStatus.textContent = "";
  }

  function getFieldError(field) {
    if (!field.required) return "";
    if (field.type === "email" && !emailPattern.test(field.value.trim())) return "Please enter a valid email address.";
    if (field.type === "tel" && !egyptianPhonePattern.test(field.value.replace(/[\s()-]/g, ""))) {
      return "Please enter an Egyptian phone number, such as 01X XXX XXXX or 02 XXX XXXX.";
    }
    if (field.type === "number") {
      const count = Number(field.value);
      if (!field.value || !Number.isInteger(count) || count < Number(field.min || 1)) return "Please enter a whole number of at least 1.";
    }
    if (!field.value.trim()) return "Please complete this field.";
    return "";
  }

  const requestedSpace = new URLSearchParams(window.location.search).get("space");
  if (requestedSpace && spaces[requestedSpace]) spaceSelect.value = requestedSpace;
  updateSpacePreview();
  spaceSelect.addEventListener("change", updateSpacePreview);

  accessForm.addEventListener("input", (event) => {
    const field = event.target;
    if (field.matches("input, select, textarea") && field.getAttribute("aria-invalid") === "true") {
      showFieldError(field, getFieldError(field));
    }
  });
  accessForm.addEventListener("change", (event) => {
    const field = event.target;
    if (field === spaceSelect) return;
    if (field.matches("input, select, textarea") && field.getAttribute("aria-invalid") === "true") {
      showFieldError(field, getFieldError(field));
    }
  });

  accessForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const space = spaces[spaceSelect.value];
    const fields = [...accessForm.querySelectorAll("[required]")];
    const errors = fields.map((field) => [field, getFieldError(field)]);
    errors.forEach(([field, message]) => showFieldError(field, message));
    const firstInvalid = errors.find(([, message]) => message)?.[0];
    if (firstInvalid) {
      firstInvalid.focus();
      return;
    }

    checkoutSpace.textContent = space.name;
    checkoutPriceLabel.textContent = space.priceLabel;
    checkoutPrice.textContent = space.price;
    checkoutDetails.replaceChildren();
    accessForm.querySelectorAll("input, select, textarea").forEach((field) => {
      if (field === spaceSelect || !field.value.trim()) return;
      const label = accessForm.querySelector(`label[for="${field.id}"]`)?.textContent.trim() || field.name;
      const value = field.tagName === "SELECT" ? field.selectedOptions[0].textContent : field.value.trim();
      const term = document.createElement("dt");
      const description = document.createElement("dd");
      term.textContent = label;
      description.textContent = value;
      checkoutDetails.append(term, description);
    });
    checkoutStatus.textContent = "";
    demoComplete.disabled = false;
    demoComplete.textContent = "Complete demo checkout";
    checkout.hidden = false;
    checkout.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
  });

  demoComplete.addEventListener("click", () => {
    demoComplete.disabled = true;
    demoComplete.textContent = "Demo complete";
    checkoutStatus.textContent = "Preview only: no payment was processed and no booking was made. Terhab must confirm the final price and availability.";
  });
}
