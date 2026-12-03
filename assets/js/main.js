(() => {
  const TARGET_EMAIL = "akshaypimple880502@gmail.com";

  // 1. Dynamic footer year
  const yearEl = document.getElementById("current-year");
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }

  // 2. Scroll progress bar & active section tracking
  const progressBar = document.getElementById("page-progress-bar");
  const sections = Array.from(document.querySelectorAll("main section[id]"));
  const navLinks = Array.from(document.querySelectorAll(".nav-link[data-section]"));
  const sideDots = Array.from(document.querySelectorAll(".side-dot[data-section]"));

  function updateScrollState() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = docHeight > 0 ? Math.min(100, Math.max(0, (scrollTop / docHeight) * 100)) : 0;

    if (progressBar) {
      progressBar.style.width = `${ratio}%`;
    }

    let currentId = sections[0]?.id || "home";
    const triggerLine = scrollTop + window.innerHeight * 0.34;

    for (const section of sections) {
      if (section.offsetTop <= triggerLine) {
        currentId = section.id;
      }
    }

    for (const link of navLinks) {
      link.classList.toggle("active", link.dataset.section === currentId);
    }
    for (const dot of sideDots) {
      dot.classList.toggle("active", dot.dataset.section === currentId);
    }
  }

  window.addEventListener("scroll", updateScrollState, { passive: true });
  window.addEventListener("resize", updateScrollState, { passive: true });
  updateScrollState();

  // 3. Mobile navigation drawer
  const menuBtn = document.getElementById("mobile-menu-btn");
  const closeBtn = document.getElementById("mobile-close-btn");
  const drawer = document.getElementById("mobile-drawer");
  const backdrop = document.getElementById("mobile-backdrop");
  const mobileLinks = Array.from(document.querySelectorAll(".mobile-link"));

  function setDrawerOpen(isOpen) {
    if (!drawer || !backdrop || !menuBtn) return;
    drawer.classList.toggle("open", isOpen);
    backdrop.classList.toggle("open", isOpen);
    drawer.setAttribute("aria-hidden", String(!isOpen));
    backdrop.setAttribute("aria-hidden", String(!isOpen));
    menuBtn.setAttribute("aria-expanded", String(isOpen));
    document.body.style.overflow = isOpen ? "hidden" : "";
  }

  if (menuBtn) {
    menuBtn.addEventListener("click", () => setDrawerOpen(true));
  }
  if (closeBtn) {
    closeBtn.addEventListener("click", () => setDrawerOpen(false));
  }
  if (backdrop) {
    backdrop.addEventListener("click", () => setDrawerOpen(false));
  }
  for (const link of mobileLinks) {
    link.addEventListener("click", () => setDrawerOpen(false));
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      setDrawerOpen(false);
    }
  });

  // 4. Desktop luminous cursor
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const cursorDot = document.querySelector(".cursor-dot");
  const cursorRing = document.querySelector(".cursor-glow-ring");

  if (finePointer && !reducedMotion && cursorDot && cursorRing) {
    let mouseX = -100;
    let mouseY = -100;
    let ringX = -100;
    let ringY = -100;

    function animateCursor() {
      ringX += (mouseX - ringX) * 0.2;
      ringY += (mouseY - ringY) * 0.2;
      cursorDot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;
      cursorRing.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      requestAnimationFrame(animateCursor);
    }

    document.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      document.body.classList.add("cursor-active");
      const interactive = e.target.closest("a, button, input, select, textarea");
      document.body.classList.toggle("cursor-hover", Boolean(interactive));
    });

    document.addEventListener("mousedown", () => document.body.classList.add("cursor-down"));
    document.addEventListener("mouseup", () => document.body.classList.remove("cursor-down"));
    document.addEventListener("mouseleave", () => document.body.classList.remove("cursor-active"));

    requestAnimationFrame(animateCursor);
  }

  // 5. Scroll reveal observer
  const revealEls = Array.from(document.querySelectorAll(".reveal"));
  if ("IntersectionObserver" in window && !reducedMotion) {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.12 }
    );
    for (const el of revealEls) {
      observer.observe(el);
    }
  } else {
    for (const el of revealEls) {
      el.classList.add("is-visible");
    }
  }

  // 6. Focus category filter
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
  const focusCards = Array.from(document.querySelectorAll("#focus-grid .card[data-category]"));

  for (const btn of filterBtns) {
    btn.addEventListener("click", () => {
      const target = btn.dataset.filter;
      for (const b of filterBtns) {
        const active = b === btn;
        b.classList.toggle("active", active);
        b.setAttribute("aria-selected", String(active));
      }
      for (const card of focusCards) {
        const visible = target === "all" || card.dataset.category === target;
        card.setAttribute("data-hidden", String(!visible));
        if (visible) {
          card.classList.add("is-visible");
        }
      }
    });
  }

  // 7. Pre-select contact topic from cards
  const topicSelect = document.getElementById("contact-topic");
  const preselectLinks = Array.from(document.querySelectorAll("[data-preselect]"));
  for (const link of preselectLinks) {
    link.addEventListener("click", () => {
      if (!topicSelect) return;
      const desired = link.dataset.preselect;
      const match = Array.from(topicSelect.options).find((opt) => opt.value === desired);
      if (match) {
        topicSelect.value = desired;
      }
    });
  }

  // 8. Copy email buttons
  const copyBtns = Array.from(document.querySelectorAll("[data-copy-email]"));
  for (const btn of copyBtns) {
    btn.addEventListener("click", async () => {
      const email = btn.dataset.copyEmail || TARGET_EMAIL;
      const originalText = btn.textContent;
      try {
        await navigator.clipboard.writeText(email);
        btn.textContent = "Copied!";
      } catch {
        btn.textContent = TARGET_EMAIL;
      }
      setTimeout(() => {
        btn.textContent = originalText;
      }, 1800);
    });
  }

  // 9. Direct Gmail contact composer
  const form = document.getElementById("gmail-contact-form");
  const statusEl = document.getElementById("form-status");
  const mailtoFallback = document.getElementById("mailto-fallback-link");

  function buildMessageUrls() {
    const name = (document.getElementById("contact-name")?.value || "").trim();
    const email = (document.getElementById("contact-email")?.value || "").trim();
    const topic = (topicSelect?.value || "General Inquiry").trim();
    const msg = (document.getElementById("contact-message")?.value || "").trim();

    const subject = `[Website Inquiry] ${topic}${name ? ` — ${name}` : ""}`;
    const bodyLines = [
      `Hi Akshay,`,
      ``,
      msg || "(Write your message here)",
      ``,
      `---`,
      `From: ${name || "Visitor"}`,
      `Reply-to: ${email || "Not provided"}`,
      `Topic: ${topic}`
    ];
    const body = bodyLines.join("\n");

    const gmailUrl =
      `https://mail.google.com/mail/?view=cm&fs=1` +
      `&to=${encodeURIComponent(TARGET_EMAIL)}` +
      `&su=${encodeURIComponent(subject)}` +
      `&body=${encodeURIComponent(body)}`;

    const mailtoUrl =
      `mailto:${TARGET_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

    return { name, email, msg, gmailUrl, mailtoUrl };
  }

  if (form && statusEl) {
    form.addEventListener("input", () => {
      if (mailtoFallback) {
        mailtoFallback.href = buildMessageUrls().mailtoUrl;
      }
    });

    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const { name, email, msg, gmailUrl, mailtoUrl } = buildMessageUrls();

      if (!name || !email || !msg) {
        statusEl.classList.add("is-error");
        statusEl.textContent = "Please fill in your name, email, and message before opening Gmail.";
        return;
      }

      if (mailtoFallback) {
        mailtoFallback.href = mailtoUrl;
      }

      statusEl.classList.remove("is-error");
      statusEl.textContent = "Opening Gmail compose with your message ready to send…";
      window.open(gmailUrl, "_blank", "noopener,noreferrer");
    });
  }
})();
