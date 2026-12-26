import { User } from 'lucide-react';
import type { AppView } from '../types/moto';

interface NavbarProps {
  activeView: AppView;
  riderName: string;
  isProfileComplete: boolean;
  wishlistCount: number;
  compareCount: number;
  onNavigateHome: (sectionId?: string) => void;
  onOpenProfile: () => void;
  onOpenWishlist: () => void;
  onOpenCompare: () => void;
}

export function Navbar({
  activeView,
  riderName,
  isProfileComplete,
  wishlistCount,
  compareCount,
  onNavigateHome,
  onOpenProfile,
  onOpenWishlist,
  onOpenCompare,
}: NavbarProps) {
  const firstName = riderName.trim().split(/\s+/)[0] || 'Rider';

  return (
    <header className="sticky top-0 z-40 border-b border-hairline/80 bg-obsidian/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-5 md:px-8">
        <button
          type="button"
          onClick={() => onNavigateHome('top')}
          className="group inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer"
        >
          <span className="flex h-10 w-14 items-center justify-center overflow-hidden shrink-0">
            <img
              src="/assets/aistudio/Sleek_Moto_Verse_Racing_Emblem_f8c298bf.png"
              alt="Moto Verse emblem"
              className="h-full w-full scale-[1.22] object-contain transition-transform duration-300 group-hover:scale-[1.28]"
            />
          </span>
          <span className="font-display text-2xl tracking-wide text-ivory transition-colors group-hover:text-ivory/90">
            Moto <span className="text-amber-moto">Verse</span>
          </span>
        </button>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-sand" aria-label="Primary">
          <button
            type="button"
            onClick={() => onNavigateHome('collections')}
            className="hover:text-ivory transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => onNavigateHome('collection')}
            className="hover:text-ivory transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Catalog
          </button>
          <button
            type="button"
            onClick={onOpenWishlist}
            className="hover:text-ivory transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}
          </button>
          <button
            type="button"
            onClick={onOpenCompare}
            className="hover:text-ivory transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums"
          >
            Compare{compareCount > 0 ? ` (${compareCount})` : ''}
          </button>
        </nav>

        <button
          type="button"
          onClick={activeView === 'profile' ? () => onNavigateHome('top') : onOpenProfile}
          className={`inline-flex items-center gap-2 rounded-sm px-4 py-2 text-xs font-semibold tracking-wide transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            activeView === 'profile'
              ? 'bg-surface-raised text-ivory border border-hairline-strong hover:border-amber-moto'
              : 'bg-amber-moto text-amber-ink hover:bg-amber-moto-hover'
          }`}
        >
          <User className="h-3.5 w-3.5" aria-hidden="true" />
          <span>
            {activeView === 'profile'
              ? 'Back to Moto Verse'
              : isProfileComplete
                ? `${firstName}'s Profile`
                : 'Create Profile'}
          </span>
        </button>
      </div>
    </header>
  );
}
