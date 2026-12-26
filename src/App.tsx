import { useCallback, useMemo, useState } from 'react';
import { BikeDetailModal } from './components/BikeDetailModal';
import { CatalogSection } from './components/CatalogSection';
import { CollectionsStrip } from './components/CollectionsStrip';
import { CompareDrawer } from './components/CompareDrawer';
import { EditorialBento } from './components/EditorialBento';
import { EraTimelineStrip } from './components/EraTimelineStrip';
import { Footer } from './components/Footer';
import { HomepageHero } from './components/HomepageHero';
import { Navbar } from './components/Navbar';
import { UserProfileView } from './components/UserProfileView';
import {
  CATEGORIES,
  FEATURED_BIKES,
  getBikeBySlug,
  MOTORCYCLES,
} from './data/motorcycles';
import { useAppHistory } from './hooks/useAppHistory';
import { useMotoState } from './hooks/useMotoState';
import type {
  BikeCategory,
  CollectionId,
  DisplacementFilter,
  EraFilter,
  GarageStatus,
  ProfileTab,
  SortOption,
} from './types/moto';

export default function App() {
  const {
    profile,
    bookmarks,
    garage,
    wishlist,
    rides,
    updateProfile,
    completeProfileSetup,
    toggleBookmark,
    upsertGarageEntry,
    removeGarageEntry,
    toggleWishlist,
    upsertWishlistEntry,
    removeWishlistEntry,
    moveWishlistToGarage,
    addRide,
    removeRide,
    resetAllData,
  } = useMotoState();

  const { nav, navigate, goBack } = useAppHistory();
  const { view, profileTab, selectedSlug, compareOpen, zoomed, editingSelections, builderStep } =
    nav;

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<BikeCategory | 'All'>('All');
  const [collection, setCollection] = useState<CollectionId>('all');
  const [displacement, setDisplacement] = useState<DisplacementFilter>('all');
  const [manufacturer, setManufacturer] = useState<string>('All');
  const [era, setEra] = useState<EraFilter>('all');
  const [sort, setSort] = useState<SortOption>('cc-desc');
  const [compareList, setCompareList] = useState<string[]>([
    'ducati-panigale-v4',
    'kawasaki-ninja-h2',
  ]);

  const wishlistSlugs = useMemo(() => wishlist.map((item) => item.slug), [wishlist]);

  const stats = useMemo(() => {
    const manufacturers = new Set(MOTORCYCLES.map((b) => b.manufacturer)).size;
    const countries = new Set(
      MOTORCYCLES.flatMap((b) => b.country.split('/').map((c) => c.trim())),
    ).size;
    const earliestYear = Math.min(...MOTORCYCLES.map((b) => b.firstYear));
    const literCount = MOTORCYCLES.filter((b) => b.displacementCc >= 990).length;
    const counts = {} as Record<BikeCategory, number>;
    for (const cat of CATEGORIES) {
      counts[cat] = MOTORCYCLES.filter((b) => b.category === cat).length;
    }
    return { manufacturers, countries, earliestYear, literCount, counts };
  }, []);

  const selectedBike = useMemo(
    () => (selectedSlug ? getBikeBySlug(selectedSlug) ?? null : null),
    [selectedSlug],
  );

  const selectedGarageEntry = useMemo(
    () => (selectedSlug ? garage.find((item) => item.slug === selectedSlug) : undefined),
    [garage, selectedSlug],
  );

  const selectedWishlistEntry = useMemo(
    () => (selectedSlug ? wishlist.find((item) => item.slug === selectedSlug) : undefined),
    [wishlist, selectedSlug],
  );

  const scrollToSection = useCallback((sectionId?: string) => {
    if (!sectionId || sectionId === 'top') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.requestAnimationFrame(() => {
      const target = document.getElementById(sectionId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  }, []);

  const handleNavigateHome = useCallback(
    (sectionId?: string) => {
      if (view !== 'home' || selectedSlug || compareOpen || editingSelections) {
        navigate({
          view: 'home',
          selectedSlug: null,
          compareOpen: false,
          zoomed: false,
          editingSelections: false,
          builderStep: 1,
        });
      }
      window.setTimeout(() => scrollToSection(sectionId), 30);
    },
    [view, selectedSlug, compareOpen, editingSelections, navigate, scrollToSection],
  );

  const handleOpenProfile = useCallback(
    (tab: ProfileTab = 'garage') => {
      navigate({
        view: 'profile',
        profileTab: tab,
        selectedSlug: null,
        compareOpen: false,
        zoomed: false,
        editingSelections: false,
        builderStep: 1,
      });
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    [navigate],
  );

  const handleSelectBentoCategory = useCallback(
    (cat: BikeCategory) => {
      setCategory(cat);
      setCollection('all');
      setEra('all');
      scrollToSection('collection');
    },
    [scrollToSection],
  );

  const handleSelectCollection = useCallback(
    (nextCollection: CollectionId) => {
      setCollection(nextCollection);
      if (nextCollection !== 'all') {
        setCategory('All');
        setDisplacement('all');
        setEra('all');
        scrollToSection('collection');
      }
    },
    [scrollToSection],
  );

  const handleSelectEra = useCallback((nextEra: EraFilter) => {
    setEra(nextEra);
    setCollection('all');
    const el = document.getElementById('collection');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  const handleSelectBike = useCallback(
    (slug: string) => {
      navigate({ selectedSlug: slug, zoomed: false });
    },
    [navigate],
  );

  const handleNavigateModal = useCallback(
    (direction: 'prev' | 'next') => {
      if (!selectedSlug) return;
      const idx = MOTORCYCLES.findIndex((b) => b.slug === selectedSlug);
      if (idx === -1) return;
      const nextIdx =
        direction === 'next'
          ? (idx + 1) % MOTORCYCLES.length
          : (idx - 1 + MOTORCYCLES.length) % MOTORCYCLES.length;
      navigate({ selectedSlug: MOTORCYCLES[nextIdx].slug, zoomed: false }, 'replace');
    },
    [selectedSlug, navigate],
  );

  const handleToggleCompare = useCallback((slug: string) => {
    setCompareList((prev) => {
      if (prev.includes(slug)) {
        return prev.filter((item) => item !== slug);
      }
      if (prev.length >= 2) {
        return [prev[1], slug];
      }
      return [...prev, slug];
    });
  }, []);

  const handleSetCompareSlot = useCallback((index: 0 | 1, slug: string) => {
    setCompareList((prev) => {
      const next = [...prev];
      if (next.length < 2) {
        return index === 0
          ? [slug, prev[0] ?? 'kawasaki-ninja-h2']
          : [prev[0] ?? 'ducati-panigale-v4', slug];
      }
      next[index] = slug;
      return next;
    });
  }, []);

  const handleSetGarageStatus = useCallback(
    (slug: string, status: GarageStatus | null) => {
      if (status === null) {
        removeGarageEntry(slug);
      } else {
        upsertGarageEntry(slug, status);
      }
    },
    [removeGarageEntry, upsertGarageEntry],
  );

  const handleToggleUnits = useCallback(() => {
    updateProfile({ units: profile.units === 'metric' ? 'imperial' : 'metric' });
  }, [profile.units, updateProfile]);

  return (
    <div className="min-h-screen bg-obsidian text-ivory flex flex-col">
      <Navbar
        activeView={view}
        riderName={profile.name}
        isProfileComplete={profile.isSetupComplete}
        wishlistCount={wishlist.length}
        compareCount={compareList.length}
        onNavigateHome={handleNavigateHome}
        onOpenProfile={() => handleOpenProfile('garage')}
        onOpenWishlist={() => handleOpenProfile('wishlist')}
        onOpenCompare={() => navigate({ compareOpen: true })}
      />

      <div className="flex-1">
        {view === 'home' ? (
          <main>
            <HomepageHero
              featuredBikes={FEATURED_BIKES}
              totalMachines={MOTORCYCLES.length}
              totalManufacturers={stats.manufacturers}
              totalCountries={stats.countries}
              earliestYear={stats.earliestYear}
              units={profile.units}
              onExploreCollection={() => scrollToSection('collection')}
              onSelectBike={handleSelectBike}
            />

            <EditorialBento
              counts={stats.counts}
              literCount={stats.literCount}
              onSelectCategory={handleSelectBentoCategory}
              onSelectCollection={handleSelectCollection}
            />

            <CollectionsStrip
              selectedCollection={collection}
              onSelectCollection={handleSelectCollection}
            />

            <EraTimelineStrip selectedEra={era} onSelectEra={handleSelectEra} />

            <CatalogSection
              search={search}
              category={category}
              collection={collection}
              displacement={displacement}
              manufacturer={manufacturer}
              era={era}
              sort={sort}
              units={profile.units}
              bookmarks={bookmarks}
              wishlistSlugs={wishlistSlugs}
              compareList={compareList}
              garage={garage}
              onSearchChange={setSearch}
              onCategoryChange={setCategory}
              onCollectionChange={setCollection}
              onDisplacementChange={setDisplacement}
              onManufacturerChange={setManufacturer}
              onEraChange={setEra}
              onSortChange={setSort}
              onSelectBike={handleSelectBike}
              onToggleBookmark={toggleBookmark}
              onToggleWishlist={toggleWishlist}
              onToggleCompare={handleToggleCompare}
            />
          </main>
        ) : (
          <UserProfileView
            profile={profile}
            bookmarks={bookmarks}
            garage={garage}
            wishlist={wishlist}
            rides={rides}
            compareList={compareList}
            activeTab={profileTab}
            editingSelections={editingSelections}
            builderStep={builderStep}
            onTabChange={(nextTab) => navigate({ profileTab: nextTab, selectedSlug: null, zoomed: false })}
            onOpenEditSelections={() => navigate({ editingSelections: true, builderStep: 2 })}
            onCloseEditSelections={() => goBack({ editingSelections: false, builderStep: 1 })}
            onBuilderStepChange={(step) => navigate({ builderStep: step })}
            onBuilderStepBack={() =>
              goBack({ builderStep: builderStep === 3 ? 2 : 1 })
            }
            onBackHome={() => goBack({ view: 'home', editingSelections: false, builderStep: 1 })}
            onUpdateProfile={updateProfile}
            onCompleteProfileSetup={completeProfileSetup}
            onToggleBookmark={toggleBookmark}
            onToggleWishlist={toggleWishlist}
            onToggleCompare={handleToggleCompare}
            onUpsertGarage={upsertGarageEntry}
            onRemoveGarage={removeGarageEntry}
            onUpsertWishlist={upsertWishlistEntry}
            onRemoveWishlist={removeWishlistEntry}
            onMoveWishlistToGarage={moveWishlistToGarage}
            onAddRide={addRide}
            onRemoveRide={removeRide}
            onSelectBike={handleSelectBike}
            onResetAllData={() => {
              resetAllData();
              navigate({ view: 'profile', editingSelections: false, builderStep: 1 }, 'replace');
            }}
          />
        )}
      </div>

      <Footer
        units={profile.units}
        onToggleUnits={handleToggleUnits}
        onNavigateHome={handleNavigateHome}
        onOpenProfile={() => handleOpenProfile('garage')}
      />

      <BikeDetailModal
        bike={selectedBike}
        units={profile.units}
        isBookmarked={selectedSlug ? bookmarks.includes(selectedSlug) : false}
        isCompared={selectedSlug ? compareList.includes(selectedSlug) : false}
        zoomed={zoomed}
        garageEntry={selectedGarageEntry}
        wishlistEntry={selectedWishlistEntry}
        onClose={() => goBack({ selectedSlug: null, zoomed: false })}
        onZoomChange={(nextZoom) =>
          nextZoom ? navigate({ zoomed: true }) : goBack({ zoomed: false })
        }
        onNavigate={handleNavigateModal}
        onToggleBookmark={toggleBookmark}
        onToggleCompare={handleToggleCompare}
        onSetGarageStatus={handleSetGarageStatus}
        onToggleWishlist={toggleWishlist}
      />

      <CompareDrawer
        open={compareOpen}
        compareSlugs={compareList}
        units={profile.units}
        onClose={() => goBack({ compareOpen: false })}
        onSetSlot={handleSetCompareSlot}
        onClear={() => setCompareList([])}
      />
    </div>
  );
}
