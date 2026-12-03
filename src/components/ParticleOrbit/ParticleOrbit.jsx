import { useEffect, useRef } from "react";
import { particleShapes } from "./particleShapes.js";

const anchors = [[0.186, 0.222], [0.805, 0.204], [0.195, 0.814], [0.814, 0.796]];
const shapeDuration = 4.8;
const morphDuration = 1.25;
const spreadVectors = particleShapes[0].map((_, index) => {
  const angle = index * 2.39996;
  return [Math.cos(angle), Math.sin(angle), Math.sin(index * 2.17)];
});

function drawIcon(ctx, { width, height, seconds, delta, still, pointer, hover }, index) {
  const clock = still ? 0 : seconds + index * 0.24;
  const cycle = Math.floor(clock / shapeDuration);
  const progress = Math.max(0, (clock % shapeDuration - shapeDuration + morphDuration) / morphDuration);
  const morph = progress * progress * (3 - 2 * progress);
  const from = particleShapes[(index + cycle) % particleShapes.length];
  const to = particleShapes[(index + cycle + 1) % particleShapes.length];
  const [anchorX, anchorY] = anchors[index];
  const phase = (still ? 0 : seconds) + index * 1.7;
  const pitch = still ? -0.18 : 0.36 * Math.sin(phase * 0.79);
  const yaw = still ? 0.25 : 0.77 * Math.sin(phase * 0.71);
  const [sinX, cosX, sinY, cosY] = [Math.sin(pitch), Math.cos(pitch), Math.sin(yaw), Math.cos(yaw)];
  const scale = Math.min(width, height) * 0.1094;
  const centerX = anchorX * width + (still ? 0 : Math.sin(phase * 0.62) * scale * 0.11);
  const centerY = anchorY * height + (still ? 0 : Math.sin(phase * 1.19) * scale * 0.16);
  const scatter = Math.sin(morph * Math.PI);
  const radius = Math.max(0.48, scale * 0.019);
  const hovered = !still && Math.hypot(pointer.x - centerX, pointer.y - centerY) < scale * 1.02;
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

    ctx.globalAlpha = Math.min(0.96, 0.64 + z * 0.94 + depth * 0.19 + flicker * 0.045);
    ctx.beginPath();
    ctx.arc(centerX + rx * scale * perspective, centerY + ry * scale * perspective, radius * perspective, 0, Math.PI * 2);
    ctx.fill();
  }
}

export default function ParticleOrbit({ color }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let width = 0;
    let height = 0;
    let frame = 0;
    let lastFrame = 0;
    let elapsed = 0;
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
