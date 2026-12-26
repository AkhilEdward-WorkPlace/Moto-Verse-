import type { GalleryImage, Motorcycle } from '../types/moto';

const CACHE = new Map<string, GalleryImage[]>();

const BAD_TITLE =
  /(logo|icon|badge|emblem|flag|map|coat|diagram|chart|drawing|stamp|poster|brochure|manual|plaque|sticker|decal|sketch|blueprint|signature|silhouette|vector|statue|memorial|toy|lego|diecast|scale.?model|miniature|t-?shirt|helmet|keychain)/i;

const OFFICIAL_SITES: Record<string, string> = {
  Ducati: 'https://www.ducati.com',
  Kawasaki: 'https://www.kawasaki.com',
  'BMW Motorrad': 'https://www.bmwmotorcycles.com',
  Yamaha: 'https://www.yamahamotorsports.com',
  Honda: 'https://powersports.honda.com',
  Suzuki: 'https://suzukicycles.com',
  Aprilia: 'https://www.aprilia.com',
  'MV Agusta': 'https://www.mvagusta.com',
  KTM: 'https://www.ktm.com',
  Triumph: 'https://www.triumphmotorcycles.com',
  'Harley-Davidson': 'https://www.harley-davidson.com',
  Indian: 'https://www.indianmotorcycle.com',
  'Royal Enfield': 'https://www.royalenfield.com',
  'Moto Guzzi': 'https://www.motoguzzi.com',
  Vespa: 'https://www.vespa.com',
  'Bajaj Auto': 'https://www.bajajauto.com',
  'TVS Motor': 'https://www.tvsmotor.com',
  'Hero MotoCorp': 'https://www.heromotocorp.com',
  Bimota: 'https://bimota.it',
  Norton: 'https://www.nortonmotorcycles.com',
  'Brough Superior': 'https://www.brough-superior-motorcycles.com',
};

export function getOfficialManufacturerUrl(manufacturer: string): string | null {
  return OFFICIAL_SITES[manufacturer] ?? null;
}

function inferAngleLabel(title: string, idx: number): string {
  const t = title.toLowerCase();
  if (/rear|back|tail|heck/.test(t)) return 'Rear Angle';
  if (/front|nose|headlight/.test(t)) return 'Front View';
  if (/left/.test(t)) return 'Left Profile';
  if (/right/.test(t)) return 'Right Profile';
  if (/side|profile|seite/.test(t)) return 'Side Profile';
  if (/engine|motor|exhaust|cockpit|instrument|dash|tank|wheel|brake|detail|fork|caliper/.test(t)) {
    return 'Close-Up Detail';
  }
  if (/eicma|intermot|show|motor.?show|exhibition|salon|tokyo|milan|friedrichshafen|museum|press|release|launch/.test(t)) {
    return 'Show Floor / Press';
  }
  if (/race|track|circuit|action|riding|gp|wsbk|tt|motogp|rally|dakar/.test(t)) {
    return 'Action / Track View';
  }
  const defaults = ['Side Profile', 'Alternate Angle', 'Three-Quarter View', 'Detail Angle', 'Show Floor View'];
  return defaults[idx % defaults.length];
}

function cleanModelQuery(name: string): string {
  return name
    .replace(/\([^)]*\)/g, '')
    .replace(/\b(Special|Evo|Factory|SE|Plus|Super|Rally Pro|Dark Horse|RS|R|S|SP)\b/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function fetchMultiAngleGallery(
  bike: Motorcycle,
  existing: GalleryImage[],
  maxTotal = 6,
): Promise<GalleryImage[]> {
  const cached = CACHE.get(bike.slug);
  if (cached) return cached;

  const seen = new Set<string>();
  const combined: GalleryImage[] = [];
  for (const item of existing) {
    const key = item.url.split('?')[0];
    if (!seen.has(key)) {
      seen.add(key);
      combined.push(item);
    }
  }

  if (combined.length >= maxTotal) {
    CACHE.set(bike.slug, combined);
    return combined;
  }

  const query = cleanModelQuery(bike.name);
  const endpoint = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrnamespace=6&gsrsearch=${encodeURIComponent(
    `${query} motorcycle`,
  )}&gsrlimit=20&prop=imageinfo&iiprop=url|mime|size&iiurlwidth=1024&origin=*&format=json`;

  try {
    const res = await fetch(endpoint);
    if (!res.ok) return combined;
    const data = (await res.json()) as {
      query?: {
        pages?: Record<
          string,
          {
            title?: string;
            index?: number;
            imageinfo?: Array<{
              url?: string;
              thumburl?: string;
              mime?: string;
              width?: number;
              height?: number;
            }>;
          }
        >;
      };
    };

    const pages = Object.values(data.query?.pages ?? {}).sort(
      (a, b) => (a.index ?? 99) - (b.index ?? 99),
    );

    const candidates: Array<{ img: GalleryImage; score: number; key: string; idx: number }> = [];
    for (const page of pages) {
      const info = page.imageinfo?.[0];
      if (!info) continue;
      const title = page.title ?? '';
      if (BAD_TITLE.test(title)) continue;
      if (!/image\/(jpeg|png|webp)/.test(info.mime ?? '')) continue;
      if ((info.width ?? 0) < 550 || (info.height ?? 0) < 380) continue;
      const ratio = (info.width ?? 1) / (info.height ?? 1);
      if (ratio < 0.78 || ratio > 2.4) continue;
      const url = info.thumburl || info.url;
      if (!url) continue;
      const key = url.split('?')[0];
      if (seen.has(key)) continue;

      const label = inferAngleLabel(title, candidates.length);
      const angleBonus = /(Rear Angle|Front View|Left Profile|Right Profile|Close-Up Detail|Show Floor)/.test(label)
        ? 3
        : 0;
      const landscapeBonus = ratio >= 1.15 ? 2 : 0;
      candidates.push({
        img: {
          url,
          label,
          source: title.replace(/^File:/i, '').replace(/\.[^.]+$/, '').replace(/_/g, ' '),
        },
        score: angleBonus + landscapeBonus,
        key,
        idx: page.index ?? 99,
      });
    }

    candidates.sort((a, b) => b.score - a.score || a.idx - b.idx);

    const usedLabels = new Set<string>();
    for (const candidate of candidates) {
      if (combined.length >= maxTotal) break;
      if (usedLabels.has(candidate.img.label)) continue;
      if (seen.has(candidate.key)) continue;
      seen.add(candidate.key);
      usedLabels.add(candidate.img.label);
      combined.push(candidate.img);
    }

    for (const candidate of candidates) {
      if (combined.length >= maxTotal) break;
      if (seen.has(candidate.key)) continue;
      seen.add(candidate.key);
      combined.push(candidate.img);
    }
  } catch {
    // Gracefully keep static gallery on network errors
  }

  // Add the local studio visual render as an extra clearly labeled studio concept view if distinct
  if (
    bike.fallbackImage &&
    !combined.some((item) => item.url === bike.fallbackImage) &&
    combined.length < maxTotal + 1
  ) {
    combined.push({
      url: bike.fallbackImage,
      label: 'Studio Concept',
      source: 'Moto Verse Studio Archive',
    });
  }

  CACHE.set(bike.slug, combined);
  return combined;
}
