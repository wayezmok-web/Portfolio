import { CATEGORY_META, OUTCOME_META } from '../config';
import type { Project } from '../types';
import { ArrowRightIcon, OutcomeIcon } from './Icons';

interface ProjectCardProps {
  project: Project;
  index: number;
}

export function ProjectCard({ project, index }: ProjectCardProps) {
  return (
    <a
      className="project-row"
      href={`#/project/${encodeURIComponent(project.id)}`}
      data-outcome={project.outcome}
      aria-label={`Open project: ${project.title}`}
    >
      <span className="project-row__index">
        {String(index + 1).padStart(2, '0')}
      </span>

      <span className="project-row__body">
        <span className="project-row__meta">
          <span>{CATEGORY_META[project.category].label}</span>
          <span>{project.year}</span>
        </span>
        <span className="project-row__kicker">{project.kicker}</span>
        <span className="project-row__title">{project.title}</span>
        <span className="project-row__summary">{project.summary}</span>
      </span>

      <span className="project-row__aside">
        <span className="outcome-pill">
          <OutcomeIcon outcome={project.outcome} size={13} />
          {OUTCOME_META[project.outcome].label}
        </span>
        <span className="project-row__open">
          Open project
          <ArrowRightIcon size={15} />
        </span>
      </span>
    </a>
  );
}
