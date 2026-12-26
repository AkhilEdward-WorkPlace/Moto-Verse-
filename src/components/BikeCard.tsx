import { Bookmark, Heart, Scale } from 'lucide-react';
import type { GarageStatus, Motorcycle, UnitSystem } from '../types/moto';
import { formatSpeed } from '../utils/units';
import { BikePhoto } from './BikePhoto';

interface BikeCardProps {
  bike: Motorcycle;
  units: UnitSystem;
  isBookmarked: boolean;
  isWishlisted: boolean;
  isCompared: boolean;
  garageStatus?: GarageStatus;
  onSelect: (slug: string) => void;
  onToggleBookmark: (slug: string) => void;
  onToggleWishlist: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
}

const GARAGE_LABEL: Record<GarageStatus, string> = {
  owned: 'Owned',
  ridden: 'Ridden',
};

export function BikeCard({
  bike,
  units,
  isBookmarked,
  isWishlisted,
  isCompared,
  garageStatus,
  onSelect,
  onToggleBookmark,
  onToggleWishlist,
  onToggleCompare,
}: BikeCardProps) {
  return (
    <article className="group flex flex-col overflow-hidden rounded-sm border border-hairline bg-surface transition-colors hover:border-hairline-strong">
      <div className="relative aspect-[4/3] w-full overflow-hidden border-b border-hairline bg-obsidian">
        <button
          type="button"
          onClick={() => onSelect(bike.slug)}
          className="block h-full w-full text-left cursor-pointer"
          aria-label={`Open detailed view and specifications for ${bike.name}`}
        >
          <BikePhoto
            src={bike.image}
            fallbackSrc={bike.fallbackImage}
            alt={bike.name}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          />
          <div
            className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-transparent to-obsidian/35"
            aria-hidden="true"
          />
        </button>

        <div className="pointer-events-none absolute left-3 top-3 text-[11px] font-mono text-ivory/90 tabular-nums">
          {bike.displacementCc.toLocaleString()} cc
        </div>

        <div className="pointer-events-none absolute right-3 top-3 flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onToggleWishlist(bike.slug)}
            aria-label={
              isWishlisted
                ? `Remove ${bike.name} from wishlist`
                : `Add ${bike.name} to wishlist`
            }
            aria-pressed={isWishlisted}
            className={`pointer-events-auto flex h-8 w-8 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
              isWishlisted
                ? 'border-amber-moto bg-amber-moto text-amber-ink'
                : 'border-ivory/20 bg-obsidian/75 text-ivory/90 hover:border-amber-moto hover:text-amber-moto'
            }`}
          >
            <Heart
              className="h-3.5 w-3.5"
              fill={isWishlisted ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={() => onToggleCompare(bike.slug)}
            aria-label={
              isCompared ? `Remove ${bike.name} from compare` : `Add ${bike.name} to compare`
            }
            aria-pressed={isCompared}
            className={`pointer-events-auto flex h-8 w-8 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
              isCompared
                ? 'border-amber-moto bg-amber-moto text-amber-ink'
                : 'border-ivory/20 bg-obsidian/75 text-ivory/90 hover:border-amber-moto hover:text-amber-moto'
            }`}
          >
            <Scale className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={() => onToggleBookmark(bike.slug)}
            aria-label={
              isBookmarked ? `Remove bookmark for ${bike.name}` : `Bookmark ${bike.name}`
            }
            aria-pressed={isBookmarked}
            className={`pointer-events-auto flex h-8 w-8 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
              isBookmarked
                ? 'border-amber-moto bg-amber-moto text-amber-ink'
                : 'border-ivory/20 bg-obsidian/75 text-ivory/90 hover:border-amber-moto hover:text-amber-moto'
            }`}
          >
            <Bookmark
              className="h-3.5 w-3.5"
              fill={isBookmarked ? 'currentColor' : 'none'}
              aria-hidden="true"
            />
          </button>
        </div>

        <span className="pointer-events-none absolute bottom-2.5 left-3 text-[11px] font-mono text-ivory/85">
          {bike.category} · {bike.engineLayout.replace('-', ' ')} · Multi-angle
        </span>
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-center gap-2 text-xs text-muted min-w-0">
          <span className="truncate">{bike.manufacturer}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums shrink-0">{bike.years}</span>
          {garageStatus && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-moto font-medium shrink-0">
                {GARAGE_LABEL[garageStatus]}
              </span>
            </>
          )}
          {!garageStatus && isWishlisted && (
            <>
              <span aria-hidden="true">·</span>
              <span className="text-amber-moto font-medium shrink-0">Wanted</span>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(bike.slug)}
          className="mt-2 text-left cursor-pointer"
        >
          <h3 className="font-display text-2xl tracking-wide text-ivory transition-colors group-hover:text-amber-moto">
            {bike.name}
          </h3>
        </button>

        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-sand">{bike.summary}</p>

        <div className="mt-auto pt-5">
          <dl className="grid grid-cols-3 gap-3 border-t border-hairline pt-4 font-mono tabular-nums">
            <div>
              <dt className="text-[11px] text-muted">Engine</dt>
              <dd className="mt-0.5 text-xs font-medium text-ivory">
                {bike.displacementCc.toLocaleString()} cc
              </dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">Power</dt>
              <dd className="mt-0.5 text-xs font-medium text-ivory">{bike.powerHp} hp</dd>
            </div>
            <div>
              <dt className="text-[11px] text-muted">Top speed</dt>
              <dd className="mt-0.5 text-xs font-medium text-ivory">
                {formatSpeed(bike.topSpeedKmh, units)}
              </dd>
            </div>
          </dl>
        </div>
      </div>
    </article>
  );
}
