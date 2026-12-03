import { useEffect, useRef, useState } from "react";
import { FaGithub, FaLinkedinIn } from "react-icons/fa6";
import { FiArrowUpRight, FiCopy, FiMail, FiX } from "react-icons/fi";
import { SiGmail } from "react-icons/si";
import ContactParticleField from "./ContactParticleField.jsx";
import "./ContactSection.css";

const emailAddress = "alanmax2015.aheidel@gmail.com";
const mailto = `mailto:${emailAddress}`;
const gmail = `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(emailAddress)}`;
const channels = [
  { name: "LinkedIn", description: "Perfil profesional", href: "https://www.linkedin.com/in/AlanHeidel/", icon: FaLinkedinIn },
  { name: "GitHub", description: "Código y proyectos", href: "https://github.com/AlanHeidel", icon: FaGithub },
];

function ChannelContent(channel) {
  const { name, description } = channel;
  return (
    <>
      <span className="contact-channel-icon" aria-hidden="true"><channel.icon /></span>
      <span className="contact-channel-name">{name}</span>
      <span className="contact-channel-description">{description}</span>
      <FiArrowUpRight className="contact-channel-arrow" aria-hidden="true" />
    </>
  );
}

export default function ContactSection({ particleColor, dialogRef }) {
  const tooltipTimer = useRef(null);
  const [copyStatus, setCopyStatus] = useState("");

  useEffect(() => () => window.clearTimeout(tooltipTimer.current), []);

  function openEmail() {
    dialogRef.current.showModal();
  }

  function clearCopyStatus() {
    window.clearTimeout(tooltipTimer.current);
    setCopyStatus("");
  }

  function closeOnBackdrop(event) {
    const dialog = event.currentTarget;
    if (event.target !== dialog) return;

    const { left, right, top, bottom } = dialog.getBoundingClientRect();
    if (event.clientX < left || event.clientX > right || event.clientY < top || event.clientY > bottom) {
      dialog.close();
    }
  }

  async function copyEmail() {
    let message;
    try {
      await navigator.clipboard.writeText(emailAddress);
      message = "Dirección copiada";
    } catch {
      message = "No se pudo copiar";
    }

    if (!dialogRef.current?.open) return;
    window.clearTimeout(tooltipTimer.current);
    setCopyStatus(message);
    tooltipTimer.current = window.setTimeout(() => setCopyStatus(""), 2000);
  }

  return (
    <section id="contact" aria-labelledby="contact-title">
      <ContactParticleField color={particleColor} />
      <div className="section-caption" aria-hidden="true">Contacto</div>
      <div className="contact-frame">
        <div className="contact-intro">
          <h2 id="contact-title">Conectemos</h2>
          <p>Estoy abierto a nuevas oportunidades profesionales, proyectos y colaboraciones.</p>
          <button className="contact-email" type="button" onClick={openEmail} aria-haspopup="dialog">
            Enviar email <FiArrowUpRight aria-hidden="true" />
          </button>
        </div>

        <div className="contact-channels">
          <h3>Canales de contacto</h3>
          <ul>
            <li>
              <button className="contact-channel-link" type="button" onClick={openEmail} aria-haspopup="dialog">
                <ChannelContent name="Email" description="Contacto directo" icon={FiMail} />
              </button>
            </li>
            {channels.map(({ name, description, href, icon }) => (
              <li key={name}>
                <a className="contact-channel-link" href={href} target="_blank" rel="noreferrer">
                  <ChannelContent name={name} description={description} icon={icon} />
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
      <dialog
        className="contact-email-dialog"
        ref={dialogRef}
        onClick={closeOnBackdrop}
        onClose={clearCopyStatus}
        aria-labelledby="contact-email-title"
      >
        <div className="contact-email-dialog-heading">
          <h3 id="contact-email-title">Enviar email</h3>
          <form method="dialog">
            <button type="submit" aria-label="Cerrar"><FiX aria-hidden="true" /></button>
          </form>
        </div>
        <div className="contact-email-options">
          <button type="button" onClick={() => window.open(gmail, "_blank", "noopener,noreferrer")}>
            <SiGmail aria-hidden="true" /> Redactar en Gmail
          </button>
          <button type="button" onClick={() => window.location.assign(mailto)}>
            <FiMail aria-hidden="true" /> Abrir en app de correo
          </button>
          <div className="contact-email-copy">
            <button type="button" onClick={copyEmail}>
              <FiCopy aria-hidden="true" /> Copiar dirección
            </button>
            {copyStatus && <span className="contact-copy-tooltip" role="status">{copyStatus}</span>}
          </div>
        </div>
      </dialog>
    </section>
  );
}
