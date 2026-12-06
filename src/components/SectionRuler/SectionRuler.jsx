import { useEffect, useRef } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { sections } from "../../data/sections.js";
import { scrollToId } from "../../utils/scrollToId.jsx";
import { dockStage, finalStage, getRulerFlight, getRulerTiming } from "./sectionRulerMotion.js";
import "./SectionRuler.css";

gsap.registerPlugin(ScrollTrigger);

const rulerTicks = Array.from({ length: 21 }, (_, index) => index * 5);

const clamp = gsap.utils.clamp(0, 1);
const ease = gsap.parseEase("power2.inOut");
const turnEase = gsap.parseEase("power1.inOut");
const mix = gsap.utils.interpolate;
const scrollSmoothing = 0.065;
const activeHeadingOffset = 8;
const activeHeadingInset = 18;
const inactiveHeadingInset = 24;
const activeHeadingScale = 1.05;
const activeHeadingSize = 0.9;
const activeHeadingScaleY = activeHeadingScale * activeHeadingSize;
const historyScale = 0.52;

function Letters({ label }) {
  return Array.from(label).map((character, index) => (
    <span key={index}>
      <span className="section-ruler-glyph">{character === " " ? "\u00a0" : character}</span>
    </span>
  ));
}

function followSection(event, id) {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;

  event.preventDefault();
  scrollToId(id);
}

function center(element, origin) {
  const { left, top, width, height } = element.getBoundingClientRect();
  return { x: left - origin.left + width / 2, y: top - origin.top + height / 2, width, height };
}

function animateLetters(entry, railX) {
  const { letters, from, to, stage, railY } = entry;
  const turnProgress = clamp(stage);
  const docking = clamp(stage - dockStage);
  const lastLetterX = from.at(-1).x;

  letters.forEach((set, index) => {
    const order = (letters.length - 1 - index) / Math.max(1, letters.length - 1);
    const lift = turnEase(clamp((turnProgress - order * 0.62) / 0.38));
    const dock = turnEase(clamp((docking - order * 0.7) / 0.3));
    const verticalY = railY + lastLetterX - from[index].x;
    const y = mix(from[index].y, verticalY, lift);
    const rotation = -90 * lift * (1 - dock);

    entry.pending.children[index].toggleAttribute("data-lifted", lift > 0);
    set({
      x: mix(mix(from[index].x, railX, lift), to[index].x, dock),
      y: mix(y, to[index].y, dock),
      xPercent: -50,
      yPercent: -50,
      scaleX: mix(1, to[index].width / from[index].width, dock),
      scaleY: mix(1, to[index].height / from[index].height, dock),
      rotation,
      visibility: lift > 0 ? "inherit" : "hidden",
      "--ruler-highlight": dock,
    });
    entry.rotations[index] = rotation;
  });
}

