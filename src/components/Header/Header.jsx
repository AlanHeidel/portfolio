import "./Header.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { FaDownload } from "react-icons/fa";
import Icon from "../../assets/icon.svg";
import Icon2 from "../../assets/icon2.svg";
import SunIcon from "../../assets/theme/sun-icon.svg";
import MoonIcon from "../../assets/theme/moon-icon.svg";
import { scrollToId } from "../../utils/scrollToId.jsx";
import { cvUrl } from "../../data/profile.js";
import { sections } from "../../data/sections.js";
import BurgerButton from "./BurgerButton/BurgerButton.jsx";

const FULL_NAME = "Alan Heidel";
const mobileLinks = [{ id: "home", label: "Inicio" }, ...sections];

export default function Header({ theme, setTheme, menuOpen, setMenuOpen }) {
  const [scrolled, setScrolled] = useState(false);
  const [displayName, setDisplayName] = useState(FULL_NAME);
  const headerRef = useRef(null);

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

  const closeMenu = useCallback(() => {
    setMenuOpen(false);
    headerRef.current.querySelector(".burger-button")?.focus({ preventScroll: true });
  }, [setMenuOpen]);

  useEffect(() => {
    if (!menuOpen) return;

    const desktop = window.matchMedia("(min-width: 769px)");
    const listeners = new AbortController();
    const { signal } = listeners;

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeMenu();
    }, { signal });
    desktop.addEventListener("change", (event) => {
      if (event.matches) setMenuOpen(false);
    }, { signal });

    return () => listeners.abort();
  }, [menuOpen, closeMenu, setMenuOpen]);

  function navigateTo(id) {
    if (menuOpen) {
      setMenuOpen(false);
      requestAnimationFrame(() => scrollToId(id));
    } else {
      scrollToId(id);
    }
  }

  return (
    <header className="site-sidebar" ref={headerRef} data-menu-open={menuOpen ? "" : undefined}>
      <button type="button" onClick={() => navigateTo("home")} aria-label="Alan Heidel, inicio" className="sidebar-brand">
        <img src={Icon} alt="" width={20} height={20} />
        <span className="sidebar-name">{displayName}</span>
        <img src={Icon2} alt="" width={20} height={20} />
      </button>

      <div className="sidebar-actions">
        <button type="button" className="theme-toggle" onClick={toggleTheme} aria-label="Cambiar tema">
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

        <a className="sidebar-cv" href={cvUrl} target="_blank" rel="noreferrer" aria-label="Descargar CV">
          <FaDownload aria-hidden="true" />
          <span><span className="sidebar-cv-verb">Descargar </span>CV</span>
        </a>
        <div className="mobile-menu-toggle">
          <BurgerButton open={menuOpen} setOpen={setMenuOpen} controls="mobile-navigation" />
        </div>
      </div>

      {menuOpen && (
        <button type="button" className="mobile-nav-backdrop" aria-label="Cerrar menú" tabIndex={-1} onClick={closeMenu} />
      )}
      <nav className="mobile-nav" id="mobile-navigation" aria-label="Navegación principal" hidden={!menuOpen}>
        <ul>
          {mobileLinks.map(({ id, label }) => (
            <li key={id}>
              <a href={`#${id}`} onClick={(event) => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                navigateTo(id);
              }}>
                {label}
              </a>
            </li>
          ))}
        </ul>
      </nav>
    </header>
  );
}
