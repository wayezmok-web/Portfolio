import { SITE } from '../config';
import { ArrowDownIcon, ArrowUpRightIcon } from './Icons';

interface HeroProps {
  projectCount: number;
}

export function Hero({ projectCount }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="eyebrow">Engineering · Software · Entrepreneurship</p>

          <h1 className="hero__title" id="hero-title">
            Mokhtar Madani<span>.</span>
          </h1>

          <p className="hero__lede">
            Student in Québec. Aspiring electrical engineer. I build at the
            intersection of intelligent software, robotics and new ventures.
          </p>

          <p className="hero__body">
            Currently building <strong>ATRIUM</strong> — a local-first personal
            AI operating system designed to connect an assistant, a second brain
            and a daily command centre.
          </p>

          <div className="hero__actions">
            <a className="btn btn--primary" href="#work">
              Explore the archive
              <ArrowDownIcon size={16} />
            </a>
            <a
              className="btn btn--ghost"
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
              <ArrowUpRightIcon size={15} />
            </a>
          </div>
        </div>

        <aside className="readout" aria-label="Archive overview">
          <div className="readout__bar">
            <span className="readout__dot" aria-hidden="true" />
            archive.status
          </div>
          <dl className="readout__list">
            <div>
              <dt>base</dt>
              <dd>Québec, Canada</dd>
            </div>
            <div>
              <dt>direction</dt>
              <dd>Electrical Engineering</dd>
            </div>
            <div>
              <dt>current_build</dt>
              <dd>ATRIUM</dd>
            </div>
            <div>
              <dt>archive_entries</dt>
              <dd>{String(projectCount).padStart(2, '0')}</dd>
            </div>
            <div>
              <dt>status</dt>
              <dd>
                <span className="readout__live">building in the open</span>
              </dd>
            </div>
          </dl>
          <div className="readout__foot">
            <span>2026</span>
            <span>Engineering archive</span>
          </div>
        </aside>
      </div>
    </section>
  );
}
