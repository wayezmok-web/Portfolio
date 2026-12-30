import { SITE } from '../config';
import { HeroBackdrop, HeroSeal } from './Artwork';
import { ArrowDownIcon, ArrowUpRightIcon } from './Icons';

interface HeroProps {
  projectCount: number;
}

export function Hero({ projectCount }: HeroProps) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <HeroBackdrop />

      <div className="container hero__inner">
        <div className="hero__copy">
          <p className="hero__eyebrow">
            <span aria-hidden="true" />
            Engineering · Software · Entrepreneurship
          </p>

          <h1 className="hero__title" id="hero-title">
            <span>Mokhtar</span>
            <span className="hero__title-last">
              Madani<span className="hero__title-dot">.</span>
            </span>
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
            <a className="btn btn--brass" href="#work">
              Explore the archive
              <ArrowDownIcon size={17} />
            </a>
            <a
              className="btn btn--ghost-light"
              href={SITE.github}
              target="_blank"
              rel="noreferrer"
            >
              GitHub
              <ArrowUpRightIcon size={16} />
            </a>
          </div>
        </div>

        <aside className="hero__visual" aria-label="Archive overview">
          <div className="hero__visual-top">
            <span>Personnel file</span>
            <span>No. 001</span>
          </div>

          <div className="hero__seal-wrap">
            <HeroSeal />
          </div>

          <div className="hero__visual-caption">
            <span>Engineering archive</span>
            <span>MMXXVI</span>
          </div>

          <dl className="hero__facts">
            <div>
              <dt>Base</dt>
              <dd>Québec, Canada</dd>
            </div>
            <div>
              <dt>Direction</dt>
              <dd>Electrical Engineering</dd>
            </div>
            <div>
              <dt>Current build</dt>
              <dd>ATRIUM</dd>
            </div>
            <div>
              <dt>Files in archive</dt>
              <dd>{String(projectCount).padStart(2, '0')}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </section>
  );
}
