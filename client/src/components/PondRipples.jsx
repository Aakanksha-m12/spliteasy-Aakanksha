import { useEffect, useRef } from 'react';
import { usePrefs } from '../lib/prefs.jsx';

const REDUCED = '(prefers-reduced-motion: reduce)';

function readColors(canvas) {
  const cs = getComputedStyle(canvas);
  const read = (name, fallback) => {
    const value = cs.getPropertyValue(name).trim();
    return value || fallback;
  };
  return {
    ring: read('--pond-ring', 'currentColor'),
    ringSoft: read('--pond-ring-soft', 'currentColor'),
  };
}

/**
 * Pond ripples: slow, ambient rings drifting out from a few "raindrops",
 * plus a small ripple wherever the pointer moves or taps.
 * Painted on a canvas behind the auth content; decorative only.
 */
export function PondRipples({ variant = 'panel' }) {
  const canvasRef = useRef(null);
  const { theme, palette } = usePrefs();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced =
      typeof window.matchMedia === 'function' && window.matchMedia(REDUCED).matches;
    const colors = { ring: 'currentColor', ringSoft: 'currentColor' };
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let width = 0;
    let height = 0;
    let frame = 0;
    let last = performance.now();
    let ambientTimer = 0;
    let lastPointer = 0;
    let lastX = -1;
    let lastY = -1;
    let visible = true;

    const rings = [];
    const isBrand = variant === 'brand';

    const size = () => {
      const rect = canvas.getBoundingClientRect();
      width = Math.max(1, rect.width);
      height = Math.max(1, rect.height);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const addRing = (x, y, maxRadius, life, strength = 1) => {
      if (rings.length > 42) rings.shift();
      rings.push({ x, y, maxRadius, life, age: 0, strength });
    };

    const randomDrop = () => {
      const x = width * (0.1 + Math.random() * 0.8);
      const y = height * (isBrand ? 0.12 + Math.random() * 0.76 : 0.1 + Math.random() * 0.8);
      const maxRadius = (isBrand ? 78 : 60) + Math.random() * (isBrand ? 95 : 70);
      addRing(x, y, maxRadius, 4200 + Math.random() * 1800, 1);
      // A second, smaller ring shortly after gives the classic double ripple.
      if (Math.random() > 0.35) {
        rings.push({
          x: x + (Math.random() - 0.5) * 26,
          y: y + (Math.random() - 0.5) * 26,
          maxRadius: maxRadius * 0.55,
          life: 3200 + Math.random() * 1200,
          age: -520,
          strength: 0.7,
        });
      }
    };

    const drawRing = (ring) => {
      if (ring.age < 0) return;
      const t = Math.min(1, ring.age / ring.life);
      const eased = 1 - Math.pow(1 - t, 2.4);
      const radius = eased * ring.maxRadius;
      const fade = Math.pow(1 - t, 1.7) * ring.strength;
      if (fade <= 0.01 || radius < 1) return;

      const base = isBrand ? 0.42 : 0.3;
      // Three thin concentric strokes read as a water ripple, not a target.
      for (let i = 0; i < 3; i += 1) {
        const r = radius - i * (isBrand ? 9 : 7);
        if (r <= 0) continue;
        const alpha = fade * base * (1 - i * 0.28);
        ctx.beginPath();
        ctx.arc(ring.x, ring.y, r, 0, Math.PI * 2);
        ctx.strokeStyle = i === 0 ? colors.ring : colors.ringSoft;
        ctx.globalAlpha = alpha;
        ctx.lineWidth = i === 0 ? 1.7 : 1.1;
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    };

    const paint = (now) => {
      const dt = Math.min(48, now - last);
      last = now;
      ctx.clearRect(0, 0, width, height);

      if (reduced) {
        // Static, gentle rings — no motion.
        const spots = isBrand
          ? [
              [width * 0.26, height * 0.3, 92],
              [width * 0.72, height * 0.62, 70],
              [width * 0.44, height * 0.82, 54],
            ]
          : [
              [width * 0.78, height * 0.22, 80],
              [width * 0.18, height * 0.72, 64],
            ];
        ctx.save();
        for (const [x, y, maxRadius] of spots) {
          for (let i = 0; i < 3; i += 1) {
            ctx.beginPath();
            ctx.arc(x, y, maxRadius - i * 14, 0, Math.PI * 2);
            ctx.strokeStyle = colors.ringSoft;
            ctx.globalAlpha = 0.28 - i * 0.07;
            ctx.lineWidth = 1.2;
            ctx.stroke();
          }
        }
        ctx.restore();
        return;
      }

      ambientTimer -= dt;
      if (ambientTimer <= 0) {
        randomDrop();
        ambientTimer = (isBrand ? 900 : 1400) + Math.random() * (isBrand ? 900 : 1300);
      }

      for (let i = rings.length - 1; i >= 0; i -= 1) {
        rings[i].age += dt;
        drawRing(rings[i]);
        if (rings[i].age >= rings[i].life) rings.splice(i, 1);
      }
    };

    const loop = (now) => {
      if (visible) paint(now);
      frame = requestAnimationFrame(loop);
    };

    const toLocal = (event) => {
      const rect = canvas.getBoundingClientRect();
      const x = event.clientX - rect.left;
      const y = event.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return null;
      return { x, y };
    };

    const onPointerMove = (event) => {
      if (reduced || event.pointerType === 'touch') return;
      const now = performance.now();
      if (now - lastPointer < 110) return;
      const point = toLocal(event);
      if (!point) return;
      const dx = point.x - lastX;
      const dy = point.y - lastY;
      if (lastX >= 0 && dx * dx + dy * dy < 42 * 42) return;
      lastPointer = now;
      lastX = point.x;
      lastY = point.y;
      addRing(point.x, point.y, isBrand ? 58 : 46, 1900, 0.62);
    };

    const onPointerDown = (event) => {
      if (reduced) return;
      const point = toLocal(event);
      if (!point) return;
      lastPointer = performance.now();
      lastX = point.x;
      lastY = point.y;
      addRing(point.x, point.y, isBrand ? 120 : 96, 2800, 0.95);
      rings.push({
        x: point.x,
        y: point.y,
        maxRadius: isBrand ? 70 : 56,
        life: 2000,
        age: -180,
        strength: 0.7,
      });
    };

    const onVisibility = () => {
      visible = !document.hidden;
      last = performance.now();
    };

    size();
    // Seed the first frame with a few drops so the pond is alive immediately.
    if (!reduced) {
      randomDrop();
      rings[0].age = 900;
      rings.push({ x: width * 0.72, y: height * 0.3, maxRadius: 120, life: 5200, age: 1500, strength: 0.8 });
      rings.push({ x: width * 0.3, y: height * 0.7, maxRadius: 90, life: 4600, age: 400, strength: 0.7 });
      ambientTimer = 700;
    }

    const resize = () => size();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    document.addEventListener('visibilitychange', onVisibility);

    if (reduced) {
      frame = requestAnimationFrame(() => {
        Object.assign(colors, readColors(canvas));
        paint(performance.now());
      });
    } else {
      // Read the palette colours on the next frame so the theme/palette
      // attributes set by the prefs provider have already landed on <html>.
      frame = requestAnimationFrame(() => {
        Object.assign(colors, readColors(canvas));
        last = performance.now();
        frame = requestAnimationFrame(loop);
      });
    }

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [variant, theme, palette]);

  return <canvas ref={canvasRef} className={`pond pond-${variant}`} aria-hidden="true" />;
}
