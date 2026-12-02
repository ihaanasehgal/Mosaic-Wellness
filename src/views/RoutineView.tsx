import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Check,
  Edit3,
  Moon,
  Plus,
  Sun,
  Sunset,
  Trash2,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PRODUCT_CATALOG } from '../data/catalog';
import {
  ProductVisualType,
  RoutineProduct,
  TimeOfDay,
  UsageFrequency,
  WellnessGoal
} from '../types';
import {
  formatDisplayDate,
  formatTime12h,
  getTaskKey,
  getTodayKey
} from '../utils/dateUtils';
import { BodiMascot } from '../components/BodiMascot';
import { ProductVisual } from '../components/ProductVisual';
import { TimeSlotUpsell } from '../components/TimeSlotUpsell';

type SlotFilter = 'all' | TimeOfDay;

interface ProductFormState {
  name: string;
  category: WellnessGoal;
  timeSlots: TimeOfDay[];
  frequency: UsageFrequency;
  usageInstructions: string;
  reminderEnabled: boolean;
  reminderTime: string;
  startDate: string;
  visualType: ProductVisualType;
  imageUrl?: string;
  catalogId?: string;
  officialUrl?: string;
}

const DEFAULT_FORM = (): ProductFormState => ({
  name: '',
  category: 'Hair care',
  timeSlots: ['morning'],
  frequency: 'Daily',
  usageInstructions: '',
  reminderEnabled: true,
  reminderTime: '08:30',
  startDate: getTodayKey(),
  visualType: 'custom'
});

const FREQUENCIES: UsageFrequency[] = [
  'Daily',
  'Alternate days',
  '3x a week',
  'Weekly',
  'As directed on label'
];

const CATEGORY_COLORS: Record<WellnessGoal, { accent: string; softBg: string }> = {
  'Hair care': { accent: '#76628C', softBg: '#F4F1F8' },
  'Skin care': { accent: '#359F91', softBg: '#EDF7F5' },
  'Body care': { accent: '#6299BA', softBg: '#EFF5F9' },
  Supplements: { accent: '#F39A2F', softBg: '#FEF6EB' }
};

