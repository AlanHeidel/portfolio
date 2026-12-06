import { useEffect, useLayoutEffect, useRef } from "react";
import DotField from "../components/backgrounds/DotField/DotField";
import Avatar from "../assets/img-personal.webp";
import DitheredAvatar from "../assets/Hero/img-personal-dithered.png";
import { scrollToId } from "../utils/scrollToId.jsx";
import {
  FaGithub,
  FaLinkedin,
  FaEnvelope,
  FaFolderOpen,
  FaDownload,
  FaArrowDown,
} from "react-icons/fa";
import Slider from "../components/Slider/Slider.jsx";
import AboutSection from "../components/AboutSection/AboutSection.jsx";
import SkillsSection from "../components/SkillsSection/SkillsSection.jsx";
import ContactSection from "../components/ContactSection/ContactSection.jsx";
import FeaturedProjects from "../components/FeaturedProjects/FeaturedProjects.jsx";
import SectionRuler from "../components/SectionRuler/SectionRuler.jsx";
import ParticleOrbit from "../components/ParticleOrbit/ParticleOrbit.jsx";
import { cvUrl } from "../data/profile.js";
import "./HomePage.css";

const titleLines = ["Hola, soy", "Alan Heidel"];

function HeroTitle() {
  const decodeRef = useRef(null);

  useLayoutEffect(() => {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (reducedMotion.matches) return;

    const overlay = decodeRef.current;
    const startedAt = performance.now();
    let frameId;
    let lastShuffle = -1;

    function decode(now) {
      const elapsed = now - startedAt;
      if (elapsed >= 1_250 || reducedMotion.matches) {
        overlay.hidden = true;
        return;
      }

      const shuffle = Math.floor(elapsed / 32);
      if (shuffle !== lastShuffle) {
        lastShuffle = shuffle;
        const revealedCount = Math.floor(elapsed / 70);
        let position = 0;

        titleLines.forEach((line, index) => {
          overlay.children[index].textContent = Array.from(line, (character) => {
            if (character === " " || character === ",") return character;
            if (position++ < revealedCount) return character;
            const characters = "il".includes(character) ? "|!:." : "#$&?<>+=*01";
            return characters[Math.floor(Math.random() * characters.length)];
          }).join("");
        });
      }

      frameId = window.requestAnimationFrame(decode);
    }

    decode(startedAt);
    overlay.hidden = false;

    return () => {
      window.cancelAnimationFrame(frameId);
      overlay.hidden = true;
    };
  }, []);

  return (
    <h1 className="title" id="home-title">
      <span className="hero-title-decode" aria-hidden="true" ref={decodeRef} hidden>
        {titleLines.map((line) => <span className="hero-title-line" key={line} />)}
      </span>
      <span className="hero-title-text">
        {titleLines[0]} <span className="hero-title-line">{titleLines[1]}</span>
      </span>
    </h1>
  );
}

function revealAvatarDither(event) {
  if (event.pointerType === "touch") return;

  const portrait = event.currentTarget;
  const { left, top, width, height } = portrait.getBoundingClientRect();
  portrait.style.setProperty("--reveal-x", `${((event.clientX - left) / width) * 100}%`);
  portrait.style.setProperty("--reveal-y", `${((event.clientY - top) / height) * 100}%`);
  portrait.setAttribute("data-reveal", "");
}

function hideAvatarDither(event) {
  event.currentTarget.removeAttribute("data-reveal");
}

const portraitGridSize = 24;

