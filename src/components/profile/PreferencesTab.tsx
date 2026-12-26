import { Check } from 'lucide-react';
import { useMemo, useState } from 'react';
import { CATEGORIES, DISPLACEMENT_FILTERS, MOTORCYCLES } from '../../data/motorcycles';
import type {
  BikeCategory,
  DisplacementFilter,
  EngineLayout,
  RiderProfile,
  RidingStyle,
  UnitSystem,
} from '../../types/moto';
import { ENGINE_LAYOUT_OPTIONS, RIDING_STYLE_OPTIONS } from './ProfileBuilder';

interface PreferencesTabProps {
  profile: RiderProfile;
  onUpdateProfile: (patch: Partial<RiderProfile>) => void;
  onResetAllData: () => void;
}

export function PreferencesTab({
  profile,
  onUpdateProfile,
  onResetAllData,
}: PreferencesTabProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const allBrands = useMemo(
    () => Array.from(new Set(MOTORCYCLES.map((b) => b.manufacturer))).sort(),
    [],
  );

  const handleUnitChange = (units: UnitSystem) => {
    onUpdateProfile({ units });
  };

  const toggleCategory = (cat: BikeCategory) => {
    const exists = profile.favoriteCategories.includes(cat);
    const next = exists
      ? profile.favoriteCategories.filter((c) => c !== cat)
      : [...profile.favoriteCategories, cat];
    onUpdateProfile({
      favoriteCategories: next,
      primaryDiscipline: next[0] ?? profile.primaryDiscipline,
    });
  };

  const toggleEngine = (id: EngineLayout) => {
    const exists = profile.favoriteEngineLayouts.includes(id);
    onUpdateProfile({
      favoriteEngineLayouts: exists
        ? profile.favoriteEngineLayouts.filter((e) => e !== id)
        : [...profile.favoriteEngineLayouts, id],
    });
  };

  const toggleBrand = (brand: string) => {
    const exists = profile.favoriteBrands.includes(brand);
    onUpdateProfile({
      favoriteBrands: exists
        ? profile.favoriteBrands.filter((b) => b !== brand)
        : [...profile.favoriteBrands, brand],
    });
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div className="rounded-sm border border-hairline bg-surface p-6">
        <h3 className="text-base font-semibold text-ivory">Display units</h3>
        <p className="mt-1 text-sm text-sand">
          Choose how speed, torque, weight, and logged ride distances appear across the catalog
          and profile.
        </p>

        <div className="mt-4 inline-flex rounded-sm border border-hairline-strong bg-obsidian p-1">
          {([
            { id: 'metric', label: 'Metric (km/h, kg, km)' },
            { id: 'imperial', label: 'Imperial (mph, lbs, mi)' },
          ] as const).map((option) => {
            const active = profile.units === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() => handleUnitChange(option.id)}
                className={`rounded-sm px-4 py-2 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-amber-moto text-amber-ink font-semibold'
                    : 'text-sand hover:text-ivory'
                }`}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="rounded-sm border border-hairline bg-surface p-6 space-y-6">
        <div>
          <h3 className="text-base font-semibold text-ivory">Custom rider selections</h3>
          <p className="mt-1 text-sm text-sand">
            Tailor your rider profile with your own riding style, engine preferences, categories,
            and favorite brands.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs text-muted mb-1.5">Experience level</label>
            <select
              value={profile.experience}
              onChange={(e) =>
                onUpdateProfile({
                  experience: e.target.value as RiderProfile['experience'],
                })
              }
              className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
            >
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Seasoned">Seasoned</option>
              <option value="Veteran">Veteran</option>
            </select>
          </div>

          <div>
            <label className="block text-xs text-muted mb-1.5">Riding style</label>
            <select
              value={profile.ridingStyle}
              onChange={(e) =>
                onUpdateProfile({
                  ridingStyle: e.target.value as RidingStyle,
                })
              }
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
            <label className="block text-xs text-muted mb-1.5">Preferred engine size</label>
            <select
              value={profile.preferredDisplacement}
              onChange={(e) =>
                onUpdateProfile({
                  preferredDisplacement: e.target.value as DisplacementFilter,
                })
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
            <h4 className="text-xs font-semibold text-ivory">Favorite categories</h4>
            <span className="font-mono text-[11px] text-muted tabular-nums">
              {profile.favoriteCategories.length} selected
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {CATEGORIES.map((category) => {
              const selected = profile.favoriteCategories.includes(category);
              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => toggleCategory(category)}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
                    selected
                      ? 'border-amber-moto bg-amber-moto text-amber-ink font-semibold'
                      : 'border-hairline-strong bg-obsidian text-sand hover:border-ivory hover:text-ivory'
                  }`}
                >
                  {selected && <Check className="h-3.5 w-3.5" aria-hidden="true" />}
                  <span>{category}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="flex items-baseline justify-between gap-2">
            <h4 className="text-xs font-semibold text-ivory">Favorite engine layouts</h4>
            <span className="font-mono text-[11px] text-muted tabular-nums">
              {profile.favoriteEngineLayouts.length} selected
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {ENGINE_LAYOUT_OPTIONS.map((eng) => {
              const selected = profile.favoriteEngineLayouts.includes(eng.id);
              return (
                <button
                  key={eng.id}
                  type="button"
                  onClick={() => toggleEngine(eng.id)}
                  className={`inline-flex items-center gap-1.5 rounded-sm border px-3 py-1.5 text-xs font-medium transition-colors cursor-pointer ${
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
            <h4 className="text-xs font-semibold text-ivory">Favorite manufacturers</h4>
            <span className="font-mono text-[11px] text-muted tabular-nums">
              {profile.favoriteBrands.length} selected
            </span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-2">
            {allBrands.map((brand) => {
              const selected = profile.favoriteBrands.includes(brand);
              return (
                <button
                  key={brand}
                  type="button"
                  onClick={() => toggleBrand(brand)}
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

        <div className="flex items-center justify-between gap-4 border-t border-hairline pt-5">
          <div>
            <p className="text-sm font-medium text-ivory">Public garage showcase</p>
            <p className="text-xs text-muted">
              Allow fellow riders to view your garage list and ride totals.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={profile.publicGarage}
            onClick={() => onUpdateProfile({ publicGarage: !profile.publicGarage })}
            className={`relative h-6 w-11 shrink-0 rounded-full border transition-colors cursor-pointer ${
              profile.publicGarage
                ? 'border-amber-moto bg-amber-moto'
                : 'border-hairline-strong bg-obsidian'
            }`}
          >
            <span
              className={`block h-4 w-4 rounded-full transition-transform ${
                profile.publicGarage
                  ? 'translate-x-5 bg-amber-ink'
                  : 'translate-x-1 bg-sand'
              }`}
            />
          </button>
        </div>
      </div>

      <div className="rounded-sm border border-hairline bg-surface p-6">
        <h3 className="text-base font-semibold text-ivory">Clear profile & start fresh</h3>
        <p className="mt-1 text-sm text-sand">
          Wipe your profile, garage entries, wishlist, bookmarks, and ride log in this browser so
          you can build a brand-new profile from scratch.
        </p>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="mt-4 rounded-sm border border-hairline-strong px-4 py-2 text-xs font-medium text-sand hover:border-amber-moto hover:text-amber-moto transition-colors cursor-pointer"
          >
            Clear profile & rebuild
          </button>
        ) : (
          <div className="mt-4 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => {
                onResetAllData();
                setConfirmReset(false);
              }}
              className="rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
            >
              Confirm clear
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="rounded-sm border border-hairline-strong px-4 py-2 text-xs font-medium text-sand hover:text-ivory cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
