import { useState, type FormEvent } from 'react';
import {
  CATEGORIES,
  OUTCOMES,
  PROOF_LEVELS,
  STAGES,
  type CategoryId,
  type Outcome,
  type ProofLevel,
  type Project,
  type Stage,
} from '../types';
import {
  CATEGORY_META,
  OUTCOME_META,
  PROOF_META,
  STAGE_META,
} from '../config';
import {
  cleanImagePaths,
  nextProjectId,
  parseLinkLines,
  splitCommaList,
  splitLines,
} from '../lib/projects';
import { useDialog } from '../hooks/useDialog';
import {
  CheckIcon,
  OutcomeIcon,
  TrashIcon,
  XIcon,
} from './Icons';

interface ProjectEditorProps {
  mode: 'new' | 'edit';
  project?: Project;
  existingIds: string[];
  onClose: () => void;
  onSave: (project: Project) => void;
  onDelete?: (projectId: string) => void;
}

type FieldErrors = Partial<Record<'title' | 'summary' | 'links', string>>;

function focusField(id: string) {
  window.setTimeout(() => document.getElementById(id)?.focus(), 0);
}

export function ProjectEditor({
  mode,
  project,
  existingIds,
  onClose,
  onSave,
  onDelete,
}: ProjectEditorProps) {
  const panelRef = useDialog(true, onClose);

  const [title, setTitle] = useState(project?.title ?? '');
  const [kicker, setKicker] = useState(project?.kicker ?? '');
  const [category, setCategory] = useState<CategoryId>(project?.category ?? 'ai');
  const [outcome, setOutcome] = useState<Outcome>(project?.outcome ?? 'active');
  const [stage, setStage] = useState<Stage>(project?.stage ?? 'draft');
  const [proof, setProof] = useState<ProofLevel>(project?.proof ?? 'none');
  const [year, setYear] = useState(
    project?.year ?? String(new Date().getFullYear()),
  );
  const [summary, setSummary] = useState(project?.summary ?? '');
  const [workedText, setWorkedText] = useState(
    project?.succeeded.join('\n') ?? '',
  );
  const [failedText, setFailedText] = useState(project?.failed.join('\n') ?? '');
  const [nextText, setNextText] = useState(project?.next.join('\n') ?? '');
  const [evidenceText, setEvidenceText] = useState(
    project?.evidence.join('\n') ?? '',
  );
  const [imagesText, setImagesText] = useState(
    project?.images.join('\n') ?? '',
  );
  const [stackText, setStackText] = useState(project?.stack.join(', ') ?? '');
  const [linksText, setLinksText] = useState(
    project?.links.map((link) => `${link.label} | ${link.url}`).join('\n') ?? '',
  );
  const [featured, setFeatured] = useState(project?.featured ?? false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FieldErrors = {};
    if (!title.trim()) nextErrors.title = 'Give the project a title.';
    if (!summary.trim()) {
      nextErrors.summary = 'Write a one- or two-sentence summary.';
    }

    const parsedLinks = parseLinkLines(linksText);
    if (parsedLinks.invalidLines.length > 0) {
      nextErrors.links = `Use "Label | https://…" on each line. Check: ${parsedLinks.invalidLines[0]}`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      const order: Array<[keyof FieldErrors, string]> = [
        ['title', 'editor-title'],
        ['summary', 'editor-summary'],
        ['links', 'editor-links'],
      ];
      const firstInvalid = order.find(([key]) => nextErrors[key]);
      if (firstInvalid) focusField(firstInvalid[1]);
      return;
    }

    setErrors({});

    const saved: Project = {
      id: project?.id ?? nextProjectId(title, existingIds),
      title: title.trim(),
      kicker: kicker.trim() || 'Independent project',
      category,
      outcome,
      stage,
      proof,
      year: year.trim() || '—',
      summary: summary.trim(),
      succeeded: splitLines(workedText),
      failed: splitLines(failedText),
      next: splitLines(nextText),
      evidence: splitLines(evidenceText),
      images: cleanImagePaths(splitLines(imagesText)),
      stack: splitCommaList(stackText),
      links: parsedLinks.links,
      featured,
    };

    onSave(saved);
  };

  const titleHasError = Boolean(errors.title);
  const summaryHasError = Boolean(errors.summary);
  const linksHaveError = Boolean(errors.links);

  return (
    <div
      className="overlay overlay--drawer"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="editor"
        role="dialog"
        aria-modal="true"
        aria-labelledby="editor-heading"
        ref={panelRef}
      >
        <header className="editor__header">
          <div>
            <p className="editor__eyebrow">
              Archive / {mode === 'new' ? 'New file' : 'Edit file'}
            </p>
            <h2 id="editor-heading">
              {mode === 'new' ? 'Add a project' : 'Edit case file'}
            </h2>
          </div>
          <button
            className="icon-button icon-button--stone"
            type="button"
            onClick={onClose}
            aria-label="Close editor"
          >
            <XIcon size={20} />
          </button>
        </header>

        <form className="editor__form" onSubmit={handleSubmit} noValidate>
          <div className="editor__body">
            <p className="editor__note">
              Saved in this browser first. Export <code>projects.json</code> from
              the archive toolbar to commit it to{' '}
              <code>src/data/projects.json</code> on GitHub.
            </p>

            <div className="form-grid">
              <div
                className={`form-field${titleHasError ? ' form-field--error' : ''}`}
              >
                <label className="form-label" htmlFor="editor-title">
                  Title <span className="required-mark">*</span>
                </label>
                <input
                  id="editor-title"
                  className="text-input"
                  type="text"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  placeholder="e.g. Line Follower"
                  maxLength={80}
                  aria-invalid={titleHasError}
                  aria-describedby={titleHasError ? 'editor-title-error' : undefined}
                  data-autofocus
                />
                {errors.title && (
                  <p className="form-error" id="editor-title-error" role="alert">
                    {errors.title}
                  </p>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="editor-kicker">
                  Kicker
                </label>
                <input
                  id="editor-kicker"
                  className="text-input"
                  type="text"
                  value={kicker}
                  onChange={(event) => setKicker(event.target.value)}
                  placeholder="e.g. Personal AI operating system"
                  maxLength={80}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="editor-category">
                  Discipline
                </label>
                <select
                  id="editor-category"
                  className="select-input"
                  value={category}
                  onChange={(event) =>
                    setCategory(event.target.value as CategoryId)
                  }
                >
                  {CATEGORIES.map((item) => (
                    <option key={item} value={item}>
                      {CATEGORY_META[item].label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="editor-year">
                  Year
                </label>
                <input
                  id="editor-year"
                  className="text-input"
                  type="text"
                  value={year}
                  onChange={(event) => setYear(event.target.value)}
                  placeholder="e.g. 2026"
                  maxLength={16}
                />
              </div>

              <fieldset className="form-field form-field--full">
                <legend className="form-label">
                  Outcome <span className="required-mark">*</span>
                </legend>
                <p className="form-hint">
                  Be exact. “In progress” means real work exists but the result
                  is not finished.
                </p>
                <div className="outcome-options">
                  {OUTCOMES.map((item) => (
                    <label
                      key={item}
                      className="outcome-option"
                      data-outcome={item}
                    >
                      <input
                        className="sr-only"
                        type="radio"
                        name="outcome"
                        value={item}
                        checked={outcome === item}
                        onChange={() => setOutcome(item)}
                      />
                      <span>
                        <OutcomeIcon outcome={item} size={16} />
                        {OUTCOME_META[item].label}
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="form-field">
                <label className="form-label" htmlFor="editor-stage">
                  Range / stage
                </label>
                <select
                  id="editor-stage"
                  className="select-input"
                  value={stage}
                  onChange={(event) => setStage(event.target.value as Stage)}
                >
                  {STAGES.map((item) => (
                    <option key={item} value={item}>
                      {STAGE_META[item].range > 0
                        ? `${STAGE_META[item].range} of 5 — ${STAGE_META[item].label}`
                        : STAGE_META[item].label}
                    </option>
                  ))}
                </select>
                <p className="form-hint">
                  {STAGE_META[stage].note}
                </p>
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="editor-proof">
                  Proof level
                </label>
                <select
                  id="editor-proof"
                  className="select-input"
                  value={proof}
                  onChange={(event) =>
                    setProof(event.target.value as ProofLevel)
                  }
                >
                  {PROOF_LEVELS.map((item) => (
                    <option key={item} value={item}>
                      {PROOF_META[item].label}
                    </option>
                  ))}
                </select>
                <p className="form-hint">{PROOF_META[proof].note}</p>
              </div>

              <div
                className={`form-field form-field--full${summaryHasError ? ' form-field--error' : ''}`}
              >
                <label className="form-label" htmlFor="editor-summary">
                  Summary <span className="required-mark">*</span>
                </label>
                <textarea
                  id="editor-summary"
                  className="text-input text-area"
                  rows={3}
                  value={summary}
                  onChange={(event) => setSummary(event.target.value)}
                  placeholder="What is it, in one or two plain sentences?"
                  aria-invalid={summaryHasError}
                  aria-describedby={
                    summaryHasError ? 'editor-summary-error' : undefined
                  }
                />
                {errors.summary && (
                  <p
                    className="form-error"
                    id="editor-summary-error"
                    role="alert"
                  >
                    {errors.summary}
                  </p>
                )}
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="editor-worked">
                  What worked
                </label>
                <p className="form-hint">One item per line.</p>
                <textarea
                  id="editor-worked"
                  className="text-input text-area"
                  rows={4}
                  value={workedText}
                  onChange={(event) => setWorkedText(event.target.value)}
                  placeholder={'Set up the repo\nShipped the first test'}
                />
              </div>

              <div className="form-field">
                <label className="form-label" htmlFor="editor-failed">
                  What failed or is still open
                </label>
                <p className="form-hint">One item per line.</p>
                <textarea
                  id="editor-failed"
                  className="text-input text-area"
                  rows={4}
                  value={failedText}
                  onChange={(event) => setFailedText(event.target.value)}
                  placeholder={'Import failed on large files\nSync is not tested'}
                />
              </div>

              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="editor-next">
                  Next moves
                </label>
                <p className="form-hint">One item per line. Optional.</p>
                <textarea
                  id="editor-next"
                  className="text-input text-area"
                  rows={3}
                  value={nextText}
                  onChange={(event) => setNextText(event.target.value)}
                  placeholder={'Test one real input end to end'}
                />
              </div>

              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="editor-evidence">
                  Evidence on file
                </label>
                <p className="form-hint">
                  One item per line. Record tests, demos, files or proof links.
                  Never add passwords, keys or private data.
                </p>
                <textarea
                  id="editor-evidence"
                  className="text-input text-area"
                  rows={3}
                  value={evidenceText}
                  onChange={(event) => setEvidenceText(event.target.value)}
                  placeholder={'Live app loads at https://…\nTest passed on 29 Dec 2026'}
                />
              </div>

              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="editor-images">
                  Proof images
                </label>
                <p className="form-hint">
                  One image per line. Use a public https:// link, or upload the
                  image to this site&apos;s public{' '}
                  <code>proofs/</code> folder and write the path, for example{' '}
                  <code>proofs/atrium.jpg</code>. This shows a private project
                  without sharing its repository. Never use a private
                  repository link or a screenshot with secrets.
                </p>
                <textarea
                  id="editor-images"
                  className="text-input text-area"
                  rows={2}
                  value={imagesText}
                  onChange={(event) => setImagesText(event.target.value)}
                  placeholder="proofs/atrium-1.jpg"
                  spellCheck={false}
                />
              </div>

              <div className="form-field form-field--full">
                <label className="form-label" htmlFor="editor-stack">
                  Stack &amp; tools
                </label>
                <input
                  id="editor-stack"
                  className="text-input"
                  type="text"
                  value={stackText}
                  onChange={(event) => setStackText(event.target.value)}
                  placeholder="React, TypeScript, Supabase"
                />
                <p className="form-hint">Separate items with commas.</p>
              </div>

              <div
                className={`form-field form-field--full${linksHaveError ? ' form-field--error' : ''}`}
              >
                <label className="form-label" htmlFor="editor-links">
                  Links
                </label>
                <textarea
                  id="editor-links"
                  className="text-input text-area"
                  rows={2}
                  value={linksText}
                  onChange={(event) => setLinksText(event.target.value)}
                  placeholder="Live demo | https://… or YouTube | https://…"
                  spellCheck={false}
                  aria-invalid={linksHaveError}
                  aria-describedby={
                    linksHaveError ? 'editor-links-error' : 'editor-links-hint'
                  }
                />
                {errors.links ? (
                  <p className="form-error" id="editor-links-error" role="alert">
                    {errors.links}
                  </p>
                ) : (
                  <p className="form-hint" id="editor-links-hint">
                    Public links only, one per line as{' '}
                    <code>Label | https://address</code>. Do not link a private
                    repository or a file that contains sensitive data.
                  </p>
                )}
              </div>

              <label className="checkbox-field form-field--full">
                <input
                  className="sr-only"
                  type="checkbox"
                  checked={featured}
                  onChange={(event) => setFeatured(event.target.checked)}
                />
                <span className="checkbox-field__box" aria-hidden="true">
                  <CheckIcon size={13} />
                </span>
                <span>
                  <strong>Feature this project</strong>
                  <small>Show it as a wide card in the archive grid.</small>
                </span>
              </label>
            </div>

            {mode === 'edit' && project && onDelete && (
              <div className="editor__danger">
                {confirmingDelete ? (
                  <div className="delete-confirm" role="alert">
                    <p>
                      Delete “{project.title}” from the local archive? Export
                      afterwards to remove it from GitHub.
                    </p>
                    <div className="delete-confirm__actions">
                      <button
                        className="btn btn--danger btn--small"
                        type="button"
                        onClick={() => onDelete(project.id)}
                      >
                        Yes, delete
                      </button>
                      <button
                        className="btn btn--quiet btn--small"
                        type="button"
                        onClick={() => setConfirmingDelete(false)}
                      >
                        Keep it
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    className="text-button text-button--danger"
                    type="button"
                    onClick={() => setConfirmingDelete(true)}
                  >
                    <TrashIcon size={15} />
                    Delete this project
                  </button>
                )}
              </div>
            )}
          </div>

          <footer className="editor__footer">
            <p className="editor__footer-note">
              <span aria-hidden="true">*</span> Required
            </p>
            <div className="editor__footer-actions">
              <button
                className="btn btn--quiet"
                type="button"
                onClick={onClose}
              >
                Cancel
              </button>
              <button className="btn btn--dark" type="submit">
                <CheckIcon size={16} />
                {mode === 'new' ? 'Add to archive' : 'Save changes'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
