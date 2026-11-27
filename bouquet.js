class BouquetRenderer {
  constructor(canvas, onBloomComplete) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.onBloomComplete = onBloomComplete;
    this.progress = 0;
    this.shift = 0; // 0 = centered, 1 = shifted left for side-by-side card
    this.wantSideShift = false;
    this.notifiedComplete = false;
    this.flowers = [];
    this.sparkles = [];
    this.palettes = [
      { outer: "#ff4d6d", inner: "#ffccd5", center: "#ffd166" },
      { outer: "#ff758f", inner: "#ffe5ec", center: "#ffbe0b" },
      { outer: "#c77dff", inner: "#f3d5ff", center: "#fde047" },
      { outer: "#fb6f92", inner: "#ffc2d1", center: "#fff3b0" }
    ];
    this.resize();
    this.reset();
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
  }

  reset() {
    this.progress = 0;
    this.shift = 0;
    this.wantSideShift = false;
    this.notifiedComplete = false;

    const baseY = this.canvas.height * 0.9;
    const isNarrow = this.canvas.width <= 820;
    const centerX = this.canvas.width * 0.5;
    const sideX = isNarrow ? this.canvas.width * 0.5 : this.canvas.width * 0.28;
    const sideY = isNarrow ? this.canvas.height * 0.96 : this.canvas.height * 0.9;
    const scaleFactor = isNarrow ? 0.78 : Math.min(1.05, this.canvas.width / 1100);

    const offsets = [
      { dx: -115, dy: -210, scale: 0.95, delay: 0.05 },
      { dx: 115, dy: -210, scale: 0.95, delay: 0.08 },
      { dx: -65, dy: -275, scale: 1.05, delay: 0.14 },
      { dx: 65, dy: -275, scale: 1.05, delay: 0.18 },
      { dx: 0, dy: -325, scale: 1.2, delay: 0.0 },
      { dx: -160, dy: -155, scale: 0.85, delay: 0.22 },
      { dx: 160, dy: -155, scale: 0.85, delay: 0.25 },
      { dx: -32, dy: -205, scale: 0.88, delay: 0.28 },
      { dx: 32, dy: -205, scale: 0.88, delay: 0.3 }
    ];

    this.flowers = offsets.map((cfg, idx) => ({
      centerBaseX: centerX,
      centerBaseY: baseY,
      sideBaseX: sideX,
      sideBaseY: sideY,
      dx: cfg.dx * scaleFactor,
      dy: cfg.dy * scaleFactor,
      scale: cfg.scale * scaleFactor,
      delay: cfg.delay,
      petals: 8 + (idx % 3) * 2,
      palette: this.palettes[idx % this.palettes.length],
      phase: idx * 0.85
    }));

    this.sparkles = Array.from({ length: 42 }, () => ({
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      r: 1 + Math.random() * 2.2,
      speed: 0.25 + Math.random() * 0.55,
      alpha: 0.25 + Math.random() * 0.7
    }));
  }

  setSideBySide(enabled) {
    this.wantSideShift = enabled;
  }

  // Returns approximate center & radius of the bouquet for placing notes around it
  getBouquetBounds() {
    const shiftEase = this.easeInOutCubic(this.shift);
    const ref = this.flowers[4] || this.flowers[0];
    const baseX = ref.centerBaseX + (ref.sideBaseX - ref.centerBaseX) * shiftEase;
    const baseY = ref.centerBaseY + (ref.sideBaseY - ref.centerBaseY) * shiftEase;
    const isNarrow = this.canvas.width <= 820;
    const scaleFactor = isNarrow ? 0.78 : Math.min(1.05, this.canvas.width / 1100);
    return {
      cx: baseX,
      cy: baseY - 210 * scaleFactor,
      radiusX: 225 * scaleFactor,
      radiusY: 165 * scaleFactor
    };
  }

  burstCelebration() {
    const cx = this.canvas.width * 0.5;
    const cy = this.canvas.height * 0.55;
    for (let i = 0; i < 45; i++) {
      this.sparkles.push({
        x: cx + (Math.random() - 0.5) * 260,
        y: cy + (Math.random() - 0.5) * 220,
        r: 2.5 + Math.random() * 2.8,
        speed: 0.8 + Math.random() * 1.4,
        alpha: 1
      });
    }
  }

  easeOutBack(t) {
    const c1 = 1.70158;
    const c3 = c1 + 1;
    return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
  }

  easeInOutCubic(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  update() {
    if (this.progress < 1) {
      this.progress = Math.min(1, this.progress + 0.014);
    } else if (!this.notifiedComplete) {
      this.notifiedComplete = true;
      this.wantSideShift = true;
      if (typeof this.onBloomComplete === "function") {
        this.onBloomComplete();
      }
    }

    const targetShift = this.wantSideShift ? 1 : 0;
    this.shift += (targetShift - this.shift) * 0.055;

    for (const s of this.sparkles) {
      s.y -= s.speed;
      if (s.y < 0) {
        s.y = this.canvas.height;
        s.x = Math.random() * this.canvas.width;
      }
    }
  }

  draw(time) {
    const ctx = this.ctx;
    ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    for (const s of this.sparkles) {
      ctx.save();
      ctx.fillStyle = `rgba(255, 200, 221, ${s.alpha})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    const shiftEase = this.easeInOutCubic(this.shift);

    for (const f of this.flowers) {
      const localT = Math.max(0, Math.min(1, (this.progress - f.delay) / (1 - f.delay)));
      if (localT <= 0) continue;

      const baseX = f.centerBaseX + (f.sideBaseX - f.centerBaseX) * shiftEase;
      const baseY = f.centerBaseY + (f.sideBaseY - f.centerBaseY) * shiftEase;
      const targetX = baseX + f.dx;
      const targetY = baseY + f.dy;

      const sway = Math.sin(time * 0.0015 + f.phase) * 5 * localT;
      const curX = baseX + (targetX - baseX) * localT + sway;
      const curY = baseY + (targetY - baseY) * localT;

      ctx.save();
      ctx.strokeStyle = "#38b000";
      ctx.lineWidth = 3.6 * f.scale;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(baseX, baseY);
      ctx.quadraticCurveTo(
        baseX + (targetX - baseX) * 0.35,
        (baseY + curY) * 0.5,
        curX,
        curY
      );
      ctx.stroke();
      ctx.restore();
    }

    for (const f of this.flowers) {
      const stemT = Math.max(0, Math.min(1, (this.progress - f.delay) / (1 - f.delay)));
      if (stemT < 0.45) continue;

      const bloomT = this.easeOutBack(Math.min(1, (stemT - 0.45) / 0.55));
      const baseX = f.centerBaseX + (f.sideBaseX - f.centerBaseX) * shiftEase;
      const baseY = f.centerBaseY + (f.sideBaseY - f.centerBaseY) * shiftEase;
      const targetX = baseX + f.dx;
      const targetY = baseY + f.dy;

      const sway = Math.sin(time * 0.0015 + f.phase) * 5 * stemT;
      const headX = targetX + sway;
      const headY = targetY;
      const radius = 34 * f.scale * bloomT;

      for (let i = 0; i < f.petals; i++) {
        const angle = (Math.PI * 2 * i) / f.petals + sway * 0.015;
        ctx.save();
        ctx.translate(headX, headY);
        ctx.rotate(angle);
        ctx.fillStyle = f.palette.outer;
        ctx.beginPath();
        ctx.ellipse(radius * 0.55, 0, radius * 0.55, radius * 0.28, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      for (let i = 0; i < f.petals; i++) {
        const angle = (Math.PI * 2 * i) / f.petals + Math.PI / f.petals;
        ctx.save();
        ctx.translate(headX, headY);
        ctx.rotate(angle);
        ctx.fillStyle = f.palette.inner;
        ctx.beginPath();
        ctx.ellipse(radius * 0.35, 0, radius * 0.35, radius * 0.18, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.save();
      ctx.fillStyle = f.palette.center;
      ctx.beginPath();
      ctx.arc(headX, headY, Math.max(2, radius * 0.22), 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    if (this.progress > 0.15) {
      const ref = this.flowers[0];
      const rx = ref.centerBaseX + (ref.sideBaseX - ref.centerBaseX) * shiftEase;
      const ry = (ref.centerBaseY + (ref.sideBaseY - ref.centerBaseY) * shiftEase) - this.canvas.height * 0.03;
      ctx.save();
      ctx.fillStyle = "#ff4d6d";
      ctx.beginPath();
      ctx.roundRect(rx - 26, ry - 7, 52, 14, 7);
      ctx.fill();
      ctx.restore();
    }
  }
}