function HeroPortrait() {
  const portraitRef = useRef(null);

  useEffect(() => {
    const portrait = portraitRef.current;
    let cancelled = false;

    const images = Array.from(portrait.querySelectorAll("img"), (image) => image.decode());
    Promise.allSettled(images).then(() => {
      if (cancelled) return;

      portrait.querySelectorAll(".avatar-assembly-pixel").forEach((pixel) => {
        pixel.style.setProperty("--assembly-delay", `${Math.round(Math.random() * 950)}ms`);
      });
      portrait.setAttribute("data-assembly-ready", "");
    });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="avatar-wrapper">
      <div
        className="avatar-portrait"
        ref={portraitRef}
        onPointerEnter={revealAvatarDither}
        onPointerMove={revealAvatarDither}
        onPointerLeave={hideAvatarDither}
        onPointerCancel={hideAvatarDither}
      >
        <svg className="avatar-assembly-definitions" width="0" height="0" aria-hidden="true">
          <defs>
            <mask id="hero-avatar-assembly" maskContentUnits="objectBoundingBox" shapeRendering="crispEdges">
              {Array.from({ length: portraitGridSize ** 2 }, (_, index) => (
                <rect
                  className="avatar-assembly-pixel"
                  key={index}
                  x={(index % portraitGridSize) / portraitGridSize}
                  y={Math.floor(index / portraitGridSize) / portraitGridSize}
                  width={1 / portraitGridSize}
                  height={1 / portraitGridSize}
                  fill="white"
                />
              ))}
            </mask>
          </defs>
        </svg>
        <img src={DitheredAvatar} alt="" />
        <div className="avatar-portrait-assembly">
          <img className="avatar-portrait-color" src={Avatar} alt="Alan Heidel" />
        </div>
      </div>
    </div>
  );
}

export default function HomePage({ colors }) {
  const mainRef = useRef(null);
  const emailDialogRef = useRef(null);

  return (
    <div className="home-page">
      <main className="main-content" id="portfolio-content" ref={mainRef}>
        <section className="index-container" id="home" aria-labelledby="home-title">
          <div className="hero-frame">
            <div className="index-main-content">
              <div className="background-container" aria-hidden="true">
                <DotField
                  dotRadius={3}
                  dotSpacing={25}
                  gradientFrom={colors.base}
                  gradientTo={colors.base}
                  glowRadius={100}
                  glowColor="transparent"
                />
              </div>
              <div className="presentation-container">
                <div>
                  <HeroTitle />
                  <span className="sub-title">Cloud y ciberseguridad</span>
                </div>
                <div className="description-content">
                  <p>
                    <span className="span-text">Casi 2 años de experiencia</span> desarrollando
                    aplicaciones web. Hoy estudio cómo se diseñan, despliegan y protegen los
                    sistemas en la nube.
                  </p>
                </div>
                <div className="buttons-container">
                  <button className="btn-primary" onClick={() => scrollToId("projects")}>
                    <FaFolderOpen size={18} className="icon-btn" />
                    Ver proyectos
                  </button>
                  <a
                    className="btn-secondary"
                    href={cvUrl}
                    target="_blank"
                    rel="noreferrer"
                  >
                    <FaDownload size={18} className="icon-btn" />
                    Descargar CV
                  </a>
                </div>
                <div>
                  <div className="social-contact">
                    <a
                      href="https://www.linkedin.com/in/alanheidel/"
                      target="_blank"
                      rel="noreferrer"
                      aria-label="LinkedIn"
                    >
                      <FaLinkedin className="social-icon" aria-hidden="true" />
                    </a>
                    <a href="https://github.com/AlanHeidel" target="_blank" rel="noreferrer" aria-label="GitHub">
                      <FaGithub className="social-icon" aria-hidden="true" />
                    </a>
                    <button
                      type="button"
                      aria-label="Enviar email"
                      aria-haspopup="dialog"
                      onClick={() => emailDialogRef.current?.showModal()}
                    >
                      <FaEnvelope className="social-icon" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
              <div className="avatar-content">
                <HeroPortrait />
                <ParticleOrbit color={colors.active} />
              </div>
            </div>

            <div className="slider-scrolldown-container">
              <div className="slider-wrapper">
                <Slider />
              </div>

              <button
                className="scrolldown-btn"
                aria-label="Ir a proyectos destacados"
                onClick={() => scrollToId("projects")}
              >
                <FaArrowDown aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>

        <section id="projects" aria-labelledby="featured-projects-title">
          <div className="section-caption" aria-hidden="true">Mis proyectos</div>
          <FeaturedProjects />
        </section>

        <AboutSection />

        <SkillsSection />

        <ContactSection particleColor={colors.active} dialogRef={emailDialogRef} />
      </main>
      <SectionRuler mainRef={mainRef} />
    </div>
  );
}
