(() => {
  const canvas = document.getElementById("code-bg");
  if (!canvas) return;

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const tokens = [
    "<html>",
    "<?php",
    "const tool = () =>",
    "class Builder",
    "wp_query()",
    "MicroSaaS",
    "SEO",
    "REST API",
    "Java OOP",
    "{ }",
    "</>",
    "async fetch()"
  ];

  let width = 0;
  let height = 0;
  let dpr = 1;
  let nodes = [];
  let rafId = null;
  const pointer = { x: -9999, y: -9999 };

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initNodes();
  }

  function initNodes() {
    const count = width < 768 ? 16 : 28;
    nodes = Array.from({ length: count }, (_, idx) => {
      const isToken = idx % 2 === 0;
      return {
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        radius: isToken ? 1.8 : 2.2,
        text: isToken ? tokens[idx % tokens.length] : "",
        accent: idx % 5 === 0 ? "red" : "blue",
        alpha: 0.14 + Math.random() * 0.16
      };
    });
  }

  function drawFrame() {
    ctx.clearRect(0, 0, width, height);

    for (let i = 0; i < nodes.length; i++) {
      const n = nodes[i];

      if (!prefersReducedMotion) {
        n.x += n.vx;
        n.y += n.vy;

        if (n.x < -60) n.x = width + 60;
        if (n.x > width + 60) n.x = -60;
        if (n.y < -40) n.y = height + 40;
        if (n.y > height + 40) n.y = -40;
      }

      const dxMouse = pointer.x - n.x;
      const dyMouse = pointer.y - n.y;
      const distMouse = Math.hypot(dxMouse, dyMouse);

      if (distMouse < 190) {
        const strength = (1 - distMouse / 190) * 0.22;
        ctx.beginPath();
        ctx.moveTo(n.x, n.y);
        ctx.lineTo(pointer.x, pointer.y);
        ctx.strokeStyle =
          n.accent === "red"
            ? `rgba(248, 113, 113, ${strength})`
            : `rgba(96, 165, 250, ${strength})`;
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      for (let j = i + 1; j < nodes.length; j++) {
        const m = nodes[j];
        const dist = Math.hypot(n.x - m.x, n.y - m.y);
        if (dist < 145) {
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(m.x, m.y);
          ctx.strokeStyle = `rgba(148, 163, 184, ${(1 - dist / 145) * 0.08})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      ctx.beginPath();
      ctx.arc(n.x, n.y, n.radius, 0, Math.PI * 2);
      ctx.fillStyle =
        n.accent === "red"
          ? `rgba(248, 113, 113, ${n.alpha + 0.12})`
          : `rgba(96, 165, 250, ${n.alpha + 0.12})`;
      ctx.fill();

      if (n.text) {
        ctx.font = '500 11px "JetBrains Mono", monospace';
        ctx.fillStyle =
          n.accent === "red"
            ? `rgba(248, 113, 113, ${n.alpha})`
            : `rgba(148, 163, 184, ${n.alpha})`;
        ctx.fillText(n.text, n.x + 8, n.y + 4);
      }
    }

    if (!prefersReducedMotion) {
      rafId = requestAnimationFrame(drawFrame);
    }
  }

  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener(
    "mousemove",
    (e) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
    },
    { passive: true }
  );
  window.addEventListener(
    "mouseout",
    () => {
      pointer.x = -9999;
      pointer.y = -9999;
    },
    { passive: true }
  );

  document.addEventListener("visibilitychange", () => {
    if (document.hidden && rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    } else if (!document.hidden && !prefersReducedMotion && !rafId) {
      rafId = requestAnimationFrame(drawFrame);
    }
  });

  resize();
  drawFrame();
})();
