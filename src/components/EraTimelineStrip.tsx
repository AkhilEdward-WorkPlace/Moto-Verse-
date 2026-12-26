import { ERA_DEFINITIONS, matchesEra, MOTORCYCLES } from '../data/motorcycles';
import type { EraFilter } from '../types/moto';

interface EraTimelineStripProps {
  selectedEra: EraFilter;
  onSelectEra: (era: EraFilter) => void;
}

export function EraTimelineStrip({ selectedEra, onSelectEra }: EraTimelineStripProps) {
  return (
    <section id="eras" className="scroll-mt-20 border-y border-hairline bg-surface">
      <div className="mx-auto max-w-[1360px] px-5 py-12 md:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 className="font-display text-2xl tracking-wide text-ivory md:text-3xl">
            Navigate by engineering era
          </h2>
          <p className="text-xs font-mono text-muted">
            Click an era to filter the catalog below
          </p>
        </div>

        <div
          className="mt-7 grid grid-cols-2 gap-px bg-hairline sm:grid-cols-3 lg:grid-cols-6 border border-hairline rounded-sm overflow-hidden"
          role="tablist"
          aria-label="Filter catalog by era"
        >
          {ERA_DEFINITIONS.map((era) => {
            const count = MOTORCYCLES.filter((bike) => matchesEra(bike.firstYear, era.id)).length;
            const active = selectedEra === era.id;
            return (
              <button
                key={era.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onSelectEra(era.id)}
                className={`flex flex-col items-start justify-between p-4 text-left transition-colors cursor-pointer ${
                  active
                    ? 'bg-amber-moto text-amber-ink'
                    : 'bg-obsidian text-ivory hover:bg-surface-raised'
                }`}
              >
                <span
                  className={`font-mono text-[11px] tabular-nums ${
                    active ? 'text-amber-ink/80' : 'text-muted'
                  }`}
                >
                  {era.span}
                </span>
                <span className="mt-3 text-sm font-semibold whitespace-nowrap">{era.label}</span>
                <span
                  className={`mt-1 text-xs font-mono tabular-nums ${
                    active ? 'text-amber-ink/80' : 'text-sand'
                  }`}
                >
                  {count} {count === 1 ? 'machine' : 'machines'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
