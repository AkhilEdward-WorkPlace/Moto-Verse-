import type {
  BikeCategory,
  CollectionId,
  DisplacementFilter,
  EraFilter,
  Motorcycle,
} from '../types/moto';
import { BIKE_GALLERIES } from './bikeGalleries';
import { BIKE_UNIQUE_PHOTOS } from './bikePhotos';
import { CATALOG_PART_1, HERO_MEDIA } from './catalogPart1';
import { CATALOG_PART_2 } from './catalogPart2';

export { HERO_MEDIA };

export const MOTORCYCLES: Motorcycle[] = [...CATALOG_PART_1, ...CATALOG_PART_2].map((bike) => {
  const uniquePhoto = BIKE_UNIQUE_PHOTOS[bike.slug];
  const staticGallery = BIKE_GALLERIES[bike.slug];
  const primaryImage = uniquePhoto ?? bike.image;
  return {
    ...bike,
    fallbackImage: bike.image,
    image: primaryImage,
    gallery:
      staticGallery && staticGallery.length > 0
        ? staticGallery
        : [{ url: primaryImage, label: 'Primary View', source: bike.manufacturer }],
  };
});

export const CATEGORIES: BikeCategory[] = [
  'Sport',
  'Naked',
  'Adventure',
  'Cruiser',
  'Touring',
  'Classic',
  'Commuter',
];

export const ERA_DEFINITIONS: Array<{
  id: EraFilter;
  label: string;
  span: string;
  min?: number;
  max?: number;
}> = [
  { id: 'all', label: 'All Eras', span: '1920 – Present' },
  { id: 'pioneers', label: 'Pioneers', span: '1920 – 1959', min: 1900, max: 1959 },
  { id: 'golden', label: 'Golden Age', span: '1960 – 1979', min: 1960, max: 1979 },
  { id: 'analog', label: 'Analog Icons', span: '1980 – 1999', min: 1980, max: 1999 },
  { id: 'digital', label: 'Digital Surge', span: '2000 – 2014', min: 2000, max: 2014 },
  { id: 'modern', label: 'Modern Era', span: '2015 – Present', min: 2015, max: 2030 },
];

export const DISPLACEMENT_FILTERS: Array<{
  id: DisplacementFilter;
  label: string;
  matches: (cc: number) => boolean;
}> = [
  { id: 'all', label: 'All cc', matches: () => true },
  { id: 'under-400', label: 'Under 400cc', matches: (cc) => cc < 400 },
  { id: '400-799', label: '400–799cc', matches: (cc) => cc >= 400 && cc <= 799 },
  { id: '800-1099', label: '800–1099cc', matches: (cc) => cc >= 800 && cc <= 1099 },
  { id: '1100-plus', label: '1100cc+', matches: (cc) => cc >= 1100 },
];

export const COLLECTIONS: Array<{
  id: CollectionId;
  label: string;
  shortDesc: string;
  image: string;
  matches: (bike: Motorcycle) => boolean;
}> = [
  {
    id: 'liter-class',
    label: '1000cc+ Liter Class',
    shortDesc: 'Superbikes, hyperbikes, and full-liter machines over 990cc.',
    image: HERO_MEDIA.sportBlue,
    matches: (bike) => bike.displacementCc >= 990,
  },
  {
    id: 'club-200',
    label: '200+ HP Club',
    shortDesc: 'Elite production machines crossing the 200-horsepower barrier.',
    image: HERO_MEDIA.sportDark,
    matches: (bike) => bike.powerHp >= 200,
  },
  {
    id: 'streetfighters',
    label: 'Hyper-Nakeds',
    shortDesc: 'Upright streetfighters and raw exposed torque machines.',
    image: HERO_MEDIA.naked,
    matches: (bike) => bike.category === 'Naked',
  },
  {
    id: 'adventure-rally',
    label: 'Adventure & Rally',
    shortDesc: 'Spoked-wheel explorers built for alpine passes and dirt.',
    image: HERO_MEDIA.adventure,
    matches: (bike) => bike.category === 'Adventure',
  },
  {
    id: 'grand-touring',
    label: 'Grand Tourers',
    shortDesc: 'Six-cylinder and long-haul continent crossers.',
    image: HERO_MEDIA.touring,
    matches: (bike) => bike.category === 'Touring',
  },
  {
    id: 'inline-fours',
    label: 'Inline-Four Icons',
    shortDesc: 'High-revving four-cylinder legends across five decades.',
    image: HERO_MEDIA.classicInline4,
    matches: (bike) => bike.engineLayout === 'inline-4',
  },
  {
    id: 'v-twins',
    label: 'V-Twin & Boxer',
    shortDesc: 'Air-cooled cruisers, Italian twins, and German boxers.',
    image: HERO_MEDIA.cruiser,
    matches: (bike) => bike.engineLayout === 'v-twin' || bike.engineLayout === 'boxer',
  },
  {
    id: 'heritage',
    label: 'Pre-1979 Heritage',
    shortDesc: 'Pioneers, café icons, and vintage record-breakers.',
    image: HERO_MEDIA.vintageRacer,
    matches: (bike) => bike.firstYear <= 1979,
  },
  {
    id: 'middleweight',
    label: 'Middleweight (500–899cc)',
    shortDesc: 'Agile real-world sweet-spot twins, triples, and fours.',
    image: HERO_MEDIA.classicTwin,
    matches: (bike) => bike.displacementCc >= 500 && bike.displacementCc <= 899,
  },
  {
    id: 'under-400',
    label: 'Sub-400cc Classics',
    shortDesc: 'Lightweight urban icons, trainers, and daily legends.',
    image: HERO_MEDIA.commuter,
    matches: (bike) => bike.displacementCc < 400,
  },
];

export const FEATURED_BIKES = MOTORCYCLES.filter((bike) => bike.featured);

export function getBikeBySlug(slug: string): Motorcycle | undefined {
  return MOTORCYCLES.find((bike) => bike.slug === slug);
}

export function getAllManufacturers(): string[] {
  return Array.from(new Set(MOTORCYCLES.map((bike) => bike.manufacturer))).sort((a, b) =>
    a.localeCompare(b),
  );
}

export function matchesEra(firstYear: number, era: EraFilter): boolean {
  if (era === 'all') return true;
  const def = ERA_DEFINITIONS.find((e) => e.id === era);
  if (!def || def.min === undefined || def.max === undefined) return true;
  return firstYear >= def.min && firstYear <= def.max;
}

export function matchesDisplacement(cc: number, filter: DisplacementFilter): boolean {
  const def = DISPLACEMENT_FILTERS.find((item) => item.id === filter);
  return def ? def.matches(cc) : true;
}

export function matchesCollection(bike: Motorcycle, id: CollectionId): boolean {
  if (id === 'all') return true;
  const def = COLLECTIONS.find((item) => item.id === id);
  return def ? def.matches(bike) : true;
}
