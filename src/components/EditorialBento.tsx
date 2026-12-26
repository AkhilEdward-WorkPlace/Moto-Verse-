import { ArrowUpRight } from 'lucide-react';
import { HERO_MEDIA } from '../data/motorcycles';
import type { BikeCategory, CollectionId } from '../types/moto';

interface EditorialBentoProps {
  counts: Record<BikeCategory, number>;
  literCount: number;
  onSelectCategory: (category: BikeCategory) => void;
  onSelectCollection: (collection: CollectionId) => void;
}

export function EditorialBento({
  counts,
  literCount,
  onSelectCategory,
  onSelectCollection,
}: EditorialBentoProps) {
  const pillars: Array<{
    index: string;
    label: string;
    countLabel: string;
    title: string;
    description: string;
    image: string;
    span: string;
    onClick: () => void;
  }> = [
    {
      index: '01',
      label: '1000cc+ Class',
      countLabel: `${literCount} machines`,
      title: '1000cc+ Superbikes & Hyperbikes',
      description:
        'Full-liter inline-fours, MotoGP-derived V4s, and forced-induction speed records crossing 200 horsepower.',
      image: HERO_MEDIA.sportDark,
      span: 'lg:col-span-2',
      onClick: () => onSelectCollection('liter-class'),
    },
    {
      index: '02',
      label: 'Adventure',
      countLabel: `${counts.Adventure ?? 0} machines`,
      title: 'Alpine & Rally Pass',
      description:
        'Long-travel suspension and spoked wheels built for unmapped switchbacks and high-altitude passes.',
      image: HERO_MEDIA.adventure,
      span: 'lg:col-span-1',
      onClick: () => onSelectCategory('Adventure'),
    },
    {
      index: '03',
      label: 'Touring',
      countLabel: `${counts.Touring ?? 0} machines`,
      title: 'Grand Tourers & Sixes',
      description:
        'Flat-six, inline-six, and interstate cruisers engineered to erase thousand-mile highway days.',
      image: HERO_MEDIA.touring,
      span: 'lg:col-span-1',
      onClick: () => onSelectCategory('Touring'),
    },
    {
      index: '04',
      label: 'Classic',
      countLabel: `${counts.Classic ?? 0} machines`,
      title: 'Heritage Twins & Fours',
      description:
        'Air-cooled chrome exhaust headers, brushed aluminum tanks, and silhouettes spanning 1920 to today.',
      image: HERO_MEDIA.classicInline4,
      span: 'lg:col-span-2',
      onClick: () => onSelectCategory('Classic'),
    },
  ];

  return (
    <section id="discover" className="mx-auto max-w-[1360px] scroll-mt-20 px-5 py-20 md:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl">
          <p className="text-sm font-medium text-amber-moto">Featured disciplines</p>
          <h2 className="mt-2 font-display text-4xl tracking-wide text-ivory md:text-5xl">
            Four lineages that shaped the road
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-sand">
          Jump straight into the expanded 1000cc+ liter class, adventure explorers, six-cylinder
          tourers, or heritage icons below.
        </p>
      </div>

      <div className="mt-10 grid gap-5 lg:grid-cols-3">
        {pillars.map((pillar) => (
          <button
            key={pillar.title}
            type="button"
            onClick={pillar.onClick}
            className={`group relative overflow-hidden rounded-sm border border-hairline bg-surface text-left transition-colors hover:border-amber-moto/70 cursor-pointer ${pillar.span} ${
              pillar.span.includes('col-span-2') ? 'aspect-[16/9]' : 'aspect-[4/3] lg:aspect-auto'
            }`}
          >
            <img
              src={pillar.image}
              alt={pillar.title}
              referrerPolicy="no-referrer"
              className="absolute inset-0 h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
            />
            <div
              className="absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/45 to-transparent"
              aria-hidden="true"
            />
            <div className="relative flex h-full min-h-[260px] flex-col justify-between p-6">
              <div className="flex items-center justify-between text-xs font-mono text-ivory/85">
                <span className="tabular-nums">
                  {pillar.index}. {pillar.label}
                </span>
                <span className="tabular-nums">{pillar.countLabel}</span>
              </div>

              <div>
                <div className="flex items-end justify-between gap-4">
                  <h3 className="font-display text-2xl tracking-wide text-ivory md:text-3xl">
                    {pillar.title}
                  </h3>
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm border border-ivory/25 bg-obsidian/50 text-ivory transition-colors group-hover:border-amber-moto group-hover:bg-amber-moto group-hover:text-amber-ink">
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </span>
                </div>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-sand">
                  {pillar.description}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </section>
  );
}
