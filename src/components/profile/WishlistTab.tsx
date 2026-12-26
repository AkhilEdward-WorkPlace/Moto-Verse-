import { ArrowRight, Heart, Plus, Trash2 } from 'lucide-react';
import { useMemo, useState } from 'react';
import { getBikeBySlug, MOTORCYCLES } from '../../data/motorcycles';
import type { UnitSystem, WishlistEntry, WishlistPriority } from '../../types/moto';
import { formatSpeed } from '../../utils/units';
import { BikePhoto } from '../BikePhoto';

interface WishlistTabProps {
  wishlist: WishlistEntry[];
  units: UnitSystem;
  onSelectBike: (slug: string) => void;
  onUpsertWishlist: (
    slug: string,
    patch: Partial<Omit<WishlistEntry, 'slug' | 'addedAt'>>,
  ) => void;
  onRemoveWishlist: (slug: string) => void;
  onMoveToGarage: (slug: string) => void;
}

const PRIORITY_META: Record<WishlistPriority, { label: string }> = {
  dream: { label: 'Dream Build' },
  next: { label: 'Next Bike' },
  someday: { label: 'Someday' },
};

export function WishlistTab({
  wishlist,
  units,
  onSelectBike,
  onUpsertWishlist,
  onRemoveWishlist,
  onMoveToGarage,
}: WishlistTabProps) {
  const [priorityFilter, setPriorityFilter] = useState<WishlistPriority | 'all'>('all');
  const [adding, setAdding] = useState(false);
  const [newSlug, setNewSlug] = useState(MOTORCYCLES[0].slug);
  const [newPriority, setNewPriority] = useState<WishlistPriority>('next');
  const [newBudget, setNewBudget] = useState('');
  const [newColor, setNewColor] = useState('');
  const [newNote, setNewNote] = useState('');
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [editBudget, setEditBudget] = useState('');
  const [editColor, setEditColor] = useState('');
  const [editNote, setEditNote] = useState('');

  const availableToAdd = useMemo(() => {
    const existing = new Set(wishlist.map((w) => w.slug));
    const list = MOTORCYCLES.filter((b) => !existing.has(b.slug));
    return list.length > 0 ? list : MOTORCYCLES;
  }, [wishlist]);

  const visibleEntries = useMemo(() => {
    const list =
      priorityFilter === 'all'
        ? wishlist
        : wishlist.filter((item) => item.priority === priorityFilter);
    const rank: Record<WishlistPriority, number> = { dream: 0, next: 1, someday: 2 };
    return [...list].sort((a, b) => rank[a.priority] - rank[b.priority]);
  }, [wishlist, priorityFilter]);

  const summary = useMemo(() => {
    const dreamCount = wishlist.filter((w) => w.priority === 'dream').length;
    const nextCount = wishlist.filter((w) => w.priority === 'next').length;
    let totalBudget = 0;
    let maxPower = 0;
    for (const item of wishlist) {
      const bike = getBikeBySlug(item.slug);
      if (bike) maxPower = Math.max(maxPower, bike.powerHp);
      totalBudget += item.targetBudgetUsd ?? bike?.priceEstimateUsd ?? 0;
    }
    return { dreamCount, nextCount, totalBudget, maxPower };
  }, [wishlist]);

  const handleOpenAdd = () => {
    setNewSlug(availableToAdd[0]?.slug ?? MOTORCYCLES[0].slug);
    setNewPriority('next');
    setNewBudget('');
    setNewColor('');
    setNewNote('');
    setAdding(true);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericBudget = Number(newBudget);
    onUpsertWishlist(newSlug, {
      priority: newPriority,
      targetBudgetUsd:
        Number.isFinite(numericBudget) && numericBudget > 0 ? Math.round(numericBudget) : undefined,
      preferredColor: newColor.trim() || undefined,
      note: newNote.trim() || undefined,
    });
    setAdding(false);
  };

  const startEdit = (entry: WishlistEntry) => {
    setEditingSlug(entry.slug);
    setEditBudget(entry.targetBudgetUsd ? String(entry.targetBudgetUsd) : '');
    setEditColor(entry.preferredColor ?? '');
    setEditNote(entry.note ?? '');
  };

  const saveEdit = (entry: WishlistEntry) => {
    const numericBudget = Number(editBudget);
    onUpsertWishlist(entry.slug, {
      targetBudgetUsd:
        Number.isFinite(numericBudget) && numericBudget > 0 ? Math.round(numericBudget) : undefined,
      preferredColor: editColor.trim() || undefined,
      note: editNote.trim() || undefined,
    });
    setEditingSlug(null);
  };

  return (
    <div>
      <dl className="grid grid-cols-2 divide-hairline rounded-sm border border-hairline bg-surface md:grid-cols-4 md:divide-x">
        {[
          { label: 'Wanted machines', value: String(wishlist.length) },
          { label: 'Dream builds', value: String(summary.dreamCount) },
          {
            label: 'Estimated budget',
            value: summary.totalBudget > 0 ? `$${summary.totalBudget.toLocaleString()}` : '$0',
          },
          { label: 'Highest wanted power', value: `${summary.maxPower} hp` },
        ].map((stat) => (
          <div key={stat.label} className="px-5 py-4">
            <dt className="text-xs text-muted">{stat.label}</dt>
            <dd className="mt-1 font-display text-2xl tracking-wide text-ivory tabular-nums md:text-3xl">
              {stat.value}
            </dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-b border-hairline pb-4">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="tablist"
          aria-label="Filter wishlist by priority"
        >
          {([
            { id: 'all', label: 'All Wanted', count: wishlist.length },
            { id: 'dream', label: 'Dream Build', count: summary.dreamCount },
            { id: 'next', label: 'Next Bike', count: summary.nextCount },
            {
              id: 'someday',
              label: 'Someday',
              count: wishlist.filter((w) => w.priority === 'someday').length,
            },
          ] as const).map((tab) => {
            const active = priorityFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setPriorityFilter(tab.id)}
                className={`rounded-sm px-3.5 py-2 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                  active
                    ? 'bg-amber-moto text-amber-ink font-semibold'
                    : 'text-sand hover:bg-surface hover:text-ivory'
                }`}
              >
                {tab.label} <span className="opacity-70">{tab.count}</span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={adding ? () => setAdding(false) : handleOpenAdd}
          className="inline-flex items-center gap-2 rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{adding ? 'Close form' : 'Add wanted bike'}</span>
        </button>
      </div>

      {adding && (
        <form
          onSubmit={handleAddSubmit}
          className="mt-6 rounded-sm border border-hairline-strong bg-surface p-5 md:p-6"
        >
          <h3 className="text-sm font-semibold text-ivory">Add motorcycle to wishlist</h3>
          <div className="mt-4 grid gap-4 md:grid-cols-4">
            <div className="md:col-span-2">
              <label className="block text-xs text-muted mb-1.5">Motorcycle</label>
              <select
                value={newSlug}
                onChange={(e) => setNewSlug(e.target.value)}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
              >
                {availableToAdd.map((bike) => (
                  <option key={bike.slug} value={bike.slug}>
                    {bike.name} ({bike.displacementCc}cc · {bike.powerHp} hp)
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs text-muted mb-1.5">Priority</label>
              <select
                value={newPriority}
                onChange={(e) => setNewPriority(e.target.value as WishlistPriority)}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory focus:border-amber-moto focus:outline-none"
              >
                <option value="dream">Dream Build</option>
                <option value="next">Next Bike</option>
                <option value="someday">Someday</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-muted mb-1.5">Target budget (USD)</label>
              <input
                type="number"
                value={newBudget}
                onChange={(e) => setNewBudget(e.target.value)}
                placeholder="e.g. 22000"
                min={0}
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm font-mono text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <div>
              <label className="block text-xs text-muted mb-1.5">Preferred color / trim</label>
              <input
                type="text"
                value={newColor}
                onChange={(e) => setNewColor(e.target.value)}
                placeholder="e.g. Ducati Red, Triple Black"
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs text-muted mb-1.5">Why you want it</label>
              <input
                type="text"
                value={newNote}
                onChange={(e) => setNewNote(e.target.value)}
                placeholder="Weekend canyon bike, dream tourer, restoration project…"
                className="h-10 w-full rounded-sm border border-hairline-strong bg-obsidian px-3 text-sm text-ivory placeholder:text-muted focus:border-amber-moto focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex items-center gap-3">
            <button
              type="submit"
              className="rounded-sm bg-amber-moto px-4 py-2 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
            >
              Save to wishlist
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
        <div className="mt-10 rounded-sm border border-hairline bg-surface px-6 py-16 text-center">
          <Heart className="mx-auto h-7 w-7 text-muted" aria-hidden="true" />
          <p className="mt-3 font-display text-2xl tracking-wide text-ivory">
            Your wishlist is empty
          </p>
          <p className="mt-2 text-sm text-sand">
            Tap the heart icon on any motorcycle in the catalog or add one above.
          </p>
        </div>
      ) : (
        <div className="mt-6 grid gap-5 md:grid-cols-2">
          {visibleEntries.map((entry) => {
            const bike = getBikeBySlug(entry.slug);
            if (!bike) return null;
            const isEditing = editingSlug === entry.slug;
            const displayBudget = entry.targetBudgetUsd ?? bike.priceEstimateUsd;

            return (
              <article
                key={entry.slug}
                className="flex flex-col overflow-hidden rounded-sm border border-hairline bg-surface"
              >
                <div className="grid sm:grid-cols-[190px_minmax(0,1fr)]">
                  <button
                    type="button"
                    onClick={() => onSelectBike(bike.slug)}
                    className="relative aspect-[4/3] sm:aspect-auto sm:h-full w-full overflow-hidden border-b sm:border-b-0 sm:border-r border-hairline bg-obsidian cursor-pointer"
                  >
                    <BikePhoto
                      src={bike.image}
                      fallbackSrc={bike.fallbackImage}
                      alt={bike.name}
                      className="h-full w-full object-cover object-center transition-transform duration-500 hover:scale-[1.04]"
                    />
                  </button>

                  <div className="flex flex-col p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs text-muted">
                          <span className="font-medium text-amber-moto">
                            {PRIORITY_META[entry.priority].label}
                          </span>
                          <span aria-hidden="true"> · </span>
                          <span className="font-mono tabular-nums">
                            {bike.displacementCc.toLocaleString()} cc
                          </span>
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

                        {(entry.preferredColor || displayBudget) && (
                          <p className="mt-0.5 text-xs text-sand tabular-nums">
                            {entry.preferredColor}
                            {entry.preferredColor && displayBudget ? ' · ' : ''}
                            {displayBudget ? `Target $${displayBudget.toLocaleString()}` : ''}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveWishlist(entry.slug)}
                        aria-label={`Remove ${bike.name} from wishlist`}
                        className="flex h-8 w-8 shrink-0 items-center justify-center rounded-sm border border-hairline text-muted hover:border-red-400/60 hover:text-red-300 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>

                    {isEditing ? (
                      <div className="mt-4 space-y-3 border-t border-hairline pt-4">
                        <div className="grid grid-cols-2 gap-2.5">
                          <input
                            type="number"
                            value={editBudget}
                            onChange={(e) => setEditBudget(e.target.value)}
                            placeholder="Budget (USD)"
                            min={0}
                            className="h-9 rounded-sm border border-hairline-strong bg-obsidian px-2.5 text-xs font-mono text-ivory focus:border-amber-moto focus:outline-none"
                          />
                          <input
                            type="text"
                            value={editColor}
                            onChange={(e) => setEditColor(e.target.value)}
                            placeholder="Color / trim"
                            className="h-9 rounded-sm border border-hairline-strong bg-obsidian px-2.5 text-xs text-ivory focus:border-amber-moto focus:outline-none"
                          />
                        </div>
                        <textarea
                          rows={2}
                          value={editNote}
                          onChange={(e) => setEditNote(e.target.value)}
                          placeholder="Personal note…"
                          className="w-full rounded-sm border border-hairline-strong bg-obsidian p-2.5 text-xs text-ivory focus:border-amber-moto focus:outline-none"
                        />
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => saveEdit(entry)}
                            className="rounded-sm bg-amber-moto px-3 py-1.5 text-xs font-semibold text-amber-ink hover:bg-amber-moto-hover cursor-pointer"
                          >
                            Save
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
                          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-hairline pt-4 text-xs">
                            <span className="font-mono text-muted tabular-nums">
                              {bike.powerHp} hp · {formatSpeed(bike.topSpeedKmh, units)}
                            </span>

                            <div className="flex items-center gap-2.5">
                              <select
                                value={entry.priority}
                                onChange={(e) =>
                                  onUpsertWishlist(entry.slug, {
                                    priority: e.target.value as WishlistPriority,
                                  })
                                }
                                aria-label={`Set priority for ${bike.name}`}
                                className="rounded-sm border border-hairline bg-obsidian px-2 py-1 text-[11px] text-sand focus:border-amber-moto focus:outline-none"
                              >
                                <option value="dream">Dream Build</option>
                                <option value="next">Next Bike</option>
                                <option value="someday">Someday</option>
                              </select>

                              <button
                                type="button"
                                onClick={() => startEdit(entry)}
                                className="text-xs text-sand hover:text-ivory cursor-pointer"
                              >
                                Edit
                              </button>

                              <button
                                type="button"
                                onClick={() => onMoveToGarage(entry.slug)}
                                className="inline-flex items-center gap-1 font-medium text-amber-moto hover:text-amber-moto-hover cursor-pointer"
                              >
                                <span>Own it</span>
                                <ArrowRight className="h-3 w-3" aria-hidden="true" />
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
