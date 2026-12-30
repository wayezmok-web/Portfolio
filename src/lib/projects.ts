import {
  CATEGORIES,
  OUTCOMES,
  PROOF_LEVELS,
  STAGES,
  type CategoryId,
  type Outcome,
  type ProofLevel,
  type Project,
  type ProjectLink,
  type Stage,
} from '../types';

const DEFAULT_STAGE: Record<Outcome, Stage> = {
  succeeded: 'live',
  active: 'draft',
  failed: 'stopped',
  concept: 'idea',
  research: 'research',
  unresolved: 'unknown',
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function cleanString(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function cleanStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function cleanImagePaths(value: string[]): string[] {
  return value
    .map((item) => item.trim())
    .filter((item) => {
      if (!item) return false;
      if (/^https?:\/\/[^\s]+$/i.test(item)) return true;
      if (item.startsWith('/') || item.includes('..') || item.includes('\\')) {
        return false;
      }
      return /\.(png|jpe?g|webp|gif|avif|svg)(\?.*)?$/i.test(item);
    });
}

function cleanLinks(value: unknown): ProjectLink[] {
  if (!Array.isArray(value)) return [];
  return value.flatMap((item) => {
    if (!isRecord(item)) return [];
    const label = cleanString(item.label);
    const url = cleanString(item.url);
    if (!label || !/^https?:\/\//i.test(url)) return [];
    return [{ label, url }];
  });
}

export function slugify(value: string): string {
  return (
    value
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'project'
  );
}

function normalizeProject(value: unknown, index: number): Project | null {
  if (!isRecord(value)) return null;

  const title = cleanString(value.title);
  const summary = cleanString(value.summary);
  if (!title || !summary) return null;

  const outcome = OUTCOMES.includes(value.outcome as Outcome)
    ? (value.outcome as Outcome)
    : 'concept';
  const category = CATEGORIES.includes(value.category as CategoryId)
    ? (value.category as CategoryId)
    : 'systems';
  const links = cleanLinks(value.links);
  const stage = STAGES.includes(value.stage as Stage)
    ? (value.stage as Stage)
    : DEFAULT_STAGE[outcome];
  const proof = PROOF_LEVELS.includes(value.proof as ProofLevel)
    ? (value.proof as ProofLevel)
    : links.length > 0
      ? 'public'
      : 'none';

  return {
    id: cleanString(value.id) || `${slugify(title)}-${index + 1}`,
    title,
    kicker: cleanString(value.kicker) || 'Independent project',
    category,
    outcome,
    stage,
    proof,
    year: cleanString(value.year) || '—',
    summary,
    succeeded: cleanStringArray(value.succeeded),
    failed: cleanStringArray(value.failed),
    next: cleanStringArray(value.next),
    evidence: cleanStringArray(value.evidence),
    images: cleanImagePaths(cleanStringArray(value.images)),
    stack: cleanStringArray(value.stack),
    links,
    featured: value.featured === true,
  };
}

/**
 * Accepts either a JSON array of projects or an object with a `projects` array.
 * Throws a readable error so the import flow can show it to the user.
 */
export function parseProjects(data: unknown): Project[] {
  const rawList = Array.isArray(data)
    ? data
    : isRecord(data) && Array.isArray(data.projects)
      ? data.projects
      : null;

  if (!rawList) {
    throw new Error('Expected a JSON array of projects.');
  }

  const projects: Project[] = [];
  const usedIds = new Set<string>();

  rawList.forEach((item, index) => {
    const project = normalizeProject(item, index);
    if (!project) {
      throw new Error(`Entry ${index + 1} needs a title and a summary.`);
    }

    let id = project.id;
    let suffix = 2;
    while (usedIds.has(id)) {
      id = `${project.id}-${suffix}`;
      suffix += 1;
    }
    usedIds.add(id);
    projects.push({ ...project, id });
  });

  if (projects.length === 0) {
    throw new Error('The file does not contain any projects.');
  }

  return projects;
}

export function nextProjectId(title: string, existingIds: Iterable<string>): string {
  const used = new Set(existingIds);
  const base = slugify(title);
  let candidate = base;
  let suffix = 2;
  while (used.has(candidate)) {
    candidate = `${base}-${suffix}`;
    suffix += 1;
  }
  return candidate;
}

export function splitLines(value: string): string[] {
  return value
    .split('\n')
    .map((line) => line.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean);
}

export function splitCommaList(value: string): string[] {
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

export function parseLinkLines(value: string): {
  links: ProjectLink[];
  invalidLines: string[];
} {
  const links: ProjectLink[] = [];
  const invalidLines: string[] = [];

  splitLines(value).forEach((line) => {
    const separator = line.indexOf('|');
    const label = separator === -1 ? '' : line.slice(0, separator).trim();
    const url = separator === -1 ? '' : line.slice(separator + 1).trim();

    if (!label || !/^https?:\/\/[^\s]+$/i.test(url)) {
      invalidLines.push(line);
      return;
    }

    try {
      new URL(url);
      links.push({ label, url });
    } catch {
      invalidLines.push(line);
    }
  });

  return { links, invalidLines };
}
