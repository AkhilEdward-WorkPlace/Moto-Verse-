export type BikeCategory =
  | 'Sport'
  | 'Classic'
  | 'Adventure'
  | 'Naked'
  | 'Cruiser'
  | 'Touring'
  | 'Commuter';

export type EngineLayout =
  | 'v4'
  | 'inline-4'
  | 'inline-6'
  | 'parallel-twin'
  | 'v-twin'
  | 'triple'
  | 'single'
  | 'boxer'
  | 'flat-6';

export interface Motorcycle {
  slug: string;
  name: string;
  manufacturer: string;
  country: string;
  years: string;
  firstYear: number;
  category: BikeCategory;
  engine: string;
  engineLayout: EngineLayout;
  displacementCc: number;
  powerHp: number;
  torqueNm?: number;
  topSpeedKmh: number;
  weightKg: number;
  transmission: string;
  seatHeightMm?: number;
  fuelTankL?: number;
  priceEstimateUsd?: number;
  summary: string;
  story: string;
  highlights: string[];
  specsNote?: string;
  image: string;
  fallbackImage?: string;
  photoCaption: string;
  gallery?: GalleryImage[];
  featured?: boolean;
}

export interface GalleryImage {
  url: string;
  label: string;
  source?: string;
}

export type GarageStatus = 'owned' | 'ridden';

export interface GarageEntry {
  slug: string;
  status: GarageStatus;
  yearOwned?: string;
  odometerKm?: number;
  nickname?: string;
  note?: string;
  addedAt: string;
}

export type WishlistPriority = 'dream' | 'next' | 'someday';

export interface WishlistEntry {
  slug: string;
  priority: WishlistPriority;
  targetBudgetUsd?: number;
  preferredColor?: string;
  note?: string;
  addedAt: string;
}

export interface RideLogEntry {
  id: string;
  title: string;
  bikeSlug: string;
  date: string;
  distanceKm: number;
  terrain:
    | 'Mountain Pass'
    | 'Coastal Highway'
    | 'City Loop'
    | 'Gravel Trail'
    | 'Track Day'
    | 'Long Tour';
  notes: string;
}

export type UnitSystem = 'metric' | 'imperial';

export type RidingStyle =
  | 'Daily Commuter'
  | 'Weekend Canyon'
  | 'Touring Explorer'
  | 'Track Enthusiast'
  | 'Custom Builder'
  | 'Collector';

export interface RiderProfile {
  isSetupComplete: boolean;
  name: string;
  handle: string;
  location: string;
  bio: string;
  ridingSince?: number;
  garageName: string;
  experience: 'Beginner' | 'Intermediate' | 'Seasoned' | 'Veteran';
  primaryDiscipline: BikeCategory;
  ridingStyle: RidingStyle;
  preferredDisplacement: DisplacementFilter;
  favoriteCategories: BikeCategory[];
  favoriteBrands: string[];
  favoriteEngineLayouts: EngineLayout[];
  avatarUrl: string;
  units: UnitSystem;
  publicGarage: boolean;
}

export type EraFilter = 'all' | 'pioneers' | 'golden' | 'analog' | 'digital' | 'modern';

export type DisplacementFilter = 'all' | 'under-400' | '400-799' | '800-1099' | '1100-plus';

export type CollectionId =
  | 'all'
  | 'liter-class'
  | 'club-200'
  | 'middleweight'
  | 'under-400'
  | 'v-twins'
  | 'inline-fours'
  | 'adventure-rally'
  | 'grand-touring'
  | 'heritage'
  | 'streetfighters';

export type SortOption = 'year-asc' | 'year-desc' | 'power' | 'speed' | 'cc-desc' | 'pwr-weight' | 'name';

export type AppView = 'home' | 'profile';

export type ProfileTab = 'garage' | 'wishlist' | 'rides' | 'saved' | 'preferences';
