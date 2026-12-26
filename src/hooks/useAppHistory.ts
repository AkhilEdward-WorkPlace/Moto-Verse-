import { useCallback, useEffect, useRef, useState } from 'react';
import type { AppView, ProfileTab } from '../types/moto';

export interface NavState {
  view: AppView;
  profileTab: ProfileTab;
  selectedSlug: string | null;
  compareOpen: boolean;
  zoomed: boolean;
  editingSelections: boolean;
  builderStep: 1 | 2 | 3;
}

interface StoredHistoryState extends NavState {
  __mvIdx: number;
  __mvScrollY?: number;
}

const VALID_TABS: ProfileTab[] = ['wishlist', 'garage', 'rides', 'saved', 'preferences'];

export const DEFAULT_NAV_STATE: NavState = {
  view: 'home',
  profileTab: 'wishlist',
  selectedSlug: null,
  compareOpen: false,
  zoomed: false,
  editingSelections: false,
  builderStep: 1,
};

function navEquals(a: NavState, b: NavState): boolean {
  return (
    a.view === b.view &&
    a.profileTab === b.profileTab &&
    a.selectedSlug === b.selectedSlug &&
    a.compareOpen === b.compareOpen &&
    a.zoomed === b.zoomed &&
    a.editingSelections === b.editingSelections &&
    a.builderStep === b.builderStep
  );
}

export function navToHash(nav: NavState): string {
  const params = new URLSearchParams();
  let path = '/';

  if (nav.view === 'profile') {
    if (nav.editingSelections) {
      path = `/profile/edit/${nav.builderStep}`;
    } else {
      path = `/profile/${nav.profileTab}`;
    }
  } else if (nav.compareOpen && !nav.selectedSlug) {
    path = '/compare';
  } else if (nav.selectedSlug && nav.view === 'home') {
    path = `/bike/${encodeURIComponent(nav.selectedSlug)}`;
  }

  if (nav.selectedSlug && nav.view === 'profile') {
    params.set('bike', nav.selectedSlug);
  }
  if (nav.compareOpen && (nav.view === 'profile' || nav.selectedSlug)) {
    params.set('compare', '1');
  }
  if (nav.zoomed && nav.selectedSlug) {
    params.set('zoom', '1');
  }

  const query = params.toString();
  return `#${path}${query ? `?${query}` : ''}`;
}

