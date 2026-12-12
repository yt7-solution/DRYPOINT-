import { homeContent } from '@/content/home';

export function RingCenterEmblem() {
  return (
    <div className="dr-emblem" aria-hidden="true">
      <div className="dr-emblem-visual">
        <span className="dr-emblem-ripple dr-emblem-ripple-1" />
        <span className="dr-emblem-ripple dr-emblem-ripple-2" />
        <span className="dr-emblem-ripple dr-emblem-ripple-3" />

        <svg
          viewBox="0 0 120 120"
          fill="none"
          className="dr-emblem-svg"
          aria-hidden="true"
        >
          {/* Outer water drop with 2.5px aqua stroke */}
          <path
            d="M60 10C60 10 24 51.5 24 76a36 36 0 0 0 72 0C96 51.5 60 10 60 10Z"
            fill="rgba(10, 37, 64, 0.85)"
            stroke="#14B8D4"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Simple house outline centered inside the water drop */}
          <path
            d="M41 72L60 56L79 72"
            stroke="#14B8D4"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M46 68.5V88H74V68.5"
            stroke="#14B8D4"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M55.5 88V77.5H64.5V88"
            stroke="#14B8D4"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
      <span className="dr-emblem-label">
        {homeContent.damageRing.centerBadgeLabel}
      </span>
    </div>
  );
}

export function DamageTypeIllustration({
  slug,
  className = 'h-16 w-16',
}: {
  slug: string;
  className?: string;
}) {
  switch (slug) {
    case 'burst-pipe-damage':
      // Pipe with a drip
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M8 20h18v12H8" />
          <path d="M38 20h18v12H38" />
          <path d="M26 17v18" />
          <path d="M38 17v18" />
          <path d="M26 22l4-3 3 4 5-2" />
          <path d="M32 34c0 0-5 7-5 11a5 5 0 0 0 10 0c0-4-5-11-5-11Z" />
          <path d="M22 54h20" />
        </svg>
      );

    case 'flood-storm-damage':
      // Flood waves
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M18 24a10 10 0 0 1 19-3 8 8 0 1 1 9 13H19a7 7 0 0 1-1-10Z" />
          <path d="M10 42c4 0 4-3 8-3s4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3 4 3 4 3" />
          <path d="M10 51c4 0 4-3 8-3s4 3 8 3 4-3 8-3 4 3 8 3 4-3 8-3 4 3 4 3" />
        </svg>
      );

    case 'sewage-backup-cleanup':
      // Floor drain
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <ellipse cx="32" cy="40" rx="20" ry="10" />
          <ellipse cx="32" cy="40" rx="13" ry="6" />
          <path d="M24 37v6" />
          <path d="M32 35v10" />
          <path d="M40 37v6" />
          <path d="M24 24c0-4 2-6 2-10" />
          <path d="M32 22c0-4 2-6 2-10" />
          <path d="M40 24c0-4 2-6 2-10" />
        </svg>
      );

    case 'appliance-leak-damage':
      // Washing machine with leak
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <rect x="14" y="10" width="36" height="40" rx="4" />
          <path d="M14 20h36" />
          <circle cx="22" cy="15" r="1.5" />
          <circle cx="28" cy="15" r="1.5" />
          <path d="M38 15h6" />
          <circle cx="32" cy="35" r="9.5" />
          <path d="M24 36c3-2 5 2 8 0s5 2 8 0" />
          <path d="M10 55c6 0 9-2 15-2s11 2 18 2 7-2 11-2" />
        </svg>
      );

    case 'roof-ceiling-leak-damage':
      // Roof with a drip
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M8 29L32 11l24 18" />
          <path d="M14 25v26h36V25" />
          <path d="M32 27c0 0-5 6.5-5 10.5a5 5 0 0 0 10 0C37 33.5 32 27 32 27Z" />
          <path d="M22 46c3-1.5 6 1.5 10 0s7 1.5 10 0" />
        </svg>
      );

    case 'basement-flooding':
      // Basement stairs with water
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <path d="M12 14h12v9h10v9h10v8" />
          <path d="M12 14v38h40V22" />
          <path d="M12 42c4 0 5-2.5 9-2.5s5 2.5 9 2.5 5-2.5 9-2.5 5 2.5 13 2.5" />
          <path d="M16 48c4 0 5-2 9-2s5 2 9 2 5-2 9-2 4 2 7 2" />
        </svg>
      );

    case 'mold-after-water-damage':
      // Mold spores
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <circle cx="32" cy="32" r="9" />
          <circle cx="32" cy="14" r="3.5" />
          <circle cx="32" cy="50" r="3.5" />
          <circle cx="14" cy="32" r="3.5" />
          <circle cx="50" cy="32" r="3.5" />
          <circle cx="19" cy="19" r="3" />
          <circle cx="45" cy="19" r="3" />
          <circle cx="19" cy="45" r="3" />
          <circle cx="45" cy="45" r="3" />
          <path d="M32 17.5V23" />
          <path d="M32 41v5.5" />
          <path d="M17.5 32H23" />
          <path d="M41 32h5.5" />
        </svg>
      );

    case 'commercial-water-damage':
    default:
      // Office building
      return (
        <svg
          viewBox="0 0 64 64"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          className={className}
        >
          <rect x="14" y="10" width="24" height="38" rx="2" />
          <path d="M38 22h12v26H38" />
          <path d="M21 18h3M29 18h3M21 26h3M29 26h3M21 34h3M29 34h3" />
          <path d="M43 30h3M43 38h3" />
          <path d="M23 48v-7h6v7" />
          <path d="M10 54c5 0 6-2.5 11-2.5s6 2.5 11 2.5 6-2.5 11-2.5 6 2.5 11 2.5" />
        </svg>
      );
  }
}
