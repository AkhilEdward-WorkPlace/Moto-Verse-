import { Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getBikeBySlug, MOTORCYCLES } from '../../data/motorcycles';
import type { GarageEntry, GarageStatus, UnitSystem } from '../../types/moto';
import { formatDistance, formatSpeed } from '../../utils/units';
import { BikePhoto } from '../BikePhoto';
import { EngineSchematic } from '../EngineSchematic';

interface GarageTabProps {
  garage: GarageEntry[];
  units: UnitSystem;
  onSelectBike: (slug: string) => void;
  onUpsertGarage: (
    slug: string,
    status: GarageStatus,
    details?: Partial<Omit<GarageEntry, 'slug' | 'status' | 'addedAt'>>,
  ) => void;
  onRemoveGarage: (slug: string) => void;
}

const STATUS_TABS: Array<{ id: GarageStatus | 'all'; label: string }> = [
  { id: 'all', label: 'All Garage' },
  { id: 'owned', label: 'Owned' },
  { id: 'ridden', label: 'Previously Ridden' },
];

const STATUS_LABELS: Record<GarageStatus, string> = {
  owned: 'Owned',
  ridden: 'Previously Ridden',
};

export function GarageTab({
  garage,
  units,
  onSelectBike,
  onUpsertGarage,
  onRemoveGarage,
}: GarageTabProps) {
  const [statusFilter, setStatusFilter] = useState<GarageStatus | 'all'>('all');
  const [adding, setAdding] = useState(false);
  const [newSlug, setNewSlug] = useState(MOTORCYCLES[0].slug);
  const [newStatus, setNewStatus] = useState<GarageStatus>('owned');
  const [newYear, setNewYear] = useState('');
  const [newNote, setNewNote] = useState('');
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editNickname, setEditNickname] = useState('');
  const [editOdo, setEditOdo] = useState('');
  const [editNote, setEditNote] = useState('');

  const visibleEntries = useMemo(() => {
    if (statusFilter === 'all') return garage;
    return garage.filter((item) => item.status === statusFilter);
  }, [garage, statusFilter]);

  const availableToAdd = useMemo(() => {
    const existingSlugs = new Set(garage.map((g) => g.slug));
    const unassigned = MOTORCYCLES.filter((b) => !existingSlugs.has(b.slug));
    return unassigned.length > 0 ? unassigned : MOTORCYCLES;
  }, [garage]);

  const handleOpenAdd = () => {
    setNewSlug(availableToAdd[0]?.slug ?? MOTORCYCLES[0].slug);
    setNewStatus('owned');
    setNewYear('');
    setNewNote('');
    setAdding(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlug) return;
    onUpsertGarage(newSlug, newStatus, {
      yearOwned: newYear.trim() || undefined,
      note: newNote.trim() || undefined,
    });
    setAdding(false);
  };

  const startEditing = (entry: GarageEntry) => {
    setEditingSlug(entry.slug);
    setEditNickname(entry.nickname ?? '');
    setEditOdo(entry.odometerKm ? String(entry.odometerKm) : '');
    setEditNote(entry.note ?? '');
  };

  const saveEdit = (entry: GarageEntry) => {
    const parsedOdo = Number(editOdo);
    onUpsertGarage(entry.slug, entry.status, {
      nickname: editNickname.trim() || undefined,
      odometerKm: Number.isFinite(parsedOdo) && parsedOdo > 0 ? Math.round(parsedOdo) : undefined,
      note: editNote.trim() || undefined,
    });
    setEditingSlug(null);
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Filter garage">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.id === 'all'
                ? garage.length
                : garage.filter((item) => item.status === tab.id).length;
            const active = statusFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setStatusFilter(tab.id)}
                className={`rounded-sm px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-amber-moto text-amber-ink font-semibold'
                    : 'text-sand hover:bg-surface hover:text-ivory'
                }`}
              >
                {tab.label} <span className="opacity-70">{count}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={adding ? () => setAdding(false) : handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink transition-colors hover:bg-amber-moto-hover whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{adding ? 'Close form' : 'Add machine'}</span>
        </button>
      </div>

      {adding && (
        <form
          onSubmit={handleAddSubmit}
          className="mt-6 rounded-sm border border-hairline-strong bg-surface p-5 md:p-6"
        >
          <h3 className="text-sm font-semibold text-ivory">Add motorcycle to garage</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-3">
            <div>
              <label className="block text-xs text-muted mb-1.5">Motorcycle</label>
              <select
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
              >
                {availableToAdd.map((bike) => (
                  <option key={bike.slug} value={bike.slug}>
                    {bike.name} ({bike.firstYear})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted mb-1.5">Status</label>
              <select
                value={newStatus}
                onChange={(e) => setNewStatus(e.target.value as GarageStatus)}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
              >
                <option value="owned">Owned</option>
                <option value="ridden">Previously Ridden</option>
              </select>
            </div>
            <div>
              <label className="block text-xs text-muted mb-1.5">Model year (optional)</label>
              <input
                type="text"
                value={newYear}
                onChange={(e) => setNewYear(e.target.value)}
                placeholder="e.g. 2023"
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-xs text-muted mb-1.5">Personal note (optional)</label>
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              placeholder="Mods, memories, or why it is on your wishlist…"
              className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
            />
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
            >
              Save to garage
            </button>
            <button
              type="button"
              onClick={() => setAdding(false)}
              className="rounded-sm border border-hairline-strong px-4 py-2 text-xs font-medium text-sand hover:text-ivory cursor-pointer"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      {visibleEntries.length === 0 ? (
        <div className="mt-10 rounded-sm border border-hairline bg-surface px-6 py-14 text-center">
          <p className="font-display text-2xl tracking-wide text-ivory">Nothing here yet</p>
          <p className="mt-2 text-sm text-sand">
            Add a motorcycle from the encyclopedia or change the status filter above.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {visibleEntries.map((entry) => {
            const bike = getBikeBySlug(entry.slug);
            if (!bike) return null;
            const isEditing = editingSlug === entry.slug;

            return (
              <article
                key={entry.slug}
                className="flex flex-col overflow-hidden rounded-sm border border-hairline bg-surface"
              >
                <div className="grid sm:grid-cols-[180px_minmax(0,1fr)]">
                  <button
                    type="button"
                    onClick={() => onSelectBike(bike.slug)}
                    className="relative aspect-[4/3] sm:aspect-auto sm:h-full w-full overflow-hidden border-b sm:border-b-0 sm:border-r border-hairline bg-obsidian cursor-pointer"
                  >
                    {bike.image ? (
                      <BikePhoto
                        src={bike.image}
                        fallbackSrc={bike.fallbackImage}
                        alt={bike.name}
                        className="h-full w-full object-cover object-center"
                      />
                    ) : (
                      <EngineSchematic
                        layout={bike.engineLayout}
                        displacementCc={bike.displacementCc}
                        category={bike.category}
                        manufacturer={bike.manufacturer}
                        country={bike.country}
                        firstYear={bike.firstYear}
                      />
                    )}
                  </button>

                  <div className="flex flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-muted">
                          <span className="text-amber-moto font-medium">
                            {STATUS_LABELS[entry.status]}
                          </span>
                          {entry.yearOwned && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="tabular-nums">{entry.yearOwned} model</span>
                            </>
                          )}
                        </p>
                        <button
                          type="button"
                          onClick={() => onSelectBike(bike.slug)}
                          className="mt-1 text-left cursor-pointer"
                        >
                          <h3 className="font-display text-2xl tracking-wide text-ivory hover:text-amber-moto transition-colors">
                            {bike.name}
                          </h3>
                        </button>
                        {entry.nickname && (
                          <p className="text-xs font-mono text-sand">“{entry.nickname}”</p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveGarage(entry.slug)}
                        aria-label={`Remove ${bike.name} from garage`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-hairline text-muted hover:border-red-400/60 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {isEditing ? (
                      <div className="mt-4 space-y-3 border-t border-hairline pt-4">
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            type="text"
                            value={editNickname}
                            onChange={(e) => setEditNickname(e.target.value)}
                            placeholder="Nickname"
                            className="h-9 rounded-sm border border-hairline-strong bg-obsidian px-2.5 text-xs text-ivory focus:border-amber-moto focus:outline-none"
                          />
                          <input
                            type="number"
                            value={editOdo}
                            onChange={(e) => setEditOdo(e.target.value)}
                            placeholder="Odometer (km)"
                            min={0}
                            className="h-9 rounded-sm border border-hairline-strong bg-obsidian px-2.5 text-xs font-mono text-ivory focus:border-amber-moto focus:outline-none"
                          />
                        </div>
                        <textarea
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          rows={2}
                          placeholder="Personal note about this bike…"
                          className="w-full rounded-sm border border-hairline-strong bg-obsidian p-2.5 text-xs text-ivory focus:border-amber-moto focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => saveEdit(entry)}
                            className="rounded-sm bg-amber-moto px-3 py-1.5 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
                          >
                            Save note
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingSlug(null)}
                            className="text-xs text-muted hover:text-ivory cursor-pointer px-2"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        {entry.note && (
                          <p className="mt-3 text-sm leading-relaxed text-sand">{entry.note}</p>
                        )}

                        <div className="mt-auto pt-4">
                          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-4 text-xs">
                            <div className="flex items-center gap-3 font-mono text-muted tabular-nums">
                              <span>{bike.powerHp} hp</span>
                              <span>{formatSpeed(bike.topSpeedKmh, units)}</span>
                              {entry.odometerKm && (
                                <span className="text-ivory">
                                  {formatDistance(entry.odometerKm, units)}
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-3">
                              <select
                                value={entry.status}
                                onChange={(e) =>
                                  onUpsertGarage(entry.slug, e.target.value as GarageStatus)
                                }
                                aria-label={`Change status for ${bike.name}`}
                                className="rounded-sm border border-hairline bg-obsidian px-2 py-1 text-[11px] text-sand focus:border-amber-moto focus:outline-none"
                              >
                                <option value="owned">Owned</option>
                                <option value="ridden">Ridden</option>
                              </select>

                              <button
                                type="button"
                                onClick={() => startEditing(entry)}
                                className="text-xs font-medium text-sand hover:text-amber-moto transition-colors cursor-pointer"
                              >
                                Edit notes
                              </button>
                            </div>
                          </div>
                        </div>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
