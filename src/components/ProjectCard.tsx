import type { KeyboardEvent } from 'react';
import { CATEGORY_META, OUTCOME_META, PROOF_META } from '../config';
import type { Project } from '../types';
import {
  ArrowUpRightIcon,
  CheckIcon,
  OutcomeIcon,
  XIcon,
} from './Icons';

interface ProjectCardProps {
  project: Project;
  index: number;
  onOpen: (projectId: string) => void;
}

export function ProjectCard({ project, index, onOpen }: ProjectCardProps) {
  const featured = project.featured;
  const workedLimit = featured ? 2 : 1;
  const failedLimit = featured ? 2 : 1;
  const worked = project.succeeded.slice(0, workedLimit);
  const failed = project.failed.slice(0, failedLimit);
  const workedMore = Math.max(0, project.succeeded.length - worked.length);
  const failedMore = Math.max(0, project.failed.length - failed.length);
  const stackLimit = featured ? 6 : 4;
  const stack = project.stack.slice(0, stackLimit);
  const stackMore = Math.max(0, project.stack.length - stack.length);

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onOpen(project.id);
    }
  };

  return (
    <article
      className={`project-card${featured ? ' project-card--featured' : ''}`}
      data-outcome={project.outcome}
      role="button"
      tabIndex={0}
      onClick={() => onOpen(project.id)}
      onKeyDown={handleKeyDown}
      aria-label={`Open case file: ${project.title}`}
    >
      <div className="project-card__top">
        <span className="project-card__index">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="project-card__category">
          {CATEGORY_META[project.category].label}
        </span>
        <span className="outcome-pill">
          <OutcomeIcon outcome={project.outcome} size={13} />
          {OUTCOME_META[project.outcome].label}
        </span>
      </div>

      <div className="project-card__content">
        <p className="project-card__kicker">{project.kicker}</p>
        <h3 className="project-card__title">{project.title}</h3>
        <p className="project-card__summary">{project.summary}</p>
      </div>

      <div className="project-card__evidence">
        <div className="evidence evidence--worked">
          <h4>
            <CheckIcon size={14} />
            What worked
          </h4>
          {worked.length > 0 ? (
            <ul>
              {worked.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="evidence__empty">Not recorded yet.</p>
          )}
          {workedMore > 0 && (
            <p className="evidence__more">+{workedMore} more in case file</p>
          )}
        </div>

        <div className="evidence evidence--open">
          <h4>
            <XIcon size={14} />
            Failed / open
          </h4>
          {failed.length > 0 ? (
            <ul>
              {failed.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          ) : (
            <p className="evidence__empty">Not recorded yet.</p>
          )}
          {failedMore > 0 && (
            <p className="evidence__more">+{failedMore} more in case file</p>
          )}
        </div>
      </div>

      {stack.length > 0 && (
        <ul className="project-card__stack" aria-label="Stack and tools">
          {stack.map((item) => (
            <li key={item}>{item}</li>
          ))}
          {stackMore > 0 && <li className="stack-more">+{stackMore}</li>}
        </ul>
      )}

      <div className="project-card__footer">
        <div className="project-card__meta">
          <span className="project-card__year">{project.year}</span>
          <span className="proof-tag" data-proof={project.proof}>
            <span className="proof-tag__mark" aria-hidden="true" />
            {PROOF_META[project.proof].label}
          </span>
        </div>
        <span className="project-card__open">
          Open case file
          <ArrowUpRightIcon size={15} />
        </span>
      </div>
    </article>
  );
}
