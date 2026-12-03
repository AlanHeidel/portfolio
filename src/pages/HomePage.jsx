import { useRef } from "react";
import DotField from "../components/backgrounds/DotField/DotField";
import Avatar from "../assets/img-personal.webp";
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
                  <h1 className="title" id="home-title">Hola, soy <span>Alan Heidel</span></h1>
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
                <div className="avatar-wrapper">
                  <img src={Avatar} alt="Alan Heidel" />
                </div>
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
