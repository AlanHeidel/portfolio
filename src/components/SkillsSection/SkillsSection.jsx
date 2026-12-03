import { FiArrowUpRight } from "react-icons/fi";
import { certifications, softSkills, technicalSkills } from "../../data/skills.js";
import "./SkillsSection.css";

export default function SkillsSection() {
  return (
    <section className="skills-section" id="skills" aria-labelledby="skills-title">
      <div className="section-caption" aria-hidden="true">Skills</div>
      <div className="skills-frame">
        <header className="skills-heading">
          <h2 id="skills-title">Skills</h2>
          <p>Conocimientos técnicos y habilidades que aplico al desarrollar proyectos, combinando herramientas, buenas prácticas y trabajo en equipo.</p>
        </header>

        <section className="skills-band" aria-labelledby="technical-skills-title">
          <div className="skills-band-intro">
            <span className="skills-band-number" aria-hidden="true">01</span>
            <h3 id="technical-skills-title">Skills técnicas</h3>
            <p>Tecnologías y herramientas que uso para construir soluciones robustas y funcionales.</p>
          </div>
          <div className="skills-tech-grid">
            {technicalSkills.map(({ title, skills }) => (
              <div className="skills-tech-group" key={title}>
                <h4>{title}</h4>
                <ul>
                  {skills.map((skill) => (
                    <li key={skill.name}>
                      <skill.icon aria-hidden="true" />
                      <span>{skill.name}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section className="skills-band" aria-labelledby="soft-skills-title">
          <div className="skills-band-intro">
            <span className="skills-band-number" aria-hidden="true">02</span>
            <h3 id="soft-skills-title">Skills blandas</h3>
            <p>Habilidades que me permiten trabajar en equipo, resolver problemas y adaptarme a distintos desafíos.</p>
          </div>
          <ul className="skills-soft-grid">
            {softSkills.map(({ title, description }) => (
              <li className="skills-soft-item" key={title}>
                <h4>{title}</h4>
                <p>{description}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="skills-band" aria-labelledby="certifications-title">
          <div className="skills-band-intro">
            <span className="skills-band-number" aria-hidden="true">03</span>
            <h3 id="certifications-title">Certificaciones</h3>
          </div>
          <ul className="skills-cert-list">
            {certifications.map(({ issuer, title, badge, url, status }) => {
              const content = (
                <>
                  {badge && (
                    <span className="skills-cert-icon" aria-hidden="true">
                      <img src={badge} alt="" width={112} height={112} />
                    </span>
                  )}
                  <div className="skills-cert-copy">
                    <h4>{title ?? issuer}</h4>
                    {title && <p>{issuer}</p>}
                  </div>
                  {status && <span className="skills-cert-status">{status}</span>}
                </>
              );

              return (
                <li className="skills-cert-item" key={`${issuer}:${title ?? ""}`}>
                  {url ? (
                    <a className="skills-cert-content skills-cert-link" href={url} target="_blank" rel="noreferrer">
                      {content}
                      <FiArrowUpRight className="skills-cert-arrow" aria-hidden="true" />
                    </a>
                  ) : (
                    <div className="skills-cert-content">{content}</div>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      </div>
    </section>
  );
}
