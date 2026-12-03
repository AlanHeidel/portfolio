import { FaArrowUpRightFromSquare, FaGithub } from "react-icons/fa6";
import "./ProjectCard.css";

export default function ProjectCard({ project, number }) {
  const { title, type, image, description, tags, liveUrl, repoUrl } = project;

  return (
    <article className="project-card">
      <div className="project-card-meta">
        <span className="project-card-number" aria-hidden="true">{String(number).padStart(2, "0")}</span>
        <span>{type}</span>
      </div>
      <img className="project-card-image" src={image} alt="" draggable="false" />
      <div className="project-card-copy">
        <h3>{title}</h3>
        <p>{description}</p>
        <ul className="project-card-tags" aria-label="Tecnologías">
          {tags.slice(0, 4).map((name) => <li key={name}>{name}</li>)}
        </ul>
      </div>
      {(liveUrl || repoUrl) && (
        <div className="project-card-links">
          {liveUrl && (
            <a href={liveUrl} target="_blank" rel="noreferrer" aria-label={`Ver demo de ${title}`}>
              Ver demo <FaArrowUpRightFromSquare aria-hidden="true" />
            </a>
          )}
          {repoUrl && (
            <a href={repoUrl} target="_blank" rel="noreferrer" aria-label={`Ver código de ${title}`}>
              Ver código <FaGithub aria-hidden="true" />
            </a>
          )}
        </div>
      )}
    </article>
  );
}
