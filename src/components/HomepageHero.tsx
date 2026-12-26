import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { useEffect, useState } from 'react';
import type { Motorcycle, UnitSystem } from '../types/moto';
import { formatSpeed } from '../utils/units';

interface HomepageHeroProps {
  featuredBikes: Motorcycle[];
  totalMachines: number;
  totalManufacturers: number;
  totalCountries: number;
  earliestYear: number;
  units: UnitSystem;
  onExploreCollection: () => void;
  onSelectBike: (slug: string) => void;
}

export function HomepageHero({
  featuredBikes,
  totalMachines,
  totalManufacturers,
  totalCountries,
  earliestYear,
  units,
  onExploreCollection,
  onSelectBike,
}: HomepageHeroProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || featuredBikes.length <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % featuredBikes.length);
    }, 6000);
    return () => window.clearInterval(timer);
  }, [paused, featuredBikes.length]);

  const current = featuredBikes[activeIndex] ?? featuredBikes[0];

  const handlePrev = () => {
    setActiveIndex((prev) => (prev - 1 + featuredBikes.length) % featuredBikes.length);
  };

  const handleNext = () => {
    setActiveIndex((prev) => (prev + 1) % featuredBikes.length);
  };

  return (
    <section
      id="top"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      className="relative"
    >
      <div className="relative min-h-[76vh] w-full overflow-hidden border-b border-hairline">
        {featuredBikes.map((bike, idx) => (
          <img
            key={bike.slug}
            src={bike.fallbackImage ?? bike.image}
            alt={idx === activeIndex ? bike.name : ''}
            aria-hidden={idx !== activeIndex}
            referrerPolicy="no-referrer"
            className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-700 ease-out ${
              idx === activeIndex ? 'opacity-100 scale-100' : 'opacity-0 scale-[1.02]'
            }`}
          />
        ))}

        <div className="hero-scrim-left absolute inset-0" aria-hidden="true" />
        <div className="hero-scrim-bottom absolute inset-0" aria-hidden="true" />

        <div className="relative mx-auto flex min-h-[76vh] max-w-[1360px] flex-col justify-between px-5 pb-12 pt-16 md:px-8 md:pb-14">
          <div className="flex items-center justify-between text-xs font-mono text-sand">
            <span>The Illustrated Motorcycle Encyclopedia</span>
            <span className="hidden sm:inline tabular-nums">
              {String(activeIndex + 1).padStart(2, '0')} / {String(featuredBikes.length).padStart(2, '0')}
            </span>
          </div>

          <div className="mt-16 grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_320px]">
            <div className="max-w-2xl">
              <p className="text-sm font-medium text-amber-moto">
                Featured machine · {current.manufacturer} · {current.firstYear}
              </p>
              <h1
                className="mt-3 font-display text-ivory leading-[0.94] tracking-tight"
                style={{ fontSize: 'clamp(3rem, 6.8vw, 5.75rem)', textWrap: 'balance' }}
              >
                Every legend on two wheels
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-ivory/85 md:text-lg">
                Full specification sheets, engineering notes, and the stories behind iconic
                motorcycles — from 1920s American V-twins to MotoGP-bred V4 superbikes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={onExploreCollection}
                  className="inline-flex items-center gap-2 rounded-sm bg-amber-moto px-6 py-3 text-sm font-semibold text-amber-ink transition-colors hover:bg-amber-moto-hover whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Browse collection</span>
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onSelectBike(current.slug)}
                  className="inline-flex items-center gap-2 rounded-sm border border-ivory/35 bg-obsidian/45 px-5 py-3 text-sm font-medium text-ivory transition-colors hover:border-amber-moto hover:text-amber-moto whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>Read {current.name} spec</span>
                </button>
              </div>
            </div>

            <div className="border-t border-ivory/20 pt-5 lg:border-t-0 lg:border-l lg:border-ivory/20 lg:pl-7 lg:pt-0">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono text-sand">Spotlight machine</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Previous featured motorcycle"
                    className="flex h-8 w-8 items-center justify-center rounded-sm border border-ivory/20 bg-obsidian/40 text-ivory transition-colors hover:border-amber-moto hover:text-amber-moto cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Next featured motorcycle"
                    className="flex h-8 w-8 items-center justify-center rounded-sm border border-ivory/20 bg-obsidian/40 text-ivory transition-colors hover:border-amber-moto hover:text-amber-moto cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <h2 className="mt-3 font-display text-2xl tracking-wide text-ivory">
                {current.name}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-sand">{current.summary}</p>

              <dl className="mt-4 grid grid-cols-3 gap-3 border-t border-ivory/15 pt-4 font-mono tabular-nums">
                <div>
                  <dt className="text-[11px] text-muted">Output</dt>
                  <dd className="mt-0.5 text-sm font-medium text-ivory">{current.powerHp} hp</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">Top speed</dt>
                  <dd className="mt-0.5 text-sm font-medium text-ivory">
                    {formatSpeed(current.topSpeedKmh, units)}
                  </dd>
                </div>
                <div>
                  <dt className="text-[11px] text-muted">Engine</dt>
                  <dd className="mt-0.5 text-sm font-medium text-ivory">
                    {current.displacementCc} cc
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-10 flex items-center justify-between gap-4">
            <div
              className="flex flex-nowrap items-center gap-2"
              role="tablist"
              aria-label="Featured machines"
            >
              {featuredBikes.map((bike, idx) => {
                const active = idx === activeIndex;
                return (
                  <button
                    key={bike.slug}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`${bike.name} (${bike.firstYear})`}
                    title={`${bike.name} · ${bike.firstYear}`}
                    onClick={() => setActiveIndex(idx)}
                    className="group py-2 cursor-pointer"
                  >
                    <span
                      className={`block h-[3px] rounded-full transition-all duration-300 ${
                        active
                          ? 'w-10 bg-amber-moto'
                          : 'w-5 bg-ivory/30 group-hover:w-7 group-hover:bg-ivory/60'
                      }`}
                    />
                  </button>
                );
              })}
            </div>
            <p className="hidden sm:flex items-center gap-2 truncate text-xs text-sand">
              <span className="font-medium text-ivory">{current.name}</span>
              <span className="font-mono text-[11px] text-muted tabular-nums">
                {current.firstYear}
              </span>
            </p>
          </div>
        </div>
      </div>

      <div className="border-b border-hairline bg-surface">
        <dl className="mx-auto grid max-w-[1360px] grid-cols-2 divide-hairline md:grid-cols-4 md:divide-x">
          {[
            { label: 'Cataloged machines', value: String(totalMachines) },
            { label: 'Manufacturers', value: String(totalManufacturers) },
            { label: 'Countries represented', value: String(totalCountries) },
            { label: 'Earliest archive entry', value: String(earliestYear) },
          ].map((stat) => (
            <div key={stat.label} className="px-5 py-6 md:px-8">
              <dt className="text-xs font-medium text-muted">{stat.label}</dt>
              <dd className="mt-1 font-display text-4xl tracking-wide text-ivory tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
