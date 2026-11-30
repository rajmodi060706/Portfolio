// Wait until the HTML document is fully loaded before running our code
document.addEventListener("DOMContentLoaded", () => {
  const navToggle = document.getElementById("navToggle");
  const primaryNav = document.getElementById("primaryNav");
  const navLinks = document.querySelectorAll(".nav-link");
  const sections = document.querySelectorAll("main section[id]");
  const revealItems = document.querySelectorAll(".reveal");
  const placeholderButtons = document.querySelectorAll(".js-placeholder-link");
  const projectToast = document.getElementById("projectToast");
  const contactForm = document.getElementById("contactForm");
  const formStatus = document.getElementById("formStatus");
  const currentYearEl = document.getElementById("currentYear");

  // 1. Update footer year automatically
  if (currentYearEl) {
    currentYearEl.textContent = new Date().getFullYear();
  }

  // 2. Mobile navigation menu open/close logic
  function closeMobileMenu() {
    if (!navToggle || !primaryNav) return;
    primaryNav.classList.remove("is-open");
    navToggle.classList.remove("is-open");
    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Open navigation menu");
  }

  function toggleMobileMenu() {
    if (!navToggle || !primaryNav) return;
    const isOpen = primaryNav.classList.toggle("is-open");
    navToggle.classList.toggle("is-open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navToggle.setAttribute(
      "aria-label",
      isOpen ? "Close navigation menu" : "Open navigation menu"
    );
  }

  if (navToggle) {
    navToggle.addEventListener("click", toggleMobileMenu);
  }

  // Close the mobile menu when a navigation link is clicked
  navLinks.forEach((link) => {
    link.addEventListener("click", () => {
      closeMobileMenu();
    });
  });

  // Close the mobile menu when pressing Escape or clicking outside
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      closeMobileMenu();
    }
  });

  document.addEventListener("click", (event) => {
    if (!primaryNav || !navToggle) return;
    const clickedInsideNav = primaryNav.contains(event.target);
    const clickedToggle = navToggle.contains(event.target);
    if (primaryNav.classList.contains("is-open") && !clickedInsideNav && !clickedToggle) {
      closeMobileMenu();
    }
  });

  // 3. Highlight the active navigation link as you scroll through sections
  function setActiveNavLink(sectionId) {
    navLinks.forEach((link) => {
      const targetId = link.getAttribute("href")?.replace("#", "");
      link.classList.toggle("is-active", targetId === sectionId);
    });
  }

  if ("IntersectionObserver" in window && sections.length > 0) {
    const sectionObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveNavLink(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => sectionObserver.observe(section));
  }

  // 4. Smooth scroll-reveal animation for cards and headers
  if ("IntersectionObserver" in window && revealItems.length > 0) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );

    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    // Fallback for older browsers: show everything immediately
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  // 5. Friendly feedback for placeholder project and social buttons
  let toastTimeoutId;
  placeholderButtons.forEach((button) => {
    button.addEventListener("click", () => {
      const label = button.dataset.label || "This link";
      const message = `${label} is currently a placeholder. Replace it in index.html when your real link is ready!`;
      const isInContact = Boolean(button.closest("#contact"));

      if (isInContact && formStatus) {
        formStatus.className = "form-status form-status--info";
        formStatus.textContent = message;
        return;
      }

      if (projectToast) {
        projectToast.textContent = message;
        clearTimeout(toastTimeoutId);
        toastTimeoutId = setTimeout(() => {
          projectToast.textContent = "";
        }, 5000);
      }
    });
  });

  // 6. Demo contact form validation (does NOT send emails — no backend connected)
  if (contactForm && formStatus) {
    contactForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const nameInput = document.getElementById("senderName");
      const emailInput = document.getElementById("senderEmail");
      const messageInput = document.getElementById("senderMessage");

      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";
      const message = messageInput ? messageInput.value.trim() : "";

      formStatus.className = "form-status";

      if (!name || !email || !message) {
        formStatus.classList.add("form-status--error");
        formStatus.textContent = "Please fill in your name, email, and message first.";
        return;
      }

      const emailLooksValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailLooksValid) {
        formStatus.classList.add("form-status--error");
        formStatus.textContent = "Please enter a valid email address (for example: name@example.com).";
        return;
      }

      formStatus.classList.add("form-status--info");
      formStatus.textContent =
        "Validation passed! Note: This is a demo preview only — no message was actually sent because no email backend is connected yet.";
      contactForm.reset();
    });
  }
});
