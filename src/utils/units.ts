import type { UnitSystem } from '../types/moto';

export function formatSpeed(kmh: number, units: UnitSystem): string {
  if (units === 'imperial') {
    return `${Math.round(kmh * 0.621371)} mph`;
  }
  return `${kmh} km/h`;
}

export function formatWeight(kg: number, units: UnitSystem): string {
  if (units === 'imperial') {
    return `${Math.round(kg * 2.20462)} lbs`;
  }
  return `${kg} kg`;
}

export function formatDistance(km: number, units: UnitSystem): string {
  if (units === 'imperial') {
    const miles = km * 0.621371;
    return `${miles >= 100 ? Math.round(miles).toLocaleString() : miles.toFixed(1)} mi`;
  }
  return `${km >= 100 ? Math.round(km).toLocaleString() : km.toFixed(1)} km`;
}

export function formatTorque(nm: number | undefined, units: UnitSystem): string {
  if (nm === undefined) return 'N/A';
  if (units === 'imperial') {
    return `${Math.round(nm * 0.737562)} lb-ft`;
  }
  return `${nm} Nm`;
}

export function formatPowerToWeight(powerHp: number, weightKg: number): string {
  const ratio = (powerHp / weightKg) * 1000;
  return `${Math.round(ratio)} hp/t`;
}
