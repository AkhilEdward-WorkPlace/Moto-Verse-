import type { UnitSystem } from '../types/moto';

interface FooterProps {
  units: UnitSystem;
  onToggleUnits: () => void;
  onNavigateHome: (sectionId?: string) => void;
  onOpenProfile: () => void;
}

export function Footer({ units, onToggleUnits, onNavigateHome, onOpenProfile }: FooterProps) {
  return (
    <footer className="border-t border-hairline bg-surface">
      <div className="mx-auto flex max-w-[1360px] flex-col gap-6 px-5 py-10 md:flex-row md:items-center md:justify-between md:px-8">
        <div>
          <button
            type="button"
            onClick={() => onNavigateHome('top')}
            className="group inline-flex items-center gap-2.5 cursor-pointer"
          >
            <span className="flex h-10 w-14 items-center justify-center overflow-hidden shrink-0">
              <img
                src="/assets/aistudio/Sleek_Moto_Verse_Racing_Emblem_f8c298bf.png"
                alt="Moto Verse emblem"
                className="h-full w-full scale-[1.22] object-contain transition-transform duration-300 group-hover:scale-[1.28]"
              />
            </span>
            <span className="font-display text-xl tracking-wide text-ivory">
              Moto <span className="text-amber-moto">Verse</span>
            </span>
          </button>
          <p className="mt-1 text-xs text-muted">
            The motorcycle encyclopedia · Specification sheets and rider garages.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-sand">
          <button
            type="button"
            onClick={() => onNavigateHome('discover')}
            className="hover:text-ivory transition-colors cursor-pointer"
          >
            Discover
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('collection')}
            className="hover:text-ivory transition-colors cursor-pointer"
          >
            Collection
          </button>
          <button
            type="button"
            onClick={onOpenProfile}
            className="hover:text-ivory transition-colors cursor-pointer"
          >
            Rider Profile
          </button>
          <button
            type="button"
            onClick={onToggleUnits}
            className="font-mono text-ivory border border-hairline-strong rounded-sm px-2.5 py-1 hover:border-amber-moto hover:text-amber-moto transition-colors cursor-pointer"
          >
            Units: {units === 'metric' ? 'Metric (km/h)' : 'Imperial (mph)'}
          </button>
        </div>
      </div>
    </footer>
  );
}
