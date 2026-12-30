import { LEDGER_GAPS, LEDGER_WINS, type LedgerEntry } from '../data/outcomes';
import type { Project } from '../types';
import { ArrowUpRightIcon, CheckIcon, XIcon } from './Icons';

interface OutcomesLedgerProps {
  projects: Project[];
  onOpenProject: (projectId: string) => void;
}

export function OutcomesLedger({
  projects,
  onOpenProject,
}: OutcomesLedgerProps) {
  const byId = new Map(projects.map((project) => [project.id, project]));

  const resolve = (entries: LedgerEntry[]) =>
    entries.flatMap((entry) => {
      const project = byId.get(entry.projectId);
      return project ? [{ ...entry, project }] : [];
    });

  const wins = resolve(LEDGER_WINS);
  const gaps = resolve(LEDGER_GAPS);

  return (
    <section className="ledger" id="outcomes" aria-labelledby="ledger-title">
      <div className="container">
        <header className="ledger__header">
          <div>
            <p className="section-label section-label--brass">
              II / Outcomes ledger
            </p>
            <h2 className="section-title section-title--light" id="ledger-title">
              What held.
              <br />
              <span className="section-title__accent">What broke.</span>
            </h2>
          </div>
          <p className="ledger__intro">
            A portfolio is more useful when it records the failures too. Each
            line below is pulled from a case file. Select one to read the full
            entry.
          </p>
        </header>

        <div className="ledger__columns">
          <div className="ledger__column ledger__column--wins">
            <div className="ledger__column-head">
              <span className="ledger__icon">
                <CheckIcon size={16} />
              </span>
              <h3>What worked</h3>
              <span className="ledger__count">
                {String(wins.length).padStart(2, '0')}
              </span>
            </div>
            <ul className="ledger__list">
              {wins.map((entry) => (
                <li key={`${entry.projectId}-${entry.text}`}>
                  <button
                    type="button"
                    onClick={() => onOpenProject(entry.projectId)}
                  >
                    <span className="ledger__text">{entry.text}</span>
                    <span className="ledger__source">
                      {entry.project.title}
                      <ArrowUpRightIcon size={14} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="ledger__column ledger__column--gaps">
            <div className="ledger__column-head">
              <span className="ledger__icon">
                <XIcon size={16} />
              </span>
              <h3>What broke or stayed open</h3>
              <span className="ledger__count">
                {String(gaps.length).padStart(2, '0')}
              </span>
            </div>
            <ul className="ledger__list">
              {gaps.map((entry) => (
                <li key={`${entry.projectId}-${entry.text}`}>
                  <button
                    type="button"
                    onClick={() => onOpenProject(entry.projectId)}
                  >
                    <span className="ledger__text">{entry.text}</span>
                    <span className="ledger__source">
                      {entry.project.title}
                      <ArrowUpRightIcon size={14} />
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <p className="ledger__closing">
          A failed experiment is still evidence.
          <span> It tells you which assumption to test next.</span>
        </p>
      </div>
    </section>
  );
}
