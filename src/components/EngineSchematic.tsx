import type { BikeCategory, EngineLayout } from '../types/moto';

interface EngineSchematicProps {
  layout: EngineLayout;
  displacementCc: number;
  category: BikeCategory;
  manufacturer: string;
  country: string;
  firstYear: number;
}

const CATEGORY_TINT: Record<BikeCategory, string> = {
  Sport: 'color-mix(in srgb, var(--color-amber-moto) 18%, transparent)',
  Classic: 'color-mix(in srgb, var(--color-sand) 12%, transparent)',
  Adventure: 'color-mix(in srgb, var(--color-amber-moto) 13%, transparent)',
  Naked: 'color-mix(in srgb, var(--color-amber-moto) 15%, transparent)',
  Cruiser: 'color-mix(in srgb, var(--color-sand) 14%, transparent)',
  Touring: 'color-mix(in srgb, var(--color-muted) 16%, transparent)',
  Commuter: 'color-mix(in srgb, var(--color-muted) 12%, transparent)',
};

function CylinderGlyph({ layout }: { layout: EngineLayout }) {
  const stroke = 'var(--color-ivory)';
  const accent = 'var(--color-amber-moto)';

  switch (layout) {
    case 'single':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <circle cx="90" cy="82" r="14" fill="none" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.5" />
          <circle cx="90" cy="82" r="4" fill={accent} />
          <line x1="90" y1="82" x2="90" y2="38" stroke={accent} strokeWidth="2" />
          <rect x="74" y="18" width="32" height="26" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
          <line x1="68" y1="26" x2="112" y2="26" stroke={stroke} strokeOpacity="0.4" strokeWidth="1" />
          <line x1="68" y1="34" x2="112" y2="34" stroke={stroke} strokeOpacity="0.4" strokeWidth="1" />
          <rect x="78" y="38" width="24" height="5" fill={accent} fillOpacity="0.85" />
        </svg>
      );
    case 'parallel-twin':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <line x1="48" y1="82" x2="132" y2="82" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.5" />
          {[70, 110].map((cx, i) => (
            <g key={cx}>
              <circle cx={cx} cy="82" r="10" fill="none" stroke={stroke} strokeOpacity="0.5" strokeWidth="1.5" />
              <circle cx={cx} cy="82" r="3" fill={accent} />
              <line x1={cx} y1="82" x2={cx} y2={i === 0 ? 34 : 46} stroke={accent} strokeWidth="1.75" />
              <rect x={cx - 14} y="18" width="28" height="32" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
              <rect x={cx - 11} y={i === 0 ? 30 : 42} width="22" height="5" fill={accent} fillOpacity="0.85" />
            </g>
          ))}
        </svg>
      );
    case 'v-twin':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <circle cx="90" cy="84" r="13" fill="none" stroke={stroke} strokeOpacity="0.5" strokeWidth="1.5" />
          <circle cx="90" cy="84" r="3.5" fill={accent} />
          <g transform="rotate(-26 90 84)">
            <rect x="76" y="20" width="28" height="34" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
            <line x1="90" y1="84" x2="90" y2="38" stroke={accent} strokeWidth="1.75" />
            <rect x="79" y="34" width="22" height="5" fill={accent} fillOpacity="0.85" />
          </g>
          <g transform="rotate(26 90 84)">
            <rect x="76" y="20" width="28" height="34" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
            <line x1="90" y1="84" x2="90" y2="44" stroke={accent} strokeWidth="1.75" />
            <rect x="79" y="40" width="22" height="5" fill={accent} fillOpacity="0.85" />
          </g>
        </svg>
      );
    case 'triple':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <line x1="34" y1="82" x2="146" y2="82" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.5" />
          {[52, 90, 128].map((cx, idx) => (
            <g key={cx}>
              <circle cx={cx} cy="82" r="8" fill="none" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.5" />
              <circle cx={cx} cy="82" r="2.5" fill={accent} />
              <line x1={cx} y1="82" x2={cx} y2={idx === 1 ? 30 : 44} stroke={accent} strokeWidth="1.6" />
              <rect x={cx - 12} y="18" width="24" height="34" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
              <rect x={cx - 9} y={idx === 1 ? 26 : 40} width="18" height="5" fill={accent} fillOpacity="0.85" />
            </g>
          ))}
        </svg>
      );
    case 'inline-4':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <line x1="22" y1="82" x2="158" y2="82" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.5" />
          {[42, 74, 106, 138].map((cx, idx) => {
            const top = idx === 1 || idx === 2 ? 28 : 44;
            return (
              <g key={cx}>
                <circle cx={cx} cy="82" r="7" fill="none" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.5" />
                <circle cx={cx} cy="82" r="2.5" fill={accent} />
                <line x1={cx} y1="82" x2={cx} y2={top} stroke={accent} strokeWidth="1.5" />
                <rect x={cx - 11} y="18" width="22" height="34" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
                <rect x={cx - 8} y={top - 3} width="16" height="5" fill={accent} fillOpacity="0.85" />
              </g>
            );
          })}
        </svg>
      );
    case 'inline-6':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-44" aria-hidden="true">
          <line x1="12" y1="82" x2="168" y2="82" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.5" />
          {[28, 53, 78, 103, 128, 153].map((cx, idx) => {
            const top = idx === 2 || idx === 3 ? 28 : idx === 1 || idx === 4 ? 36 : 44;
            return (
              <g key={cx}>
                <circle cx={cx} cy="82" r="5.5" fill="none" stroke={stroke} strokeOpacity="0.45" strokeWidth="1.4" />
                <circle cx={cx} cy="82" r="2" fill={accent} />
                <line x1={cx} y1="82" x2={cx} y2={top} stroke={accent} strokeWidth="1.4" />
                <rect x={cx - 9} y="18" width="18" height="34" rx="2" fill="none" stroke={stroke} strokeWidth="1.4" />
                <rect x={cx - 6.5} y={top - 2.5} width="13" height="4.5" fill={accent} fillOpacity="0.85" />
              </g>
            );
          })}
        </svg>
      );
    case 'v4':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <circle cx="90" cy="84" r="13" fill="none" stroke={stroke} strokeOpacity="0.5" strokeWidth="1.5" />
          <circle cx="90" cy="84" r="3.5" fill={accent} />
          {[-38, -20, 20, 38].map((deg, idx) => (
            <g key={deg} transform={`rotate(${deg} 90 84)`}>
              <rect x="79" y="20" width="22" height="34" rx="2" fill="none" stroke={stroke} strokeOpacity={idx === 1 || idx === 2 ? 1 : 0.65} strokeWidth="1.4" />
              <rect x="82" y={idx % 2 === 0 ? 32 : 42} width="16" height="4" fill={accent} fillOpacity={idx === 1 || idx === 2 ? 0.9 : 0.55} />
            </g>
          ))}
        </svg>
      );
    case 'boxer':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <circle cx="90" cy="56" r="12" fill="none" stroke={stroke} strokeOpacity="0.5" strokeWidth="1.5" />
          <circle cx="90" cy="56" r="3.5" fill={accent} />
          <line x1="48" y1="56" x2="132" y2="56" stroke={accent} strokeWidth="1.75" />
          <rect x="26" y="40" width="38" height="32" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
          <rect x="116" y="40" width="38" height="32" rx="2" fill="none" stroke={stroke} strokeWidth="1.5" />
          <rect x="44" y="44" width="6" height="24" fill={accent} fillOpacity="0.85" />
          <rect x="130" y="44" width="6" height="24" fill={accent} fillOpacity="0.85" />
        </svg>
      );
    case 'flat-6':
      return (
        <svg viewBox="0 0 180 110" className="h-24 w-40" aria-hidden="true">
          <line x1="90" y1="22" x2="90" y2="90" stroke={stroke} strokeOpacity="0.35" strokeWidth="1.5" />
          {[32, 56, 80].map((cy, idx) => (
            <g key={cy}>
              <rect x="26" y={cy - 9} width="42" height="18" rx="2" fill="none" stroke={stroke} strokeWidth="1.4" />
              <rect x="112" y={cy - 9} width="42" height="18" rx="2" fill="none" stroke={stroke} strokeWidth="1.4" />
              <rect x={idx === 1 ? 42 : 52} y={cy - 6} width="5" height="12" fill={accent} fillOpacity="0.85" />
              <rect x={idx === 1 ? 133 : 123} y={cy - 6} width="5" height="12" fill={accent} fillOpacity="0.85" />
            </g>
          ))}
        </svg>
      );
  }
}