export default function SectionRuler({ mainRef }) {
  const rulerRef = useRef(null);
  const trackRef = useRef(null);
  const progressLabelRef = useRef(null);

  useEffect(() => {
    const main = mainRef.current;
    const ruler = rulerRef.current;
    const track = trackRef.current;
    const progressLabel = progressLabelRef.current;
    const elements = sections.map(({ id }) => main.querySelector(`#${id}`));
    const headings = [...ruler.querySelectorAll(".section-ruler-heading")];
    const pending = [...ruler.querySelectorAll(".section-ruler-pending")];
    const flights = [...ruler.querySelectorAll(".section-ruler-flight")];
    const entries = headings.map((heading, index) => ({
      link: heading.parentElement,
      heading,
      start: heading.parentElement.querySelector(".section-ruler-start"),
      pending: pending[index],
      flight: flights[index],
      overview: heading.parentElement.querySelector(".section-ruler-overview"),
      stage: 0,
      rotations: [],
      setHeading: gsap.quickSetter(heading, "css"),
      letters: [...flights[index].children].map((letter) => gsap.quickSetter(letter, "css")),
    }));
    const compact = window.matchMedia("(max-width: 768px)");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const inspection = { progress: 0 };
    let transitions = [];
    let railX = 0;
    let timing;
    let refreshFrame = 0;
    let active = -1;
    let atTop = window.scrollY <= 0;
    let inspecting = false;
    let dragPointer = null;
    let inspectionTween;
    let scrollTween;
    let scrollProgress = 0;
    let viewportRange = 1;

    function drawScale() {
      const overview = inspection.progress;
      const range = mix(viewportRange, 1, overview);
      const start = scrollProgress * (1 - range);

      ruler.style.setProperty("--ruler-scale-height", `${100 / range}%`);
      ruler.style.setProperty("--ruler-scale-top", `${-100 * start / range}%`);
      ruler.style.setProperty("--ruler-marker-position", `${scrollProgress * 100}%`);
      ruler.style.setProperty("--ruler-scroll-opacity", clamp(scrollProgress / 0.1));
      ruler.style.setProperty("--ruler-detail-opacity", 1 - overview);
      ruler.toggleAttribute("data-scroll-end", scrollProgress >= 0.97);
      progressLabel.textContent = `%${String(Math.round(scrollProgress * 100)).padStart(3, "0")}`;
    }

    function drawOverview() {
      const progress = inspection.progress;
      ruler.toggleAttribute("data-overview", progress > 0);
      ruler.style.setProperty("--overview-opacity", clamp(progress / 0.14));
      if (!progress) return;

      if (progress === 1) {
        entries.forEach(({ overview }) => {
          for (const slot of overview.children) {
            const { style } = slot.firstElementChild;
            style.translate = "";
            style.rotate = "";
            style.transform = "";
          }
        });
        return;
      }

      const origin = ruler.getBoundingClientRect();
      const poses = entries.flatMap((entry, index) =>
        [...entry.overview.children].map((slot, letter) => {
          const traveling = entry.pending.hasAttribute("data-flight") &&
            entry.pending.children[letter].hasAttribute("data-lifted");
          const source = atTop ? entry.start.children[letter] : index <= active ? entry.heading.children[letter] :
            (traveling ? entry.flight : entry.pending).children[letter];
          const from = center(source, origin);
          const to = center(slot, origin);
          const rotation = traveling ? entry.rotations[letter] : 0;

          // A rotated glyph's bounds include both axes. Read its scale separately.
          const width = traveling ? entry.from[letter].width * gsap.getProperty(source, "scaleX") : from.width;
          const height = traveling ? entry.from[letter].height * gsap.getProperty(source, "scaleY") : from.height;

          return {
            glyph: slot.firstElementChild,
            x: (from.x - to.x) * (1 - progress),
            y: (from.y - to.y) * (1 - progress),
            scaleX: mix(width / to.width, 1, progress),
            scaleY: mix(height / to.height, 1, progress),
            rotation: rotation * (1 - progress),
          };
        }),
      );

      for (const { glyph, x, y, scaleX, scaleY, rotation } of poses) {
        glyph.style.translate = `${x}px ${y}px`;
        glyph.style.rotate = `${rotation}deg`;
        glyph.style.transform = `scale(${scaleX}, ${scaleY})`;
      }
    }

    function draw() {
      const incomingStage = entries[active + 1]?.stage ?? 0;
      const changeover = ease(clamp(incomingStage - dockStage));
      entries.forEach((entry, index) => {
        const current = index === active;
        const previous = index < active && !compact.matches;
        const incoming = entry.stage > 0 && entry.stage < finalStage;
        const headingScaleX = compact.matches ? activeHeadingScaleY : (entry.activeScaleX ?? activeHeadingScaleY);
        const headingInset = current ? mix(activeHeadingInset, inactiveHeadingInset, changeover) : inactiveHeadingInset;
        entry.link.tabIndex = atTop || current || !compact.matches ? 0 : -1;
        entry.link.ariaCurrent = current ? "location" : null;
        entry.pending.style.visibility = index > active ? "visible" : "hidden";
        entry.pending.toggleAttribute("data-flight", incoming);
        entry.flight.style.visibility = incoming ? "visible" : "hidden";
        entry.heading.style.visibility = current || previous ? "visible" : "hidden";
        entry.heading.style.setProperty("--ruler-highlight", current ? 1 - changeover : 0);
        entry.setHeading({
          x: compact.matches ? 0 : -headingInset,
          y: current && !compact.matches ? activeHeadingOffset * (1 - changeover) : 0,
          scaleX: current ? mix(headingScaleX, historyScale, changeover) : historyScale,
          scaleY: current ? mix(activeHeadingScaleY, historyScale, changeover) : historyScale,
        });
        if (incoming) animateLetters(entry, railX);
      });
      if (inspection.progress > 0 && inspection.progress < 1) drawOverview();
    }

    function update(trigger, refreshing = false) {
      const scroll = trigger.scroll();
      const wasAtTop = atTop;
      atTop = scroll <= 0;
      ruler.toggleAttribute("data-at-top", atTop);
      const next = transitions.findIndex((end) => scroll < end);
      const nextActive = (next === -1 ? sections.length : next) - 1;
      const sectionChanged = active !== nextActive;
      active = nextActive;
      const motionEnabled = timing && !compact.matches && !reducedMotion.matches;
      const targetProgress = scroll > 0 ? trigger.progress : 0;

      if (atTop) {
        setInspecting(false);
      } else if (wasAtTop && !compact.matches) {
        setInspecting(dragPointer !== null || document.activeElement === track || track.matches(":hover"));
      }

      track.setAttribute("aria-valuenow", Math.round(targetProgress * 100));
      scrollTween?.kill();

      function renderScroll(progress) {
        scrollProgress = progress;
        const position = progress * trigger.end;
        entries.forEach((entry, index) => {
          if (index <= active) {
            entry.stage = finalStage;
          } else if (motionEnabled) {
            const { stage, y } = getRulerFlight(timing, transitions[index], position);
            entry.stage = stage;
            entry.railY = y;
          } else {
            entry.stage = 0;
          }
        });
        drawScale();
        draw();
      }

      if (!motionEnabled || refreshing || sectionChanged || dragPointer !== null || targetProgress === 0) {
        renderScroll(targetProgress);
        return;
      }

      const position = { progress: scrollProgress };
      scrollTween = gsap.to(position, {
        progress: targetProgress,
        duration: scrollSmoothing,
        ease: "none",
        onUpdate: () => renderScroll(position.progress),
      });
    }

    const trigger = ScrollTrigger.create({
      start: 0,
      end: "max",
      onUpdate: update,
      onRefresh(self) {
        const scroll = self.scroll();
        const viewport = window.innerHeight;
        const origin = ruler.getBoundingClientRect();
        const railHeight = track.clientHeight;
        viewportRange = gsap.utils.clamp(0.01, 1, viewport / (self.end + viewport));

        transitions = elements.map((element, index) => {
          const top = element.getBoundingClientRect().top + scroll;
          const end = Math.min(self.end, top);
          const sectionProgress = clamp(end / self.end || 0);
          entries[index].overview.style.setProperty("--section-progress", `${sectionProgress * 100}%`);
          return end;
        });

        timing = undefined;
        if (!compact.matches) {
          railX = origin.width - 20;
          const pendingPositions = entries.map((entry) => {
            entry.setHeading({ x: 0, y: activeHeadingOffset, scale: 1 });
            const { right, width } = entry.heading.getBoundingClientRect();
            entry.activeScaleX = Math.min(activeHeadingScale, (right - origin.left - 3) / width) * activeHeadingSize;
            entry.setHeading({ x: -activeHeadingInset, scaleX: entry.activeScaleX, scaleY: activeHeadingScaleY });
            entry.from = [...entry.pending.children].map((letter) => center(letter, origin));
            entry.to = [...entry.heading.children].map((letter) => center(letter, origin));
            const first = entry.from[0];
            const last = entry.from.at(-1);
            return first.y - (last.x - first.x) - 4;
          });

          if (railHeight > 0 && self.end > 0 && viewportRange < 1) {
            const scrollPerPixel = viewportRange * self.end / (railHeight * (1 - viewportRange));
            timing = getRulerTiming(railHeight, Math.min(...pendingPositions), scrollPerPixel, transitions[0]);
          }
        }
        update(self, true);
      },
    });

    function setInspecting(enabled) {
      const next = enabled && !atTop;
      if (next === inspecting && (!atTop || inspection.progress === 0)) return;
      inspecting = next;
      ruler.toggleAttribute("data-inspecting", next);
      inspectionTween?.kill();
      inspectionTween = gsap.to(inspection, {
        progress: next ? 1 : 0,
        duration: atTop || compact.matches || reducedMotion.matches ? 0 : (next ? 0.34 : 0.46),
        ease: "power2.inOut",
        onUpdate() {
          drawScale();
          drawOverview();
        },
      });
    }

    function seek(clientY) {
      const { top, height } = track.getBoundingClientRect();
      trigger.scroll(clamp((clientY - top) / height) * trigger.end);
    }

    function enterTrack(event) {
      if (event.pointerType === "mouse" && !compact.matches) setInspecting(true);
    }

    function leaveRuler() {
      if (dragPointer === null && document.activeElement !== track) setInspecting(false);
    }

    function startDrag(event) {
      if (event.button !== 0) return;
      event.preventDefault();
      setInspecting(true);
      dragPointer = event.pointerId;
      track.setPointerCapture(dragPointer);
      seek(event.clientY);
    }

    function moveDrag(event) {
      if (event.pointerId === dragPointer) seek(event.clientY);
    }

    function endDrag(event) {
      if (event.pointerId !== dragPointer) return;
      dragPointer = null;
      if (!ruler.matches(":hover")) leaveRuler();
    }

    function scrollByKey(event) {
      const scroll = trigger.scroll();
      const destinations = {
        ArrowUp: scroll - 48,
        ArrowDown: scroll + 48,
        PageUp: scroll - window.innerHeight,
        PageDown: scroll + window.innerHeight,
        Home: 0,
        End: trigger.end,
      };
      if (!Object.hasOwn(destinations, event.key)) return;
      event.preventDefault();
      trigger.scroll(gsap.utils.clamp(0, trigger.end, destinations[event.key]));
    }

    const interactions = new AbortController();
    const { signal } = interactions;
    track.addEventListener("pointerenter", enterTrack, { signal });
    ruler.addEventListener("pointerleave", leaveRuler, { signal });
    track.addEventListener("pointerdown", startDrag, { signal });
    track.addEventListener("pointermove", moveDrag, { signal });
    track.addEventListener("lostpointercapture", endDrag, { signal });
    track.addEventListener("focus", () => setInspecting(true), { signal });
    track.addEventListener("blur", leaveRuler, { signal });
    track.addEventListener("keydown", scrollByKey, { signal });
    compact.addEventListener("change", () => setInspecting(false), { signal });

    const refresh = () => {
      cancelAnimationFrame(refreshFrame);
      refreshFrame = requestAnimationFrame(() => trigger.refresh());
    };
    const observer = new ResizeObserver(refresh);
    elements.forEach((element) => observer.observe(element));
    observer.observe(main);
    observer.observe(ruler);
    reducedMotion.addEventListener("change", refresh);
    document.fonts.addEventListener("loadingdone", refresh);

    return () => {
      interactions.abort();
      inspectionTween?.kill();
      ruler.removeAttribute("data-inspecting");
      ruler.removeAttribute("data-overview");
      ruler.style.removeProperty("--overview-opacity");
      cancelAnimationFrame(refreshFrame);
      observer.disconnect();
      reducedMotion.removeEventListener("change", refresh);
      document.fonts.removeEventListener("loadingdone", refresh);
      scrollTween?.kill();
      trigger.kill();
    };
  }, [mainRef]);

  return (
    <nav className="section-ruler" ref={rulerRef} aria-label="Navegación lateral" data-at-top="">
      <div className="section-ruler-track" aria-hidden="true">
        <div className="section-ruler-ticks-window">
          <div className="section-ruler-ticks">
            {rulerTicks.map((percent) => (
              <span className="section-ruler-tick" key={percent} style={{ top: `${percent}%` }}>
                {percent}
              </span>
            ))}
          </div>
        </div>
        <span className="section-ruler-marker">
          <span className="section-ruler-percent" ref={progressLabelRef}>%000</span>
        </span>
      </div>
      <div
        ref={trackRef}
        className="section-ruler-scrollbar"
        role="scrollbar"
        tabIndex={0}
        aria-label="Desplazar la página"
        aria-controls="portfolio-content"
        aria-orientation="vertical"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={0}
      />
      {sections.map(({ id, label }, index) => (
        <a
          className="section-ruler-entry"
          key={id}
          href={`#${id}`}
          aria-label={label}
          onClick={(event) => followSection(event, id)}
          style={{ "--pending-row": sections.length - 1 - index }}
        >
          <span className="section-ruler-start" aria-hidden="true">
            <Letters label={label} />
          </span>
          <span
            className="section-ruler-heading"
            style={{ "--heading-row": index }}
            aria-hidden="true"
          >
            <Letters label={label} />
          </span>
          <span className="section-ruler-pending" aria-hidden="true">
            <Letters label={label} />
          </span>
          <span className="section-ruler-flight" aria-hidden="true">
            <Letters label={label} />
          </span>
          <span className="section-ruler-overview" aria-hidden="true">
            <Letters label={label} />
          </span>
        </a>
      ))}
    </nav>
  );
}

