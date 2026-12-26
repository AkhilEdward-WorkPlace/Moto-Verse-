import { RotateCcw, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  CATEGORIES,
  COLLECTIONS,
  DISPLACEMENT_FILTERS,
  ERA_DEFINITIONS,
  getAllManufacturers,
  matchesCollection,
  matchesDisplacement,
  matchesEra,
  MOTORCYCLES,
} from '../data/motorcycles';
import type {
  BikeCategory,
  CollectionId,
  DisplacementFilter,
  EraFilter,
  GarageEntry,
  SortOption,
  UnitSystem,
} from '../types/moto';
import { BikeCard } from './BikeCard';

interface CatalogSectionProps {
  search: string;
  category: BikeCategory | 'All';
  collection: CollectionId;
  displacement: DisplacementFilter;
  manufacturer: string;
  era: EraFilter;
  sort: SortOption;
  units: UnitSystem;
  bookmarks: string[];
  wishlistSlugs: string[];
  compareList: string[];
  garage: GarageEntry[];
  onSearchChange: (val: string) => void;
  onCategoryChange: (cat: BikeCategory | 'All') => void;
  onCollectionChange: (col: CollectionId) => void;
  onDisplacementChange: (disp: DisplacementFilter) => void;
  onManufacturerChange: (brand: string) => void;
  onEraChange: (era: EraFilter) => void;
  onSortChange: (sort: SortOption) => void;
  onSelectBike: (slug: string) => void;
  onToggleBookmark: (slug: string) => void;
  onToggleWishlist: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
}

const SORT_OPTIONS: Array<{ value: SortOption; label: string }> = [
  { value: 'cc-desc', label: 'Largest engine (cc)' },
  { value: 'power', label: 'Most powerful (hp)' },
  { value: 'speed', label: 'Fastest top speed' },
  { value: 'pwr-weight', label: 'Best power-to-weight' },
  { value: 'year-desc', label: 'Newest first' },
  { value: 'year-asc', label: 'Oldest first' },
  { value: 'name', label: 'Name (A–Z)' },
];

const INITIAL_PAGE_SIZE = 18;

