import { DossierMark } from './Artwork';

const FOCUS_AREAS = [
  {
    number: '01',
    title: 'Electrical engineering',
    text: 'Circuits, embedded systems, sensors, motors and the hardware layer.',
  },
  {
    number: '02',
    title: 'Artificial intelligence',
    text: 'Agents, knowledge graphs, local-first software and tools that remove manual work.',
  },
  {
    number: '03',
    title: 'Technology ventures',
    text: 'Media, automation and products designed to scale beyond a single market.',
  },
];

const PRINCIPLES = [
  {
    number: '01',
    title: 'Own the product',
    text: 'Learn the whole stack, not only the part I am handed.',
  },
  {
    number: '02',
    title: 'Automate the repeatable',
    text: 'Use software and AI to remove work that should not need a person.',
  },
  {
    number: '03',
    title: 'Evidence over claims',
    text: 'If it has not been tested or shipped, the archive says so.',
  },
  {
    number: '04',
    title: 'Keep what fails',
    text: 'A failed attempt narrows the next experiment. Record it.',
  },
];

const WORKSHOP = [
  {
    title: 'Build',
    items: [
      'React',
      'Vite',
      'TypeScript',
      'Node.js 22',
      'Git & GitHub',
      'Linux',
      'Debian 12',
      'XFCE',
      'IndexedDB',
    ],
  },
  {
    title: 'Cloud & AI',
    items: [
      'Supabase',
      'Cloudflare Pages',
      'Workers & Workers AI',
      'Wrangler',
      'Telegram Bot API',
      'Google OAuth',
    ],
  },
  {
    title: 'Making & research',
    items: [
      'Robotics',
      'Mechatronics',
      '3D printing',
      'Documentary research',
      'Financial analysis',
      'NotebookLM',
    ],
  },
];

export function About() {
  return (
    <section className="about" id="about" aria-labelledby="about-title">
      <div className="container">
        <header className="about__header">
          <div>
            <p className="section-label">III / The engineer</p>
            <h2 className="section-title" id="about-title">
              Engineer first.
              <br />
              <span className="section-title__soft">Builder by practice.</span>
            </h2>
          </div>
          <p className="about__lede">
            I learn by making the thing real: connecting hardware, software and
            a use case that did not exist before.
          </p>
        </header>

        <div className="about__grid">
          <aside className="dossier" aria-label="Personal dossier">
            <div className="dossier__top">
              <span>Dossier / 2026</span>
              <span>Québec · CA</span>
            </div>

            <div className="dossier__crest">
              <DossierMark />
            </div>

            <dl className="dossier__list">
              <div>
                <dt>Based</dt>
                <dd>Québec, Canada</dd>
              </div>
              <div>
                <dt>Born</dt>
                <dd>19 February 2011</dd>
              </div>
              <div>
                <dt>Studying</dt>
                <dd>Secondary 4 · Collège Laval, 2026–2027</dd>
              </div>
              <div>
                <dt>Planned path</dt>
                <dd>CEGEP sciences, then university electrical engineering</dd>
              </div>
              <div>
                <dt>Target</dt>
                <dd>
                  University of Waterloo · Electrical Engineering, Stream 4
                  co-op
                  <small>Alternatives: Mechatronics · McGill · Toronto</small>
                </dd>
              </div>
              <div>
                <dt>Current build</dt>
                <dd>
                  <a href="#work">ATRIUM →</a>
                </dd>
              </div>
            </dl>
          </aside>

          <div className="about__body">
            <p className="about__lead">
              I am a secondary student in Québec, Canada, working toward
              electrical engineering with a focus on AI, software and
              intelligent systems.
            </p>
            <p>
              I learn best by building. ATRIUM is my main laboratory: a place
              to test local-first software, knowledge graphs, multi-agent
              design and interfaces that work across devices. Capital Theorist
              lets me practise research, writing and media. Robotics and
              hardware work keep me anchored to the physical side of
              engineering.
            </p>
            <p>
              What my projects share is a direction: own the product and the
              technology underneath it. I care about automation, low-cost
              infrastructure and systems that keep providing value without
              constant manual effort.
            </p>

            <div className="focus-list">
              {FOCUS_AREAS.map((area) => (
                <div className="focus-item" key={area.number}>
                  <span className="focus-item__number">{area.number}</span>
                  <div>
                    <h3>{area.title}</h3>
                    <p>{area.text}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="principles">
          <div className="principles__head">
            <p className="section-label">Operating principles</p>
            <h3>How I build</h3>
          </div>
          <div className="principles__grid">
            {PRINCIPLES.map((principle) => (
              <div className="principle" key={principle.number}>
                <span className="principle__number">{principle.number}</span>
                <h4>{principle.title}</h4>
                <p>{principle.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="workshop">
          <div className="workshop__head">
            <p className="section-label">The workshop</p>
            <p className="workshop__note">
              Tools used in projects, plus fields under active exploration.
            </p>
          </div>
          <div className="workshop__grid">
            {WORKSHOP.map((group) => (
              <div className="workshop__group" key={group.title}>
                <h3>{group.title}</h3>
                <ul>
                  {group.items.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
