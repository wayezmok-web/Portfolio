import {
  CATEGORY_META,
  OUTCOME_META,
  PROOF_META,
  STAGE_META,
  stageRangeLabel,
} from '../config';
import type { Project } from '../types';
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  CheckIcon,
  EditIcon,
  OutcomeIcon,
  XIcon,
} from './Icons';

interface ProjectDetailProps {
  project: Project;
  number: number;
  onEdit: () => void;
}

export function ProjectDetail({ project, number, onEdit }: ProjectDetailProps) {
  const outcome = OUTCOME_META[project.outcome];
  const stage = STAGE_META[project.stage];
  const proof = PROOF_META[project.proof];

  return (
    <section className="project-page" aria-labelledby="detail-title">
      <div className="container">
        <nav className="project-page__back" aria-label="Project navigation">
          <a href="#work">← All projects</a>
          <span>
            {CATEGORY_META[project.category].label} · {project.year}
          </span>
        </nav>

        <article
          className="detail detail--page"
          data-outcome={project.outcome}
        >
          <header className="detail__header">
            <div className="detail__topline">
              <span>Case file / {String(number).padStart(2, '0')}</span>
              <span>{CATEGORY_META[project.category].label}</span>
              <span>{project.year}</span>
            </div>

            <div className="detail__heading">
              <span className="outcome-pill">
                <OutcomeIcon outcome={project.outcome} size={13} />
                {outcome.label}
              </span>
              <h1 id="detail-title">{project.title}</h1>
              <p className="detail__kicker">{project.kicker}</p>
              <p className="detail__summary">{project.summary}</p>
            </div>

            <span className="detail__number" aria-hidden="true">
              {String(number).padStart(2, '0')}
            </span>
          </header>

          <div className="detail__body">
            <div className="detail__main">
              <section className="detail-block detail-block--worked">
                <h3>
                  <span className="detail-block__icon">
                    <CheckIcon size={16} />
                  </span>
                  What worked
                </h3>
                {project.succeeded.length > 0 ? (
                  <ul className="detail-list detail-list--worked">
                    {project.succeeded.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="detail-block__empty">Nothing recorded yet.</p>
                )}
              </section>

              <section className="detail-block detail-block--open">
                <h3>
                  <span className="detail-block__icon">
                    <XIcon size={16} />
                  </span>
                  What failed or is still open
                </h3>
                {project.failed.length > 0 ? (
                  <ul className="detail-list detail-list--failed">
                    {project.failed.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="detail-block__empty">Nothing recorded yet.</p>
                )}
              </section>

              {project.next.length > 0 && (
                <section className="detail-block detail-block--next">
                  <h3>
                    <span className="detail-block__icon">
                      <ArrowRightIcon size={16} />
                    </span>
                    Next moves
                  </h3>
                  <ol className="next-list">
                    {project.next.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ol>
                </section>
              )}
            </div>

            <aside className="detail__aside">
              <dl className="detail__meta">
                <div>
                  <dt>Outcome</dt>
                  <dd>
                    {outcome.label}
                    <small>{outcome.note}</small>
                  </dd>
                </div>
                <div>
                  <dt>Range</dt>
                  <dd>
                    {stageRangeLabel(project.stage)}
                    <small>{stage.note}</small>
                  </dd>
                </div>
                <div>
                  <dt>Proof</dt>
                  <dd>
                    {proof.label}
                    <small>{proof.note}</small>
                  </dd>
                </div>
                <div>
                  <dt>Discipline</dt>
                  <dd>{CATEGORY_META[project.category].label}</dd>
                </div>
                <div>
                  <dt>Year</dt>
                  <dd>{project.year}</dd>
                </div>
              </dl>

              {project.stack.length > 0 && (
                <div className="detail__section">
                  <h3>Stack &amp; tools</h3>
                  <ul className="detail__stack">
                    {project.stack.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="detail__section">
                <h3>Evidence on file</h3>
                {project.evidence.length > 0 ? (
                  <ul className="detail__evidence">
                    {project.evidence.map((item) => (
                      <li key={item}>{item}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="detail__no-link">
                    No evidence recorded yet. Add a test, demo, file or link.
                  </p>
                )}
              </div>

              {project.images.length > 0 && (
                <div className="detail__section">
                  <h3>Proof images</h3>
                  <ul className="detail__images">
                    {project.images.map((image) => (
                      <li key={image}>
                        <a href={image} target="_blank" rel="noreferrer">
                          <img
                            src={image}
                            alt={`${project.title} proof screenshot`}
                            loading="lazy"
                          />
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="detail__section">
                <h3>Links</h3>
                {project.links.length > 0 ? (
                  <ul className="detail__links">
                    {project.links.map((link) => (
                      <li key={link.url}>
                        <a href={link.url} target="_blank" rel="noreferrer">
                          {link.label}
                          <ArrowUpRightIcon size={15} />
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="detail__no-link">No public link recorded yet.</p>
                )}
              </div>

              <button
                className="btn btn--outline-dark btn--full detail__edit"
                type="button"
                onClick={onEdit}
              >
                <EditIcon size={16} />
                Edit case file
              </button>
            </aside>
          </div>
        </article>
      </div>
    </section>
  );
}
