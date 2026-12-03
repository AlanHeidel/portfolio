import "./Header.css";
import { useEffect, useRef, useState } from "react";
import { FaDownload } from "react-icons/fa";
import Icon from "../../assets/icon.svg";
import Icon2 from "../../assets/icon2.svg";
import SunIcon from "../../assets/theme/sun-icon.svg";
import MoonIcon from "../../assets/theme/moon-icon.svg";
import { scrollToId } from "../../utils/scrollToId.jsx";
import BurgerButton from "./BurgerButton/BurgerButton.jsx";
import { cvUrl } from "../../data/profile.js";

const FULL_NAME = "Alan Heidel";
const navLinks = [
  { label: "Inicio", id: "home" },
  { label: "Proyectos", id: "projects" },
  { label: "Sobre mí", id: "aboutme" },
  { label: "Skills", id: "skills" },
  { label: "Contacto", id: "contact" },
];

export default function Header({ theme, setTheme }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [displayName, setDisplayName] = useState(FULL_NAME);
  const headerRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (headerRef.current && !headerRef.current.contains(event.target)) {
        setMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const toggleTheme = () => setTheme((prev) => (prev === "dark" ? "light" : "dark"));

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const isDeleting = scrolled && displayName.length > 0;
    const isTyping = !scrolled && displayName.length < FULL_NAME.length;
    if (!isDeleting && !isTyping) return;

    const timeout = setTimeout(() => {
      setDisplayName((prev) =>
        scrolled ? prev.slice(0, -1) : FULL_NAME.slice(0, prev.length + 1)
      );
    }, 60);

    return () => clearTimeout(timeout);
  }, [scrolled, displayName]);

  const handleNavClick = (id) => {
    setMenuOpen(false);
    scrollToId(id);
  };

  const renderLinks = () => navLinks.map(({ label, id }) => (
    <li key={id}>
      <button
        className={!scrolled && id === "home" ? "active" : ""}
        onClick={() => handleNavClick(id)}
      >
        {label}
      </button>
    </li>
  ));

  return (
    <header ref={headerRef} className="site-header">
      <div className="header-container">
        <button type="button" onClick={() => handleNavClick("home")} aria-label="Alan Heidel, inicio" className="name-container">
          <span className="name-mark">
            <img src={Icon} alt="" width={18} height={18} />
            <span className="name">{displayName}</span>
            <img src={Icon2} alt="" width={18} height={18} />
          </span>
        </button>

        <nav className="header-nav-desktop" aria-label="Navegación principal">
          <ul className="header-list">{renderLinks()}</ul>
        </nav>

        <div className="header-actions">
          <button className="theme-toggle" onClick={toggleTheme} aria-label="Cambiar tema">
            <img
              src={SunIcon}
              alt=""
              className={`theme-icon ${theme === "dark" ? "show" : ""}`}
            />
            <img
              src={MoonIcon}
              alt=""
              className={`theme-icon ${theme === "light" ? "show" : ""}`}
            />
          </button>
          <a className="header-cv" href={cvUrl} target="_blank" rel="noreferrer" aria-label="Descargar CV">
            <FaDownload aria-hidden="true" />
            <span><span className="header-cv-verb">Descargar </span>CV</span>
          </a>
          <div className="burger-button-container">
            <BurgerButton open={menuOpen} setOpen={setMenuOpen} />
          </div>
        </div>
      </div>
      <div className={`menu-mobile ${menuOpen ? "open" : ""}`}>
        <nav className="header-nav-mobile" aria-label="Navegación principal">
          <ul className="header-list">{renderLinks()}</ul>
        </nav>
      </div>
    </header>
  );
}
