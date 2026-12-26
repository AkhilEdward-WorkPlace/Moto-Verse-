import { useCallback, useEffect, useState } from 'react';
import type {
  GarageEntry,
  GarageStatus,
  RideLogEntry,
  RiderProfile,
  WishlistEntry,
  WishlistPriority,
} from '../types/moto';

const STORAGE_KEY = 'moto_verse_state_v3';

export interface MotoPersistedState {
  profile: RiderProfile;
  bookmarks: string[];
  garage: GarageEntry[];
  wishlist: WishlistEntry[];
  rides: RideLogEntry[];
}

export const EMPTY_PROFILE: RiderProfile = {
  isSetupComplete: false,
  name: '',
  handle: '',
  location: '',
  bio: '',
  ridingSince: undefined,
  garageName: '',
  experience: 'Intermediate',
  primaryDiscipline: 'Sport',
  ridingStyle: 'Weekend Canyon',
  preferredDisplacement: 'all',
  favoriteCategories: [],
  favoriteBrands: [],
  favoriteEngineLayouts: [],
  avatarUrl: '',
  units: 'metric',
  publicGarage: true,
};

function getEmptyState(): MotoPersistedState {
  return {
    profile: { ...EMPTY_PROFILE },
    bookmarks: [],
    garage: [],
    wishlist: [],
    rides: [],
  };
}

function loadState(): MotoPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return getEmptyState();
    const parsed = JSON.parse(raw) as Partial<MotoPersistedState>;
    const rawProfile: Partial<RiderProfile> = parsed.profile ?? {};
    return {
      profile: {
        ...EMPTY_PROFILE,
        ...rawProfile,
        favoriteCategories: Array.isArray(rawProfile.favoriteCategories)
          ? rawProfile.favoriteCategories
          : [],
        favoriteBrands: Array.isArray(rawProfile.favoriteBrands)
          ? rawProfile.favoriteBrands
          : [],
        favoriteEngineLayouts: Array.isArray(rawProfile.favoriteEngineLayouts)
          ? rawProfile.favoriteEngineLayouts
          : [],
      },
      bookmarks: Array.isArray(parsed.bookmarks) ? parsed.bookmarks : [],
      garage: Array.isArray(parsed.garage) ? parsed.garage : [],
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist : [],
      rides: Array.isArray(parsed.rides) ? parsed.rides : [],
    };
  } catch {
    return getEmptyState();
  }
}

