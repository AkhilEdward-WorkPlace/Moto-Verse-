import { ArrowLeft, Camera, Check, Edit3, RotateCcw, SlidersHorizontal } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { DISPLACEMENT_FILTERS, getBikeBySlug } from '../data/motorcycles';
import type {
  GarageEntry,
  GarageStatus,
  ProfileTab,
  RideLogEntry,
  RiderProfile,
  WishlistEntry,
  WishlistPriority,
} from '../types/moto';
import { formatDistance } from '../utils/units';
import { BikeCard } from './BikeCard';
import { GarageTab } from './profile/GarageTab';
import { PreferencesTab } from './profile/PreferencesTab';
import {
  ENGINE_LAYOUT_OPTIONS,
  getInitials,
  ProfileBuilder,
} from './profile/ProfileBuilder';
import { RideLogTab } from './profile/RideLogTab';
import { WishlistTab } from './profile/WishlistTab';

interface UserProfileViewProps {
  profile: RiderProfile;
  bookmarks: string[];
  garage: GarageEntry[];
  wishlist: WishlistEntry[];
  rides: RideLogEntry[];
  compareList: string[];
  activeTab: ProfileTab;
  editingSelections: boolean;
  builderStep: 1 | 2 | 3;
  onTabChange: (tab: ProfileTab) => void;
  onOpenEditSelections: () => void;
  onCloseEditSelections: () => void;
  onBuilderStepChange: (step: 1 | 2 | 3) => void;
  onBuilderStepBack: () => void;
  onBackHome: () => void;
  onUpdateProfile: (patch: Partial<RiderProfile>) => void;
  onCompleteProfileSetup: (payload: {
    profile: Partial<RiderProfile>;
    ownedSlugs?: string[];
    riddenSlugs?: string[];
    wishlistSlugs?: string[];
    bookmarkSlugs?: string[];
    replaceSelections?: boolean;
  }) => void;
  onToggleBookmark: (slug: string) => void;
  onToggleWishlist: (slug: string, priority?: WishlistPriority) => void;
  onToggleCompare: (slug: string) => void;
  onUpsertGarage: (
    slug: string,
    status: GarageStatus,
    details?: Partial<Omit<GarageEntry, 'slug' | 'status' | 'addedAt'>>,
  ) => void;
  onRemoveGarage: (slug: string) => void;
  onUpsertWishlist: (
    slug: string,
    patch: Partial<Omit<WishlistEntry, 'slug' | 'addedAt'>>,
  ) => void;
  onRemoveWishlist: (slug: string) => void;
  onMoveWishlistToGarage: (slug: string) => void;
  onAddRide: (entry: Omit<RideLogEntry, 'id'>) => void;
  onRemoveRide: (id: string) => void;
  onSelectBike: (slug: string) => void;
  onResetAllData: () => void;
}

