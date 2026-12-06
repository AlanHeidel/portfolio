import "./BurgerButton.css"

export default function BurgerButton({ open, setOpen, controls }) {
    return (
        <button
            type="button"
            className={`burger-button ${open ? "open" : ""}`}
            onClick={() => setOpen((wasOpen) => !wasOpen)}
            aria-label={open ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={open}
            aria-controls={controls}
        >
            <span className="top"></span>
            <span className="middle"></span>
            <span className="bottom"></span>
        </button>
    );
}
