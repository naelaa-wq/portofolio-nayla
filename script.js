// Base script for Nayla Rahma Personal Portfolio

document.addEventListener("DOMContentLoaded", () => {
  const siteHeader = document.getElementById("site-header");
  const navbarToggle = document.getElementById("navbar-toggle");
  const navbarMenu = document.getElementById("navbar-menu");
  const navbarBrand = document.querySelector(".navbar-brand");
  const navLinks = Array.from(document.querySelectorAll(".navbar-link"));
  const heroNavButtons = Array.from(document.querySelectorAll(".hero-nav-btn"));
  const heroPhotoFrame = document.getElementById("hero-photo-frame");
  const heroPhoto = document.getElementById("hero-photo");
  const pesanForm = document.getElementById("pesan-form");
  const senderNameInput = document.getElementById("sender-name");
  const subjectInput = document.getElementById("message-subject");
  const messageInput = document.getElementById("message-body");
  const pesanFeedback = document.getElementById("pesan-feedback");

  if (!siteHeader || !navbarToggle || !navbarMenu) return;

  const setActiveLink = (targetId) => {
    navLinks.forEach((link) => {
      const isMatch = link.getAttribute("href") === `#${targetId}`;
      link.classList.toggle("is-active", isMatch);
      if (isMatch) {
        link.setAttribute("aria-current", "page");
      } else {
        link.removeAttribute("aria-current");
      }
    });
  };

  const toggleMobileMenu = (shouldOpen) => {
    const isOpen =
      typeof shouldOpen === "boolean"
        ? shouldOpen
        : !navbarMenu.classList.contains("is-open");

    navbarMenu.classList.toggle("is-open", isOpen);
    navbarToggle.classList.toggle("is-open", isOpen);
    navbarToggle.setAttribute("aria-expanded", String(isOpen));
    navbarToggle.setAttribute(
      "aria-label",
      isOpen ? "Tutup menu navigasi" : "Buka menu navigasi"
    );
  };

  const scrollToTarget = (targetId) => {
    const targetElement = document.getElementById(targetId);
    if (!targetElement) return;

    const headerOffset = siteHeader.offsetHeight + 16;
    const elementTop =
      targetElement.getBoundingClientRect().top + window.scrollY;
    const destination = Math.max(0, elementTop - headerOffset);
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    window.scrollTo({
      top: destination,
      behavior: reduceMotion ? "auto" : "smooth",
    });
  };

  const handleAnchorClick = (element) => {
    element.addEventListener("click", (event) => {
      const href = element.getAttribute("href");
      if (!href || !href.startsWith("#")) return;

      const targetId = href.slice(1);
      event.preventDefault();
      setActiveLink(targetId);
      scrollToTarget(targetId);
      toggleMobileMenu(false);

      if (window.location.hash !== href) {
        history.replaceState(null, "", href);
      }
    });
  };

  navbarToggle.addEventListener("click", () => {
    toggleMobileMenu();
  });

  navLinks.forEach(handleAnchorClick);
  heroNavButtons.forEach(handleAnchorClick);

  if (navbarBrand) {
    handleAnchorClick(navbarBrand);
  }

  // Handle profile photo availability gracefully with aesthetic placeholder fallback
  if (heroPhotoFrame && heroPhoto) {
    const showPhoto = () => {
      heroPhotoFrame.classList.remove("is-fallback");
      heroPhotoFrame.classList.add("has-photo");
    };

    const showFallback = () => {
      heroPhotoFrame.classList.remove("has-photo");
      heroPhotoFrame.classList.add("is-fallback");
    };

    if (heroPhoto.complete) {
      if (heroPhoto.naturalWidth > 0) {
        showPhoto();
      } else {
        showFallback();
      }
    } else {
      heroPhoto.addEventListener("load", () => {
        if (heroPhoto.naturalWidth > 0) {
          showPhoto();
        } else {
          showFallback();
        }
      });
      heroPhoto.addEventListener("error", showFallback);
    }
  }

  document.addEventListener("click", (event) => {
    if (
      navbarMenu.classList.contains("is-open") &&
      !siteHeader.contains(event.target)
    ) {
      toggleMobileMenu(false);
    }
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navbarMenu.classList.contains("is-open")) {
      toggleMobileMenu(false);
      navbarToggle.focus();
    }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 768 && navbarMenu.classList.contains("is-open")) {
      toggleMobileMenu(false);
    }
  });

  const handleScroll = () => {
    siteHeader.classList.toggle("is-scrolled", window.scrollY > 10);

    // Update active link automatically once full sections have height
    const scrollPos = window.scrollY + siteHeader.offsetHeight + 32;
    let currentSectionId = null;

    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (!href || !href.startsWith("#")) return;
      const section = document.getElementById(href.slice(1));
      if (!section || section.offsetHeight === 0) return;

      const top = section.offsetTop;
      const bottom = top + section.offsetHeight;
      if (scrollPos >= top && scrollPos < bottom) {
        currentSectionId = section.id;
      }
    });

    if (currentSectionId) {
      setActiveLink(currentSectionId);
    }
  };

  window.addEventListener("scroll", handleScroll, { passive: true });
  handleScroll();

  // Message Form (#pesan) -> Validation & WhatsApp Redirect
  if (
    pesanForm &&
    senderNameInput &&
    subjectInput &&
    messageInput &&
    pesanFeedback
  ) {
    const formFields = [
      { input: senderNameInput, label: "Your Name" },
      { input: subjectInput, label: "Subject" },
      { input: messageInput, label: "Your Message" },
    ];

    const showFeedback = (type, messageText, linkUrl) => {
      pesanFeedback.hidden = false;
      pesanFeedback.className = `form-feedback form-feedback--${type}`;
      pesanFeedback.setAttribute("role", type === "error" ? "alert" : "status");
      pesanFeedback.textContent = messageText;

      if (linkUrl) {
        const lineBreak = document.createElement("br");
        const directLink = document.createElement("a");
        directLink.href = linkUrl;
        directLink.target = "_blank";
        directLink.rel = "noopener noreferrer";
        directLink.className = "form-feedback-link";
        directLink.textContent = "Buka WhatsApp secara langsung";
        pesanFeedback.appendChild(lineBreak);
        pesanFeedback.appendChild(directLink);
      }
    };

    formFields.forEach(({ input }) => {
      input.addEventListener("input", () => {
        if (input.classList.contains("is-invalid") && input.value.trim() !== "") {
          input.classList.remove("is-invalid");
        }
      });
    });

    pesanForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const missingFields = [];
      let firstEmptyInput = null;

      formFields.forEach(({ input, label }) => {
        const isEmpty = input.value.trim() === "";
        input.classList.toggle("is-invalid", isEmpty);
        if (isEmpty) {
          missingFields.push(label);
          if (!firstEmptyInput) {
            firstEmptyInput = input;
          }
        }
      });

      if (missingFields.length > 0) {
        showFeedback(
          "error",
          `Mohon lengkapi kolom yang wajib diisi terlebih dahulu: ${missingFields.join(", ")}.`
        );
        if (firstEmptyInput) {
          firstEmptyInput.focus();
        }
        return;
      }

      const senderName = senderNameInput.value.trim();
      const subject = subjectInput.value.trim();
      const messageBody = messageInput.value.trim();

      const formattedMessage = [
        "Hello Nayla Rahma!",
        "",
        `Name: ${senderName}`,
        `Subject: ${subject}`,
        `Message: ${messageBody}`,
      ].join("\n");

      const encodedMessage = encodeURIComponent(formattedMessage);

      // GANTI DENGAN NOMOR WHATSAPP NAYLA TANPA TANDA + (contoh: "6281234567890")
      const WHATSAPP_NUMBER_PLACEHOLDER = "6283865885057";
      const whatsappUrl = `https://wa.me/6283865885057?s=p`;

      showFeedback(
        "success",
        "Pesan berhasil disiapkan! Kamu akan diarahkan ke WhatsApp untuk mengirim pesanmu.",
        whatsappUrl
      );

      window.open(whatsappUrl, "_blank", "noopener,noreferrer");
    });
  }
});
