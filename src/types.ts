export const OUTCOMES = [
  'succeeded',
  'active',
  'failed',
  'concept',
  'research',
  'unresolved',
] as const;

export type Outcome = (typeof OUTCOMES)[number];

export const STAGES = [
  'idea',
  'research',
  'draft',
  'working',
  'live',
  'stopped',
  'unknown',
] as const;

export type Stage = (typeof STAGES)[number];

export const PROOF_LEVELS = ['public', 'private', 'none'] as const;

export type ProofLevel = (typeof PROOF_LEVELS)[number];

export const CATEGORIES = ['ai', 'engineering', 'ventures', 'systems'] as const;

export type CategoryId = (typeof CATEGORIES)[number];

export interface ProjectLink {
  label: string;
  url: string;
}

export interface Project {
  id: string;
  title: string;
  kicker: string;
  category: CategoryId;
  outcome: Outcome;
  stage: Stage;
  proof: ProofLevel;
  year: string;
  summary: string;
  succeeded: string[];
  failed: string[];
  next: string[];
  evidence: string[];
  images: string[];
  stack: string[];
  links: ProjectLink[];
  featured: boolean;
}

export type OutcomeFilter = 'all' | Outcome;
