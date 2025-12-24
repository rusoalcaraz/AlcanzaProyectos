const COOKIE_KEY = "alcanza_cookie_consent_v1";

function qs(selector, root = document) {
  return root.querySelector(selector);
}

function qsa(selector, root = document) {
  return Array.from(root.querySelectorAll(selector));
}

function safeShowModal(dialog) {
  if (!dialog) return;
  if (typeof dialog.showModal === "function") {
    if (!dialog.open) dialog.showModal();
    return;
  }
  dialog.setAttribute("open", "");
}

function safeCloseModal(dialog) {
  if (!dialog) return;
  if (typeof dialog.close === "function") {
    if (dialog.open) dialog.close();
    return;
  }
  dialog.removeAttribute("open");
}

function initNavbar() {
  const toggle = qs(".nav-toggle");
  const menu = qs("#nav-menu");
  if (!toggle || !menu) return;

  const closeMenu = () => {
    toggle.setAttribute("aria-expanded", "false");
    menu.classList.remove("is-open");
  };

  toggle.addEventListener("click", () => {
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    toggle.setAttribute("aria-expanded", String(!isOpen));
    menu.classList.toggle("is-open", !isOpen);
  });

  qsa(".nav-link", menu).forEach((link) => {
    link.addEventListener("click", () => closeMenu());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") closeMenu();
  });

  document.addEventListener("click", (event) => {
    if (!menu.classList.contains("is-open")) return;
    const target = event.target;
    if (!(target instanceof Node)) return;
    if (toggle.contains(target) || menu.contains(target)) return;
    closeMenu();
  });
}

function initPrivacyModal() {
  const modal = qs("#privacy-modal");
  const openButtons = qsa("[data-open-privacy]");
  const closeButtons = modal ? qsa("[data-close-modal]", modal) : [];

  const close = () => safeCloseModal(modal);
  openButtons.forEach((btn) =>
    btn.addEventListener("click", (event) => {
      if (event && typeof event.preventDefault === "function")
        event.preventDefault();
      safeShowModal(modal);
    })
  );
  closeButtons.forEach((btn) => btn.addEventListener("click", close));
  modal?.addEventListener("click", (event) => {
    if (!(event.target instanceof HTMLElement)) return;
    if (event.target === modal) close();
  });
}

function initCookieModal() {
  const modal = qs("#cookie-modal");
  const acceptBtn = modal ? qs("[data-cookie-accept]", modal) : null;
  const rejectBtn = modal ? qs("[data-cookie-reject]", modal) : null;

  const consent = localStorage.getItem(COOKIE_KEY);
  if (consent === "accepted" || consent === "rejected") return;

  safeShowModal(modal);

  const setConsent = (value) => {
    localStorage.setItem(COOKIE_KEY, value);
    safeCloseModal(modal);
  };

  acceptBtn?.addEventListener("click", () => setConsent("accepted"));
  rejectBtn?.addEventListener("click", () => setConsent("rejected"));
}

function initContactForm() {
  const form = qs("#contact-form");
  const hint = qs("#form-hint");
  if (!form || !(form instanceof HTMLFormElement) || !hint) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();

    const data = new FormData(form);
    const nombre = String(data.get("nombre") || "").trim();
    const correo = String(data.get("correo") || "").trim();
    const mensaje = String(data.get("mensaje") || "").trim();

    if (!nombre || !correo || !mensaje) {
      hint.textContent =
        "Completa los campos para enviar tu mensaje.";
      return;
    }

    hint.textContent =
      "Mensaje listo. Integra un backend o correo para enviarlo.";
    form.reset();
  });
}

initNavbar();
initPrivacyModal();
initCookieModal();
initContactForm();
