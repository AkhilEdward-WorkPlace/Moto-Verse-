import { Scale, X } from 'lucide-react';
import { useEffect } from 'react';
import { getBikeBySlug, MOTORCYCLES } from '../data/motorcycles';
import type { UnitSystem } from '../types/moto';
import { formatSpeed, formatTorque, formatWeight } from '../utils/units';

interface CompareDrawerProps {
  open: boolean;
  compareSlugs: string[];
  units: UnitSystem;
  onClose: () => void;
  onSetSlot: (index: 0 | 1, slug: string) => void;
  onClear: () => void;
}

interface CompareRowProps {
  label: string;
  leftLabel: string;
  rightLabel: string;
  leftVal: number;
  rightVal: number;
  lowerIsBetter?: boolean;
}

function CompareRow({
  label,
  leftLabel,
  rightLabel,
  leftVal,
  rightVal,
  lowerIsBetter = false,
}: CompareRowProps) {
  const max = Math.max(leftVal, rightVal, 1);
  const leftWidth = Math.max(8, Math.round((leftVal / max) * 100));
  const rightWidth = Math.max(8, Math.round((rightVal / max) * 100));

  const leftWins = lowerIsBetter ? leftVal < rightVal : leftVal > rightVal;
  const rightWins = lowerIsBetter ? rightVal < leftVal : rightVal > leftVal;

  return (
    <div className="border-b border-hairline py-4">
      <div className="grid grid-cols-[1fr_auto_1fr] items-baseline gap-4">
        <span
          className={`font-mono text-sm tabular-nums ${
            leftWins ? 'text-amber-moto font-semibold' : 'text-ivory'
          }`}
        >
          {leftLabel}
          {leftWins && <span className="ml-2 text-[11px] font-sans">Advantage</span>}
        </span>

        <span className="text-xs font-medium text-muted">{label}</span>

        <span
          className={`text-right font-mono text-sm tabular-nums ${
            rightWins ? 'text-amber-moto font-semibold' : 'text-ivory'
          }`}
        >
          {rightWins && <span className="mr-2 text-[11px] font-sans">Advantage</span>}
          {rightLabel}
        </span>
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-3">
        <div className="flex justify-end bg-surface h-1.5 rounded-sm overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              leftWins ? 'bg-amber-moto' : 'bg-ivory/40'
            }`}
            style={{ width: `${leftWidth}%` }}
          />
        </div>
        <div className="flex justify-start bg-surface h-1.5 rounded-sm overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              rightWins ? 'bg-amber-moto' : 'bg-ivory/40'
            }`}
            style={{ width: `${rightWidth}%` }}
          />
        </div>
      </div>
    </div>
  );
}

export function CompareDrawer({
  open,
  compareSlugs,
  units,
  onClose,
  onSetSlot,
  onClear,
}: CompareDrawerProps) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  const leftBike = getBikeBySlug(compareSlugs[0] ?? 'ducati-panigale-v4') ?? MOTORCYCLES[0];
  const rightBike = getBikeBySlug(compareSlugs[1] ?? 'yamaha-mt-09') ?? MOTORCYCLES[4];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-obsidian/85 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Compare motorcycles"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-sm border border-hairline-strong bg-obsidian p-6 md:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 border-b border-hairline pb-5">
          <div>
            <div className="flex items-center gap-2 text-amber-moto text-xs font-medium">
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Side-by-side specification duel</span>
            </div>
            <h2 className="mt-1.5 font-display text-3xl tracking-wide text-ivory">
              Compare machines
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {compareSlugs.length > 0 && (
              <button
                type="button"
                onClick={onClear}
                className="text-xs text-muted hover:text-ivory transition-colors cursor-pointer mr-2"
              >
                Reset
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison"
              className="flex h-9 w-9 items-center justify-center rounded-sm border border-hairline text-sand hover:border-ivory hover:text-ivory cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {[
            { idx: 0 as const, bike: leftBike, label: 'Machine A' },
            { idx: 1 as const, bike: rightBike, label: 'Machine B' },
          ].map(({ idx, bike, label }) => (
            <div key={label} className="rounded-sm border border-hairline bg-surface p-4">
              <label className="text-[11px] font-mono text-muted">{label}</label>
              <select
                value={bike.slug}
                onChange={(e) => onSetSlot(idx, e.target.value)}
                className="mt-2 h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm font-medium text-ivory focus:border-amber-moto focus:outline-none"
              >
                {MOTORCYCLES.map((option) => (
                  <option key={option.slug} value={option.slug}>
                    {option.name} ({option.firstYear})
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-sand">
                {bike.manufacturer} · {bike.category} · {bike.country}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-6">
          <CompareRow
            label="Peak power"
            leftLabel={`${leftBike.powerHp} hp`}
            rightLabel={`${rightBike.powerHp} hp`}
            leftVal={leftBike.powerHp}
            rightVal={rightBike.powerHp}
          />
          <CompareRow
            label="Top speed"
            leftLabel={formatSpeed(leftBike.topSpeedKmh, units)}
            rightLabel={formatSpeed(rightBike.topSpeedKmh, units)}
            leftVal={leftBike.topSpeedKmh}
            rightVal={rightBike.topSpeedKmh}
          />
          <CompareRow
            label="Displacement"
            leftLabel={`${leftBike.displacementCc.toLocaleString()} cc`}
            rightLabel={`${rightBike.displacementCc.toLocaleString()} cc`}
            leftVal={leftBike.displacementCc}
            rightVal={rightBike.displacementCc}
          />
          <CompareRow
            label="Curb / dry weight"
            leftLabel={formatWeight(leftBike.weightKg, units)}
            rightLabel={formatWeight(rightBike.weightKg, units)}
            leftVal={leftBike.weightKg}
            rightVal={rightBike.weightKg}
            lowerIsBetter
          />
          {leftBike.torqueNm !== undefined && rightBike.torqueNm !== undefined && (
            <CompareRow
              label="Peak torque"
              leftLabel={formatTorque(leftBike.torqueNm, units)}
              rightLabel={formatTorque(rightBike.torqueNm, units)}
              leftVal={leftBike.torqueNm}
              rightVal={rightBike.torqueNm}
            />
          )}
          <CompareRow
            label="Power-to-weight"
            leftLabel={`${Math.round((leftBike.powerHp / leftBike.weightKg) * 1000)} hp/t`}
            rightLabel={`${Math.round((rightBike.powerHp / rightBike.weightKg) * 1000)} hp/t`}
            leftVal={(leftBike.powerHp / leftBike.weightKg) * 1000}
            rightVal={(rightBike.powerHp / rightBike.weightKg) * 1000}
          />
        </div>
      </div>
    </div>
  );
}
