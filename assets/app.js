(() => {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.querySelector(".primary-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", () => {
      const open = toggle.getAttribute("aria-expanded") !== "true";
      toggle.setAttribute("aria-expanded", String(open));
      nav.classList.toggle("open", open);
    });
    nav.addEventListener("click", event => {
      if (event.target.closest("a")) {
        toggle.setAttribute("aria-expanded", "false");
        nav.classList.remove("open");
      }
    });
  }

  const year = document.getElementById("year");
  if (year) year.textContent = String(new Date().getFullYear());

  // Integration boundary: replace these local anchors with SmartHub-provided
  // sign-in URLs only after the trusted authentication contract is confirmed.
  // Never put privileged credentials or authorization logic in this frontend.
  document.querySelectorAll("[data-signin-link]").forEach(link => {
    link.addEventListener("click", event => {
      event.preventDefault();
      const notice = document.getElementById("central-notice");
      if (notice) notice.remove();
      const message = document.createElement("p");
      message.id = "central-notice";
      message.className = "integration-note";
      message.setAttribute("role", "status");
      message.textContent = "SmartHub sign-in will be connected here. Authentication is not enabled in this initial frontend.";
      link.closest("section, header")?.append(message);
    });
  });
})();