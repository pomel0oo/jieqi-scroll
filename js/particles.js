/**
 * 四季氛围粒子物理引擎 (Canvas 2D, HiDPI, 60fps)
 * - 春：桃花粉白瓣随微风飘摇 + 鼠标青绿水墨涟漪
 * - 夏：暖黄流萤呼吸明灭 + 轻柔雨滴涟漪
 * - 秋：丹枫叶翻飞飘落 + 金桂微粒受指针风场扰动
 * - 冬：景深雪晶轻舞 + 指针周围暖灯微晕
 */

(function () {
  class SeasonalParticleEngine {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.season = "spring";
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.particles = [];
      this.ripples = [];
      this.pointer = { x: this.width * 0.65, y: this.height * 0.45, vx: 0, vy: 0, active: false };
      this.rafId = null;
      this.lastTime = performance.now();

      this.handleResize = this.handleResize.bind(this);
      this.handlePointerMove = this.handlePointerMove.bind(this);
      this.handlePointerDown = this.handlePointerDown.bind(this);
      this.loop = this.loop.bind(this);

      this.handleResize();
      window.addEventListener("resize", this.handleResize);
      window.addEventListener("pointermove", this.handlePointerMove, { passive: true });
      window.addEventListener("pointerdown", this.handlePointerDown, { passive: true });

      this.spawnParticles();
      this.rafId = requestAnimationFrame(this.loop);
    }

    handleResize() {
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.width = Math.round(this.width * this.dpr);
      this.canvas.height = Math.round(this.height * this.dpr);
      this.canvas.style.width = `${this.width}px`;
      this.canvas.style.height = `${this.height}px`;
      this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    }

    handlePointerMove(e) {
      const nvx = (e.clientX - this.pointer.x) * 0.16;
      const nvy = (e.clientY - this.pointer.y) * 0.16;
      this.pointer.vx = Math.max(-6, Math.min(6, nvx));
      this.pointer.vy = Math.max(-6, Math.min(6, nvy));
      this.pointer.x = e.clientX;
      this.pointer.y = e.clientY;
      this.pointer.active = true;

      if (Math.hypot(nvx, nvy) > 1.2 && this.ripples.length < 18 && Math.random() < 0.25) {
        this.addRipple(e.clientX, e.clientY, this.season === "spring" ? 0.5 : 0.35);
      }
    }

    handlePointerDown(e) {
      this.addRipple(e.clientX, e.clientY, 1.0);
    }

    addRipple(x, y, strength) {
      const colors = {
        spring: "46, 111, 94",
        summer: "31, 110, 108",
        autumn: "168, 74, 40",
        winter: "180, 130, 82"
      };
      this.ripples.push({
        x,
        y,
        r: 4,
        maxR: 48 + strength * 42,
        alpha: 0.28 * strength,
        rgb: colors[this.season] || colors.spring
      });
    }

    setSeason(season) {
      if (this.season === season) return;
      this.season = season;
      this.ripples = [];
      this.spawnParticles();
    }

    spawnParticles() {
      const countMap = { spring: 34, summer: 28, autumn: 38, winter: 58 };
      const count = countMap[this.season] || 32;
      this.particles = Array.from({ length: count }, () => this.createParticle(true));
    }

    createParticle(randomY) {
      const x = Math.random() * this.width;
      const y = randomY ? Math.random() * this.height : -20 - Math.random() * 60;
      const base = {
        x,
        y,
        angle: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.035,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.6 + Math.random() * 1.1,
        alpha: 0.45 + Math.random() * 0.45
      };

      if (this.season === "spring") {
        return {
          ...base,
          kind: "petal",
          size: 5 + Math.random() * 7,
          vx: -0.35 - Math.random() * 0.45,
          vy: 0.55 + Math.random() * 0.85,
          color: Math.random() < 0.7 ? "#F0BFC4" : "#FAF3F1"
        };
      }

      if (this.season === "summer") {
        return {
          ...base,
          kind: Math.random() < 0.72 ? "firefly" : "raindot",
          size: 2 + Math.random() * 3.2,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.3,
          pulsePhase: Math.random() * Math.PI * 2,
          color: "#E8D96B"
        };
      }

      if (this.season === "autumn") {
        const isOsmanthus = Math.random() < 0.48;
        return {
          ...base,
          kind: isOsmanthus ? "osmanthus" : "maple",
          size: isOsmanthus ? 2.6 + Math.random() * 2.8 : 7 + Math.random() * 8,
          vx: -0.55 - Math.random() * 0.75,
          vy: isOsmanthus ? 0.45 + Math.random() * 0.6 : 0.8 + Math.random() * 1.1,
          color: isOsmanthus ? "#D8A438" : (Math.random() < 0.55 ? "#B8422B" : "#C96A32")
        };
      }

      // winter
      const depth = 0.4 + Math.random() * 0.9;
      return {
        ...base,
        kind: "snow",
        size: 1.6 + depth * 3.2,
        vx: -0.25 * depth + (Math.random() - 0.5) * 0.3,
        vy: 0.45 + depth * 0.85,
        depth,
        color: Math.random() < 0.88 ? "#FFFFFF" : "#E3EBF3"
      };
    }

    drawPetal(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.moveTo(0, -p.size);
      ctx.bezierCurveTo(p.size * 0.8, -p.size * 0.5, p.size * 0.75, p.size * 0.65, 0, p.size);
      ctx.bezierCurveTo(-p.size * 0.75, p.size * 0.65, -p.size * 0.8, -p.size * 0.5, 0, -p.size);
      ctx.fill();
      ctx.restore();
    }

    drawMapleLeaf(ctx, p) {
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(p.angle);
      ctx.scale(1, 0.78 + Math.sin(p.swayPhase * 1.5) * 0.22);
      ctx.globalAlpha = p.alpha * 0.88;
      ctx.fillStyle = p.color;
      const s = p.size;
      ctx.beginPath();
      ctx.moveTo(0, -s);
      ctx.lineTo(s * 0.25, -s * 0.35);
      ctx.lineTo(s * 0.85, -s * 0.5);
      ctx.lineTo(s * 0.42, s * 0.05);
      ctx.lineTo(s * 0.65, s * 0.55);
      ctx.lineTo(s * 0.08, s * 0.35);
      ctx.lineTo(0, s * 0.92);
      ctx.lineTo(-s * 0.08, s * 0.35);
      ctx.lineTo(-s * 0.65, s * 0.55);
      ctx.lineTo(-s * 0.42, s * 0.05);
      ctx.lineTo(-s * 0.85, -s * 0.5);
      ctx.lineTo(-s * 0.25, -s * 0.35);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    loop(now) {
      const dt = Math.min((now - this.lastTime) / 16.67, 2.5);
      this.lastTime = now;
      const ctx = this.ctx;
      ctx.clearRect(0, 0, this.width, this.height);

      // Decay pointer velocity
      this.pointer.vx *= 0.92;
      this.pointer.vy *= 0.92;

      // Subtle warm lantern glow in winter near pointer
      if (this.season === "winter" && this.pointer.active) {
        const grad = ctx.createRadialGradient(this.pointer.x, this.pointer.y, 4, this.pointer.x, this.pointer.y, 150);
        grad.addColorStop(0, "rgba(232, 186, 120, 0.14)");
        grad.addColorStop(1, "rgba(232, 186, 120, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(this.pointer.x - 150, this.pointer.y - 150, 300, 300);
      }

      // Draw ripples
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.r += 1.45 * dt;
        rp.alpha *= Math.pow(0.955, dt);
        if (rp.r >= rp.maxR || rp.alpha < 0.01) {
          this.ripples.splice(i, 1);
          continue;
        }
        ctx.save();
        ctx.strokeStyle = `rgba(${rp.rgb}, ${rp.alpha})`;
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      }

      // Update & draw particles
      for (let i = 0; i < this.particles.length; i++) {
        const p = this.particles[i];
        p.swayPhase += 0.02 * p.swaySpeed * dt;
        p.angle += p.spin * dt;

        // Subtle wind influence from pointer
        const dx = p.x - this.pointer.x;
        const dy = p.y - this.pointer.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 140) {
          const factor = (1 - dist / 140) * 0.25 * dt;
          p.x += this.pointer.vx * factor;
          p.y += this.pointer.vy * factor;
        }

        if (p.kind === "firefly") {
          p.pulsePhase += 0.032 * dt;
          p.x += (p.vx + Math.sin(p.swayPhase) * 0.35) * dt;
          p.y += (p.vy + Math.cos(p.swayPhase * 0.8) * 0.25) * dt;
          if (p.x < -20) p.x = this.width + 20;
          if (p.x > this.width + 20) p.x = -20;
          if (p.y < -20) p.y = this.height + 20;
          if (p.y > this.height + 20) p.y = -20;

          const glowAlpha = (0.25 + 0.65 * (0.5 + 0.5 * Math.sin(p.pulsePhase))) * p.alpha;
          const rg = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, p.size * 5.2);
          rg.addColorStop(0, `rgba(240, 224, 128, ${glowAlpha})`);
          rg.addColorStop(0.45, `rgba(218, 198, 92, ${glowAlpha * 0.35})`);
          rg.addColorStop(1, "rgba(218, 198, 92, 0)");
          ctx.fillStyle = rg;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size * 5.2, 0, Math.PI * 2);
          ctx.fill();
        } else if (p.kind === "raindot") {
          p.y += 1.8 * dt;
          if (p.y > this.height + 10) {
            if (Math.random() < 0.35) this.addRipple(p.x, this.height - 20 - Math.random() * 140, 0.32);
            this.particles[i] = this.createParticle(false);
            continue;
          }
          ctx.save();
          ctx.strokeStyle = "rgba(69, 131, 128, 0.20)";
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p.x - 1, p.y + 10);
          ctx.stroke();
          ctx.restore();
        } else {
          p.x += (p.vx + Math.sin(p.swayPhase) * (p.kind === "maple" ? 0.65 : 0.4)) * dt;
          p.y += p.vy * dt;

          if (p.y > this.height + 30 || p.x < -40 || p.x > this.width + 40) {
            this.particles[i] = this.createParticle(false);
            continue;
          }

          if (p.kind === "petal") {
            this.drawPetal(ctx, p);
          } else if (p.kind === "maple") {
            this.drawMapleLeaf(ctx, p);
          } else if (p.kind === "osmanthus") {
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.85;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.6, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          } else if (p.kind === "snow") {
            ctx.save();
            ctx.globalAlpha = p.alpha * 0.85;
            ctx.fillStyle = p.color;
            ctx.shadowColor = "rgba(58, 80, 107, 0.16)";
            ctx.shadowBlur = 4;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 0.55, 0, Math.PI * 2);
            ctx.fill();
            ctx.restore();
          }
        }
      }

      this.rafId = requestAnimationFrame(this.loop);
    }
  }

  window.SeasonalParticleEngine = SeasonalParticleEngine;
})();
