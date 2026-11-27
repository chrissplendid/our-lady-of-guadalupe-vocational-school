
/**
 * Our Lady of Guadalupe Vocational School, Obosi
 * Frontend interactions for index.html and styles.css.
 *
 * Note: The contact form is a frontend demonstration only.
 * It validates entries locally and does not send or store data.
 */

(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", () => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    // ---------------------------------------------------------
    // 1. Mobile navigation
    // ---------------------------------------------------------
    const navToggle = document.querySelector(".nav-toggle");
    const primaryNav = document.querySelector("#primary-navigation");
    const navLinks = document.querySelectorAll(
      '#primary-navigation a[href^="#"]'
    );

    const closeNavigation = () => {
      if (!navToggle || !primaryNav) return;

      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open navigation menu");
      primaryNav.classList.remove("is-open");
      document.body.classList.remove("menu-open");
    };

    if (navToggle && primaryNav) {
      navToggle.addEventListener("click", () => {
        const isExpanded =
          navToggle.getAttribute("aria-expanded") === "true";

        navToggle.setAttribute("aria-expanded", String(!isExpanded));
        navToggle.setAttribute(
          "aria-label",
          isExpanded ? "Open navigation menu" : "Close navigation menu"
        );
        primaryNav.classList.toggle("is-open", !isExpanded);
        document.body.classList.toggle("menu-open", !isExpanded);
      });

      navLinks.forEach((link) => {
        link.addEventListener("click", closeNavigation);
      });

      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape") closeNavigation();
      });

      document.addEventListener("click", (event) => {
        const menuIsOpen =
          navToggle.getAttribute("aria-expanded") === "true";

        if (
          menuIsOpen &&
          !primaryNav.contains(event.target) &&
          !navToggle.contains(event.target)
        ) {
          closeNavigation();
        }
      });

      window.addEventListener("resize", () => {
        if (window.innerWidth > 1020) closeNavigation();
      });
    }

    // ---------------------------------------------------------
    // 2. Sticky header, back-to-top button and current year
    // ---------------------------------------------------------
    const siteHeader = document.querySelector("#site-header");
    const backToTop = document.querySelector("#back-to-top");
    const currentYear = document.querySelector("#current-year");

    if (currentYear) {
      currentYear.textContent = new Date().getFullYear();
    }

    const updateScrollUI = () => {
      const scrollPosition = window.scrollY;

      if (siteHeader) {
        siteHeader.classList.toggle("is-scrolled", scrollPosition > 20);
      }

      if (backToTop) {
        backToTop.classList.toggle("is-visible", scrollPosition > 500);
      }
    };

    updateScrollUI();
    window.addEventListener("scroll", updateScrollUI, { passive: true });

    if (backToTop) {
      backToTop.addEventListener("click", () => {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth"
        });
      });
    }

    // ---------------------------------------------------------
    // 3. Active navigation link while scrolling
    // ---------------------------------------------------------
    const sectionLinks = Array.from(
      document.querySelectorAll('.nav-link[href^="#"]')
    );

    const observedSections = sectionLinks
      .map((link) => document.querySelector(link.getAttribute("href")))
      .filter(Boolean);

    if ("IntersectionObserver" in window && observedSections.length) {
      const sectionObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;

            const activeId = `#${entry.target.id}`;

            sectionLinks.forEach((link) => {
              const isActive = link.getAttribute("href") === activeId;

              link.classList.toggle("active", isActive);

              if (isActive) {
                link.setAttribute("aria-current", "location");
              } else {
                link.removeAttribute("aria-current");
              }
            });
          });
        },
        {
          root: null,
          rootMargin: "-30% 0px -60% 0px",
          threshold: 0
        }
      );

      observedSections.forEach((section) =>
        sectionObserver.observe(section)
      );
    }

    // ---------------------------------------------------------
    // 4. Hero image carousel (Swiper)
    // ---------------------------------------------------------
    const heroSwiperElement = document.querySelector(".hero-swiper");

    if (heroSwiperElement && typeof window.Swiper === "function") {
      new Swiper(heroSwiperElement, {
        loop: true,
        effect: "fade",
        fadeEffect: { crossFade: true },
        speed: prefersReducedMotion ? 0 : 1000,
        allowTouchMove: true,

        autoplay: prefersReducedMotion
          ? false
          : {
              delay: 5500,
              disableOnInteraction: false,
              pauseOnMouseEnter: true
            },

        pagination: {
          el: ".hero-pagination",
          clickable: true
        },

        a11y: {
          enabled: true
        }
      });
    }

    // ---------------------------------------------------------
    // 5. Scroll reveal animations (AOS)
    // ---------------------------------------------------------
    if (window.AOS && typeof window.AOS.init === "function") {
      window.AOS.init({
        duration: prefersReducedMotion ? 0 : 750,
        easing: "ease-out-cubic",
        once: true,
        offset: 65,
        disable: prefersReducedMotion
      });
    }

    // ---------------------------------------------------------
    // 6. Gallery category filters
    // ---------------------------------------------------------
    const gallery = document.querySelector("#school-gallery");
    const galleryFilters = document.querySelectorAll(".gallery-filter");

    if (gallery && galleryFilters.length) {
      const galleryItems = Array.from(
        gallery.querySelectorAll(".gallery-item")
      );

      galleryFilters.forEach((filterButton) => {
        filterButton.addEventListener("click", () => {
          const selectedCategory =
            filterButton.dataset.filter || "all";

          galleryFilters.forEach((button) => {
            const isActive = button === filterButton;

            button.classList.toggle("is-active", isActive);
            button.setAttribute("aria-pressed", String(isActive));
          });

          galleryItems.forEach((item) => {
            const matches =
              selectedCategory === "all" ||
              item.dataset.category === selectedCategory;

            item.classList.toggle("is-hidden", !matches);
            item.setAttribute("aria-hidden", String(!matches));
            item.tabIndex = matches ? 0 : -1;
          });
        });
      });
    }

    // ---------------------------------------------------------
    // 7. Accessible gallery lightbox
    // ---------------------------------------------------------
    const lightbox = document.querySelector("#gallery-lightbox");
    const lightboxImage = document.querySelector("#lightbox-image");
    const lightboxCaption = document.querySelector("#lightbox-caption");
    const lightboxClose = document.querySelector(".lightbox__close");
    const lightboxPrevious = document.querySelector(".lightbox__prev");
    const lightboxNext = document.querySelector(".lightbox__next");

    if (
      gallery &&
      lightbox &&
      lightboxImage &&
      lightboxCaption &&
      lightboxClose &&
      lightboxPrevious &&
      lightboxNext
    ) {
      let currentGalleryIndex = 0;
      let previouslyFocusedElement = null;

      const getVisibleGalleryItems = () =>
        Array.from(gallery.querySelectorAll(".gallery-item")).filter(
          (item) => !item.classList.contains("is-hidden")
        );

      const getItemImage = (item) => item.querySelector("img");

      const showGalleryImage = (index) => {
        const visibleItems = getVisibleGalleryItems();

        if (!visibleItems.length) return;

        currentGalleryIndex =
          (index + visibleItems.length) % visibleItems.length;

        const item = visibleItems[currentGalleryIndex];
        const thumbnail = getItemImage(item);
        const fullImage =
          item.dataset.full || (thumbnail && thumbnail.src);

        if (!fullImage) return;

        lightboxImage.src = fullImage;
        lightboxImage.alt = thumbnail ? thumbnail.alt : "";

        lightboxCaption.textContent =
          item.querySelector(".gallery-item__caption")
            ?.textContent.trim() ||
          (thumbnail ? thumbnail.alt : "");

        lightboxPrevious.hidden = visibleItems.length < 2;
        lightboxNext.hidden = visibleItems.length < 2;
      };

      const openLightbox = (item) => {
        const visibleItems = getVisibleGalleryItems();
        const itemIndex = visibleItems.indexOf(item);

        if (itemIndex < 0) return;

        previouslyFocusedElement = document.activeElement;

        showGalleryImage(itemIndex);

        lightbox.classList.add("is-open");
        lightbox.setAttribute("aria-hidden", "false");
        document.body.classList.add("lightbox-open");

        lightboxClose.focus();
      };

      const closeLightbox = () => {
        lightbox.classList.remove("is-open");
        lightbox.setAttribute("aria-hidden", "true");
        document.body.classList.remove("lightbox-open");

        lightboxImage.removeAttribute("src");

        if (
          previouslyFocusedElement &&
          typeof previouslyFocusedElement.focus === "function"
        ) {
          previouslyFocusedElement.focus();
        }
      };

      gallery.addEventListener("click", (event) => {
        const galleryItem = event.target.closest(".gallery-item");

        if (galleryItem && gallery.contains(galleryItem)) {
          openLightbox(galleryItem);
        }
      });

      lightboxClose.addEventListener("click", closeLightbox);

      lightboxPrevious.addEventListener("click", () => {
        showGalleryImage(currentGalleryIndex - 1);
      });

      lightboxNext.addEventListener("click", () => {
        showGalleryImage(currentGalleryIndex + 1);
      });

      lightbox.addEventListener("click", (event) => {
        if (event.target === lightbox) {
          closeLightbox();
        }
      });

      document.addEventListener("keydown", (event) => {
        if (!lightbox.classList.contains("is-open")) return;

        if (event.key === "Escape") {
          closeLightbox();
        } else if (event.key === "ArrowLeft") {
          event.preventDefault();
          showGalleryImage(currentGalleryIndex - 1);
        } else if (event.key === "ArrowRight") {
          event.preventDefault();
          showGalleryImage(currentGalleryIndex + 1);
        } else if (event.key === "Tab") {
          // Keep keyboard focus inside the modal while it is open.
          const focusableElements = [
            lightboxClose,
            lightboxPrevious,
            lightboxNext
          ].filter((element) => !element.hidden);

          const firstElement = focusableElements[0];
          const lastElement =
            focusableElements[focusableElements.length - 1];

          if (
            event.shiftKey &&
            document.activeElement === firstElement
          ) {
            event.preventDefault();
            lastElement.focus();
          } else if (
            !event.shiftKey &&
            document.activeElement === lastElement
          ) {
            event.preventDefault();
            firstElement.focus();
          }
        }
      });
    }

    // ---------------------------------------------------------
    // 8. Frontend-only contact form validation
    // ---------------------------------------------------------
    const contactForm = document.querySelector("#contact-form");
    const formFeedback = document.querySelector("#form-feedback");

    if (contactForm && formFeedback) {
      const fields = Array.from(
        contactForm.querySelectorAll("input, select, textarea")
      );

      const setFieldValidity = (field) => {
        const value = field.value.trim();
        let isValid = value.length > 0;

        if (field.type === "email" && value) {
          isValid = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
        }

        field.classList.toggle("is-invalid", !isValid);
        field.setAttribute("aria-invalid", String(!isValid));

        return isValid;
      };

      fields.forEach((field) => {
        field.addEventListener("input", () => {
          if (field.classList.contains("is-invalid")) {
            setFieldValidity(field);
          }

          formFeedback.textContent = "";
        });

        field.addEventListener("change", () => {
          if (field.classList.contains("is-invalid")) {
            setFieldValidity(field);
          }
        });
      });

      contactForm.addEventListener("submit", (event) => {
        event.preventDefault();

        const validityResults = fields.map(setFieldValidity);

        const firstInvalidField = fields.find(
          (field, index) => !validityResults[index]
        );

        if (firstInvalidField) {
          formFeedback.textContent =
            firstInvalidField.type === "email" &&
            firstInvalidField.value.trim()
              ? "Please enter a valid email address."
              : "Please complete all required fields.";

          firstInvalidField.focus();
          return;
        }

        formFeedback.textContent =
          "Your entries are valid. This demonstration form is not connected to a submission service; please contact the school directly.";

        contactForm.reset();

        fields.forEach((field) => {
          field.classList.remove("is-invalid");
          field.removeAttribute("aria-invalid");
        });
      });
    }

    // ---------------------------------------------------------
    // 9. Smooth in-page navigation fallback
    // ---------------------------------------------------------
    document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
      anchor.addEventListener("click", (event) => {
        const targetId = anchor.getAttribute("href");

        if (!targetId || targetId === "#") return;

        const target = document.querySelector(targetId);

        if (!target) return;

        event.preventDefault();

        target.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
          block: "start"
        });

        // Keep the URL's fragment in sync without causing a second jump.
        if (window.history && window.history.replaceState) {
          window.history.replaceState(null, "", targetId);
        }
      });
    });
  });
})();
