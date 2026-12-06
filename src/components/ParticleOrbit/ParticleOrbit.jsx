import { useEffect, useRef } from "react";
import { particleShapes } from "./particleShapes.js";

const anchors = [[0.186, 0.222], [0.805, 0.204], [0.195, 0.814], [0.814, 0.796]];
const shapeDuration = 4.8;
const morphDuration = 1.25;
const assemblyTravel = 0.78;
const assemblyStagger = 0.07;
const assemblySweep = 0.35;
const assemblyDuration = assemblyTravel + assemblySweep + (anchors.length - 1) * assemblyStagger;
const spreadVectors = particleShapes[0].map((_, index) => {
  const angle = index * 2.39996;
  return [Math.cos(angle), Math.sin(angle), Math.sin(index * 2.17)];
});
const assemblyPoints = anchors.map(([anchorX, anchorY]) => {
  const anchorAngle = Math.atan2(anchorY - 0.5, anchorX - 0.5);
  return spreadVectors.map(([, , depth], index) => {
    const angle = anchorAngle + ((index * 0.618034) % 1 - 0.5) * (Math.PI / 3);
    const distance = 0.36 + ((index * 0.754878) % 1) * 0.09;
    return {
      x: 0.5 + Math.cos(angle) * distance,
      y: 0.5 + Math.sin(angle) * distance,
      depth,
      delay: ((index * 0.56984) % 1) * assemblySweep,
    };
  });
});

