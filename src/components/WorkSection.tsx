import { useMemo, useState } from 'react';
import { CATEGORIES, OUTCOMES, type CategoryId, type Outcome, type OutcomeFilter, type Project } from '../types';
import {
  CATEGORY_META,
  OUTCOME_META,
  PROOF_META,
  STAGE_META,
  stageRangeLabel,
} from '../config';
import {
  DownloadIcon,
  FilterIcon,
  PlusIcon,
  ResetIcon,
  SearchIcon,
  UploadIcon,
  XIcon,
} from './Icons';
import { ProjectCard } from './ProjectCard';

interface WorkSectionProps {
  projects: Project[];
  hasLocalChanges: boolean;
  onOpenProject: (projectId: string) => void;
  onAddProject: () => void;
  onExport: () => void;
  onImportClick: () => void;
  onReset: () => void;
}

const FILTERS: { id: OutcomeFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  ...OUTCOMES.map((outcome) => ({
    id: outcome,
    label: OUTCOME_META[outcome].label,
  })),
];

function matchesQuery(project: Project, query: string): boolean {
  if (!query) return true;
  const haystack = [
    project.title,
    project.kicker,
    project.summary,
    project.year,
    ...project.stack,
    ...project.succeeded,
    ...project.failed,
    ...project.next,
    ...project.evidence,
    CATEGORY_META[project.category].label,
    OUTCOME_META[project.outcome].label,
    STAGE_META[project.stage].label,
    stageRangeLabel(project.stage),
    PROOF_META[project.proof].label,
  ]
    .join(' ')
    .toLowerCase();
  return haystack.includes(query);
}