export function hashToNav(rawHash: string): NavState {
  const clean = rawHash.replace(/^#/, '');
  if (!clean || clean === '/') return { ...DEFAULT_NAV_STATE };

  const [rawPath, rawQuery = ''] = clean.split('?');
  const path = rawPath.replace(/\/+$/, '') || '/';
  const params = new URLSearchParams(rawQuery);
  const parts = path.split('/').filter(Boolean);

  const next: NavState = { ...DEFAULT_NAV_STATE };

  if (parts[0] === 'profile') {
    next.view = 'profile';
    if (parts[1] === 'edit') {
      next.editingSelections = true;
      const stepNum = Number(parts[2]);
      if (stepNum === 1 || stepNum === 2 || stepNum === 3) {
        next.builderStep = stepNum;
      }
    } else if (parts[1] && VALID_TABS.includes(parts[1] as ProfileTab)) {
      next.profileTab = parts[1] as ProfileTab;
    }
  } else if (parts[0] === 'compare') {
    next.compareOpen = true;
  } else if (parts[0] === 'bike' && parts[1]) {
    next.selectedSlug = decodeURIComponent(parts[1]);
  }

  const queryBike = params.get('bike');
  if (queryBike) {
    next.selectedSlug = queryBike;
  }
  if (params.get('compare') === '1') {
    next.compareOpen = true;
  }
  if (params.get('zoom') === '1' && next.selectedSlug) {
    next.zoomed = true;
  }

  return next;
}

function readInitialState(): StoredHistoryState {
  const historyState = window.history.state as Partial<StoredHistoryState> | null;
  if (historyState && typeof historyState.__mvIdx === 'number' && historyState.view) {
    return {
      view: historyState.view,
      profileTab: historyState.profileTab ?? 'wishlist',
      selectedSlug: historyState.selectedSlug ?? null,
      compareOpen: Boolean(historyState.compareOpen),
      zoomed: Boolean(historyState.zoomed),
      editingSelections: Boolean(historyState.editingSelections),
      builderStep: historyState.builderStep ?? 1,
      __mvIdx: historyState.__mvIdx,
      __mvScrollY: historyState.__mvScrollY,
    };
  }
  return {
    ...hashToNav(window.location.hash),
    __mvIdx: 0,
    __mvScrollY: 0,
  };
}

export function useAppHistory() {
  const [nav, setNav] = useState<NavState>(() => {
    const initial = readInitialState();
    return {
      view: initial.view,
      profileTab: initial.profileTab,
      selectedSlug: initial.selectedSlug,
      compareOpen: initial.compareOpen,
      zoomed: initial.zoomed,
      editingSelections: initial.editingSelections,
      builderStep: initial.builderStep,
    };
  });

  const idxRef = useRef<number>(readInitialState().__mvIdx);
  const navRef = useRef<NavState>(nav);
  const homeScrollRef = useRef<number>(0);

  useEffect(() => {
    navRef.current = nav;
  }, [nav]);

  useEffect(() => {
    const initial = readInitialState();
    idxRef.current = initial.__mvIdx;
    const stored: StoredHistoryState = {
      ...navRef.current,
      __mvIdx: idxRef.current,
      __mvScrollY: window.scrollY,
    };
    window.history.replaceState(stored, '', navToHash(navRef.current));

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as Partial<StoredHistoryState> | null;
      const next: NavState =
        state && state.view
          ? {
              view: state.view,
              profileTab: state.profileTab ?? 'wishlist',
              selectedSlug: state.selectedSlug ?? null,
              compareOpen: Boolean(state.compareOpen),
              zoomed: Boolean(state.zoomed),
              editingSelections: Boolean(state.editingSelections),
              builderStep: state.builderStep ?? 1,
            }
          : hashToNav(window.location.hash);

      const prev = navRef.current;
      idxRef.current = typeof state?.__mvIdx === 'number' ? state.__mvIdx : 0;
      navRef.current = next;
      setNav(next);

      // Restore scroll position smoothly when returning to home from profile
      if (prev.view === 'profile' && next.view === 'home' && !next.selectedSlug && !next.compareOpen) {
        const targetScroll =
          typeof state?.__mvScrollY === 'number' ? state.__mvScrollY : homeScrollRef.current;
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: targetScroll, behavior: 'auto' });
        });
      } else if (prev.view === 'home' && next.view === 'profile' && !next.selectedSlug) {
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((patch: Partial<NavState>, mode: 'push' | 'replace' = 'push') => {
    const prev = navRef.current;
    const next: NavState = { ...prev, ...patch };
    if (!next.selectedSlug) {
      next.zoomed = false;
    }
    if (next.view !== 'profile') {
      next.editingSelections = false;
    }

    if (navEquals(prev, next)) return;

    if (prev.view === 'home' && !prev.selectedSlug && !prev.compareOpen) {
      homeScrollRef.current = window.scrollY;
    }

    if (mode === 'push') {
      // Tag current entry with latest scrollY before pushing next entry
      const currentStored: StoredHistoryState = {
        ...prev,
        __mvIdx: idxRef.current,
        __mvScrollY: window.scrollY,
      };
      window.history.replaceState(currentStored, '', navToHash(prev));

      idxRef.current += 1;
      const nextStored: StoredHistoryState = {
        ...next,
        __mvIdx: idxRef.current,
        __mvScrollY: next.view === 'profile' && prev.view === 'home' ? 0 : window.scrollY,
      };
      window.history.pushState(nextStored, '', navToHash(next));
    } else {
      const nextStored: StoredHistoryState = {
        ...next,
        __mvIdx: idxRef.current,
        __mvScrollY: window.scrollY,
      };
      window.history.replaceState(nextStored, '', navToHash(next));
    }

    navRef.current = next;
    setNav(next);
  }, []);

  const goBack = useCallback((fallback?: Partial<NavState>) => {
    if (idxRef.current > 0) {
      window.history.back();
      return;
    }
    // Deep-linked entry with no prior app history: return safely to parent screen without exiting
    const prev = navRef.current;
    const next: NavState = fallback
      ? { ...prev, ...fallback }
      : prev.zoomed
        ? { ...prev, zoomed: false }
        : prev.selectedSlug
          ? { ...prev, selectedSlug: null, zoomed: false }
          : prev.compareOpen
            ? { ...prev, compareOpen: false }
            : prev.editingSelections
              ? { ...prev, editingSelections: false, builderStep: 1 }
              : prev.view === 'profile'
                ? { ...prev, view: 'home' }
                : { ...DEFAULT_NAV_STATE };

    if (!navEquals(prev, next)) {
      const stored: StoredHistoryState = { ...next, __mvIdx: 0, __mvScrollY: homeScrollRef.current };
      window.history.replaceState(stored, '', navToHash(next));
      navRef.current = next;
      setNav(next);
      if (prev.view === 'profile' && next.view === 'home') {
        window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'smooth' }));
      }
    }
  }, []);

  return {
    nav,
    navigate,
    goBack,
    homeScrollRef,
  };
}
