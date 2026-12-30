# Mokhtar Madani — Engineering Archive

A personal portfolio for engineering, software and venture work. It shows the real state of each project: what worked, what failed or is still open, and what comes next.

Built with React, Vite and TypeScript. The design uses a Roman stone, forest green, walnut, obsidian and brass palette with the Grenze Gotisch typeface.

## Run locally

```bash
npm install
npm run dev
```

Open the local URL that Vite prints. To test the production build:

```bash
npm run build
npm run preview
```

## Add a project in the browser

1. Select **Add project**.
2. Fill in the title, summary, outcome, range, proof level, evidence, what worked, what failed and next moves.
3. Select **Add to archive**.

Browser edits are saved in `localStorage` for that browser only. They do not change GitHub by themselves.

To make browser edits permanent:

1. Select **Export JSON** in the archive toolbar. This downloads `projects.json`.
2. Open your GitHub repository, go to `src/data/`, choose **Add file → Upload files**, and upload the downloaded `projects.json`. Replace the old file when GitHub asks.
3. Commit the change. The GitHub Action rebuilds and publishes the site.

You can do this every time you add or update a project. The public site only reads the data from `src/data/projects.json`.

`Import JSON` loads an existing `projects.json` into the browser. `Reset local` clears local edits and restores the copy from the repository.

## Show a private project without sharing its repository

Never link a private repository or paste secrets, API keys or personal data into the portfolio. To show a project that stays private:

1. **Use a public demo link.** ATRIUM uses its live deployment (`atrium-87o.pages.dev`) as public proof; the source repository stays private.
2. **Add screenshots.** Upload clean screenshots to `public/proofs/` in this public portfolio repository, then add their paths to the project's `images` list, for example `proofs/atrium-1.jpg`. The case file shows them in a **Proof images** gallery.
3. **Add a public write-up or video.** Use the **Links** field for a public video, post or page, and the **Evidence** field for short, checkable facts.
4. **Set proof to `private` or `none`.** The card then says the proof is not public yet. Do not write that a result is public when only you can see it.

The portfolio repository only holds the site and the project records. It does not need any project's source code.

## Edit projects directly on GitHub

All projects live in `src/data/projects.json`. Each object has this shape:

```json
{
  "id": "line-follower",
  "title": "Line Follower",
  "kicker": "Small autonomous robot",
  "category": "engineering",
  "outcome": "active",
  "stage": "draft",
  "proof": "private",
  "year": "2026",
  "featured": false,
  "summary": "One or two plain sentences about the project.",
  "succeeded": ["Built the chassis", "Tested the first sensor"],
  "failed": ["Motor driver overheated", "Line detection is not tuned"],
  "next": ["Replace the driver", "Test on a curved track"],
  "evidence": ["Photo of the chassis", "Sensor test log from 12 March"],
  "images": ["proofs/line-follower.jpg"],
  "stack": ["Arduino", "CAD", "3D printing"],
  "links": [
    { "label": "Demo video", "url": "https://www.youtube.com/@Capital_Theorists" }
  ]
}
```

- `outcome` must be one of `succeeded`, `active`, `failed`, `concept`, `research`, `unresolved`.
- `stage` is the progress range: `idea` (1), `research` (2), `draft` (3), `working` (4), `live` (5), `stopped`, or `unknown`.
- `proof` must be one of `public`, `private` or `none`.
- `category` must be one of `ai`, `engineering`, `ventures`, `systems`.
- `id` must be unique. Use lowercase letters and hyphens.
- Keep `succeeded`, `failed`, `next`, `evidence`, `stack` and `links` as arrays. Use empty arrays when needed. `evidence` holds short, checkable facts: test results, files, demos or proof links.
- `images` holds optional proof image paths or public image URLs. Put files in `public/proofs/` and write paths such as `proofs/atrium-1.jpg`. Use clean screenshots with no secrets or private data.
- `links` holds public links only: live demos, videos, write-ups. Never link a private repository.
- `featured: true` makes the card wide and dark. The current design features one project.

The Outcomes Ledger highlights are curated separately in `src/data/outcomes.ts`. Each entry points to a project `id`; it is hidden if that project no longer exists.

## Publish with GitHub Pages

1. Create a GitHub repository and push this project to the `main` branch.
2. In the repository, open **Settings → Pages**.
3. Under **Build and deployment**, set **Source** to **GitHub Actions**.
4. The included workflow at `.github/workflows/deploy.yml` builds and deploys every push to `main`.

`vite.config.ts` uses `base: './'`, so the build works at a project URL such as `https://wayezmok-web.github.io/<repo-name>/` without a path change.

## Project layout

```text
src/
  App.tsx                  Page composition, editor state, import/export
  config.ts                Site links, outcome and category labels
  data/projects.json       Main archive records
  data/outcomes.ts         Curated ledger highlights
  hooks/useProjects.ts     Local storage and archive state
  hooks/useDialog.ts       Focus handling for modal and drawer
  lib/projects.ts          Validation and text helpers
  components/              Page sections, artwork, cards and editors
  styles.css               All styling and responsive rules
```
