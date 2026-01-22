(() => {
  const canvas = document.getElementById('neural-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d', { alpha: true });
  const dpr = Math.min(window.devicePixelRatio || 1, 2);

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;

    const ACCENT = { r: 8, g: 145, b: 178 }; // teal on light
  const FOV = 420;
  const FOG = 0.65;

  const NODE_COUNT = prefersReduced ? 0 : (isMobile ? 70 : 160);
  const CONNECT_DIST = isMobile ? 120 : 185;
  const SPEED = isMobile ? 0.22 : 0.26;

  let W = 0, H = 0;

  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * dpr);
    canvas.height = Math.floor(H * dpr);
    canvas.style.width = W + 'px';
    canvas.style.height = H + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  const rand = (a, b) => a + Math.random() * (b - a);

  const pts = Array.from({ length: NODE_COUNT }, () => ({
    x: rand(0, window.innerWidth),
    y: rand(0, window.innerHeight),
    z: rand(-320, 320),
    vx: rand(-1, 1) * SPEED,
    vy: rand(-1, 1) * SPEED,
    vz: rand(-1, 1) * SPEED * 0.6,
    r: rand(0.8, 1.9),
  }));

  let mx = window.innerWidth / 2, my = window.innerHeight / 2;
  function onMove(e) { mx = e.clientX; my = e.clientY; }

  function rgba(a) { return `rgba(${ACCENT.r},${ACCENT.g},${ACCENT.b},${a})`; }

  function project(p) {
    const scale = FOV / (FOV + p.z);
    const px = (p.x - W / 2) * scale + W / 2;
    const py = (p.y - H / 2) * scale + H / 2;
    return { px, py, scale };
  }

  function tick() {
    ctx.clearRect(0, 0, W, H);

    // update
    for (const p of pts) {
      if (!isMobile) {
        const dx = (mx - W / 2) * 0.00002;
        const dy = (my - H / 2) * 0.00002;
        p.vx += dx;
        p.vy += dy;
        const maxV = SPEED * 1.6;
        p.vx = Math.max(Math.min(p.vx, maxV), -maxV);
        p.vy = Math.max(Math.min(p.vy, maxV), -maxV);
      }

      p.x += p.vx;
      p.y += p.vy;
      p.z += p.vz;

      if (p.x < -40) p.x = W + 40;
      if (p.x > W + 40) p.x = -40;
      if (p.y < -40) p.y = H + 40;
      if (p.y > H + 40) p.y = -40;

      if (p.z < -340) p.z = 340;
      if (p.z > 340) p.z = -340;
    }

    ctx.globalCompositeOperation = 'lighter';

    // connections
    for (let i = 0; i < pts.length; i++) {
      const a = pts[i];
      const A = project(a);
      for (let j = i + 1; j < pts.length; j++) {
        const b = pts[j];
        const B = project(b);

        const dx = A.px - B.px;
        const dy = A.py - B.py;
        const dist = Math.hypot(dx, dy);

        if (dist < CONNECT_DIST) {
          const depth = (A.scale + B.scale) * 0.5;
          const alpha = (1 - dist / CONNECT_DIST) * 0.10 * depth * (1 - FOG * 0.35);
          ctx.strokeStyle = rgba(alpha);
          ctx.lineWidth = Math.max(1, 1.2 * depth);
          ctx.beginPath();
          ctx.moveTo(A.px, A.py);
          ctx.lineTo(B.px, B.py);
          ctx.stroke();
        }
      }
    }

    // nodes
    for (const p of pts) {
      const { px, py, scale } = project(p);
      const fogFade = Math.max(0, Math.min(1, scale));
      const r = p.r * (1.2 + 1.6 * scale);

      // outer glow
            ctx.globalAlpha = 0.07 * fogFade;
      ctx.fillStyle = rgba(0.25);
      ctx.beginPath();
      ctx.arc(px, py, r * 4.0, 0, Math.PI * 2);
      ctx.fill();

      // core
            ctx.globalAlpha = 0.32 * fogFade;
      ctx.fillStyle = rgba(0.85);
      ctx.beginPath();
      ctx.arc(px, py, r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    requestAnimationFrame(tick);
  }

  resize();
  window.addEventListener('resize', resize);

  if (!prefersReduced && !isMobile) window.addEventListener('mousemove', onMove);

  if (!prefersReduced) tick();
})();
