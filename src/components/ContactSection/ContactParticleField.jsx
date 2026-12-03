import { useEffect, useRef } from "react";

function drawRibbon(ctx, width, height, elapsed, mirror, pointer) {
  const columns = Math.max(48, Math.min(144, Math.round(width / 8)));
  const rows = width < 680 ? 12 : 20;
  const phase = elapsed * 0.2 + (mirror ? 0.8 : 0);
  const hoverWidth = Math.min(235, Math.max(128, width * 0.38));
  const hoverHeight = hoverWidth * 0.74;

  for (let column = 0; column <= columns; column += 1) {
    const u = column / columns;
    const fade = Math.min(1, u / 0.24, (1.04 - u) / 0.2);
    const wave = Math.sin(u * Math.PI * 2 - 0.8 + phase * 0.3);
    const roll = u * 7.3 - 0.4 + phase;
    const twist = Math.sin(roll);
    const curl = Math.cos(roll);
    const x = width * (0.34 + u * 0.70);
    const y = height * (0.135 + wave * 0.088 - u ** 4 * 0.1);

    for (let row = 0; row < rows; row += 1) {
      const v = row / (rows - 1) * 2 - 1;
      const fold = (1 - v * v) * 0.018;
      const pointX = x + v * curl * width * 0.025;
      const pointY = y + (v * twist * 0.13 + fold * curl) * height;
      const brightness = (0.76 + 0.24 * Math.cos(u * 23 + v * 5 + phase)) * (1 - Math.abs(v) * 0.47);
      const size = 0.66 + brightness * 0.5;
      let drawX = mirror ? width - pointX : pointX;
      let drawY = mirror ? height - pointY : pointY;

      if (pointer.strength > 0.001) {
        const dx = (drawX - pointer.x) / hoverWidth;
        const dy = (drawY - pointer.y) / hoverHeight;
        const distance = dx * dx + dy * dy;
        if (distance < 1.25) {
          const seed = Math.sin(column * 1.73 + row * 2.32 + (mirror ? 2.1 : 0));
          const reach = 0.9 + seed * 0.2;
          const edge = Math.max(0, 1 - distance / (reach * reach));
          const amount = pointer.strength * edge * edge * (3 - 2 * edge) * (23 + seed * 7);
          const drift = column * 1.27 + row * 0.83 + phase * 2.2;
          drawX += Math.cos(drift) * amount;
          drawY += Math.sin(drift * 0.79 + row * 0.63) * amount * 0.85;
        }
      }

      ctx.globalAlpha = fade * brightness * 0.64;
      ctx.fillRect(drawX, drawY, size, size);
    }
  }
}

export default function ContactParticleField({ color }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas.parentElement;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let visible = false;
    let frame = 0;
    let lastFrame = 0;
    let elapsed = 0;
    let mouse;
    const pointer = { x: 0, y: 0, strength: 0 };

    function draw(delta = 0) {
      ctx.clearRect(0, 0, width, height);
      if (!width || !height) return;

      const still = reducedMotion.matches;
      if (mouse && !still) {
        const bounds = canvas.getBoundingClientRect();
        const follow = pointer.strength < 0.002 ? 1 : 1 - Math.exp(-delta * 10);
        pointer.x += (mouse.x - bounds.left - pointer.x) * follow;
        pointer.y += (mouse.y - bounds.top - pointer.y) * follow;
      }
      const target = mouse && !still ? 1 : 0;
      const response = 1 - Math.exp(-delta * (target ? 7 : 5));
      pointer.strength = still ? 0 : pointer.strength + (target - pointer.strength) * response;

      ctx.fillStyle = color;
      const time = still ? 0 : elapsed;
      drawRibbon(ctx, width, height, time, false, pointer);
      drawRibbon(ctx, width, height, time, true, pointer);
    }

    function tick(now) {
      if (reducedMotion.matches) {
        draw();
        return;
      }

      const delta = now - lastFrame;
      if (delta >= 32) {
        const step = lastFrame ? Math.min(delta, 64) / 1000 : 0;
        elapsed += step;
        lastFrame = now;
        draw(step);
      }
      frame = requestAnimationFrame(tick);
    }

    function syncMotion() {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      draw();
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const ratio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    }

    function trackPointer(event) {
      if (event.pointerType === "mouse") mouse = { x: event.clientX, y: event.clientY };
    }

    function clearPointer() {
      mouse = undefined;
    }

    const sizeObserver = new ResizeObserver(resize);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (!visible) clearPointer();
      syncMotion();
    });
    sizeObserver.observe(canvas);
    visibilityObserver.observe(canvas);
    reducedMotion.addEventListener("change", syncMotion);
    section.addEventListener("pointermove", trackPointer, { passive: true });
    section.addEventListener("pointerleave", clearPointer);
    resize();

    return () => {
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      reducedMotion.removeEventListener("change", syncMotion);
      section.removeEventListener("pointermove", trackPointer);
      section.removeEventListener("pointerleave", clearPointer);
    };
  }, [color]);

  return <canvas className="contact-particles" ref={canvasRef} aria-hidden="true" />;
}