export function useMotoState() {
  const [state, setState] = useState<MotoPersistedState>(() => loadState());

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const updateProfile = useCallback((patch: Partial<RiderProfile>) => {
    setState((prev) => ({
      ...prev,
      profile: { ...prev.profile, ...patch },
    }));
  }, []);

  const completeProfileSetup = useCallback(
    (payload: {
      profile: Partial<RiderProfile>;
      ownedSlugs?: string[];
      riddenSlugs?: string[];
      wishlistSlugs?: string[];
      bookmarkSlugs?: string[];
      replaceSelections?: boolean;
    }) => {
      const today = new Date().toISOString().slice(0, 10);
      setState((prev) => {
        let nextGarage: GarageEntry[];
        if (payload.replaceSelections) {
          const ownedSet = new Set(payload.ownedSlugs ?? []);
          const riddenSet = new Set(payload.riddenSlugs ?? []);
          nextGarage = prev.garage.filter(
            (g) =>
              (g.status === 'owned' && ownedSet.has(g.slug)) ||
              (g.status === 'ridden' && riddenSet.has(g.slug)),
          );
          for (const slug of ownedSet) {
            if (!nextGarage.some((g) => g.slug === slug)) {
              nextGarage.push({ slug, status: 'owned', addedAt: today });
            }
          }
          for (const slug of riddenSet) {
            if (!nextGarage.some((g) => g.slug === slug)) {
              nextGarage.push({ slug, status: 'ridden', addedAt: today });
            }
          }
        } else {
          nextGarage = [...prev.garage];
          const addGarage = (slug: string, status: GarageStatus) => {
            if (!nextGarage.some((g) => g.slug === slug)) {
              nextGarage.push({ slug, status, addedAt: today });
            }
          };
          for (const slug of payload.ownedSlugs ?? []) addGarage(slug, 'owned');
          for (const slug of payload.riddenSlugs ?? []) addGarage(slug, 'ridden');
        }

        let nextWishlist: WishlistEntry[];
        if (payload.replaceSelections) {
          const wishSet = new Set(payload.wishlistSlugs ?? []);
          nextWishlist = prev.wishlist.filter((w) => wishSet.has(w.slug));
          for (const slug of wishSet) {
            if (!nextWishlist.some((w) => w.slug === slug)) {
              nextWishlist.push({ slug, priority: 'dream', addedAt: today });
            }
          }
        } else {
          nextWishlist = [...prev.wishlist];
          for (const slug of payload.wishlistSlugs ?? []) {
            if (!nextWishlist.some((w) => w.slug === slug)) {
              nextWishlist.push({ slug, priority: 'dream', addedAt: today });
            }
          }
        }

        const nextBookmarks = payload.replaceSelections
          ? Array.from(new Set(payload.bookmarkSlugs ?? []))
          : Array.from(new Set([...(payload.bookmarkSlugs ?? []), ...prev.bookmarks]));

        return {
          ...prev,
          profile: {
            ...prev.profile,
            ...payload.profile,
            isSetupComplete: true,
          },
          garage: nextGarage,
          wishlist: nextWishlist,
          bookmarks: nextBookmarks,
        };
      });
    },
    [],
  );

  const toggleBookmark = useCallback((slug: string) => {
    setState((prev) => {
      const exists = prev.bookmarks.includes(slug);
      return {
        ...prev,
        bookmarks: exists
          ? prev.bookmarks.filter((item) => item !== slug)
          : [slug, ...prev.bookmarks],
      };
    });
  }, []);

  const upsertGarageEntry = useCallback(
    (
      slug: string,
      status: GarageStatus,
      details?: Partial<Omit<GarageEntry, 'slug' | 'status' | 'addedAt'>>,
    ) => {
      setState((prev) => {
        const existing = prev.garage.find((item) => item.slug === slug);
        if (existing) {
          return {
            ...prev,
            garage: prev.garage.map((item) =>
              item.slug === slug ? { ...item, status, ...details } : item,
            ),
          };
        }
        const entry: GarageEntry = {
          slug,
          status,
          ...details,
          addedAt: new Date().toISOString().slice(0, 10),
        };
        return {
          ...prev,
          garage: [entry, ...prev.garage],
        };
      });
    },
    [],
  );

  const removeGarageEntry = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      garage: prev.garage.filter((item) => item.slug !== slug),
    }));
  }, []);

  const toggleWishlist = useCallback((slug: string, priority: WishlistPriority = 'next') => {
    setState((prev) => {
      const exists = prev.wishlist.some((item) => item.slug === slug);
      if (exists) {
        return {
          ...prev,
          wishlist: prev.wishlist.filter((item) => item.slug !== slug),
        };
      }
      const entry: WishlistEntry = {
        slug,
        priority,
        addedAt: new Date().toISOString().slice(0, 10),
      };
      return {
        ...prev,
        wishlist: [entry, ...prev.wishlist],
      };
    });
  }, []);

  const upsertWishlistEntry = useCallback(
    (
      slug: string,
      patch: Partial<Omit<WishlistEntry, 'slug' | 'addedAt'>>,
    ) => {
      setState((prev) => {
        const existing = prev.wishlist.find((item) => item.slug === slug);
        if (existing) {
          return {
            ...prev,
            wishlist: prev.wishlist.map((item) =>
              item.slug === slug ? { ...item, ...patch } : item,
            ),
          };
        }
        return {
          ...prev,
          wishlist: [
            {
              slug,
              priority: patch.priority ?? 'next',
              targetBudgetUsd: patch.targetBudgetUsd,
              preferredColor: patch.preferredColor,
              note: patch.note,
              addedAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.wishlist,
          ],
        };
      });
    },
    [],
  );

  const removeWishlistEntry = useCallback((slug: string) => {
    setState((prev) => ({
      ...prev,
      wishlist: prev.wishlist.filter((item) => item.slug !== slug),
    }));
  }, []);

  const moveWishlistToGarage = useCallback((slug: string) => {
    setState((prev) => {
      const wished = prev.wishlist.find((w) => w.slug === slug);
      const alreadyOwned = prev.garage.some((g) => g.slug === slug);
      const nextGarage = alreadyOwned
        ? prev.garage.map((g) => (g.slug === slug ? { ...g, status: 'owned' as const } : g))
        : [
            {
              slug,
              status: 'owned' as const,
              yearOwned: String(new Date().getFullYear()),
              note: wished?.note
                ? `Moved from wishlist: ${wished.note}`
                : 'Added from wishlist.',
              addedAt: new Date().toISOString().slice(0, 10),
            },
            ...prev.garage,
          ];
      return {
        ...prev,
        garage: nextGarage,
        wishlist: prev.wishlist.filter((w) => w.slug !== slug),
      };
    });
  }, []);

  const addRide = useCallback((entry: Omit<RideLogEntry, 'id'>) => {
    setState((prev) => ({
      ...prev,
      rides: [
        {
          ...entry,
          id: `ride-${Date.now()}`,
        },
        ...prev.rides,
      ],
    }));
  }, []);

  const removeRide = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      rides: prev.rides.filter((item) => item.id !== id),
    }));
  }, []);

  const resetAllData = useCallback(() => {
    setState(getEmptyState());
  }, []);

  return {
    profile: state.profile,
    bookmarks: state.bookmarks,
    garage: state.garage,
    wishlist: state.wishlist,
    rides: state.rides,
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
  };
}