export function UserProfileView({
  profile,
  bookmarks,
  garage,
  wishlist,
  rides,
  compareList,
  activeTab,
  editingSelections,
  builderStep,
  onTabChange,
  onOpenEditSelections,
  onCloseEditSelections,
  onBuilderStepChange,
  onBuilderStepBack,
  onBackHome,
  onUpdateProfile,
  onCompleteProfileSetup,
  onToggleBookmark,
  onToggleWishlist,
  onToggleCompare,
  onUpsertGarage,
  onRemoveGarage,
  onUpsertWishlist,
  onRemoveWishlist,
  onMoveWishlistToGarage,
  onAddRide,
  onRemoveRide,
  onSelectBike,
  onResetAllData,
}: UserProfileViewProps) {
  const [editingHeader, setEditingHeader] = useState(false);
  const [draftName, setDraftName] = useState(profile.name);
  const [draftHandle, setDraftHandle] = useState(profile.handle);
  const [draftLocation, setDraftLocation] = useState(profile.location);
  const [draftGarageName, setDraftGarageName] = useState(profile.garageName);
  const [draftSince, setDraftSince] = useState(
    profile.ridingSince ? String(profile.ridingSince) : '',
  );
  const [draftBio, setDraftBio] = useState(profile.bio);
  const [savedToast, setSavedToast] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDraftName(profile.name);
    setDraftHandle(profile.handle);
    setDraftLocation(profile.location);
    setDraftGarageName(profile.garageName);
    setDraftSince(profile.ridingSince ? String(profile.ridingSince) : '');
    setDraftBio(profile.bio);
  }, [profile]);

  const totalDistanceKm = useMemo(
    () => rides.reduce((sum, ride) => sum + ride.distanceKm, 0),
    [rides],
  );

  const garageMap = useMemo(() => {
    const map = new Map<string, GarageStatus>();
    for (const item of garage) {
      map.set(item.slug, item.status);
    }
    return map;
  }, [garage]);

  const wishlistSlugs = useMemo(() => wishlist.map((item) => item.slug), [wishlist]);

  const savedBikes = useMemo(
    () => bookmarks.map((slug) => getBikeBySlug(slug)).filter((b) => Boolean(b)),
    [bookmarks],
  );

  const ownedCount = useMemo(
    () => garage.filter((item) => item.status === 'owned').length,
    [garage],
  );

  const ownedSlugs = useMemo(
    () => garage.filter((item) => item.status === 'owned').map((item) => item.slug),
    [garage],
  );

  const riddenSlugs = useMemo(
    () => garage.filter((item) => item.status === 'ridden').map((item) => item.slug),
    [garage],
  );

  if (!profile.isSetupComplete || editingSelections) {
    return (
      <ProfileBuilder
        initialProfile={profile}
        existingOwnedSlugs={ownedSlugs}
        existingRiddenSlugs={riddenSlugs}
        existingWishlistSlugs={wishlistSlugs}
        existingBookmarkSlugs={bookmarks}
        currentStep={builderStep}
        isEditing={editingSelections && profile.isSetupComplete}
        onStepChange={onBuilderStepChange}
        onStepBack={onBuilderStepBack}
        onComplete={(payload) => {
          onCompleteProfileSetup({
            ...payload,
            replaceSelections: editingSelections && profile.isSetupComplete,
          });
          if (editingSelections) {
            onCloseEditSelections();
          }
          setSavedToast(true);
          window.setTimeout(() => setSavedToast(false), 2400);
        }}
        onCancel={editingSelections ? onCloseEditSelections : onBackHome}
      />
    );
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const year = Number(draftSince);
    const currentYear = new Date().getFullYear();
    onUpdateProfile({
      name: draftName.trim() || profile.name,
      handle: draftHandle.trim() || profile.handle,
      location: draftLocation.trim(),
      garageName: draftGarageName.trim(),
      ridingSince:
        draftSince.trim() && Number.isFinite(year) && year >= 1940 && year <= currentYear
          ? Math.round(year)
          : undefined,
      bio: draftBio.trim(),
    });
    setEditingHeader(false);
    setSavedToast(true);
    window.setTimeout(() => setSavedToast(false), 2400);
  };

  const handleAvatarUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onUpdateProfile({ avatarUrl: reader.result });
      }
    };
    reader.readAsDataURL(file);
  };

  const displacementLabel =
    DISPLACEMENT_FILTERS.find((d) => d.id === profile.preferredDisplacement)?.label ?? 'All cc';

  const engineLabels = profile.favoriteEngineLayouts.map(
    (id) => ENGINE_LAYOUT_OPTIONS.find((e) => e.id === id)?.label ?? id,
  );

  return (
    <main className="mx-auto max-w-[1360px] px-5 py-10 md:px-8 md:py-14">
      <button
        type="button"
        onClick={onBackHome}
        className="inline-flex items-center gap-2 text-xs font-medium text-sand hover:text-amber-moto transition-colors cursor-pointer"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
        <span>Back to encyclopedia</span>
      </button>

      <section className="mt-6 rounded-sm border border-hairline bg-surface p-6 md:p-8">
        <div className="grid gap-8 md:grid-cols-[180px_minmax(0,1fr)] md:items-start">
          <div className="flex flex-col items-start gap-3">
            <div className="relative flex h-40 w-40 md:h-44 md:w-44 items-center justify-center overflow-hidden rounded-sm border border-hairline-strong bg-obsidian">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.name}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover object-center"
                />
              ) : (
                <span className="font-display text-5xl tracking-wider text-amber-moto">
                  {getInitials(profile.name)}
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
                <span>{profile.avatarUrl ? 'Change photo' : 'Upload photo'}</span>
              </button>
              {profile.avatarUrl && (
                <button
                  type="button"
                  onClick={() => onUpdateProfile({ avatarUrl: '' })}
                  className="inline-flex items-center gap-1 text-muted hover:text-ivory transition-colors cursor-pointer"
                >
                  <RotateCcw className="h-3 w-3" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              )}
            </div>
          </div>

          <div className="min-w-0">
            {!editingHeader ? (
              <>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                      {profile.handle && <span className="font-mono">{profile.handle}</span>}
                      {profile.location && (
                        <>
                          {profile.handle && <span aria-hidden="true">·</span>}
                          <span>{profile.location}</span>
                        </>
                      )}
                      {profile.ridingSince && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="tabular-nums">Riding since {profile.ridingSince}</span>
                        </>
                      )}
                    </div>

                    <h1 className="mt-2 font-display text-4xl tracking-wide text-ivory md:text-5xl">
                      {profile.name}
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5">
                    {savedToast && (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-amber-moto">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        Profile updated
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={onOpenEditSelections}
                      className="inline-flex items-center gap-1.5 rounded-sm border border-hairline-strong bg-obsidian px-3.5 py-2 text-xs font-medium text-sand transition-colors hover:border-amber-moto hover:text-amber-moto whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Custom selections</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditingHeader(true)}
                      className="inline-flex items-center gap-2 rounded-sm border border-hairline-strong bg-obsidian px-4 py-2 text-xs font-medium text-ivory transition-colors hover:border-amber-moto hover:text-amber-moto whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit profile</span>
                    </button>
                  </div>
                </div>

                {profile.bio && (
                  <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-sand">
                    {profile.bio}
                  </p>
                )}

                <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
                  {profile.garageName && (
                    <>
                      <span>
                        Garage: <strong className="font-medium text-ivory">{profile.garageName}</strong>
                      </span>
                      <span aria-hidden="true">·</span>
                    </>
                  )}
                  <span>
                    Style: <strong className="font-medium text-ivory">{profile.ridingStyle}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Experience: <strong className="font-medium text-ivory">{profile.experience}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Engine size: <strong className="font-medium text-ivory">{displacementLabel}</strong>
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Visibility:{' '}
                    <strong className="font-medium text-ivory">
                      {profile.publicGarage ? 'Public garage' : 'Private garage'}
                    </strong>
                  </span>
                </div>

                {(profile.favoriteCategories.length > 0 ||
                  engineLabels.length > 0 ||
                  profile.favoriteBrands.length > 0) && (
                  <div className="mt-4 space-y-1.5 border-t border-hairline pt-4 text-xs">
                    {profile.favoriteCategories.length > 0 && (
                      <p className="text-muted">
                        Categories:{' '}
                        <span className="text-ivory font-medium">
                          {profile.favoriteCategories.join(' · ')}
                        </span>
                      </p>
                    )}
                    {engineLabels.length > 0 && (
                      <p className="text-muted">
                        Engines:{' '}
                        <span className="text-ivory font-medium">
                          {engineLabels.join(' · ')}
                        </span>
                      </p>
                    )}
                    {profile.favoriteBrands.length > 0 && (
                      <p className="text-muted">
                        Brands:{' '}
                        <span className="text-ivory font-medium">
                          {profile.favoriteBrands.join(' · ')}
                        </span>
                      </p>
                    )}
                  </div>
                )}
              </>
            ) : (
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Display name</label>
                    <input
                      type="text"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Handle</label>
                    <input
                      type="text"
                      value={draftHandle}
                      onChange={(e) => setDraftHandle(e.target.value)}
                      className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm font-mono text-ivory focus:border-amber-moto focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Home base</label>
                    <input
                      type="text"
                      value={draftLocation}
                      onChange={(e) => setDraftLocation(e.target.value)}
                      className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Garage name</label>
                    <input
                      type="text"
                      value={draftGarageName}
                      onChange={(e) => setDraftGarageName(e.target.value)}
                      className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-muted mb-1.5">Riding since</label>
                    <input
                      type="number"
                      value={draftSince}
                      onChange={(e) => setDraftSince(e.target.value)}
                      min={1940}
                      max={new Date().getFullYear()}
                      className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm font-mono text-ivory focus:border-amber-moto focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-muted mb-1.5">Bio</label>
                  <textarea
                    rows={2}
                    value={draftBio}
                    onChange={(e) => setDraftBio(e.target.value)}
                    className="w-full rounded-sm border border-hairline-strong bg-obsidian p-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
                  />
                </div>

                <div className="flex items-center gap-3">
                  <button
                    type="submit"
                    className="rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
                  >
                    Save profile
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingHeader(false)}
                    className="rounded-sm border border-hairline-strong px-4 py-2 text-xs font-medium text-sand hover:text-ivory cursor-pointer"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>

        <dl className="mt-8 grid grid-cols-2 divide-hairline border-t border-hairline pt-6 md:grid-cols-4 md:divide-x">
          {[
            { label: 'Owned in garage', value: String(ownedCount) },
            { label: 'Wanted on wishlist', value: String(wishlist.length) },
            { label: 'Total distance logged', value: formatDistance(totalDistanceKm, profile.units) },
            { label: 'Saved bookmarks', value: String(bookmarks.length) },
          ].map((stat, idx) => (
            <div key={stat.label} className={idx > 0 ? 'md:pl-6' : ''}>
              <dt className="text-xs text-muted">{stat.label}</dt>
              <dd className="mt-1 font-display text-3xl tracking-wide text-ivory tabular-nums">
                {stat.value}
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <div className="mt-10 border-b border-hairline">
        <div
          className="flex flex-wrap items-center gap-6"
          role="tablist"
          aria-label="Profile sections"
        >
          {([
            { id: 'wishlist', label: 'Wishlist', count: wishlist.length },
            { id: 'garage', label: 'My Garage', count: garage.length },
            { id: 'rides', label: 'Ride Log', count: rides.length },
            { id: 'saved', label: 'Saved Bikes', count: bookmarks.length },
            { id: 'preferences', label: 'Preferences' },
          ] as Array<{ id: ProfileTab; label: string; count?: number }>).map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => onTabChange(tab.id)}
                className={`relative pb-3.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active ? 'text-ivory' : 'text-muted hover:text-sand'
                }`}
              >
                {tab.label}
                {typeof tab.count === 'number' && (
                  <span className="ml-1.5 font-mono text-xs opacity-70">{tab.count}</span>
                )}
                {active && (
                  <span className="absolute inset-x-0 bottom-0 h-[2px] bg-amber-moto" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-8">
        {activeTab === 'wishlist' && (
          <WishlistTab
            wishlist={wishlist}
            units={profile.units}
            onSelectBike={onSelectBike}
            onUpsertWishlist={onUpsertWishlist}
            onRemoveWishlist={onRemoveWishlist}
            onMoveToGarage={onMoveWishlistToGarage}
          />
        )}

        {activeTab === 'garage' && (
          <GarageTab
            garage={garage}
            units={profile.units}
            onSelectBike={onSelectBike}
            onUpsertGarage={onUpsertGarage}
            onRemoveGarage={onRemoveGarage}
          />
        )}

        {activeTab === 'rides' && (
          <RideLogTab
            rides={rides}
            garage={garage}
            units={profile.units}
            onAddRide={onAddRide}
            onRemoveRide={onRemoveRide}
          />
        )}

        {activeTab === 'saved' && (
          <>
            {savedBikes.length === 0 ? (
              <div className="rounded-sm border border-hairline bg-surface px-6 py-14 text-center">
                <p className="font-display text-2xl tracking-wide text-ivory">
                  No saved motorcycles yet
                </p>
                <p className="mt-2 text-sm text-sand">
                  Tap the bookmark icon on any machine inside the encyclopedia to keep it here.
                </p>
                <button
                  type="button"
                  onClick={onBackHome}
                  className="mt-6 rounded-sm bg-amber-moto px-5 py-2.5 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
                >
                  Browse collection
                </button>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {savedBikes.map((bike) =>
                  bike ? (
                    <BikeCard
                      key={bike.slug}
                      bike={bike}
                      units={profile.units}
                      isBookmarked={bookmarks.includes(bike.slug)}
                      isWishlisted={wishlistSlugs.includes(bike.slug)}
                      isCompared={compareList.includes(bike.slug)}
                      garageStatus={garageMap.get(bike.slug)}
                      onSelect={onSelectBike}
                      onToggleBookmark={onToggleBookmark}
                      onToggleWishlist={onToggleWishlist}
                      onToggleCompare={onToggleCompare}
                    />
                  ) : null,
                )}
              </div>
            )}
          </>
        )}

        {activeTab === 'preferences' && (
          <PreferencesTab
            profile={profile}
            onUpdateProfile={onUpdateProfile}
            onResetAllData={onResetAllData}
          />
        )}
      </div>
    </main>
  );
}
