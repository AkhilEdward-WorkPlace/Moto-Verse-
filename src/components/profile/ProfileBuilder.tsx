import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Camera,
  Check,
  Heart,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { useMemo, useRef, useState } from 'react';
import { CATEGORIES, DISPLACEMENT_FILTERS, MOTORCYCLES } from '../../data/motorcycles';
import type {
  BikeCategory,
  DisplacementFilter,
  EngineLayout,
  RiderProfile,
  RidingStyle,
  UnitSystem,
} from '../../types/moto';
import { BikePhoto } from '../BikePhoto';

export const ENGINE_LAYOUT_OPTIONS: Array<{ id: EngineLayout; label: string }> = [
  { id: 'inline-4', label: 'Inline-4' },
  { id: 'v4', label: 'V4' },
  { id: 'v-twin', label: 'V-Twin' },
  { id: 'parallel-twin', label: 'Parallel Twin' },
  { id: 'triple', label: 'Triple' },
  { id: 'boxer', label: 'Boxer Twin' },
  { id: 'inline-6', label: 'Inline-6' },
  { id: 'flat-6', label: 'Flat-6' },
  { id: 'single', label: 'Single' },
];

export const RIDING_STYLE_OPTIONS: RidingStyle[] = [
  'Daily Commuter',
  'Weekend Canyon',
  'Touring Explorer',
  'Track Enthusiast',
  'Custom Builder',
  'Collector',
];

