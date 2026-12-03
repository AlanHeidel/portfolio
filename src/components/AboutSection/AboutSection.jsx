import { FaDownload, FaGithub, FaLinkedin } from "react-icons/fa6";
import { FiBookOpen, FiBriefcase, FiCode, FiCompass, FiUser } from "react-icons/fi";
import portrait from "../../assets/img-personal.webp";
import { cvUrl } from "../../data/profile.js";
import "./AboutSection.css";

const details = [
  {
    title: "Formación",
    icon: FiBookOpen,
    description: "Estudio Ingeniería en Sistemas en la UTN, Facultad Regional Rosario. Inglés intermedio autodidacta, con buena comprensión lectora y técnica.",
  },
  {
    title: "Experiencia en desarrollo",
    icon: FiCode,
    description: "Desarrollé aplicaciones web con React y Node.js, integré APIs y modelé bases de datos relacionales. Por ejemplo, trabajé en un sistema de reservas con un panel para administrar turnos, clientes y pagos.",
  },
  {
    title: "Áreas de interés",
    icon: FiCompass,
    description: "Quiero profundizar en arquitectura de sistemas en la nube, redes y gestión de accesos. Me interesa cómo esas decisiones afectan la seguridad y la disponibilidad de una aplicación.",
  },
  {
    title: "Disponibilidad",
    icon: FiBriefcase,
    description: "Me interesan oportunidades presenciales o remotas en equipos de cloud o seguridad, donde pueda aportar mi experiencia en desarrollo y seguir formándome.",
  },
];

export default function AboutSection() {
  return (
    <section className="about-section" id="aboutme" aria-labelledby="about-title">
      <div className="section-caption" aria-hidden="true">Sobre mí</div>
      <div className="about-frame">
        <header className="about-heading">
          <h2 id="about-title">Más allá del código.</h2>
          <p>Mi recorrido en desarrollo y cómo estoy orientando mi formación hacia cloud y seguridad.</p>
        </header>

        <div className="about-layout">
          <div className="about-identity">
            <div className="about-portrait">
              <img src={portrait} alt="Retrato de Alan Heidel" loading="lazy" />
            </div>
            <div className="about-identity-copy">
              <p className="about-name">Alan Heidel</p>
              <p>Cloud y ciberseguridad</p>
              <p className="about-location">Rosario, Argentina</p>
            </div>
          </div>

          <div className="about-details">
            <article className="about-panel about-profile">
              <div className="about-panel-icon" aria-hidden="true"><FiUser /></div>
              <h3>Perfil profesional</h3>
              <p>Soy estudiante avanzado de Ingeniería en Sistemas. Empecé desarrollando aplicaciones web y hoy estoy orientando mi formación a cloud y ciberseguridad. Me interesa entender cómo se despliega, opera y protege una aplicación.</p>
            </article>
            {details.map((detail) => (
              <article className="about-panel" key={detail.title}>
                <div className="about-panel-icon" aria-hidden="true"><detail.icon /></div>
                <h3>{detail.title}</h3>
                <p>{detail.description}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="about-actions">
          <a className="about-cv" href={cvUrl} target="_blank" rel="noreferrer">
            <FaDownload aria-hidden="true" /> Descargar CV
          </a>
          <div className="about-socials" aria-label="Contacto">
            <a href="https://github.com/AlanHeidel" target="_blank" rel="noreferrer" aria-label="GitHub">
              <FaGithub aria-hidden="true" />
            </a>
            <a href="https://linkedin.com/in/AlanHeidel" target="_blank" rel="noreferrer" aria-label="LinkedIn">
              <FaLinkedin aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
