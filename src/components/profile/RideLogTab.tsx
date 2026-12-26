import { Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getBikeBySlug, MOTORCYCLES } from '../../data/motorcycles';
import type { GarageEntry, RideLogEntry, UnitSystem } from '../../types/moto';
import { formatDistance } from '../../utils/units';

interface RideLogTabProps {
  rides: RideLogEntry[];
  garage: GarageEntry[];
  units: UnitSystem;
  onAddRide: (entry: Omit<RideLogEntry, 'id'>) => void;
  onRemoveRide: (id: string) => void;
}

const TERRAINS: RideLogEntry['terrain'][] = [
  'Mountain Pass',
  'Coastal Highway',
  'City Loop',
  'Gravel Trail',
  'Track Day',
  'Long Tour',
];

export function RideLogTab({
  rides,
  garage,
  units,
  onAddRide,
  onRemoveRide,
}: RideLogTabProps) {
  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [bikeSlug, setBikeSlug] = useState(garage[0]?.slug ?? MOTORCYCLES[0].slug);
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [distanceInput, setDistanceInput] = useState('');
  const [terrain, setTerrain] = useState<RideLogEntry['terrain']>('Mountain Pass');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState<string | null>(null);

  const stats = useMemo(() => {
    const totalKm = rides.reduce((sum, r) => sum + r.distanceKm, 0);
    const longestKm = rides.reduce((max, r) => Math.max(max, r.distanceKm), 0);
    return { totalKm, longestKm };
  }, [rides]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericDistance = Number(distanceInput);
    if (!title.trim()) {
      setError('Enter a route title for this ride.');
      return;
    }
    if (!Number.isFinite(numericDistance) || numericDistance <= 0) {
      setError('Enter a distance greater than zero.');
      return;
    }

    const distanceKm =
      units === 'imperial' ? Math.round(numericDistance / 0.621371) : Math.round(numericDistance);

    onAddRide({
      title: title.trim(),
      bikeSlug,
      date,
      distanceKm,
      terrain,
      notes: notes.trim(),
    });

    setTitle('');
    setDistanceInput('');
    setNotes('');
    setError(null);
    setShowForm(false);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div className="flex flex-wrap items-baseline gap-6 text-sm">
          <div>
            <span className="text-muted">Total logged: </span>
            <span className="font-mono font-semibold text-ivory tabular-nums">
              {formatDistance(stats.totalKm, units)}
            </span>
          </div>
          <div>
            <span className="text-muted">Longest run: </span>
            <span className="font-mono font-semibold text-ivory tabular-nums">
              {formatDistance(stats.longestKm, units)}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((prev) => !prev)}
          className="inline-flex items-center gap-2 rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{showForm ? 'Close form' : 'Log a ride'}</span>
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mt-6 rounded-sm border border-hairline-strong bg-surface p-5 md:p-6"
        >
          <h3 className="text-sm font-semibold text-ivory">New ride entry</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs text-muted mb-1.5">Route title</label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Stelvio Pass Dawn Loop"
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-muted mb-1.5">Machine ridden</label>
              <select
                value={bikeSlug}
                onChange={(e) => setBikeSlug(e.target.value)}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
              >
                {MOTORCYCLES.map((bike) => (
                  <option key={bike.slug} value={bike.slug}>
                    {bike.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs text-muted mb-1.5">Date</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm font-mono text-ivory focus:border-amber-moto focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-muted mb-1.5">
                Distance ({units === 'metric' ? 'km' : 'miles'})
              </label>
              <input
                type="number"
                value={distanceInput}
                onChange={(e) => setDistanceInput(e.target.value)}
                min={1}
                placeholder={units === 'metric' ? '145' : '90'}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm font-mono text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-muted mb-1.5">Terrain</label>
              <select
                value={terrain}
                onChange={(e) => setTerrain(e.target.value as RideLogEntry['terrain'])}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
              >
                {TERRAINS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs text-muted mb-1.5">Notes (optional)</label>
            <textarea
              rows={2}
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Weather, road surface, fuel stops, or highlights…"
              className="w-full rounded-sm border border-hairline-strong bg-obsidian p-3 text-sm text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
            />
          </div>

          {error && <p className="mt-3 text-xs text-red-300">{error}</p>}

          <div className="mt-5 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
            >
              Save ride
            </button>
            <button
              type="button"
              onClick={() => {
                setShowForm(false);
                setError(null);
              }}
              className="rounded-sm border border-hairline-strong px-4 py-2 text-xs font-medium text-sand hover:text-ivory cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {rides.length === 0 ? (
        <div className="mt-10 rounded-sm border border-hairline bg-surface px-6 py-14 text-center">
          <p className="font-display text-2xl tracking-wide text-ivory">No rides logged yet</p>
          <p className="mt-2 text-sm text-sand">
            Record your favorite routes, mileage, and machines ridden.
          </p>
        </div>
      ) : (
        <div className="mt-6 divide-y divide-hairline border border-hairline rounded-sm bg-surface overflow-hidden">
          {rides.map((ride) => {
            const bike = getBikeBySlug(ride.bikeSlug);
            return (
              <div
                key={ride.id}
                className="grid gap-4 p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-start"
              >
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                    <span className="font-mono tabular-nums">{ride.date}</span>
                    <span aria-hidden="true">·</span>
                    <span>{ride.terrain}</span>
                    {bike && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="text-amber-moto">{bike.name}</span>
                      </>
                    )}
                  </div>
                  <h3 className="mt-1.5 text-lg font-semibold text-ivory">{ride.title}</h3>
                  {ride.notes && (
                    <p className="mt-1.5 text-sm leading-relaxed text-sand">{ride.notes}</p>
                  )}
                </div>

                <div className="flex items-center gap-4 md:flex-col md:items-end md:gap-2">
                  <span className="font-display text-2xl tracking-wide text-ivory tabular-nums">
                    {formatDistance(ride.distanceKm, units)}
                  </span>
                  <button
                    type="button"
                    onClick={() => onRemoveRide(ride.id)}
                    aria-label={`Delete ride ${ride.title}`}
                    className="inline-flex items-center gap-1 text-xs text-muted hover:text-red-300 transition-colors cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
