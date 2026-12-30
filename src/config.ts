import type { Stage } from './types';

export const SITE = {
  name: 'Mokhtar Madani',
  location: 'Québec, Canada',
  github: 'https://github.com/wayezmok-web',
  atriumLive: 'https://atrium-87o.pages.dev',
  capitalTheorist: 'https://www.youtube.com/@Capital_Theorists',
} as const;

export const OUTCOME_META = {
  succeeded: {
    label: 'Succeeded',
    note: 'A verified result exists.',
  },
  active: {
    label: 'In progress',
    note: 'Built in the open; not finished.',
  },
  failed: {
    label: 'Failed',
    note: 'A documented attempt that did not work.',
  },
  concept: {
    label: 'Concept',
    note: 'A direction, not yet built.',
  },
  research: {
    label: 'Exploration',
    note: 'Research or learning, without a build yet.',
  },
  unresolved: {
    label: 'Unresolved',
    note: 'The record is incomplete.',
  },
} as const;

export const STAGE_META = {
  idea: {
    label: 'Idea',
    range: 1,
    note: 'An idea, not built yet.',
  },
  research: {
    label: 'Research',
    range: 2,
    note: 'Research or a plan, without a build yet.',
  },
  draft: {
    label: 'Draft / early build',
    range: 3,
    note: 'Something exists, but it is early or incomplete.',
  },
  working: {
    label: 'Working build',
    range: 4,
    note: 'It runs, but it is not finished.',
  },
  live: {
    label: 'Live / shipped',
    range: 5,
    note: 'Live, shipped or in daily use.',
  },
  stopped: {
    label: 'Stopped',
    range: 0,
    note: 'Work stopped or failed.',
  },
  unknown: {
    label: 'Unknown',
    range: 0,
    note: 'The record is not clear yet.',
  },
} as const;

export const PROOF_META = {
  public: {
    label: 'Public proof',
    note: 'Anyone can check it through a public link.',
  },
  private: {
    label: 'Private proof',
    note: 'Work exists, but proof is not public yet.',
  },
  none: {
    label: 'No proof yet',
    note: 'No working proof is recorded.',
  },
} as const;

export function stageRangeLabel(stage: Stage): string {
  const meta = STAGE_META[stage];
  return meta.range > 0 ? `${meta.range} of 5 · ${meta.label}` : meta.label;
}

export const CATEGORY_META = {
  ai: { label: 'AI & Software', short: 'AI / Software' },
  engineering: { label: 'Engineering & Hardware', short: 'Engineering' },
  ventures: { label: 'Ventures & Media', short: 'Ventures' },
  systems: { label: 'Systems & Research', short: 'Systems' },
} as const;
