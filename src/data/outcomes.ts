export interface LedgerEntry {
  projectId: string;
  text: string;
}

export const LEDGER_WINS: LedgerEntry[] = [
  {
    projectId: 'atrium',
    text: 'ATRIUM has a live deployment at atrium-87o.pages.dev.',
  },
  {
    projectId: 'capital-theorist',
    text: 'Capital Theorist published at least 15 videos; the channel is still public.',
  },
  {
    projectId: 'oryth',
    text: 'ORYTH has a live public website at oryth.netlify.app.',
  },
  {
    projectId: 'open-wisper',
    text: 'OpenWisper v1.5.0 is published with desktop installers and an Android APK.',
  },
  {
    projectId: 'second-brain',
    text: 'The knowledge model separates documents, nodes, domains, relationships, projects and interests.',
  },
  {
    projectId: 'atrium-council',
    text: 'Six specialist roles were defined for the AI Council.',
  },
];

export const LEDGER_GAPS: LedgerEntry[] = [
  {
    projectId: 'instagram-ingestion',
    text: 'The Instagram import path still fails on ZIP import, the file picker and one AI gateway path.',
  },
  {
    projectId: 'second-brain',
    text: 'Projects and Interests stayed empty after imports instead of generating nodes.',
  },
  {
    projectId: 'telegram-pipeline',
    text: 'The bot was created, but end-to-end forwarding into the Second Brain is not verified.',
  },
  {
    projectId: 'atrium-council',
    text: 'No operational multi-agent build or token budget has been proven.',
  },
  {
    projectId: 'islamic-finance',
    text: 'The venture is a future plan: no contract, capital plan or regulatory review exists yet.',
  },
  {
    projectId: 'oryth',
    text: 'ORYTH is still in beta: no curated agent listings, usage, revenue or business model are recorded yet.',
  },
  {
    projectId: 'open-wisper',
    text: 'OpenWisper tests are limited to builds and a headless browser: no real-device results or user feedback are recorded yet.',
  },
];
