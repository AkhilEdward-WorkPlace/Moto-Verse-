import {
  Bookmark,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Heart,
  Image as ImageIcon,
  Maximize2,
  Scale,
  Wrench,
  X,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type {
  GalleryImage,
  GarageEntry,
  GarageStatus,
  Motorcycle,
  UnitSystem,
  WishlistEntry,
  WishlistPriority,
} from '../types/moto';
import {
  fetchMultiAngleGallery,
  getOfficialManufacturerUrl,
} from '../utils/bikeAngles';
import {
  formatPowerToWeight,
  formatSpeed,
  formatTorque,
  formatWeight,
} from '../utils/units';
import { BikePhoto } from './BikePhoto';
import { EngineSchematic } from './EngineSchematic';

interface BikeDetailModalProps {
  bike: Motorcycle | null;
  units: UnitSystem;
  isBookmarked: boolean;
  isCompared: boolean;
  zoomed: boolean;
  garageEntry?: GarageEntry;
  wishlistEntry?: WishlistEntry;
  onClose: () => void;
  onZoomChange: (zoomed: boolean) => void;
  onNavigate: (direction: 'prev' | 'next') => void;
  onToggleBookmark: (slug: string) => void;
  onToggleCompare: (slug: string) => void;
  onSetGarageStatus: (slug: string, status: GarageStatus | null) => void;
  onToggleWishlist: (slug: string, priority?: WishlistPriority) => void;
}

const GARAGE_OPTIONS: Array<{ status: GarageStatus; label: string }> = [
  { status: 'owned', label: 'Owned' },
  { status: 'ridden', label: 'Ridden' },
];

export function BikeDetailModal({
  bike,
  units,
  isBookmarked,
  isCompared,
  zoomed,
  garageEntry,
  wishlistEntry,
  onClose,
  onZoomChange,
  onNavigate,
  onToggleBookmark,
  onToggleCompare,
  onSetGarageStatus,
  onToggleWishlist,
}: BikeDetailModalProps) {
  const [mediaMode, setMediaMode] = useState<'photo' | 'blueprint'>('photo');
  const [gallery, setGallery] = useState<GalleryImage[]>([]);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);
  const [loadingAngles, setLoadingAngles] = useState(false);

  useEffect(() => {
    setMediaMode('photo');
    setActivePhotoIdx(0);

    if (!bike) {
      setGallery([]);
      return;
    }

    const baseGallery =
      bike.gallery && bike.gallery.length > 0
        ? bike.gallery
        : [{ url: bike.image, label: 'Primary View', source: bike.manufacturer }];
    setGallery(baseGallery);

    let cancelled = false;
    setLoadingAngles(true);
    fetchMultiAngleGallery(bike, baseGallery, 6)
      .then((expanded) => {
        if (!cancelled && expanded.length > 0) {
          setGallery(expanded);
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingAngles(false);
      });

    return () => {
      cancelled = true;
    };
  }, [bike]);

  useEffect(() => {
    if (!bike) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (zoomed) {
          onZoomChange(false);
        } else {
          onClose();
        }
      }
      if (zoomed && gallery.length > 1) {
        if (event.key === 'ArrowLeft') {
          setActivePhotoIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
        }
        if (event.key === 'ArrowRight') {
          setActivePhotoIdx((prev) => (prev + 1) % gallery.length);
        }
        return;
      }
      if (!zoomed) {
        if (event.key === 'ArrowLeft') onNavigate('prev');
        if (event.key === 'ArrowRight') onNavigate('next');
      }
    };
    window.addEventListener('keydown', handleKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKey);
      document.body.style.overflow = '';
    };
  }, [bike, zoomed, gallery.length, onClose, onZoomChange, onNavigate]);

  if (!bike) return null;

  const activePhoto = gallery[activePhotoIdx] ?? gallery[0] ?? {
    url: bike.image,
    label: 'Primary View',
  };
  const officialUrl = getOfficialManufacturerUrl(bike.manufacturer);

  const prevAngle = () => {
    if (gallery.length <= 1) return;
    setActivePhotoIdx((prev) => (prev - 1 + gallery.length) % gallery.length);
  };

  const nextAngle = () => {
    if (gallery.length <= 1) return;
    setActivePhotoIdx((prev) => (prev + 1) % gallery.length);
  };

  const specs = [
    { label: 'Engine', value: bike.engine },
    { label: 'Displacement', value: `${bike.displacementCc.toLocaleString()} cc` },
    { label: 'Peak output', value: `${bike.powerHp} hp` },
    { label: 'Peak torque', value: formatTorque(bike.torqueNm, units) },
    { label: 'Top speed', value: formatSpeed(bike.topSpeedKmh, units) },
    { label: 'Weight', value: formatWeight(bike.weightKg, units) },
    { label: 'Power-to-weight', value: formatPowerToWeight(bike.powerHp, bike.weightKg) },
    { label: 'Transmission', value: bike.transmission },
    ...(bike.seatHeightMm
      ? [
          {
            label: 'Seat height',
            value:
              units === 'imperial'
                ? `${(bike.seatHeightMm / 25.4).toFixed(1)} in`
                : `${bike.seatHeightMm} mm`,
          },
        ]
      : []),
    ...(bike.fuelTankL
      ? [
          {
            label: 'Fuel capacity',
            value:
              units === 'imperial'
                ? `${(bike.fuelTankL * 0.264172).toFixed(1)} gal`
                : `${bike.fuelTankL} L`,
          },
        ]
      : []),
    ...(bike.priceEstimateUsd
      ? [
          {
            label: 'Est. reference price',
            value: `$${bike.priceEstimateUsd.toLocaleString()}`,
          },
        ]
      : []),
  ];

  return (
    <>
      <div
        className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/88 p-4 backdrop-blur-sm md:p-6"
        role="dialog"
        aria-modal="true"
        aria-label={`${bike.name} multi-angle gallery and specifications`}
        onClick={onClose}
      >
        <div
          className="relative max-h-[92vh] w-full max-w-4xl overflow-y-auto rounded-sm border border-hairline-strong bg-obsidian"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="sticky top-0 z-20 flex items-center justify-between gap-4 border-b border-hairline bg-obsidian/95 px-5 py-3.5 backdrop-blur-sm md:px-6">
            <div className="flex items-center gap-2 text-xs font-mono text-muted min-w-0">
              <span className="truncate">{bike.manufacturer}</span>
              <span aria-hidden="true">·</span>
              <span className="shrink-0">{bike.displacementCc.toLocaleString()} cc</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums shrink-0">{bike.years}</span>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onNavigate('prev')}
                aria-label="Previous motorcycle"
                className="flex h-8 items-center gap-1 rounded-sm border border-hairline px-2.5 text-[11px] text-sand hover:border-amber-moto hover:text-amber-moto cursor-pointer"
              >
                <ChevronLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Prev bike</span>
              </button>
              <button
                type="button"
                onClick={() => onNavigate('next')}
                aria-label="Next motorcycle"
                className="flex h-8 items-center gap-1 rounded-sm border border-hairline px-2.5 text-[11px] text-sand hover:border-amber-moto hover:text-amber-moto cursor-pointer"
              >
                <span className="hidden sm:inline">Next bike</span>
                <ChevronRight className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close specification sheet"
                className="ml-1 flex h-8 w-8 items-center justify-center rounded-sm border border-hairline text-sand hover:border-ivory hover:text-ivory cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="relative aspect-[16/9] w-full overflow-hidden border-b border-hairline bg-surface">
            {mediaMode === 'photo' ? (
              <>
                <BikePhoto
                  src={activePhoto.url}
                  fallbackSrc={bike.fallbackImage}
                  alt={`${bike.name} — ${activePhoto.label}`}
                  loading="eager"
                  className="h-full w-full object-cover object-center transition-opacity duration-300"
                />
                <div
                  className="absolute inset-0 bg-gradient-to-t from-obsidian/92 via-obsidian/15 to-obsidian/25"
                  aria-hidden="true"
                />
              </>
            ) : (
              <EngineSchematic
                layout={bike.engineLayout}
                displacementCc={bike.displacementCc}
                category={bike.category}
                manufacturer={bike.manufacturer}
                country={bike.country}
                firstYear={bike.firstYear}
              />
            )}

            {mediaMode === 'photo' && gallery.length > 1 && (
              <>
                <button
                  type="button"
                  onClick={prevAngle}
                  aria-label="Previous photo angle"
                  className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-ivory/25 bg-obsidian/70 text-ivory backdrop-blur-sm transition-colors hover:border-amber-moto hover:bg-amber-moto hover:text-amber-ink cursor-pointer"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={nextAngle}
                  aria-label="Next photo angle"
                  className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-sm border border-ivory/25 bg-obsidian/70 text-ivory backdrop-blur-sm transition-colors hover:border-amber-moto hover:bg-amber-moto hover:text-amber-ink cursor-pointer"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </>
            )}

            <div className="absolute left-4 top-4 flex items-center gap-2 text-[11px] font-mono text-ivory/90">
              {mediaMode === 'photo' && (
                <>
                  <span className="tabular-nums">
                    {String(activePhotoIdx + 1).padStart(2, '0')} /{' '}
                    {String(gallery.length).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{activePhoto.label}</span>
                </>
              )}
              {loadingAngles && (
                <span className="text-amber-moto">· Finding more angles…</span>
              )}
            </div>

            <div className="absolute right-4 top-4 flex items-center gap-1.5">
              <div className="inline-flex rounded-sm border border-ivory/20 bg-obsidian/80 p-0.5 backdrop-blur-sm">
                <button
                  type="button"
                  onClick={() => setMediaMode('photo')}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    mediaMode === 'photo'
                      ? 'bg-amber-moto text-amber-ink font-semibold'
                      : 'text-ivory/80 hover:text-ivory'
                  }`}
                >
                  <ImageIcon className="h-3 w-3" aria-hidden="true" />
                  <span>Gallery</span>
                </button>
                <button
                  type="button"
                  onClick={() => setMediaMode('blueprint')}
                  className={`inline-flex items-center gap-1.5 rounded-sm px-2.5 py-1 text-[11px] font-medium transition-colors cursor-pointer ${
                    mediaMode === 'blueprint'
                      ? 'bg-amber-moto text-amber-ink font-semibold'
                      : 'text-ivory/80 hover:text-ivory'
                  }`}
                >
                  <Wrench className="h-3 w-3" aria-hidden="true" />
                  <span>Engine diagram</span>
                </button>
              </div>

              {mediaMode === 'photo' && (
                <button
                  type="button"
                  onClick={() => onZoomChange(true)}
                  aria-label="Inspect full-screen photograph"
                  className="flex h-7 w-7 items-center justify-center rounded-sm border border-ivory/20 bg-obsidian/80 text-ivory hover:border-amber-moto hover:text-amber-moto cursor-pointer"
                >
                  <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              )}
            </div>

            <div className="absolute inset-x-0 bottom-0 p-5 md:p-7">
              <p className="text-xs font-mono text-ivory/80">
                {activePhoto.source || bike.photoCaption}
              </p>
              <h2 className="mt-1 font-display text-4xl tracking-wide text-ivory md:text-5xl">
                {bike.name}
              </h2>
              <p className="mt-1 text-sm text-sand">
                {bike.country} · {bike.category}
              </p>
            </div>
          </div>

          {/* Multi-angle thumbnail strip */}
          {mediaMode === 'photo' && gallery.length > 1 && (
            <div className="border-b border-hairline bg-surface px-5 py-3 md:px-7">
              <div className="flex items-center gap-2.5 overflow-x-auto pb-1">
                {gallery.map((photo, idx) => {
                  const active = idx === activePhotoIdx;
                  return (
                    <button
                      key={`${photo.url}-${idx}`}
                      type="button"
                      onClick={() => setActivePhotoIdx(idx)}
                      className={`group relative flex shrink-0 flex-col overflow-hidden rounded-sm border text-left transition-colors cursor-pointer w-28 ${
                        active
                          ? 'border-amber-moto ring-1 ring-amber-moto'
                          : 'border-hairline hover:border-hairline-strong'
                      }`}
                    >
                      <div className="aspect-[16/10] w-full overflow-hidden bg-obsidian">
                        <BikePhoto
                          src={photo.url}
                          fallbackSrc={bike.fallbackImage}
                          alt={`${bike.name} ${photo.label}`}
                          className="h-full w-full object-cover object-center transition-transform duration-300 group-hover:scale-[1.05]"
                        />
                      </div>
                      <span
                        className={`truncate px-1.5 py-1 text-[10px] font-medium ${
                          active ? 'bg-amber-moto text-amber-ink' : 'bg-obsidian text-sand'
                        }`}
                      >
                        {photo.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="p-5 md:p-7">
            <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-6">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleWishlist(bike.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer ${
                    wishlistEntry
                      ? 'border-amber-moto bg-amber-moto text-amber-ink'
                      : 'border-amber-moto/60 bg-amber-moto/10 text-amber-moto hover:bg-amber-moto hover:text-amber-ink'
                  }`}
                >
                  <Heart
                    className="h-3.5 w-3.5"
                    fill={wishlistEntry ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>{wishlistEntry ? 'On Wishlist' : 'Add to Wishlist'}</span>
                </button>

                {GARAGE_OPTIONS.map((option) => {
                  const active = garageEntry?.status === option.status;
                  return (
                    <button
                      key={option.status}
                      type="button"
                      onClick={() =>
                        onSetGarageStatus(bike.slug, active ? null : option.status)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? 'border-ivory bg-ivory text-obsidian font-semibold'
                          : 'border-hairline-strong text-sand hover:border-ivory hover:text-ivory'
                      }`}
                    >
                      {active && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{option.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onToggleCompare(bike.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isCompared
                      ? 'border-amber-moto bg-amber-moto/15 text-amber-moto'
                      : 'border-hairline-strong text-sand hover:border-ivory hover:text-ivory'
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{isCompared ? 'In compare' : 'Compare'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleBookmark(bike.slug)}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    isBookmarked
                      ? 'border-amber-moto bg-amber-moto text-amber-ink font-semibold'
                      : 'border-hairline-strong text-sand hover:border-ivory hover:text-ivory'
                  }`}
                >
                  <Bookmark
                    className="h-3.5 w-3.5"
                    fill={isBookmarked ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>{isBookmarked ? 'Saved' : 'Save'}</span>
                </button>
              </div>
            </div>

            <div className="mt-7 grid gap-8 lg:grid-cols-[minmax(0,1fr)_330px]">
              <div>
                <h3 className="text-sm font-semibold text-ivory">The story</h3>
                <p className="mt-3 text-[15px] leading-relaxed text-sand">{bike.story}</p>

                <h3 className="mt-7 text-sm font-semibold text-ivory">Defining details</h3>
                <ul className="mt-3 space-y-2.5 border-t border-hairline pt-3">
                  {bike.highlights.map((item, idx) => (
                    <li
                      key={item}
                      className="flex items-baseline gap-3 text-sm text-ivory/90"
                    >
                      <span className="font-mono text-xs text-amber-moto tabular-nums shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                {bike.specsNote && (
                  <p className="mt-6 text-xs leading-relaxed text-muted">{bike.specsNote}</p>
                )}
              </div>

              <div className="space-y-4">
                <div className="rounded-sm border border-hairline bg-surface p-5">
                  <h3 className="text-sm font-semibold text-ivory">Specification sheet</h3>
                  <dl className="mt-4 divide-y divide-hairline">
                    {specs.map((row) => (
                      <div
                        key={row.label}
                        className="flex items-baseline justify-between gap-4 py-2.5"
                      >
                        <dt className="text-xs text-muted shrink-0">{row.label}</dt>
                        <dd className="text-right font-mono text-xs text-ivory tabular-nums">
                          {row.value}
                        </dd>
                      </div>
                    ))}
                  </dl>
                </div>

                {officialUrl && (
                  <a
                    href={officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between gap-3 rounded-sm border border-hairline-strong bg-surface px-4 py-3 text-xs font-medium text-ivory transition-colors hover:border-amber-moto hover:text-amber-moto"
                  >
                    <span>Official {bike.manufacturer} website & press</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {zoomed && (
        <div
          className="fixed inset-0 z-[60] flex flex-col items-center justify-center bg-black/95 p-6"
          onClick={() => onZoomChange(false)}
          role="dialog"
          aria-modal="true"
          aria-label={`Full-screen photograph of ${bike.name}`}
        >
          <button
            type="button"
            onClick={() => onZoomChange(false)}
            aria-label="Close full-screen photo"
            className="absolute right-6 top-6 flex h-10 w-10 items-center justify-center rounded-sm border border-ivory/25 text-ivory hover:border-amber-moto hover:text-amber-moto cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>

          {gallery.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  prevAngle();
                }}
                aria-label="Previous angle"
                className="absolute left-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-ivory/25 bg-obsidian/70 text-ivory hover:border-amber-moto hover:text-amber-moto cursor-pointer"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  nextAngle();
                }}
                aria-label="Next angle"
                className="absolute right-5 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-sm border border-ivory/25 bg-obsidian/70 text-ivory hover:border-amber-moto hover:text-amber-moto cursor-pointer"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </>
          )}

          <BikePhoto
            src={activePhoto.url}
            fallbackSrc={bike.fallbackImage}
            alt={`${bike.name} — ${activePhoto.label}`}
            loading="eager"
            className="max-h-[82vh] max-w-[90vw] rounded-sm object-contain"
            onClick={(e) => e.stopPropagation()}
          />
          <p className="mt-4 text-center text-sm text-sand tabular-nums">
            <strong className="font-medium text-ivory">{bike.name}</strong> · {activePhoto.label} (
            {activePhotoIdx + 1} / {gallery.length})
          </p>
        </div>
      )}
    </>
  );
}
