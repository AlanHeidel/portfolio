import { FaArrowUpRightFromSquare } from "react-icons/fa6";
import { featuredProjects } from "../../data/projects.jsx";
import ProjectCard from "./ProjectCard.jsx";
import "./FeaturedProjects.css";

export default function FeaturedProjects() {
  return (
    <div className="featured-projects">
      <div className="featured-projects-intro">
        <h2 id="featured-projects-title">Proyectos destacados</h2>
        <p>Una selección de productos, herramientas y experimentos que diseñé y desarrollé.</p>
        <a href="https://github.com/AlanHeidel?tab=repositories" target="_blank" rel="noreferrer" className="featured-projects-all">
          Ver más en GitHub
          <FaArrowUpRightFromSquare aria-hidden="true" />
        </a>
      </div>

      <div className="featured-projects-stack">
        {featuredProjects.map((project, index) => (
          <ProjectCard key={project.title} project={project} number={index + 1} />
        ))}
      </div>
    </div>
  );
}
