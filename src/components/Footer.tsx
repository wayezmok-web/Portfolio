import { SITE } from '../config';
import { ArrowUpRightIcon, PlusIcon } from './Icons';

interface FooterProps {
  onAddProject: () => void;
}

const SECTION_LINKS = [
  { href: '#work', label: 'The archive' },
  { href: '#outcomes', label: 'Outcomes ledger' },
  { href: '#about', label: 'About' },
];

export function Footer({ onAddProject }: FooterProps) {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer__top">
          <div className="footer__brand">
            <p className="footer__eyebrow">Engineering archive / Vol. I</p>
            <p className="footer__name">
              Mokhtar Madani<span>.</span>
            </p>
            <p className="footer__tagline">
              Student. Aspiring electrical engineer. Builder in Québec.
            </p>
          </div>

          <div className="footer__col">
            <h2>Archive</h2>
            <ul>
              {SECTION_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href}>{link.label}</a>
                </li>
              ))}
              <li>
                <button type="button" onClick={onAddProject}>
                  <PlusIcon size={14} />
                  Add a project
                </button>
              </li>
            </ul>
          </div>

          <div className="footer__col">
            <h2>Elsewhere</h2>
            <ul>
              <li>
                <a href={SITE.github} target="_blank" rel="noreferrer">
                  GitHub
                  <ArrowUpRightIcon size={14} />
                </a>
              </li>
              <li>
                <a href={SITE.atriumLive} target="_blank" rel="noreferrer">
                  ATRIUM live app
                  <ArrowUpRightIcon size={14} />
                </a>
              </li>
              <li>
                <a
                  href={SITE.capitalTheorist}
                  target="_blank"
                  rel="noreferrer"
                >
                  Capital Theorist
                  <ArrowUpRightIcon size={14} />
                </a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer__bottom">
          <p>© 2026 Mokhtar Madani. Built with React, Vite and TypeScript.</p>
          <p>Record consolidated December 2026 · Updated as the work changes.</p>
        </div>
      </div>
    </footer>
  );
}