function drawIcon(ctx, { width, height, seconds, delta, still, pointer, hover }, index) {
  const orbitTime = Math.max(0, seconds - assemblyDuration);
  const clock = still ? 0 : orbitTime + index * 0.24;
  const cycle = Math.floor(clock / shapeDuration);
  const progress = Math.max(0, (clock % shapeDuration - shapeDuration + morphDuration) / morphDuration);
  const morph = progress * progress * (3 - 2 * progress);
  const from = particleShapes[(index + cycle) % particleShapes.length];
  const to = particleShapes[(index + cycle + 1) % particleShapes.length];
  const [anchorX, anchorY] = anchors[index];
  const phase = (still ? 0 : orbitTime) + index * 1.7;
  const pitch = still ? -0.18 : 0.36 * Math.sin(phase * 0.79);
  const yaw = still ? 0.25 : 0.77 * Math.sin(phase * 0.71);
  const [sinX, cosX, sinY, cosY] = [Math.sin(pitch), Math.cos(pitch), Math.sin(yaw), Math.cos(yaw)];
  const scale = Math.min(width, height) * 0.1094;
  const centerX = anchorX * width + (still ? 0 : Math.sin(phase * 0.62) * scale * 0.11);
  const centerY = anchorY * height + (still ? 0 : Math.sin(phase * 1.19) * scale * 0.16);
  const scatter = Math.sin(morph * Math.PI);
  const radius = Math.max(0.48, scale * 0.019);
  const assemblyTime = seconds - index * assemblyStagger;
  const assembling = !still && assemblyTime < assemblyTravel + assemblySweep;
  const hovered = !still && seconds >= assemblyDuration
    && Math.hypot(pointer.x - centerX, pointer.y - centerY) < scale * 1.02;
  const target = hovered ? 1 : 0;
  const response = 1 - Math.exp(-delta * (hovered ? 15 : 9));
  const nextHover = still ? 0 : hover[index] + (target - hover[index]) * response;
  const dispersion = nextHover < 0.002 ? 0 : nextHover;
  hover[index] = dispersion;

  for (let i = 0; i < from.length; i += 1) {
    const [ax, ay, az] = from[i];
    const [bx, by, bz] = to[i];
    const flicker = Math.sin(i * 1.37 + phase * 1.9);
    const [spreadX, spreadY, spreadZ] = spreadVectors[i];
    const x = (ax + (bx - ax) * morph) * (1 + dispersion * 0.19)
      + scatter * flicker * 0.105 + spreadX * dispersion * 0.24;
    const y = (ay + (by - ay) * morph) * (1 + dispersion * 0.19)
      + scatter * Math.cos(i * 1.64) * 0.095 + spreadY * dispersion * 0.24;
    const z = az + (bz - az) * morph + (still ? 0 : flicker * 0.022) + spreadZ * dispersion * 0.12;
    const rx = x * cosY + z * sinY;
    const rz = z * cosY - x * sinY;
    const ry = y * cosX - rz * sinX;
    const depth = y * sinX + rz * cosX;
    const perspective = 3.8 / (3.8 - depth);
    let screenX = centerX + rx * scale * perspective;
    let screenY = centerY + ry * scale * perspective;
    let size = radius * perspective;
    let alpha = Math.min(0.96, 0.64 + z * 0.94 + depth * 0.19 + flicker * 0.045);

    if (assembling) {
      const origin = assemblyPoints[index][i];
      const progress = Math.max(0, Math.min(1, (assemblyTime - origin.delay) / assemblyTravel));
      const remaining = 1 - progress * progress * (3 - 2 * progress);
      screenX += (origin.x * width - screenX) * remaining;
      screenY += (origin.y * height - screenY) * remaining;
      size += (radius * (0.8 + origin.depth * 0.1) - size) * remaining;
      alpha *= 1 - remaining;
    }

    ctx.globalAlpha = alpha;
    ctx.beginPath();
    ctx.arc(screenX, screenY, size, 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function ParticleOrbit({ color }) {
  const canvasRef = useRef(null);
  const elapsedRef = useRef(0);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let elapsed = elapsedRef.current;
    let visible = false;
    let screenPointer = null;
    const hover = anchors.map(() => 0);

    function draw(delta = 0) {
      const still = reducedMotion.matches;
      const bounds = !still && screenPointer ? canvas.getBoundingClientRect() : null;
      const pointer = bounds
        ? { x: screenPointer.x - bounds.left, y: screenPointer.y - bounds.top }
        : { x: Infinity, y: Infinity };
      const scene = { width, height, seconds: elapsed, delta, still, pointer, hover };
      ctx.clearRect(0, 0, width, height);
      ctx.fillStyle = color;
      anchors.forEach((_, index) => drawIcon(ctx, scene, index));
    }

    function tick(now) {
      if (reducedMotion.matches) {
        draw();
        return;
      }
      const delta = lastFrame ? Math.min(now - lastFrame, 50) / 1000 : 0;
      elapsed += delta;
      lastFrame = now;
      draw(delta);
      frame = requestAnimationFrame(tick);
    }

    function syncMotion() {
      cancelAnimationFrame(frame);
      lastFrame = 0;
      if (reducedMotion.matches) elapsed = Math.max(elapsed, assemblyDuration);
      draw();
      if (visible && !reducedMotion.matches) frame = requestAnimationFrame(tick);
    }

    function resize() {
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * pixelRatio);
      canvas.height = Math.round(height * pixelRatio);
      ctx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
      draw();
    }

    function trackPointer(event) {
      if (event.pointerType !== "mouse") return;
      screenPointer = { x: event.clientX, y: event.clientY };
    }

    function clearPointer() {
      screenPointer = null;
    }

    function leaveWindow(event) {
      if (!event.relatedTarget) clearPointer();
    }

    const sizeObserver = new ResizeObserver(resize);
    sizeObserver.observe(canvas);
    const visibilityObserver = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
    });
    visibilityObserver.observe(canvas);
    reducedMotion.addEventListener("change", syncMotion);
    window.addEventListener("pointermove", trackPointer, { passive: true });
    window.addEventListener("pointerout", leaveWindow);
    window.addEventListener("blur", clearPointer);
    resize();

    return () => {
      elapsedRef.current = elapsed;
      cancelAnimationFrame(frame);
      sizeObserver.disconnect();
      visibilityObserver.disconnect();
      reducedMotion.removeEventListener("change", syncMotion);
      window.removeEventListener("pointermove", trackPointer);
      window.removeEventListener("pointerout", leaveWindow);
      window.removeEventListener("blur", clearPointer);
    };
  }, [color]);

  return <canvas className="particle-orbit" ref={canvasRef} aria-hidden="true" />;
}
