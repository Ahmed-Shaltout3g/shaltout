/**
 * main.js - Al Shaltout Landing Page Logic
 * Vanilla JavaScript for modern animations, theme switching, canvas physics,
 * 3D card tilt, magnetic buttons, accessibility, and form validation.
 */

(function () {
  "use strict";

  // Helpers
  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  /* ==========================================================================
     1. PRELOADER & INITIAL ANIMATION
     ========================================================================== */
  window.addEventListener("load", () => {
    const preloader = $("#preloader");
    if (preloader) {
      preloader.style.opacity = "0";
      setTimeout(() => {
        preloader.style.visibility = "hidden";
        preloader.setAttribute("aria-hidden", "true");
        // Trigger initial reveal animations in viewport
        initScrollReveal();
      }, 600);
    }
  });

  /* ==========================================================================
     2. THEME SWITCHING (DARK / LIGHT)
     ========================================================================== */
  const themeToggleBtn = $("#themeToggle");
  const htmlElement = document.documentElement;

  // Default to dark unless user previously chose light
  const savedTheme = localStorage.getItem("site-theme");

  function setTheme(theme) {
    if (theme === "light") {
      htmlElement.setAttribute("data-theme", "light");
      localStorage.setItem("site-theme", "light");
      if (themeToggleBtn) themeToggleBtn.setAttribute("aria-pressed", "true");
    } else {
      htmlElement.removeAttribute("data-theme");
      localStorage.setItem("site-theme", "dark");
      if (themeToggleBtn) themeToggleBtn.setAttribute("aria-pressed", "false");
    }
  }

  if (savedTheme === "light") {
    setTheme("light");
  } else {
    setTheme("dark");
  }

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener("click", () => {
      const isLight = htmlElement.getAttribute("data-theme") === "light";
      setTheme(isLight ? "dark" : "light");
      showToast(
        isLight ? "تم تفعيل الوضع الليلي 🌙" : "تم تفعيل الوضع النهاري ☀️",
        "success",
      );
    });
  }

  /* ==========================================================================
     3. STICKY NAVBAR & SCROLL PROGRESS INDICATOR
     ========================================================================== */
  const header = $(".site-header");
  const scrollProgress = $("#scrollProgress");
  const backToTopBtn = $("#backToTopBtn");

  window.addEventListener(
    "scroll",
    () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight =
        document.documentElement.scrollHeight -
        document.documentElement.clientHeight;

      // Progress Bar
      if (scrollProgress && scrollHeight > 0) {
        const progressPercent = (scrollTop / scrollHeight) * 100;
        scrollProgress.style.width = `${progressPercent}%`;
      }

      // Sticky Navbar
      if (header) {
        if (scrollTop > 50) {
          header.classList.add("scrolled");
        } else {
          header.classList.remove("scrolled");
        }
      }

      // Back to Top Button
      if (backToTopBtn) {
        if (scrollTop > 500) {
          backToTopBtn.classList.remove("hidden");
        } else {
          backToTopBtn.classList.add("hidden");
        }
      }

      // Update active nav items based on section positions
      updateActiveNavItem();
    },
    { passive: true },
  );

  // Back to Top scroll trigger
  if (backToTopBtn) {
    backToTopBtn.addEventListener("click", () => {
      window.scrollTo({
        top: 0,
        behavior: "smooth",
      });
    });
  }

  /* ==========================================================================
     4. MOBILE NAVIGATION DRAWER
     ========================================================================== */
  const navToggle = $("#navToggle");
  const navLinks = $("#navLinks");
  const navBackdrop = $("#navBackdrop");
  const navItems = $$(".nav-item-link");

  function setNavOpen(isOpen) {
    if (!navLinks || !navToggle) return;

    navLinks.classList.toggle("open", isOpen);
    navToggle.setAttribute("aria-expanded", String(isOpen));
    navBackdrop?.classList.toggle("visible", isOpen);
    navBackdrop?.setAttribute("aria-hidden", String(!isOpen));
    document.body.classList.toggle("nav-open", isOpen);
  }

  if (navToggle && navLinks) {
    navToggle.addEventListener("click", (e) => {
      e.stopPropagation();
      setNavOpen(!navLinks.classList.contains("open"));
    });

    navBackdrop?.addEventListener("click", () => setNavOpen(false));

    navItems.forEach((item) => {
      item.addEventListener("click", () => setNavOpen(false));
    });

    document.addEventListener("click", (e) => {
      if (window.innerWidth > 1200) return;
      const target = e.target;
      if (
        navLinks.classList.contains("open") &&
        !navToggle.contains(target) &&
        !navLinks.contains(target)
      ) {
        setNavOpen(false);
      }
    });

    window.addEventListener("resize", () => {
      if (window.innerWidth > 1200) setNavOpen(false);
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && navLinks.classList.contains("open")) {
        setNavOpen(false);
      }
    });
  }

  function updateActiveNavItem() {
    const sections = $$("section");
    const scrollPosition =
      (window.scrollY || document.documentElement.scrollTop) + 120;

    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      const id = section.getAttribute("id");

      if (scrollPosition >= top && scrollPosition < top + height) {
        navItems.forEach((item) => {
          item.classList.remove("active");
          if (item.getAttribute("href") === `#${id}`) {
            item.classList.add("active");
          }
        });
      }
    });
  }

  /* ==========================================================================
     5. CUSTOM CURSOR GLOW EFFECT
     ========================================================================== */
  const cursorGlow = $("#cursorGlow");
  if (cursorGlow) {
    document.addEventListener(
      "mousemove",
      (e) => {
        // Direct positioning for mouse pointer tracking
        cursorGlow.style.left = `${e.clientX}px`;
        cursorGlow.style.top = `${e.clientY}px`;
      },
      { passive: true },
    );

    // Handle button hovers to slightly swell cursor glow
    const interactiveElements = $$('a, button, [tabindex="0"]');
    interactiveElements.forEach((el) => {
      el.addEventListener("mouseenter", () => {
        cursorGlow.style.width = "400px";
        cursorGlow.style.height = "400px";
      });
      el.addEventListener("mouseleave", () => {
        cursorGlow.style.width = "300px";
        cursorGlow.style.height = "300px";
      });
    });
  }

  /* ==========================================================================
     6. CANVAS FLOATING PARTICLES (HERO BACKGROUND)
     ========================================================================== */
  const canvas = $("#particlesCanvas");
  if (canvas) {
    const ctx = canvas.getContext("2d");
    let width = 0;
    let height = 0;
    let particles = [];

    const dpr = Math.max(1, window.devicePixelRatio || 1);

    function resizeCanvas() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.scale(dpr, dpr);
      initParticles();
    }

    function initParticles() {
      particles = [];
      const particleDensity = Math.min(
        60,
        Math.floor((width * height) / 12000),
      );

      for (let i = 0; i < particleDensity; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          radius: Math.random() * 2.5 + 1.2,
          colorRGB: Math.random() > 0.5 ? "212, 175, 55" : "255, 111, 0", // Gold or Orange
          velocity: {
            x: (Math.random() - 0.5) * 0.45,
            y: (Math.random() - 0.5) * 0.45,
          },
          opacity: Math.random() * 0.5 + 0.15,
        });
      }
    }

    function animateParticles() {
      ctx.clearRect(0, 0, width, height);

      particles.forEach((p) => {
        p.x += p.velocity.x;
        p.y += p.velocity.y;

        // Wrap around boundaries
        if (p.x < 0) p.x = width;
        if (p.x > width) p.x = 0;
        if (p.y < 0) p.y = height;
        if (p.y > height) p.y = 0;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(${p.colorRGB}, ${p.opacity})`;
        ctx.shadowColor = `rgba(${p.colorRGB}, ${p.opacity * 1.5})`;
        ctx.shadowBlur = 4;
        ctx.fill();
      });

      ctx.shadowBlur = 0; // reset shadow for performance
      requestAnimationFrame(animateParticles);
    }

    window.addEventListener("resize", resizeCanvas);
    resizeCanvas();
    animateParticles();
  }

  /* ==========================================================================
     7. HERO ORBIT SYSTEM & MOUSE PARALLAX
     ========================================================================== */
  const logoOrbit = $("#logoOrbit");
  if (logoOrbit) {
    const orbitItems = $$(".orbit-floating-item");

    // Physics variables for elliptic orbit movement
    const orbitPhysics = orbitItems.map((el, i) => {
      const baseSpeed = parseFloat(el.dataset.speed) || 1;
      return {
        element: el,
        angle: i * (360 / orbitItems.length) * (Math.PI / 180),
        angularSpeed: baseSpeed * 0.0035,
        radiusX: 135 + i * 12,
        radiusY: 85 + i * 8,
        driftOffset: Math.random() * 100,
        driftSpeed: 0.001 + Math.random() * 0.0015,
      };
    });

    // Orbit Animation Loop
    function updateOrbitPositions() {
      const now = Date.now();

      orbitPhysics.forEach((item) => {
        // Increment angle
        item.angle += item.angularSpeed;

        // Add subtle anti-gravity drift
        const drift = Math.sin(now * item.driftSpeed + item.driftOffset) * 12;

        // Elliptical coordinate calculations
        const x = Math.cos(item.angle) * item.radiusX;
        const y = Math.sin(item.angle) * item.radiusY + drift;

        // Apply coordinate offset from central logo card
        item.element.style.transform = `translate(${x}px, ${y}px)`;
      });

      requestAnimationFrame(updateOrbitPositions);
    }

    requestAnimationFrame(updateOrbitPositions);

    // Mouse parallax reaction on logoOrbit container
    let px = 0,
      py = 0;
    logoOrbit.addEventListener("mousemove", (e) => {
      const rect = logoOrbit.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      // Calculate mouse vector from center of visual block
      px = ((e.clientX - cx) / rect.width) * 26;
      py = ((e.clientY - cy) / rect.height) * 20;

      logoOrbit.style.transform = `translate(${px}px, ${py}px)`;
    });

    logoOrbit.addEventListener("mouseleave", () => {
      logoOrbit.style.transform = "translate(0px, 0px)";
    });
  }

  /* ==========================================================================
     8. BRANDS DYNAMIC ORBIT (ANTIGRAVITY EFFECT)
     ========================================================================== */
  const brandsContainer = $("#brandsOrbitContainer");
  if (brandsContainer) {
    const brandCards = $$(".brand-floating-card");

    const brandPhysics = brandCards.map((el, i) => {
      const total = brandCards.length;
      const initialAngle = (i / total) * 2 * Math.PI;

      return {
        element: el,
        angle: initialAngle,
        angularSpeed: 0.0015 + Math.random() * 0.001,
        radiusX: 280,
        radiusY: 100,
        driftY: 0,
        driftOffset: i * 1.5,
        targetX: 0,
        targetY: 0,
        currentX: 0,
        currentY: 0,
      };
    });

    let lastTime = Date.now();
    let mouseX = 0,
      mouseY = 0;
    let isMouseIn = false;

    // Track mouse coordinates on container to apply vector shifting
    brandsContainer.addEventListener("mousemove", (e) => {
      const rect = brandsContainer.getBoundingClientRect();
      mouseX = e.clientX - (rect.left + rect.width / 2);
      mouseY = e.clientY - (rect.top + rect.height / 2);
      isMouseIn = true;
    });

    brandsContainer.addEventListener("mouseleave", () => {
      isMouseIn = false;
    });

    function loopBrandsOrbit() {
      const now = Date.now();
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      brandPhysics.forEach((card) => {
        // Orbit tick
        card.angle += card.angularSpeed;

        // Anti-gravity slow sinusoidal float
        const driftAmount = Math.sin(now * 0.0015 + card.driftOffset) * 12;

        // Base orbit position
        let baseEndX = Math.cos(card.angle) * card.radiusX;
        let baseEndY = Math.sin(card.angle) * card.radiusY + driftAmount;

        // Mouse reaction coordinates
        if (isMouseIn) {
          // Calculate distance vector to mouse
          const dx = mouseX - baseEndX;
          const dy = mouseY - baseEndY;
          const dist = Math.sqrt(dx * dx + dy * dy);

          if (dist < 180) {
            // Apply pushes away from cursor (magnetic push)
            const pushFactor = ((180 - dist) / 180) * 25;
            baseEndX -= (dx / dist) * pushFactor;
            baseEndY -= (dy / dist) * pushFactor;
          }
        }

        // Ease/smooth movements towards calculated targets
        card.targetX = baseEndX;
        card.targetY = baseEndY;

        card.currentX += (card.targetX - card.currentX) * 0.08;
        card.currentY += (card.targetY - card.currentY) * 0.08;

        card.element.style.transform = `translate(${card.currentX}px, ${card.currentY}px)`;
      });

      requestAnimationFrame(loopBrandsOrbit);
    }

    requestAnimationFrame(loopBrandsOrbit);

    // Keyboard accessibility for Brand Cards
    brandCards.forEach((card) => {
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          const brandName = card.dataset.brand;
          showToast(
            `لقد اخترت وكالة: ${brandName} — نوفر منتجاتها المعتمدة بالكامل.`,
            "success",
          );
        }
      });
    });
  }

  /* ==========================================================================
     9. 3D TILT EFFECT FOR PRODUCT CARDS
     ========================================================================== */
  const tiltCards = $$(".product-category-card");
  tiltCards.forEach((card) => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();

      // Get pointer percentage coordinates from center of card
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const px = (e.clientX - cx) / (rect.width / 2); // Ranges -1 to 1
      const py = (e.clientY - cy) / (rect.height / 2); // Ranges -1 to 1

      // Calculate rotation angles (Max 12 degrees)
      const rotateY = px * 12;
      const rotateX = -py * 12;

      card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform =
        "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)";
    });

    // Open product popup on click
    card.addEventListener("click", () => {
      openProductPopup(card);
    });
  });

  /* ==========================================================================
     10. MAGNETIC BUTTONS SYSTEM
     ========================================================================== */
  const magneticBtns = $$(".magnetic-btn");
  magneticBtns.forEach((btn) => {
    btn.addEventListener("mousemove", (e) => {
      const rect = btn.getBoundingClientRect();

      // Calculate cursor coordinates relative to button center
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;

      const dx = (e.clientX - cx) * 0.35;
      const dy = (e.clientY - cy) * 0.35;

      btn.style.transform = `translate(${dx}px, ${dy}px) scale(1.03)`;
      const icon = btn.querySelector(".btn-icon");
      if (icon) {
        icon.style.transform = `translate(${dx * 0.35}px, ${dy * 0.35}px)`;
      }
    });

    btn.addEventListener("mouseleave", () => {
      btn.style.transform = "translate(0px, 0px) scale(1)";
      const icon = btn.querySelector(".btn-icon");
      if (icon) {
        icon.style.transform = "translate(0px, 0px)";
      }
    });
  });

  /* ==========================================================================
     11. SCROLL REVEAL (INTERSECTION OBSERVER)
     ========================================================================== */
  function initScrollReveal() {
    const revealElements = $$(".reveal");

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target); // Trigger once
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: "0px 0px -50px 0px", // Trigger slightly before it fully shows
      },
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* ==========================================================================
     12. STATS COUNT-UP ANIMATION
     ========================================================================== */
  const statNumbers = $$(".stat-number");
  if (statNumbers.length) {
    const statsObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const targetNum = parseInt(entry.target.dataset.count) || 0;
            runStatsAnimation(entry.target, targetNum);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );

    statNumbers.forEach((num) => statsObserver.observe(num));
  }

  function runStatsAnimation(element, target) {
    let start = 0;
    const duration = 2000; // 2 seconds
    const startTime = performance.now();

    function step(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      // Cubic easeOut for smooth finish
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const val = Math.floor(easeProgress * target);

      element.textContent = val.toLocaleString("ar-EG");

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        element.textContent = target.toLocaleString("ar-EG");
      }
    }
    requestAnimationFrame(step);
  }

  /* ==========================================================================
     13. TESTIMONIALS SLIDER CAROUSEL
     ========================================================================== */
  const testimonialsTrack = $("#testimonialsTrack");
  const prevBtn = $(".prev-btn");
  const nextBtn = $(".next-btn");

  if (testimonialsTrack) {
    const slides = $$(".testimonial-slide-card");
    let currentIndex = 0;
    const totalSlides = slides.length;
    let autoRotateTimer;

    function goToSlide(index) {
      // Bounds checks
      if (index < 0) {
        currentIndex = totalSlides - 1;
      } else if (index >= totalSlides) {
        currentIndex = 0;
      } else {
        currentIndex = index;
      }

      // Shift track in translation
      testimonialsTrack.style.transform = `translateX(${currentIndex * 100}%)`;
    }

    function startAutoRotate() {
      autoRotateTimer = setInterval(() => {
        goToSlide(currentIndex + 1);
      }, 6000);
    }

    function stopAutoRotate() {
      clearInterval(autoRotateTimer);
    }

    // Nav Listeners
    if (prevBtn && nextBtn) {
      prevBtn.addEventListener("click", () => {
        stopAutoRotate();
        goToSlide(currentIndex - 1);
        startAutoRotate();
      });

      nextBtn.addEventListener("click", () => {
        stopAutoRotate();
        goToSlide(currentIndex + 1);
        startAutoRotate();
      });
    }

    // Keyboard navigation (Arrow keys when testimonials section focused or visible)
    const testimonialsSection = $("#testimonials");
    if (testimonialsSection) {
      document.addEventListener("keydown", (e) => {
        const rect = testimonialsSection.getBoundingClientRect();
        const inViewport = rect.top < window.innerHeight && rect.bottom >= 0;

        if (inViewport) {
          if (e.key === "ArrowRight") {
            stopAutoRotate();
            goToSlide(currentIndex - 1);
            startAutoRotate();
          } else if (e.key === "ArrowLeft") {
            stopAutoRotate();
            goToSlide(currentIndex + 1);
            startAutoRotate();
          }
        }
      });
    }

    // Hover stops auto rotate
    testimonialsTrack.addEventListener("mouseenter", stopAutoRotate);
    testimonialsTrack.addEventListener("mouseleave", startAutoRotate);

    // Initial setup
    goToSlide(0);
    startAutoRotate();
  }

  /* ==========================================================================
     14. ACCESSIBLE SEARCH MODAL (Ctrl+K / Cmd+K)
     ========================================================================== */
  const searchModal = $("#searchModal");
  const searchOpenBtn = $("#searchOpen");
  const searchCloseBtn = $("#searchCloseBtn");
  const searchInput = $("#searchModalInput");
  const searchResults = $("#searchModalResults");

  let previousFocusedElement = null;

  // Search local database
  const searchDatabase = [
    {
      name: "دهانات داخلية",
      href: "#products",
      keywords: "فينوماستيك جوتن قطيفة بلاستيك معجون كابسي",
    },
    {
      name: "دهانات خارجية",
      href: "#products",
      keywords: "جوتشيلد جوتن خارجي رطوبة شمس جي ال سي",
    },
    {
      name: "أدوات الدهان",
      href: "#products",
      keywords: "فرشاة رول دهانات صنفرة معجون سكينة",
    },
    {
      name: "حدايد وأقفال",
      href: "#products",
      keywords: "أقفال كوالين كومكس زاوية ألومنيوم مفكات مطرقة",
    },
    {
      name: "مسامير وبراغي",
      href: "#products",
      keywords: "مسمار سن صاج فيشر خوابير براغي مجلفن",
    },
    {
      name: "مفصلات أبواب",
      href: "#products",
      keywords: "مفصلة نحاس مطبخ هيدروليك شباك",
    },
    {
      name: "أدوات كهرباء",
      href: "#products",
      keywords: "لمبات فينوس ليد قواطع شنايدر خراطيم شريط لحام",
    },
    {
      name: "كابلات وأسلاك",
      href: "#products",
      keywords: "أسلاك السويدي كابل نحاس معزول دش تليفون",
    },
    {
      name: "مفاتيح كهربائية",
      href: "#products",
      keywords: "سانشي برايز شاسيه وشوش إنارة تكييف",
    },
    {
      name: "الأخشاب",
      href: "#products",
      keywords: "خشب موسكي أبلاكاش كونتر MDF أرو زان طبيعي",
    },
    {
      name: "مصطفى شلتوت",
      href: "#contact",
      keywords: "مبيعات تليفون اتصال دعم فني إدارة",
    },
    {
      name: "أحمد شلتوت",
      href: "#contact",
      keywords: "مبيعات تليفون استشارة دهانات",
    },
    {
      name: "محمود شلتوت",
      href: "#contact",
      keywords: "مبيعات تليفون كابلات حدايد",
    },
  ];

  function openSearchModal() {
    if (!searchModal) return;
    setNavOpen(false);
    previousFocusedElement = document.activeElement;
    searchModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");
    if (searchInput) {
      searchInput.value = "";
      setTimeout(() => searchInput.focus(), 150);
    }
    searchResults.innerHTML =
      '<div style="color:var(--text-muted);text-align:center;padding:12px;">ابدأ بالكتابة للبحث في الأقسام والمنتجات...</div>';

    document.addEventListener("keydown", trapFocusListener);
  }

  function closeSearchModal() {
    if (!searchModal) return;
    searchModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    document.removeEventListener("keydown", trapFocusListener);
    if (previousFocusedElement) {
      previousFocusedElement.focus();
    }
  }

  // Focus trap implementation
  function trapFocusListener(e) {
    if (e.key !== "Tab") return;

    const focusableSelector = "input, button, a[href]";
    const focusables = Array.from(
      searchModal.querySelectorAll(focusableSelector),
    );
    const firstFocusable = focusables[0];
    const lastFocusable = focusables[focusables.length - 1];

    if (e.shiftKey) {
      // Shift+Tab
      if (document.activeElement === firstFocusable) {
        e.preventDefault();
        lastFocusable.focus();
      }
    } else {
      // Tab
      if (document.activeElement === lastFocusable) {
        e.preventDefault();
        firstFocusable.focus();
      }
    }
  }

  // Keyboard shortcut listener Ctrl+K or Cmd+K
  document.addEventListener("keydown", (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
      e.preventDefault();
      openSearchModal();
    }
    if (e.key === "Escape") {
      closeSearchModal();
    }
  });

  // Event Listeners
  if (searchOpenBtn) searchOpenBtn.addEventListener("click", openSearchModal);
  if (searchCloseBtn)
    searchCloseBtn.addEventListener("click", closeSearchModal);

  // Close modal when clicking backdrop
  searchModal?.addEventListener("click", (e) => {
    if (e.target.dataset.close === "true") {
      closeSearchModal();
    }
  });

  // Live filtering search
  if (searchInput && searchResults) {
    searchInput.addEventListener("input", () => {
      const query = searchInput.value.trim().toLowerCase();
      if (!query) {
        searchResults.innerHTML =
          '<div style="color:var(--text-muted);text-align:center;padding:12px;">ابدأ بالكتابة للبحث في الأقسام والمنتجات...</div>';
        return;
      }

      const filtered = searchDatabase.filter((item) => {
        return (
          item.name.toLowerCase().includes(query) ||
          item.keywords.includes(query)
        );
      });

      if (filtered.length === 0) {
        searchResults.innerHTML =
          '<div style="color:var(--text-muted);text-align:center;padding:12px;">عذرًا، لم نعثر على نتائج مطابقة لـ "' +
          query +
          '"</div>';
      } else {
        searchResults.innerHTML = filtered
          .map((item) => {
            return `<a href="${item.href}" class="search-result-pill">${item.name}</a>`;
          })
          .join("");

        // Close modal and scroll smoothly when clicking a result
        $$(".search-result-pill").forEach((link) => {
          link.addEventListener("click", () => {
            closeSearchModal();
          });
        });
      }
    });
  }

  /* ==========================================================================
     15. TOAST NOTIFICATION UTILITY
     ========================================================================== */
  const toastBox = $("#toastNotificationBox");

  function showToast(message, type = "success") {
    if (!toastBox) return;

    const toast = document.createElement("div");
    toast.className = `toast-message ${type}`;

    let icon = "📢";
    if (type === "success") icon = "✅";
    if (type === "error") icon = "❌";

    toast.innerHTML = `<span>${icon}</span> <span>${message}</span>`;
    toastBox.appendChild(toast);

    // Auto-remove toast after 3.5 seconds
    setTimeout(() => {
      toast.style.opacity = "0";
      toast.style.transform = "translateY(20px)";
      toast.style.transition = "opacity 0.4s ease, transform 0.4s ease";
      setTimeout(() => {
        toast.remove();
      }, 400);
    }, 3500);
  }

  /* ==========================================================================
     16. CONTACT FORM — FormSubmit native POST (reliable email delivery)
     ========================================================================== */
  const contactForm = $("#contactForm");
  if (contactForm) {
    const nameInput = $("#name");
    const phoneInput = $("#phone");
    const messageInput = $("#message");
    const honeyInput = contactForm.querySelector('[name="_honey"]');
    const formSubject = $("#formSubject");
    const formNext = $("#formNext");

    if (new URLSearchParams(window.location.search).get("sent") === "1") {
      showToast(
        "تم إرسال رسالتك بنجاح! سيتصل بك المهندس المختص قريبًا جداً. 👍",
        "success",
      );
      history.replaceState(null, "", `${window.location.pathname}#contact`);
    }

    contactForm.addEventListener("submit", (e) => {
      if (honeyInput?.value) {
        e.preventDefault();
        return;
      }

      let isValid = true;

      if (!nameInput.value.trim()) {
        nameInput.parentElement.classList.add("invalid-error");
        isValid = false;
      } else {
        nameInput.parentElement.classList.remove("invalid-error");
      }

      const egyptianPhoneRegex = /^01[0125][0-9]{8}$/;
      const rawPhone = phoneInput.value.trim();

      if (!rawPhone || !egyptianPhoneRegex.test(rawPhone)) {
        phoneInput.parentElement.classList.add("invalid-error");
        isValid = false;
      } else {
        phoneInput.parentElement.classList.remove("invalid-error");
      }

      if (!messageInput.value.trim()) {
        messageInput.parentElement.classList.add("invalid-error");
        isValid = false;
      } else {
        messageInput.parentElement.classList.remove("invalid-error");
      }

      if (!isValid) {
        e.preventDefault();
        showToast(
          "يرجى تصحيح الأخطاء الحمراء في النموذج وإدخال الحقول المطلوبة.",
          "error",
        );
        return;
      }

      const customerName = nameInput.value.trim();
      const returnUrl = `${window.location.origin}${window.location.pathname}?sent=1#contact`;

      if (formSubject) {
        formSubject.value = `استفسار جديد من ${customerName} — موقع آل شلتوت`;
      }
      if (formNext) {
        formNext.value = returnUrl;
      }

      showToast("جاري إرسال رسالتك...", "success");
    });

    // Real-time input clearing validation
    nameInput?.addEventListener("input", () => {
      if (nameInput.value.trim())
        nameInput.parentElement.classList.remove("invalid-error");
    });
    phoneInput?.addEventListener("input", () => {
      const egyptianPhoneRegex = /^01[0125][0-9]{8}$/;
      if (egyptianPhoneRegex.test(phoneInput.value.trim()))
        phoneInput.parentElement.classList.remove("invalid-error");
    });
    messageInput?.addEventListener("input", () => {
      if (messageInput.value.trim())
        messageInput.parentElement.classList.remove("invalid-error");
    });
  }

  /* ==========================================================================
     17. PRODUCT POPUP MODAL SYSTEM
     ========================================================================== */
  const productPopupModal = $("#productPopupModal");
  const productPopupClose = $("#productPopupClose");
  const popupIcon = $("#popupIcon");
  const popupTitle = $("#popupTitle");
  const popupDesc = $("#popupDesc");
  const popupCount = $("#popupCount");
  const popupItems = $("#popupItems");
  let previousProductFocus = null;
  let productsCatalog = window.PRODUCTS_CATALOG || {};

  async function loadProductsCatalog() {
    if (Object.keys(productsCatalog).length) return;

    try {
      const response = await fetch("js/products-data.json");
      if (response.ok) {
        productsCatalog = await response.json();
      }
    } catch (error) {
      console.warn("Could not load products catalog:", error);
    }
  }

  loadProductsCatalog();

  function getProductsForCategory(categoryKey, card) {
    const catalogProducts = productsCatalog[categoryKey];
    if (Array.isArray(catalogProducts) && catalogProducts.length) {
      return catalogProducts;
    }

    return Array.from(card.querySelectorAll(".category-sub-list li"), (item) =>
      item.textContent.trim(),
    );
  }

  function openProductPopup(card) {
    if (!productPopupModal) return;

    setNavOpen(false);
    previousProductFocus = document.activeElement;

    const icon =
      card.querySelector(".category-icon-header")?.textContent || "📦";
    const title = card.querySelector(".category-title")?.textContent || "";
    const desc = card.querySelector(".category-summary")?.textContent || "";
    const categoryKey = card.dataset.category || "";
    const productNames = getProductsForCategory(categoryKey, card);

    if (popupIcon) popupIcon.textContent = icon;
    if (popupTitle) popupTitle.textContent = title;
    if (popupDesc) popupDesc.textContent = desc;

    if (popupCount) {
      popupCount.textContent = productNames.length
        ? `${productNames.length} منتج متوفر في هذه الفئة`
        : "لا توجد منتجات في هذه الفئة حالياً";
    }

    if (popupItems) {
      popupItems.innerHTML = "";

      if (!productNames.length) {
        const emptyState = document.createElement("p");
        emptyState.className = "product-popup-empty";
        emptyState.textContent = "تواصل معنا للاستفسار عن المنتجات المتاحة.";
        popupItems.appendChild(emptyState);
      } else {
        productNames.forEach((name) => {
          const tag = document.createElement("span");
          tag.className = "product-popup-item-tag";
          tag.textContent = name;
          popupItems.appendChild(tag);
        });
      }
    }

    const popupBody = productPopupModal.querySelector(".product-popup-body");
    if (popupBody) popupBody.scrollTop = 0;

    productPopupModal.setAttribute("aria-hidden", "false");
    document.body.classList.add("modal-open");

    setTimeout(() => {
      if (productPopupClose) productPopupClose.focus();
    }, 200);

    document.addEventListener("keydown", productPopupEscListener);
  }

  function closeProductPopup() {
    if (!productPopupModal) return;

    productPopupModal.setAttribute("aria-hidden", "true");
    document.body.classList.remove("modal-open");
    document.removeEventListener("keydown", productPopupEscListener);

    if (previousProductFocus) {
      previousProductFocus.focus();
    }
  }

  function productPopupEscListener(e) {
    if (e.key === "Escape") {
      closeProductPopup();
    }
  }

  // Close button click
  if (productPopupClose) {
    productPopupClose.addEventListener("click", closeProductPopup);
  }

  // Backdrop click
  productPopupModal?.addEventListener("click", (e) => {
    if (e.target.dataset.closePopup === "true") {
      closeProductPopup();
    }
  });

  /* ==========================================================================
     18. COPYRIGHT YEAR UPDATE
     ========================================================================== */
  const copyrightYear = $("#copyrightYear");
  if (copyrightYear) {
    copyrightYear.textContent = new Date().getFullYear();
  }
})();
