import ppa from "../assets/projects/ppa-img.jpg";
import saas from "../assets/projects/image-saas.jpg";
import mediapipe from "../assets/projects/mediapipe-img.jpg";

export const featuredProjects = [
  {
    title: "AI Face Detection",
    description: "Aplicación que detecta puntos faciales en tiempo real y dibuja el resultado sobre el video de la cámara, directamente en el navegador.",
    image: mediapipe,
    tags: ["React", "TypeScript", "MediaPipe", "Computer Vision", "Tailwind"],
    repoUrl: "https://github.com/AlanHeidel/proyecto-mediapipe",
    liveUrl: "https://proyecto-mediapipe.vercel.app/",
    type: "AI Web App",
  },
  {
    title: "SAAS Deportes",
    description: "Plataforma de reservas online para complejos deportivos. Permite consultar canchas disponibles y gestionar turnos, clientes y pagos desde un panel.",
    image: saas,
    tags: ["React", "Node.js", "Express", "Mikro ORM", "PostgreSQL", "TypeScript", "Tailwind"],
    liveUrl: "https://reservas-saas-gold.vercel.app/",
    type: "Full Stack",
  },
  {
    title: "Restaurante",
    description: "Sistema de reservas y pedidos para restaurantes, con un panel que reúne la gestión de clientes, reservas y pedidos.",
    image: ppa,
    tags: ["React", "Node.js", "Express", "TypeScript", "MySQL", "Mikro ORM"],
    repoUrl: "https://github.com/AlanHeidel/fullstack-tp-utnfrro",
    liveUrl: "https://utnfrro-frontend.vercel.app/",
    type: "Full Stack",
  },
];
