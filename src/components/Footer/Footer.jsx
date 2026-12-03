import { FaArrowUp, FaEnvelope, FaGithub, FaLinkedin } from "react-icons/fa";
import { Link } from "react-router-dom";
import IconLogo from "../../assets/icon.svg";
import IconLogo2 from "../../assets/icon2.svg";
import { scrollToId } from "../../utils/scrollToId.jsx";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="creator">
          <button className="btn-footer" onClick={() => scrollToId("home")}>
            <img src={IconLogo} alt="icon-logo" />
            <img src={IconLogo2} alt="icon-logo" />
          </button>
          <span>© 2026 Alan Heidel</span>
        </div>
        <button
          className="footer-back-to-top"
          type="button"
          aria-label="Volver arriba"
          onClick={() => scrollToId("home")}
        >
          <FaArrowUp aria-hidden="true" />
          <span className="footer-back-to-top-tooltip" aria-hidden="true">Volver arriba</span>
        </button>
        <div className="social-links-footer">
          <a href="https://www.linkedin.com/in/AlanHeidel/" target="_blank" rel="noreferrer">
            <i>
              <FaLinkedin />
            </i>
          </a>

          <a href="https://github.com/AlanHeidel" target="_blank" rel="noreferrer">
            <i>
              <FaGithub />
            </i>
          </a>

          <Link to="/#contact" aria-label="Ir a Contacto">
            <i>
              <FaEnvelope />
            </i>
          </Link>
        </div>
      </div>
    </footer>
  );
}