export function CatalogSection({
  search,
  category,
  collection,
  displacement,
  manufacturer,
  era,
  sort,
  units,
  bookmarks,
  wishlistSlugs,
  compareList,
  garage,
  onSearchChange,
  onCategoryChange,
  onCollectionChange,
  onDisplacementChange,
  onManufacturerChange,
  onEraChange,
  onSortChange,
  onSelectBike,
  onToggleBookmark,
  onToggleWishlist,
  onToggleCompare,
}: CatalogSectionProps) {
  const [visibleCount, setVisibleCount] = useState(INITIAL_PAGE_SIZE);

  const manufacturers = useMemo(() => getAllManufacturers(), []);

  useEffect(() => {
    setVisibleCount(INITIAL_PAGE_SIZE);
  }, [search, category, collection, displacement, manufacturer, era, sort]);

  const garageMap = useMemo(() => {
    const map = new Map<string, GarageEntry>();
    for (const entry of garage) {
      map.set(entry.slug, entry);
    }
    return map;
  }, [garage]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = MOTORCYCLES.filter((bike) => {
      if (category !== 'All' && bike.category !== category) return false;
      if (!matchesCollection(bike, collection)) return false;
      if (!matchesDisplacement(bike.displacementCc, displacement)) return false;
      if (manufacturer !== 'All' && bike.manufacturer !== manufacturer) return false;
      if (!matchesEra(bike.firstYear, era)) return false;
      if (!q) return true;
      return [
        bike.name,
        bike.manufacturer,
        bike.country,
        bike.engine,
        bike.category,
        String(bike.displacementCc),
      ].some((field) => field.toLowerCase().includes(q));
    });

    return [...list].sort((a, b) => {
      switch (sort) {
        case 'cc-desc':
          return b.displacementCc - a.displacementCc;
        case 'year-asc':
          return a.firstYear - b.firstYear;
        case 'year-desc':
          return b.firstYear - a.firstYear;
        case 'power':
          return b.powerHp - a.powerHp;
        case 'speed':
          return b.topSpeedKmh - a.topSpeedKmh;
        case 'pwr-weight':
          return b.powerHp / b.weightKg - a.powerHp / a.weightKg;
        case 'name':
          return a.name.localeCompare(b.name);
      }
    });
  }, [search, category, collection, displacement, manufacturer, era, sort]);

  const activeCollection = COLLECTIONS.find((c) => c.id === collection);
  const activeEraLabel = ERA_DEFINITIONS.find((e) => e.id === era)?.label;
  const hasFilters =
    search.trim() !== '' ||
    category !== 'All' ||
    collection !== 'all' ||
    displacement !== 'all' ||
    manufacturer !== 'All' ||
    era !== 'all';

  const resetAll = () => {
    onSearchChange('');
    onCategoryChange('All');
    onCollectionChange('all');
    onDisplacementChange('all');
    onManufacturerChange('All');
    onEraChange('all');
  };

  const displayed = filtered.slice(0, visibleCount);
  const remaining = Math.max(0, filtered.length - displayed.length);

  return (
    <section id="collection" className="mx-auto max-w-[1360px] scroll-mt-20 px-5 py-20 md:px-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-sm font-medium text-amber-moto">
            {activeCollection ? `Collection · ${activeCollection.label}` : 'Complete archive'}
          </p>
          <h2 className="mt-2 font-display text-4xl tracking-wide text-ivory md:text-5xl">
            {activeCollection ? activeCollection.label : 'Browse the motorcycle database'}
          </h2>
          <p className="mt-2 text-sm text-muted tabular-nums">
            Showing {displayed.length} of {filtered.length} matching machines ({MOTORCYCLES.length}{' '}
            total)
            {era !== 'all' && activeEraLabel ? ` · ${activeEraLabel}` : ''}
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search bike, cc, brand…"
              aria-label="Search motorcycles"
              className="h-11 w-full rounded-sm border border-hairline-strong bg-surface pl-10 pr-4 text-sm text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none sm:w-64"
            />
          </div>

          <select
            value={manufacturer}
            onChange={(e) => onManufacturerChange(e.target.value)}
            aria-label="Filter by manufacturer"
            className="h-11 rounded-sm border border-hairline-strong bg-surface px-3.5 text-sm text-ivory focus:border-amber-moto focus:outline-none"
          >
            <option value="All">All manufacturers</option>
            {manufacturers.map((brand) => (
              <option key={brand} value={brand}>
                {brand}
              </option>
            ))}
          </select>

          <select
            value={sort}
            onChange={(e) => onSortChange(e.target.value as SortOption)}
            aria-label="Sort motorcycles"
            className="h-11 rounded-sm border border-hairline-strong bg-surface px-3.5 text-sm text-ivory focus:border-amber-moto focus:outline-none"
          >
            {SORT_OPTIONS.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-8 space-y-4 border-b border-hairline pb-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div
            className="flex flex-wrap items-center gap-1.5"
            role="tablist"
            aria-label="Filter by category"
          >
            {(['All', ...CATEGORIES] as const).map((cat) => {
              const active = category === cat;
              const count =
                cat === 'All'
                  ? MOTORCYCLES.length
                  : MOTORCYCLES.filter((bike) => bike.category === cat).length;
              return (
                <button
                  key={cat}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onCategoryChange(cat)}
                  className={`rounded-sm px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-amber-moto text-amber-ink font-semibold'
                      : 'text-sand hover:bg-surface hover:text-ivory'
                  }`}
                >
                  {cat} <span className="opacity-70">{count}</span>
                </button>
              );
            })}
          </div>

          {hasFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-sand hover:text-amber-moto transition-colors cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset all filters</span>
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs text-muted">Displacement:</span>
          {DISPLACEMENT_FILTERS.map((item) => {
            const active = displacement === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onDisplacementChange(item.id)}
                className={`rounded-sm border px-3 py-1.5 text-xs font-mono transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'border-amber-moto bg-amber-moto/15 text-amber-moto'
                    : 'border-hairline bg-surface text-sand hover:border-hairline-strong hover:text-ivory'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="mt-16 rounded-sm border border-hairline bg-surface px-6 py-16 text-center">
          <p className="font-display text-2xl tracking-wide text-ivory">No matching machines</p>
          <p className="mt-2 text-sm text-sand">
            No motorcycles matched your current search, displacement, and collection filters.
          </p>
          <button
            type="button"
            onClick={resetAll}
            className="mt-6 rounded-sm bg-amber-moto px-5 py-2.5 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
          >
            Show all {MOTORCYCLES.length} machines
          </button>
        </div>
      ) : (
        <>
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {displayed.map((bike) => (
              <BikeCard
                key={bike.slug}
                bike={bike}
                units={units}
                isBookmarked={bookmarks.includes(bike.slug)}
                isWishlisted={wishlistSlugs.includes(bike.slug)}
                isCompared={compareList.includes(bike.slug)}
                garageStatus={garageMap.get(bike.slug)?.status}
                onSelect={onSelectBike}
                onToggleBookmark={onToggleBookmark}
                onToggleWishlist={onToggleWishlist}
                onToggleCompare={onToggleCompare}
              />
            ))}
          </div>

          {remaining > 0 && (
            <div className="mt-12 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 18)}
                className="rounded-sm bg-amber-moto px-6 py-3 text-xs font-semibold text-amber-ink transition-colors hover:bg-amber-moto-hover cursor-pointer tabular-nums"
              >
                Load {Math.min(18, remaining)} more machines
              </button>
              <button
                type="button"
                onClick={() => setVisibleCount(filtered.length)}
                className="rounded-sm border border-hairline-strong bg-surface px-5 py-3 text-xs font-medium text-ivory transition-colors hover:border-amber-moto hover:text-amber-moto cursor-pointer tabular-nums"
              >
                Show all {filtered.length}
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}