export function getInitials(name: string): string {
  const parts = name
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'MV';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

interface ProfileBuilderProps {
  initialProfile: RiderProfile;
  existingOwnedSlugs?: string[];
  existingRiddenSlugs?: string[];
  existingWishlistSlugs?: string[];
  existingBookmarkSlugs?: string[];
  currentStep?: 1 | 2 | 3;
  initialStep?: 1 | 2 | 3;
  isEditing?: boolean;
  onStepChange?: (step: 1 | 2 | 3) => void;
  onStepBack?: () => void;
  onComplete: (payload: {
    profile: Partial<RiderProfile>;
    ownedSlugs: string[];
    riddenSlugs: string[];
    wishlistSlugs: string[];
    bookmarkSlugs: string[];
  }) => void;
  onCancel?: () => void;
}

export function ProfileBuilder({
  initialProfile,
  existingOwnedSlugs = [],
  existingRiddenSlugs = [],
  existingWishlistSlugs = [],
  existingBookmarkSlugs = [],
  currentStep,
  initialStep = 1,
  isEditing = false,
  onStepChange,
  onStepBack,
  onComplete,
  onCancel,
}: ProfileBuilderProps) {
  const [localStep, setLocalStep] = useState<1 | 2 | 3>(initialStep);
  const step = currentStep ?? localStep;
  const setStep = (next: 1 | 2 | 3 | ((prev: 1 | 2 | 3) => 1 | 2 | 3)) => {
    const resolved = typeof next === 'function' ? next(step) : next;
    setLocalStep(resolved);
    onStepChange?.(resolved);
  };
  const [name, setName] = useState(initialProfile.name);
  const [handle, setHandle] = useState(initialProfile.handle);
  const [location, setLocation] = useState(initialProfile.location);
  const [garageName, setGarageName] = useState(initialProfile.garageName);
  const [ridingSince, setRidingSince] = useState(
    initialProfile.ridingSince ? String(initialProfile.ridingSince) : '',
  );
  const [bio, setBio] = useState(initialProfile.bio);
  const [avatarUrl, setAvatarUrl] = useState(initialProfile.avatarUrl);
  const [units, setUnits] = useState<UnitSystem>(initialProfile.units);
  const [publicGarage, setPublicGarage] = useState(initialProfile.publicGarage);

  const [experience, setExperience] = useState<RiderProfile['experience']>(
    initialProfile.experience,
  );
  const [ridingStyle, setRidingStyle] = useState<RidingStyle>(initialProfile.ridingStyle);
  const [primaryDiscipline, setPrimaryDiscipline] = useState<BikeCategory>(
    initialProfile.primaryDiscipline,
  );
  const [preferredDisplacement, setPreferredDisplacement] = useState<DisplacementFilter>(
    initialProfile.preferredDisplacement,
  );
  const [favoriteCategories, setFavoriteCategories] = useState<BikeCategory[]>(
    initialProfile.favoriteCategories,
  );
  const [favoriteEngineLayouts, setFavoriteEngineLayouts] = useState<EngineLayout[]>(
    initialProfile.favoriteEngineLayouts,
  );
  const [favoriteBrands, setFavoriteBrands] = useState<string[]>(
    initialProfile.favoriteBrands,
  );

  const [ownedSlugs, setOwnedSlugs] = useState<string[]>(existingOwnedSlugs);
  const [riddenSlugs, setRiddenSlugs] = useState<string[]>(existingRiddenSlugs);
  const [wishlistSlugs, setWishlistSlugs] = useState<string[]>(existingWishlistSlugs);
  const [bookmarkSlugs, setBookmarkSlugs] = useState<string[]>(existingBookmarkSlugs);
  const [bikeSearch, setBikeSearch] = useState('');
  const [bikeCatFilter, setBikeCatFilter] = useState<BikeCategory | 'All'>('All');
  const [nameError, setNameError] = useState('');

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const allBrands = useMemo(
    () => Array.from(new Set(MOTORCYCLES.map((b) => b.manufacturer))).sort(),
    [],
  );

  const filteredBikes = useMemo(() => {
    const q = bikeSearch.trim().toLowerCase();
    return MOTORCYCLES.filter((bike) => {
      if (bikeCatFilter !== 'All' && bike.category !== bikeCatFilter) return false;
      if (!q) return true;
      return (
        bike.name.toLowerCase().includes(q) ||
        bike.manufacturer.toLowerCase().includes(q) ||
        bike.category.toLowerCase().includes(q)
      );
    }).slice(0, 24);
  }, [bikeSearch, bikeCatFilter]);

  const toggleItem = <T,>(list: T[], setList: (next: T[]) => void, value: T) => {
    setList(list.includes(value) ? list.filter((i) => i !== value) : [...list, value]);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setAvatarUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const suggestHandle = (rawName: string) => {
    const cleaned = rawName
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '');
    return cleaned ? `@${cleaned}` : '';
  };

  const handleNext = () => {
    if (step === 1 && !name.trim()) {
      setNameError('Enter your display name to create your profile.');
      return;
    }
    setNameError('');
    setStep((prev) => (prev === 1 ? 2 : 3));
  };

  const handleFinish = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setStep(1);
      setNameError('Enter your display name to create your profile.');
      return;
    }
    const yearNum = Number(ridingSince);
    const currentYear = new Date().getFullYear();
    onComplete({
      profile: {
        name: trimmedName,
        handle: handle.trim() || suggestHandle(trimmedName),
        location: location.trim(),
        garageName: garageName.trim(),
        ridingSince:
          ridingSince.trim() &&
          Number.isFinite(yearNum) &&
          yearNum >= 1940 &&
          yearNum <= currentYear
            ? Math.round(yearNum)
            : undefined,
        bio: bio.trim(),
        avatarUrl,
        units,
        publicGarage,
        experience,
        ridingStyle,
        primaryDiscipline: favoriteCategories[0] ?? primaryDiscipline,
        preferredDisplacement,
        favoriteCategories,
        favoriteEngineLayouts,
        favoriteBrands,
      },
      ownedSlugs,
      riddenSlugs,
      wishlistSlugs,
      bookmarkSlugs,
    });
  };

  const totalPicked =
    ownedSlugs.length + riddenSlugs.length + wishlistSlugs.length + bookmarkSlugs.length;

  return (
    <main className="mx-auto max-w-[1040px] px-5 py-10 md:px-8 md:py-14">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono text-amber-moto">
            {isEditing ? 'Customize Rider Profile' : 'Personal Rider Setup'}
          </p>
          <h1 className="mt-1.5 font-display text-4xl tracking-wide text-ivory md:text-5xl">
            {isEditing ? 'Update your custom selections' : 'Build your Moto Verse profile'}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-sand">
            Every rider gets their own personal setup saved locally in this browser. Pick your
            details, favorite styles, brands, and starter bikes.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="inline-flex items-center gap-1.5 rounded-sm border border-hairline-strong px-4 py-2 text-xs font-medium text-sand transition-colors hover:border-ivory hover:text-ivory cursor-pointer"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
            <span>{isEditing ? 'Cancel' : 'Back to catalog'}</span>
          </button>
        )}
      </div>

      {/* Short single-line step indicator */}
      <div className="mt-8 flex items-center gap-6 border-b border-hairline pb-4">
        {([
          { id: 1, label: 'Identity' },
          { id: 2, label: 'Custom selections' },
          { id: 3, label: 'Starter bikes' },
        ] as const).map((item) => {
          const active = step === item.id;
          const completed = step > item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (item.id > 1 && !name.trim()) {
                  setNameError('Enter your display name first.');
                  setStep(1);
                  return;
                }
                setNameError('');
                setStep(item.id);
              }}
              className="group flex items-center gap-2.5 cursor-pointer"
            >
              <span
                className={`block h-[3px] rounded-full transition-all duration-300 ${
                  active
                    ? 'w-10 bg-amber-moto'
                    : completed
                      ? 'w-6 bg-ivory/70'
                      : 'w-5 bg-ivory/25 group-hover:bg-ivory/50'
                }`}
              />
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  active ? 'text-ivory' : completed ? 'text-sand' : 'text-muted'
                }`}
              >
                0{item.id}. {item.label}
              </span>
            </button>
          );
        })}
      </div>

      <section className="mt-8 rounded-sm border border-hairline bg-surface p-6 md:p-8">
        {step === 1 && (
          <div className="grid gap-8 md:grid-cols-[180px_minmax(0,1fr)]">
            <div className="flex flex-col items-start gap-3">
              <div className="flex h-36 w-36 items-center justify-center overflow-hidden rounded-sm border border-hairline-strong bg-obsidian">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={name || 'Profile avatar'}
                    className="h-full w-full object-cover object-center"
                  />
                ) : (
                  <span className="font-display text-4xl tracking-wider text-amber-moto">
                    {getInitials(name)}
                  </span>
                )}
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />

              <div className="flex items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 text-sand hover:text-amber-moto transition-colors cursor-pointer"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{avatarUrl ? 'Change photo' : 'Upload photo'}</span>
                </button>
                {avatarUrl && (
                  <button
                    type="button"
                    onClick={() => setAvatarUrl('')}
                    className="text-muted hover:text-ivory transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                )}
              </div>
              <p className="text-[11px] leading-snug text-muted">
                Leave blank to use your custom monogram initials.
              </p>
            </div>

            <div className="space-y-5">
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-1.5 block text-xs text-muted">
                    Your name <span className="text-amber-moto">*</span>
                  </label>
                  <input
                    type="text"
                    value={name}
                    placeholder="e.g. Jordan Rivera"
                    onChange={(e) => {
                      setName(e.target.value);
                      if (nameError) setNameError('');
                    }}
                    className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted/60 focus:border-amber-moto focus:outline-none"
                  />
                  {nameError && <p className="mt-1.5 text-xs text-amber-moto">{nameError}</p>}
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-muted">Rider handle</label>
                  <input
                    type="text"
                    value={handle}
                    placeholder={suggestHandle(name) || '@your.handle'}
                    onChange={(e) => setHandle(e.target.value)}
                    className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 font-mono text-sm text-ivory placeholder:text-muted/60 focus:border-amber-moto focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-3">
                <div>
                  <label className="mb-1.5 block text-xs text-muted">City / Country</label>
                  <input
                    type="text"
                    value={location}
                    placeholder="e.g. Austin, USA"
                    onChange={(e) => setLocation(e.target.value)}
                    className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted/60 focus:border-amber-moto focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-muted">Garage name</label>
                  <input
                    type="text"
                    value={garageName}
                    placeholder="e.g. Sunset Bay Garage"
                    onChange={(e) => setGarageName(e.target.value)}
                    className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted/60 focus:border-amber-moto focus:outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1.5 block text-xs text-muted">Riding since</label>
                  <input
                    type="number"
                    value={ridingSince}
                    placeholder="e.g. 2021"
                    min={1940}
                    max={new Date().getFullYear()}
                    onChange={(e) => setRidingSince(e.target.value)}
                    className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 font-mono text-sm text-ivory placeholder:text-muted/60 focus:border-amber-moto focus:outline-none tabular-nums"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-muted">Short bio</label>
                <textarea
                  rows={2}
                  value={bio}
                  placeholder="Tell fellow riders what kind of roads, builds, or motorcycles inspire you."
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full rounded-sm border border-hairline-strong bg-obsidian p-3 text-sm text-ivory placeholder:text-muted/60 focus:border-amber-moto focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 border-t border-hairline pt-4">
                <div>
                  <p className="text-xs text-muted mb-2">Preferred units</p>
                  <div className="inline-flex rounded-sm border border-hairline-strong bg-obsidian p-0.5">
                    {([
                      { id: 'metric', label: 'Metric (km/h, kg)' },
                      { id: 'imperial', label: 'Imperial (mph, lbs)' },
                    ] as const).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setUnits(opt.id)}
                        className={`rounded-sm px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                          units === opt.id
                            ? 'bg-amber-moto text-amber-ink font-semibold'
                            : 'text-sand hover:text-ivory'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-center gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publicGarage}
                    onChange={(e) => setPublicGarage(e.target.checked)}
                    className="h-4 w-4 accent-amber-moto"
                  />
                  <span className="text-xs text-sand">Public garage showcase</span>
                </label>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-7">
            <div className="grid gap-5 sm:grid-cols-3">
              <div>
                <label className="mb-1.5 block text-xs text-muted">Experience level</label>
                <select
                  value={experience}
                  onChange={(e) => setExperience(e.target.value as RiderProfile['experience'])}
                  className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
                >
                  <option value="Beginner">Beginner</option>
                  <option value="Intermediate">Intermediate</option>
                  <option value="Seasoned">Seasoned</option>
                  <option value="Veteran">Veteran</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-muted">Primary riding style</label>
                <select
                  value={ridingStyle}
                  onChange={(e) => setRidingStyle(e.target.value as RidingStyle)}
                  className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
                >
                  {RIDING_STYLE_OPTIONS.map((style) => (
                    <option key={style} value={style}>
                      {style}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-xs text-muted">Preferred engine size</label>
                <select
                  value={preferredDisplacement}
                  onChange={(e) =>
                    setPreferredDisplacement(e.target.value as DisplacementFilter)
                  }
                  className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
                >
                  {DISPLACEMENT_FILTERS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {d.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xs font-semibold text-ivory">Favorite bike categories</h3>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {favoriteCategories.length} selected
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CATEGORIES.map((cat) => {
                  const selected = favoriteCategories.includes(cat);
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        toggleItem(favoriteCategories, setFavoriteCategories, cat);
                        if (!selected && favoriteCategories.length === 0) {
                          setPrimaryDiscipline(cat);
                        }
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-moto bg-amber-moto text-amber-ink font-semibold'
                          : 'border-hairline-strong bg-obsidian text-sand hover:border-ivory hover:text-ivory'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{cat}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xs font-semibold text-ivory">Favorite engine layouts</h3>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {favoriteEngineLayouts.length} selected
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {ENGINE_LAYOUT_OPTIONS.map((eng) => {
                  const selected = favoriteEngineLayouts.includes(eng.id);
                  return (
                    <button
                      key={eng.id}
                      type="button"
                      onClick={() =>
                        toggleItem(favoriteEngineLayouts, setFavoriteEngineLayouts, eng.id)
                      }
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-3.5 py-2 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-amber-moto bg-amber-moto text-amber-ink font-semibold'
                          : 'border-hairline-strong bg-obsidian text-sand hover:border-ivory hover:text-ivory'
                      }`}
                    >
                      {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                      <span>{eng.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex items-baseline justify-between gap-2">
                <h3 className="text-xs font-semibold text-ivory">Favorite manufacturers</h3>
                <span className="font-mono text-[11px] text-muted tabular-nums">
                  {favoriteBrands.length} selected
                </span>
              </div>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {allBrands.map((brand) => {
                  const selected = favoriteBrands.includes(brand);
                  return (
                    <button
                      key={brand}
                      type="button"
                      onClick={() => toggleItem(favoriteBrands, setFavoriteBrands, brand)}
                      className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                        selected
                          ? 'border-ivory bg-ivory text-obsidian font-semibold'
                          : 'border-hairline-strong bg-obsidian text-sand hover:border-amber-moto hover:text-ivory'
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" aria-hidden="true" />}
                      <span>{brand}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="text-base font-semibold text-ivory">
                  Pick your own starter bikes (optional)
                </h3>
                <p className="mt-0.5 text-xs text-sand">
                  Add bikes you own, want on your wishlist, or want to save. You can always change
                  these later.
                </p>
              </div>
              <div className="flex items-center gap-4 text-xs font-mono text-sand tabular-nums">
                <span>Garage: {ownedSlugs.length + riddenSlugs.length}</span>
                <span>Wishlist: {wishlistSlugs.length}</span>
                <span>Saved: {bookmarkSlugs.length}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="relative flex-1 min-w-[200px]">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                  aria-hidden="true"
                />
                <input
                  type="text"
                  value={bikeSearch}
                  onChange={(e) => setBikeSearch(e.target.value)}
                  placeholder="Search 110 motorcycles by model or brand…"
                  className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian pl-9 pr-3 text-sm text-ivory placeholder:text-muted/60 focus:border-amber-moto focus:outline-none"
                />
              </div>

              <select
                value={bikeCatFilter}
                onChange={(e) => setBikeCatFilter(e.target.value as BikeCategory | 'All')}
                className="h-10 rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
              >
                <option value="All">All categories</option>
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid max-h-[420px] gap-3 overflow-y-auto pr-1 sm:grid-cols-2 lg:grid-cols-3">
              {filteredBikes.map((bike) => {
                const isOwned = ownedSlugs.includes(bike.slug);
                const isRidden = riddenSlugs.includes(bike.slug);
                const isWished = wishlistSlugs.includes(bike.slug);
                const isSaved = bookmarkSlugs.includes(bike.slug);
                return (
                  <div
                    key={bike.slug}
                    className="flex flex-col overflow-hidden rounded-sm border border-hairline bg-obsidian"
                  >
                    <div className="aspect-[16/10] w-full overflow-hidden bg-surface">
                      <BikePhoto
                        src={bike.image}
                        fallbackSrc={bike.fallbackImage}
                        alt={bike.name}
                        className="h-full w-full object-cover object-center"
                      />
                    </div>
                    <div className="flex flex-1 flex-col p-3">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="text-[10px] font-mono text-muted truncate">
                          {bike.manufacturer}
                        </span>
                        <span className="text-[10px] font-mono text-muted tabular-nums shrink-0">
                          {bike.displacementCc} cc
                        </span>
                      </div>
                      <h4 className="mt-0.5 text-sm font-semibold text-ivory truncate">
                        {bike.name}
                      </h4>
                      <div className="mt-auto pt-3 flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            if (isOwned) {
                              setOwnedSlugs((prev) => prev.filter((s) => s !== bike.slug));
                            } else {
                              setOwnedSlugs((prev) => [...prev, bike.slug]);
                              setRiddenSlugs((prev) => prev.filter((s) => s !== bike.slug));
                            }
                          }}
                          className={`inline-flex flex-1 items-center justify-center gap-1 rounded-sm border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                            isOwned
                              ? 'border-ivory bg-ivory text-obsidian font-semibold'
                              : 'border-hairline-strong text-sand hover:border-ivory hover:text-ivory'
                          }`}
                        >
                          <Wrench className="h-3 w-3" aria-hidden="true" />
                          <span>{isOwned ? 'Owned' : 'Own'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (isRidden) {
                              setRiddenSlugs((prev) => prev.filter((s) => s !== bike.slug));
                            } else {
                              setRiddenSlugs((prev) => [...prev, bike.slug]);
                              setOwnedSlugs((prev) => prev.filter((s) => s !== bike.slug));
                            }
                          }}
                          className={`rounded-sm border px-2 py-1.5 text-[11px] font-medium transition-colors cursor-pointer ${
                            isRidden
                              ? 'border-ivory bg-ivory text-obsidian font-semibold'
                              : 'border-hairline-strong text-sand hover:border-ivory hover:text-ivory'
                          }`}
                        >
                          Rode
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleItem(wishlistSlugs, setWishlistSlugs, bike.slug)}
                          aria-label={`Wishlist ${bike.name}`}
                          className={`flex h-7 w-7 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                            isWished
                              ? 'border-amber-moto bg-amber-moto text-amber-ink'
                              : 'border-hairline-strong text-sand hover:border-amber-moto hover:text-amber-moto'
                          }`}
                        >
                          <Heart
                            className="h-3.5 w-3.5"
                            fill={isWished ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleItem(bookmarkSlugs, setBookmarkSlugs, bike.slug)}
                          aria-label={`Save ${bike.name}`}
                          className={`flex h-7 w-7 items-center justify-center rounded-sm border transition-colors cursor-pointer ${
                            isSaved
                              ? 'border-amber-moto bg-amber-moto/15 text-amber-moto'
                              : 'border-hairline-strong text-sand hover:border-ivory hover:text-ivory'
                          }`}
                        >
                          <Bookmark
                            className="h-3.5 w-3.5"
                            fill={isSaved ? 'currentColor' : 'none'}
                            aria-hidden="true"
                          />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-6">
          <div>
            {step > 1 ? (
              <button
                type="button"
                onClick={() => {
                  if (onStepBack) {
                    onStepBack();
                  } else {
                    setStep((prev) => (prev === 3 ? 2 : 1));
                  }
                }}
                className="inline-flex items-center gap-2 rounded-sm border border-hairline-strong px-4 py-2.5 text-xs font-medium text-sand transition-colors hover:border-ivory hover:text-ivory cursor-pointer"
              >
                <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Back</span>
              </button>
            ) : (
              <span className="text-xs text-muted">Step 1 of 3 · Saved only in your browser</span>
            )}
          </div>

          <div className="flex items-center gap-3">
            {step < 3 ? (
              <button
                type="button"
                onClick={handleNext}
                className="inline-flex items-center gap-2 rounded-sm bg-amber-moto px-5 py-2.5 text-xs font-semibold text-amber-ink transition-colors hover:bg-amber-moto-hover cursor-pointer"
              >
                <span>Continue</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleFinish}
                className="inline-flex items-center gap-2 rounded-sm bg-amber-moto px-5 py-2.5 text-xs font-semibold text-amber-ink transition-colors hover:bg-amber-moto-hover cursor-pointer"
              >
                <Check className="h-3.5 w-3.5" aria-hidden="true" />
                <span>
                  {isEditing
                    ? 'Save custom selections'
                    : totalPicked > 0
                      ? `Create my profile (${totalPicked} picked)`
                      : 'Create my profile'}
                </span>
              </button>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
