const PLUS_MARKS = [
  [96, 150],
  [210, 104],
  [320, 182],
  [136, 320],
  [256, 390],
  [420, 300],
  [520, 146],
  [612, 470],
  [114, 586],
  [364, 690],
  [544, 754],
];

function polarPoint(cx: number, cy: number, radius: number, angle: number) {
  return {
    x: cx + Math.cos(angle) * radius,
    y: cy + Math.sin(angle) * radius,
  };
}

export function HeroBackdrop() {
  const rays = Array.from({ length: 48 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 48 - Math.PI / 2;
    const inner = polarPoint(1080, 430, index % 4 === 0 ? 224 : 238, angle);
    const outer = polarPoint(1080, 430, index % 4 === 0 ? 260 : 250, angle);
    return { inner, outer, index };
  });

  return (
    <svg
      className="hero__backdrop"
      viewBox="0 0 1440 920"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <g className="hero__backdrop-grid" fill="none" stroke="currentColor">
        <path d="M0 120H720M0 300H720M0 480H720M0 660H720M0 840H720" />
        <path d="M120 0V920M300 0V920M480 0V920M660 0V920" />
        {PLUS_MARKS.map(([x, y]) => (
          <path key={`${x}-${y}`} d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} />
        ))}
      </g>

      <g className="hero__backdrop-arches" fill="none" stroke="currentColor">
        <path d="M730 920V520a350 350 0 0 1 700 0v400" />
        <path d="M780 920V560a300 300 0 0 1 600 0v360" />
        <path d="M830 920V600a250 250 0 0 1 500 0v320" />
        <path d="M880 920V640a200 200 0 0 1 400 0v280" />
        <path d="M930 920V680a150 150 0 0 1 300 0v240" />
        <path d="M712 920V520M1448 920V520" />
        <path d="M660 860h800M680 880h780M640 900h820" />
      </g>

      <g className="hero__backdrop-rays" stroke="currentColor">
        <circle cx="1080" cy="430" r="216" fill="none" />
        <circle cx="1080" cy="430" r="269" fill="none" />
        {rays.map(({ inner, outer, index }) => (
          <line
            key={index}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
          />
        ))}
      </g>

      <g className="hero__backdrop-corners" fill="none" stroke="currentColor">
        <path d="M48 52h64M48 52v64M1392 52h-64M1392 52v64M48 868h64M48 868v-64M1392 868h-64M1392 868v-64" />
      </g>
    </svg>
  );
}

export function HeroSeal() {
  const sealTicks = Array.from({ length: 64 }, (_, index) => {
    const angle = (Math.PI * 2 * index) / 64 - Math.PI / 2;
    const inner = polarPoint(220, 220, index % 4 === 0 ? 183 : 189, angle);
    const outer = polarPoint(220, 220, 196, angle);
    return { inner, outer, index };
  });

  return (
    <svg className="hero__seal" viewBox="0 0 440 440" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <circle cx="220" cy="220" r="208" opacity=".22" />
        <circle cx="220" cy="220" r="199" opacity=".5" />
        {sealTicks.map(({ inner, outer, index }) => (
          <line
            key={index}
            x1={inner.x}
            y1={inner.y}
            x2={outer.x}
            y2={outer.y}
            opacity={index % 4 === 0 ? '.78' : '.34'}
          />
        ))}
        <path
          d="M150 318V212c0-52 30-80 70-112 40 32 70 60 70 112v106"
          opacity=".8"
        />
        <path
          d="M164 318V216c0-41 23-65 56-94 33 29 56 53 56 94v102"
          opacity=".45"
        />
        <path
          d="M112 220l-13 8 13 8 13-8-13-8zM328 220l-13 8 13 8 13-8-13-8z"
          opacity=".7"
        />
        <path d="M106 334h228M128 346h184" opacity=".65" />
        <path d="M220 80l8 11-8 11-8-11 8-11z" opacity=".8" />
      </g>
      <text x="220" y="276" textAnchor="middle" className="hero__seal-letters">
        MM
      </text>
      <text x="220" y="374" textAnchor="middle" className="hero__seal-year">
        MMXXVI
      </text>
    </svg>
  );
}

export function DossierMark() {
  return (
    <svg className="dossier__mark" viewBox="0 0 220 260" aria-hidden="true">
      <g fill="none" stroke="currentColor">
        <path d="M18 248V126a92 92 0 0 1 184 0v122" opacity=".35" />
        <path d="M34 248V130a76 76 0 0 1 152 0v118" opacity=".7" />
        <path d="M110 30v18M102 48h16" opacity=".7" />
        <path d="M78 190V138c0-27 14-41 32-56 18 15 32 29 32 56v52" />
        <path d="M46 206h128M60 218h100" opacity=".5" />
        <path
          d="M8 126l-8 6 8 6 8-6-8-6zM212 126l-8 6 8 6 8-6-8-6z"
          opacity=".55"
        />
      </g>
      <text x="110" y="173" textAnchor="middle" className="dossier__mark-letters">
        MM
      </text>
      <text x="110" y="238" textAnchor="middle" className="dossier__mark-year">
        EST. 2026
      </text>
    </svg>
  );
}
