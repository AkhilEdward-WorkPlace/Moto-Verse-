import { COLLECTIONS, matchesCollection, MOTORCYCLES } from '../data/motorcycles';
import type { CollectionId } from '../types/moto';

interface CollectionsStripProps {
  selectedCollection: CollectionId;
  onSelectCollection: (collection: CollectionId) => void;
}

export function CollectionsStrip({
  selectedCollection,
  onSelectCollection,
}: CollectionsStripProps) {
  return (
    <section id="collections" className="scroll-mt-20 border-y border-hairline bg-surface">
      <div className="mx-auto max-w-[1360px] px-5 py-16 md:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-medium text-amber-moto">Curated shelves</p>
            <h2 className="mt-1.5 font-display text-3xl tracking-wide text-ivory md:text-4xl">
              Explore by collection
            </h2>
          </div>

          {selectedCollection !== 'all' && (
            <button
              type="button"
              onClick={() => onSelectCollection('all')}
              className="text-xs font-medium text-amber-moto hover:text-amber-moto-hover transition-colors cursor-pointer self-start sm:self-auto"
            >
              Clear collection filter
            </button>
          )}
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {COLLECTIONS.map((col) => {
            const count = MOTORCYCLES.filter((bike) => matchesCollection(bike, col.id)).length;
            const active = selectedCollection === col.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => onSelectCollection(active ? 'all' : col.id)}
                className={`group relative overflow-hidden rounded-sm border text-left transition-colors cursor-pointer ${
                  active
                    ? 'border-amber-moto ring-1 ring-amber-moto'
                    : 'border-hairline hover:border-hairline-strong'
                }`}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-obsidian">
                  <img
                    src={col.image}
                    alt={col.label}
                    referrerPolicy="no-referrer"
                    className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.05]"
                  />
                  <div
                    className="absolute inset-0 bg-gradient-to-t from-obsidian/95 via-obsidian/45 to-transparent"
                    aria-hidden="true"
                  />
                  <span className="absolute right-2.5 top-2.5 font-mono text-[11px] text-ivory/90 tabular-nums">
                    {count}
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-3.5">
                    <h3
                      className={`text-sm font-semibold leading-snug transition-colors ${
                        active ? 'text-amber-moto' : 'text-ivory group-hover:text-amber-moto'
                      }`}
                    >
                      {col.label}
                    </h3>
                  </div>
                </div>
                <div className="bg-obsidian px-3.5 py-2.5">
                  <p className="line-clamp-2 text-[11px] leading-relaxed text-muted">
                    {col.shortDesc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
