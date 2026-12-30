import { SITE } from '../config';
import { GitHubIcon, PlusIcon } from './Icons';

interface HeaderProps {
  onAddProject: () => void;
}

const NAV_ITEMS = [
  { href: '#work', label: 'Work' },
  { href: '#outcomes', label: 'Outcomes' },
  { href: '#about', label: 'About' },
];

export function Header({ onAddProject }: HeaderProps) {
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <a className="brand" href="#top" aria-label="Mokhtar Madani, back to top">
          <span className="brand__mark" aria-hidden="true">
            MM
          </span>
          <span className="brand__text">
            <span className="brand__name">Mokhtar Madani</span>
            <span className="brand__sub">Engineering archive</span>
          </span>
        </a>

        <nav className="site-nav" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <a key={item.href} href={item.href}>
              {item.label}
            </a>
          ))}
        </nav>

        <div className="site-header__actions">
          <a
            className="header-link"
            href={SITE.github}
            target="_blank"
            rel="noreferrer"
            aria-label="Mokhtar Madani on GitHub"
          >
            <GitHubIcon size={17} />
            <span>GitHub</span>
          </a>
          <button
            className="btn btn--brass btn--small"
            type="button"
            onClick={onAddProject}
          >
            <PlusIcon size={15} />
            Add project
          </button>
        </div>
      </div>
    </header>
  );
}