export function WorkSection({
  projects,
  hasLocalChanges,
  onOpenProject,
  onAddProject,
  onExport,
  onImportClick,
  onReset,
}: WorkSectionProps) {
  const [outcomeFilter, setOutcomeFilter] = useState<OutcomeFilter>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | CategoryId>('all');
  const [query, setQuery] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  const counts = useMemo(() => {
    const base: Record<OutcomeFilter, number> = {
      all: projects.length,
      succeeded: 0,
      active: 0,
      failed: 0,
      concept: 0,
      research: 0,
      unresolved: 0,
    };
    projects.forEach((project) => {
      base[project.outcome as Outcome] += 1;
    });
    return base;
  }, [projects]);

  const normalizedQuery = query.trim().toLowerCase();

  const filtered = useMemo(
    () =>
      projects
        .map((project, index) => ({ project, index }))
        .filter(({ project }) => {
          if (outcomeFilter !== 'all' && project.outcome !== outcomeFilter) {
            return false;
          }
          if (categoryFilter !== 'all' && project.category !== categoryFilter) {
            return false;
          }
          return matchesQuery(project, normalizedQuery);
        }),
    [categoryFilter, normalizedQuery, outcomeFilter, projects],
  );

  const hasActiveFilters =
    outcomeFilter !== 'all' || categoryFilter !== 'all' || query.trim() !== '';

  const clearFilters = () => {
    setOutcomeFilter('all');
    setCategoryFilter('all');
    setQuery('');
  };

  const selectOutcome = (next: OutcomeFilter) => {
    setOutcomeFilter(next);
  };

  return (
    <section className="work" id="work" aria-labelledby="work-title">
      <div className="container">
        <header className="work__header">
          <div className="work__heading">
            <p className="section-label">I / The archive</p>
            <h2 className="section-title" id="work-title">
              The work, in the open.
            </h2>
          </div>
          <div className="work__intro">
            <p>
              A living archive. Filter by outcome, search by keyword, or open a
              case file to see what worked, what failed and what comes next.
            </p>
            <button
              className="btn btn--dark"
              type="button"
              onClick={onAddProject}
            >
              <PlusIcon size={16} />
              Add project
            </button>
          </div>
        </header>

        <div className="archive-toolbar">
          <div
            className="outcome-tabs"
            role="group"
            aria-label="Filter by outcome"
          >
            {FILTERS.map((filter) => (
              <button
                key={filter.id}
                type="button"
                className="outcome-tab"
                aria-pressed={outcomeFilter === filter.id}
                title={
                  filter.id === 'all'
                    ? 'Show every project'
                    : OUTCOME_META[filter.id as Outcome].note
                }
                onClick={() => selectOutcome(filter.id)}
              >
                <span>{filter.label}</span>
                <span className="outcome-tab__count">
                  {String(counts[filter.id]).padStart(2, '0')}
                </span>
              </button>
            ))}
          </div>

          <div className="archive-toolbar__row">
            <label className="search-box">
              <SearchIcon size={17} />
              <span className="sr-only">Search projects</span>
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search titles, tools, notes…"
              />
            </label>

            <label className="filter-select">
              <span>Discipline</span>
              <select
                value={categoryFilter}
                onChange={(event) =>
                  setCategoryFilter(event.target.value as 'all' | CategoryId)
                }
              >
                <option value="all">All disciplines</option>
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_META[category].label}
                  </option>
                ))}
              </select>
            </label>

            {hasActiveFilters && (
              <button
                className="text-button filter-clear"
                type="button"
                onClick={clearFilters}
              >
                <XIcon size={14} />
                Clear filters
              </button>
            )}
          </div>
        </div>

        <div className="archive-status">
          <div className="archive-status__count">
            <p role="status">
              Showing <strong>{String(filtered.length).padStart(2, '0')}</strong>{' '}
              of {String(projects.length).padStart(2, '0')} files
            </p>
            {hasActiveFilters && (
              <span className="archive-status__filter">
                <FilterIcon size={13} />
                Filtered view
              </span>
            )}
          </div>

          <div className="archive-status__tools">
            {hasLocalChanges &&
              (confirmReset ? (
                <span className="reset-confirm" role="alert">
                  Clear local changes?
                  <button
                    type="button"
                    onClick={() => {
                      onReset();
                      setConfirmReset(false);
                    }}
                  >
                    Reset
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmReset(false)}
                  >
                    Cancel
                  </button>
                </span>
              ) : (
                <button
                  className="tool-button tool-button--muted"
                  type="button"
                  onClick={() => setConfirmReset(true)}
                >
                  <ResetIcon size={14} />
                  Reset local
                </button>
              ))}
            <button
              className="tool-button"
              type="button"
              onClick={onExport}
              title="Download projects.json, then replace src/data/projects.json in the GitHub repository."
            >
              <DownloadIcon size={14} />
              Export JSON
            </button>
            <button
              className="tool-button"
              type="button"
              onClick={onImportClick}
              title="Import a projects.json file from your computer."
            >
              <UploadIcon size={14} />
              Import JSON
            </button>
          </div>
        </div>

        {hasLocalChanges && (
          <p className="local-banner">
            <span className="local-banner__dot" aria-hidden="true" />
            Changes are saved in this browser only. Export <code>projects.json</code>{' '}
            and commit it to <code>src/data/projects.json</code> on GitHub to
            make them permanent.
          </p>
        )}

        {filtered.length > 0 ? (
          <div className="archive-grid">
            {filtered.map(({ project, index }) => (
              <ProjectCard
                key={project.id}
                project={project}
                index={index}
                onOpen={onOpenProject}
              />
            ))}
            <button
              className="project-card project-card--add"
              type="button"
              onClick={onAddProject}
            >
              <span className="add-tile__icon">
                <PlusIcon size={24} />
              </span>
              <span className="add-tile__title">Add a project</span>
              <span className="add-tile__text">
                Record the outcome, the evidence and what broke. One file per
                project.
              </span>
            </button>
          </div>
        ) : (
          <div className="archive-empty">
            <span className="archive-empty__mark" aria-hidden="true">
              00
            </span>
            <h3>No case files match these filters.</h3>
            <p>
              Try a different outcome or discipline, or clear the search to see
              the full archive.
            </p>
            <div className="archive-empty__actions">
              <button
                className="btn btn--dark"
                type="button"
                onClick={clearFilters}
              >
                Clear filters
              </button>
              <button
                className="btn btn--outline-dark"
                type="button"
                onClick={onAddProject}
              >
                <PlusIcon size={16} />
                Add project
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