export function EngineSchematic({
  layout,
  displacementCc,
  category,
  manufacturer,
  country,
  firstYear,
}: EngineSchematicProps) {
  return (
    <div
      className="relative flex h-full w-full flex-col justify-between overflow-hidden bg-surface editorial-grid-bg p-5"
      style={{
        backgroundImage: `radial-gradient(circle at 75% 25%, ${CATEGORY_TINT[category]}, transparent 62%), linear-gradient(to right, color-mix(in srgb, var(--color-ivory) 4%, transparent) 1px, transparent 1px), linear-gradient(to bottom, color-mix(in srgb, var(--color-ivory) 4%, transparent) 1px, transparent 1px)`,
        backgroundSize: '100% 100%, 26px 26px, 26px 26px',
      }}
    >
      <div className="flex items-center justify-between text-[11px] font-mono text-muted">
        <span className="truncate">{manufacturer}</span>
        <span className="tabular-nums shrink-0">{firstYear}</span>
      </div>

      <div className="my-auto flex flex-col items-center justify-center py-2">
        <CylinderGlyph layout={layout} />
        <p className="mt-2 font-mono text-[11px] tracking-wide text-sand tabular-nums">
          {displacementCc.toLocaleString()} cc · {layout.replace('-', ' ')}
        </p>
      </div>

      <div className="flex items-center justify-between text-[11px] text-muted">
        <span className="truncate">{country}</span>
        <span className="shrink-0">{category}</span>
      </div>
    </div>
  );
}