export const RoutineView: React.FC = () => {
  const {
    state,
    toggleTaskCompletion,
    addRoutineProduct,
    updateRoutineProduct,
    deleteRoutineProduct,
    showToast
  } = useApp();

  const todayKey = getTodayKey();
  const completedToday = state.completionLog[todayKey] || [];

  const [slotFilter, setSlotFilter] = useState<SlotFilter>('all');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<ProductFormState>(DEFAULT_FORM);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const filteredProducts = useMemo(() => {
    if (slotFilter === 'all') return state.routineProducts;
    return state.routineProducts.filter((p) => p.timeSlots.includes(slotFilter));
  }, [state.routineProducts, slotFilter]);

  const openAddModal = () => {
    setEditingId(null);
    setForm(DEFAULT_FORM());
    setIsModalOpen(true);
  };

  const openEditModal = (product: RoutineProduct) => {
    setEditingId(product.id);
    setForm({
      name: product.name,
      category: product.category,
      timeSlots: [...product.timeSlots],
      frequency: product.frequency,
      usageInstructions: product.usageInstructions,
      reminderEnabled: product.reminderEnabled,
      reminderTime: product.reminderTime,
      startDate: product.startDate,
      visualType: product.visualType,
      imageUrl: product.imageUrl,
      catalogId: product.catalogId,
      officialUrl: product.officialUrl
    });
    setIsModalOpen(true);
  };

  const applyCatalogTemplate = (catalogId: string) => {
    const found = PRODUCT_CATALOG.find((c) => c.id === catalogId);
    if (!found) return;
    setForm((prev) => ({
      ...prev,
      name: found.name,
      category: found.category,
      timeSlots: [...found.defaultSlots],
      usageInstructions: found.usageGuidance,
      visualType: found.visualType,
      imageUrl: found.imageUrl,
      catalogId: found.id,
      officialUrl: found.officialUrl
    }));
  };

  const toggleFormSlot = (slot: TimeOfDay) => {
    setForm((prev) => {
      const exists = prev.timeSlots.includes(slot);
      const next = exists ? prev.timeSlots.filter((s) => s !== slot) : [...prev.timeSlots, slot];
      return { ...prev, timeSlots: next };
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = form.name.trim();
    if (!trimmedName) {
      showToast('Please enter a product name.', 'error');
      return;
    }
    if (form.timeSlots.length === 0) {
      showToast('Choose at least one time of day (Morning, Afternoon, or Evening).', 'error');
      return;
    }

    const payload: Omit<RoutineProduct, 'id'> = {
      name: trimmedName,
      category: form.category,
      timeSlots: form.timeSlots,
      frequency: form.frequency,
      usageInstructions:
        form.usageInstructions.trim() ||
        'Follow the usage directions printed on your product packaging.',
      reminderEnabled: form.reminderEnabled,
      reminderTime: form.reminderTime,
      startDate: form.startDate || getTodayKey(),
      visualType: form.visualType,
      imageUrl: form.imageUrl,
      catalogId: form.catalogId,
      officialUrl: form.officialUrl
    };

    if (editingId) {
      updateRoutineProduct(editingId, payload);
    } else {
      addRoutineProduct(payload);
    }
    setIsModalOpen(false);
  };

  const renderSlotLabel = (slot: TimeOfDay) =>
    slot.charAt(0).toUpperCase() + slot.slice(1);

  return (
    <div className="space-y-7">
      {/* Bold Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-mono-editorial uppercase tracking-[0.16em] text-[#359F91] font-bold">
            Be Bodywise Companion · {state.routineProducts.length}{' '}
            {state.routineProducts.length === 1 ? 'product' : 'products'}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight mt-1">
            My <span className="text-[#76628C]">Routine</span>
          </h1>
          <p className="text-sm sm:text-base font-medium text-[#5C5C66] mt-0.5">
            Organise your products around your own packaging directions and daily rhythm.
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-6 rounded-2xl bg-[#76628C] hover:bg-[#5B4771] active:scale-[0.98] text-white text-sm font-extrabold transition-all whitespace-nowrap shrink-0 shadow-[0_10px_24px_-10px_rgba(118,98,140,0.65)] cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.75]" />
          Add product
        </button>
      </header>

      {/* Bold Interactive Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center justify-between gap-3 sm:gap-4">
        <div
          className="w-full sm:w-auto grid grid-cols-4 sm:inline-flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#F4F1F8] border-2 border-black/[0.06]"
          role="tablist"
          aria-label="Filter routine by time of day"
        >
          {(
            [
              { id: 'all' as SlotFilter, label: 'All', accent: '#76628C' },
              { id: 'morning' as SlotFilter, label: 'Morning', accent: '#F39A2F' },
              { id: 'afternoon' as SlotFilter, label: 'Afternoon', accent: '#E96369' },
              { id: 'evening' as SlotFilter, label: 'Evening', accent: '#6299BA' }
            ] as const
          ).map((tab) => {
            const active = slotFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSlotFilter(tab.id)}
                style={active ? { backgroundColor: tab.accent } : undefined}
                className={`min-h-[40px] sm:min-h-[38px] px-2.5 sm:px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'text-white shadow-sm'
                    : 'text-[#5C5C66] hover:text-[#111111] hover:bg-white/70'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <p className="text-xs font-medium text-[#5C5C66]">
          Always follow the usage directions printed on your product packaging.
        </p>
      </div>

      {/* Product List or Time-of-Day Upsell / Empty State */}
      {filteredProducts.length === 0 ? (
        slotFilter !== 'all' ? (
          <TimeSlotUpsell
            slot={slotFilter}
            variant="full"
            onAddManual={openAddModal}
          />
        ) : (
          <div className="space-y-6">
            <section className="bw-card rounded-3xl p-8 sm:p-10 text-center space-y-4">
              <div className="flex justify-center">
                <BodiMascot expression="action_calendar" size="md" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h2 className="text-lg font-bold text-[#111111]">
                  Your routine shelf is open
                </h2>
                <p className="text-sm text-[#5C5C66]">
                  “Hey! Let’s build a routine that works for you. Pick from the suggestions below or add any product you already own.”
                </p>
              </div>
              <button
                type="button"
                onClick={openAddModal}
                className="inline-flex items-center gap-2 h-11 px-6 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add your own product
              </button>
            </section>
            <TimeSlotUpsell slot="morning" variant="full" />
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filteredProducts.map((product) => {
            const slotsToShow =
              slotFilter === 'all'
                ? product.timeSlots
                : product.timeSlots.filter((s) => s === slotFilter);
            const catColor = CATEGORY_COLORS[product.category] || CATEGORY_COLORS['Hair care'];

            return (
              <article
                key={product.id}
                className="bw-card bw-card-interactive rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="flex items-start gap-4">
                    <ProductVisual
                      type={product.visualType}
                      imageUrl={product.imageUrl}
                      alt={product.name}
                      size="md"
                    />
                    <div className="flex-1 min-w-0">
                      <p
                        className="text-xs font-mono-editorial font-semibold"
                        style={{ color: catColor.accent }}
                      >
                        {product.category} · {product.frequency}
                      </p>
                      <h2 className="text-base font-bold text-[#111111] leading-snug mt-0.5">
                        {product.name}
                      </h2>
                      <p className="text-xs text-[#5C5C66] mt-0.5 tabular-nums">
                        Started {formatDisplayDate(product.startDate)}
                        {product.reminderEnabled
                          ? ` · Reminder ${formatTime12h(product.reminderTime)}`
                          : ' · No reminder'}
                      </p>
                    </div>
                  </div>

                  {/* Personal usage instructions */}
                  <div
                    className="rounded-2xl px-4 py-3 text-xs sm:text-sm text-[#111111]/85 leading-relaxed"
                    style={{ backgroundColor: catColor.softBg }}
                  >
                    <span
                      className="font-mono-editorial text-[11px] font-semibold block mb-0.5"
                      style={{ color: catColor.accent }}
                    >
                      Usage instructions (from your label / notes)
                    </span>
                    {product.usageInstructions}
                  </div>
                </div>

                {/* Today's slot check-off buttons + Edit / Remove */}
                <div className="pt-3 border-t border-black/[0.06] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2">
                    {slotsToShow.map((slot) => {
                      const taskKey = getTaskKey(product.id, slot);
                      const isDone = completedToday.includes(taskKey);
                      return (
                        <button
                          key={slot}
                          type="button"
                          onClick={() => toggleTaskCompletion(todayKey, taskKey)}
                          className={`inline-flex items-center gap-1.5 h-9 px-3 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                            isDone
                              ? 'bg-[#359F91] text-white'
                              : 'bg-[#F4F1F8] text-[#76628C] hover:bg-[#76628C]/15'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          {renderSlotLabel(slot)} {isDone ? 'done' : 'mark done'}
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEditModal(product)}
                      aria-label={`Edit ${product.name}`}
                      className="h-9 px-3 rounded-xl text-xs font-medium text-[#5C5C66] hover:text-[#111111] hover:bg-[#F8F7FA] inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>

                    {confirmDeleteId === product.id ? (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            deleteRoutineProduct(product.id);
                            setConfirmDeleteId(null);
                          }}
                          className="h-9 px-2.5 rounded-xl bg-[#E96369] text-white text-xs font-semibold cursor-pointer"
                        >
                          Confirm
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-9 px-2 rounded-xl text-xs text-[#5C5C66] cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(product.id)}
                        aria-label={`Remove ${product.name}`}
                        className="h-9 w-9 rounded-xl flex items-center justify-center text-[#5C5C66] hover:text-[#E96369] hover:bg-[#FDF0F1] transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Add / Edit Product Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="routine-modal-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-black/10 max-h-[90vh] flex flex-col overflow-hidden pb-safe"
            >
              <div className="sm:hidden pt-2.5 pb-1 flex justify-center" aria-hidden="true">
                <span className="w-10 h-1.5 rounded-full bg-black/15" />
              </div>
              <div className="px-5 sm:px-6 py-3 sm:py-4 border-b border-black/[0.06] flex items-center justify-between">
                <h2 id="routine-modal-title" className="text-lg font-bold text-[#111111]">
                  {editingId ? 'Edit routine product' : 'Add product to routine'}
                </h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close modal"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C5C66] hover:bg-[#F8F7FA] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSave} className="p-6 overflow-y-auto space-y-5">
                {!editingId && (
                  <div className="space-y-1.5">
                    <label
                      htmlFor="quick-fill-catalog"
                      className="block text-xs font-mono-editorial text-[#5C5C66]"
                    >
                      Quick-select a Be Bodywise product (optional)
                    </label>
                    <select
                      id="quick-fill-catalog"
                      defaultValue=""
                      onChange={(e) => {
                        if (e.target.value) applyCatalogTemplate(e.target.value);
                      }}
                      className="w-full h-11 px-3.5 rounded-xl border border-black/15 bg-[#F8F7FA] text-sm"
                    >
                      <option value="">Choose from catalog or type manually below…</option>
                      {PRODUCT_CATALOG.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.name} ({item.category})
                        </option>
                      ))}
                    </select>
                  </div>
                )}

                <div className="space-y-1.5">
                  <label htmlFor="prod-name" className="block text-sm font-medium text-[#111111]">
                    Product name
                  </label>
                  <input
                    id="prod-name"
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="e.g. Biotin Hair Gummies – 60 Gummies"
                    className="w-full h-11 px-3.5 rounded-xl border border-black/15 text-sm"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="prod-cat" className="block text-sm font-medium text-[#111111]">
                      Category
                    </label>
                    <select
                      id="prod-cat"
                      value={form.category}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, category: e.target.value as WellnessGoal }))
                      }
                      className="w-full h-11 px-3 rounded-xl border border-black/15 bg-white text-sm"
                    >
                      <option value="Hair care">Hair care</option>
                      <option value="Skin care">Skin care</option>
                      <option value="Body care">Body care</option>
                      <option value="Supplements">Supplements</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label htmlFor="prod-freq" className="block text-sm font-medium text-[#111111]">
                      Usage frequency
                    </label>
                    <select
                      id="prod-freq"
                      value={form.frequency}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, frequency: e.target.value as UsageFrequency }))
                      }
                      className="w-full h-11 px-3 rounded-xl border border-black/15 bg-white text-sm"
                    >
                      {FREQUENCIES.map((freq) => (
                        <option key={freq} value={freq}>
                          {freq}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Routine time slots */}
                <div className="space-y-2">
                  <span className="block text-sm font-medium text-[#111111]">
                    Assign to routine
                  </span>
                  <div className="grid grid-cols-3 gap-2.5">
                    {(
                      [
                        { id: 'morning' as TimeOfDay, label: 'Morning', icon: Sun },
                        { id: 'afternoon' as TimeOfDay, label: 'Afternoon', icon: Sunset },
                        { id: 'evening' as TimeOfDay, label: 'Evening', icon: Moon }
                      ] as const
                    ).map((s) => {
                      const active = form.timeSlots.includes(s.id);
                      const Icon = s.icon;
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => toggleFormSlot(s.id)}
                          aria-pressed={active}
                          className={`h-11 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                            active
                              ? 'border-[#359F91] bg-[#EDF7F5] text-[#111111] font-semibold'
                              : 'border-black/12 bg-white text-[#5C5C66] hover:border-[#76628C]/40'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          {s.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Usage instructions */}
                <div className="space-y-1.5">
                  <label htmlFor="prod-instr" className="block text-sm font-medium text-[#111111]">
                    Usage instructions (your packaging note)
                  </label>
                  <textarea
                    id="prod-instr"
                    rows={3}
                    value={form.usageInstructions}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, usageInstructions: e.target.value }))
                    }
                    placeholder="Write the usage steps from your product label or your personal reminder..."
                    className="w-full p-3.5 rounded-xl border border-black/15 text-sm resize-none"
                  />
                </div>

                {/* Reminder preference & Start date */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label htmlFor="prod-start" className="block text-sm font-medium text-[#111111]">
                      Start date
                    </label>
                    <input
                      id="prod-start"
                      type="date"
                      value={form.startDate}
                      onChange={(e) => setForm((f) => ({ ...f, startDate: e.target.value }))}
                      className="w-full h-11 px-3 rounded-xl border border-black/15 text-sm font-mono-editorial"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label htmlFor="prod-rem" className="text-sm font-medium text-[#111111] flex items-center gap-1.5">
                        <Bell className="w-3.5 h-3.5 text-[#F39A2F]" />
                        Reminder
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setForm((f) => ({ ...f, reminderEnabled: !f.reminderEnabled }))
                        }
                        className={`text-xs font-semibold cursor-pointer ${
                          form.reminderEnabled ? 'text-[#359F91]' : 'text-[#5C5C66]'
                        }`}
                      >
                        {form.reminderEnabled ? 'On' : 'Off'}
                      </button>
                    </div>
                    <input
                      id="prod-rem"
                      type="time"
                      disabled={!form.reminderEnabled}
                      value={form.reminderTime}
                      onChange={(e) => setForm((f) => ({ ...f, reminderTime: e.target.value }))}
                      className="w-full h-11 px-3 rounded-xl border border-black/15 text-sm font-mono-editorial disabled:opacity-45"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="h-11 px-5 rounded-xl text-sm font-medium text-[#5C5C66] hover:text-[#111111] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-11 px-6 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-sm font-semibold transition-colors cursor-pointer"
                  >
                    {editingId ? 'Save changes' : 'Add to routine'}
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
