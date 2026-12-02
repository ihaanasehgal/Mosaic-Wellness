import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Check,
  ExternalLink,
  Moon,
  Plus,
  Search,
  ShieldAlert,
  Sun,
  Sunset,
  X
} from 'lucide-react';
import { PRODUCT_CATALOG } from '../data/catalog';
import { useApp } from '../context/AppContext';
import { CatalogProduct, TimeOfDay, WellnessGoal } from '../types';
import { getTodayKey } from '../utils/dateUtils';
import { BodiMascot } from '../components/BodiMascot';
import { ProductVisual } from '../components/ProductVisual';

type CategoryFilter = 'All' | WellnessGoal;

const CATEGORIES: CategoryFilter[] = [
  'All',
  'Hair care',
  'Skin care',
  'Body care',
  'Supplements'
];

const CATEGORY_THEME: Record<WellnessGoal, { accent: string; softBg: string }> = {
  'Hair care': { accent: '#76628C', softBg: '#F4F1F8' },
  'Skin care': { accent: '#359F91', softBg: '#EDF7F5' },
  'Body care': { accent: '#6299BA', softBg: '#EFF5F9' },
  Supplements: { accent: '#F39A2F', softBg: '#FEF6EB' }
};

export const ProductGuideView: React.FC = () => {
  const { state, addRoutineProduct, updateProductSlots, setActiveTab } = useApp();

  const [category, setCategory] = useState<CategoryFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeDetail, setActiveDetail] = useState<CatalogProduct | null>(null);

  const ownedCatalogIds = useMemo(
    () => new Set(state.routineProducts.map((p) => p.catalogId).filter(Boolean)),
    [state.routineProducts]
  );

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return PRODUCT_CATALOG.filter((item) => {
      const matchesCat = category === 'All' || item.category === category;
      const matchesQuery =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.shortDescription.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [category, searchQuery]);

  const handleQuickAdd = (item: CatalogProduct) => {
    const defaultSlot = item.defaultSlots[0] || 'morning';
    const reminderTime =
      defaultSlot === 'morning'
        ? state.reminders.morningTime
        : defaultSlot === 'afternoon'
        ? state.reminders.afternoonTime
        : state.reminders.eveningTime;

    addRoutineProduct({
      catalogId: item.id,
      name: item.name,
      category: item.category,
      timeSlots: [...item.defaultSlots],
      frequency: 'Daily',
      usageInstructions: item.usageGuidance,
      reminderEnabled: true,
      reminderTime,
      startDate: getTodayKey(),
      visualType: item.visualType,
      imageUrl: item.imageUrl,
      officialUrl: item.officialUrl
    });
  };

  const toggleOwnedProductSlot = (productId: string, currentSlots: TimeOfDay[], slot: TimeOfDay) => {
    const exists = currentSlots.includes(slot);
    const next = exists ? currentSlots.filter((s) => s !== slot) : [...currentSlots, slot];
    updateProductSlots(productId, next);
  };

  return (
    <div className="space-y-9">
      {/* Bold Header */}
      <header className="flex flex-col md:flex-row md:items-center justify-between gap-5">
        <div className="flex items-center gap-4">
          <div className="rounded-3xl bg-[#6299BA] p-2 shadow-[0_12px_26px_-10px_rgba(98,153,186,0.6)] shrink-0">
            <div className="rounded-2xl bg-white p-1">
              <BodiMascot expression="action_bottle" size="sm" className="sm:w-20 sm:h-20" />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-mono-editorial uppercase tracking-[0.16em] text-[#6299BA] font-bold">
              Be Bodywise Library
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight mt-0.5">
              Product <span className="text-[#76628C]">Guide</span>
            </h1>
            <p className="text-sm sm:text-base font-medium text-[#5C5C66] mt-0.5">
              Browse product overviews, general precautions, and organise what you already own.
            </p>
          </div>
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-72 shrink-0">
          <Search className="w-4 h-4 text-[#76628C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products…"
            aria-label="Search Be Bodywise products"
            className="w-full h-12 pl-10 pr-4 rounded-2xl border-2 border-black/12 bg-white text-sm font-medium placeholder:text-[#5C5C66]/60 focus:border-[#76628C] transition-colors"
          />
        </div>
      </header>

      {/* Bold Solid-Color Category filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div
          className="flex items-center gap-1.5 p-1.5 rounded-2xl bg-[#F4F1F8] border-2 border-black/[0.06] overflow-x-auto no-scrollbar max-w-full"
          role="tablist"
          aria-label="Filter products by category"
        >
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            const tabColor = cat === 'All' ? '#111111' : CATEGORY_THEME[cat].accent;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat)}
                style={active ? { backgroundColor: tabColor } : undefined}
                className={`min-h-[40px] px-4 rounded-xl text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'text-white shadow-sm'
                    : 'text-[#5C5C66] hover:text-[#111111] hover:bg-white/70'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <span className="text-xs font-mono-editorial font-semibold text-[#5C5C66] tabular-nums">
          Showing {filteredCatalog.length} of {PRODUCT_CATALOG.length} products
        </span>
      </div>

      {/* Product Grid */}
      {filteredCatalog.length === 0 ? (
        <div className="bw-card rounded-3xl p-10 text-center space-y-3">
          <div className="flex justify-center">
            <BodiMascot expression="curious" size="sm" />
          </div>
          <p className="text-base font-semibold text-[#111111]">No matching products found</p>
          <p className="text-sm text-[#5C5C66]">
            Try clearing your search or switching categories. You can also add custom products in My Routine.
          </p>
          <button
            type="button"
            onClick={() => {
              setCategory('All');
              setSearchQuery('');
            }}
            className="text-xs font-semibold text-[#76628C] hover:underline cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredCatalog.map((item) => {
            const isOwned = ownedCatalogIds.has(item.id);
            const theme = CATEGORY_THEME[item.category];
            return (
              <article
                key={item.id}
                className="bw-card bw-card-interactive rounded-3xl p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-4">
                  <div className="rounded-2xl p-1" style={{ backgroundColor: theme.softBg }}>
                    <ProductVisual
                      type={item.visualType}
                      imageUrl={item.imageUrl}
                      alt={item.name}
                      size="lg"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <p
                      className="text-xs font-mono-editorial font-semibold"
                      style={{ color: theme.accent }}
                    >
                      {item.category}
                    </p>
                    <h2 className="text-base font-bold text-[#111111] leading-snug">
                      {item.name}
                    </h2>
                    <p className="text-sm text-[#5C5C66] leading-relaxed">
                      {item.shortDescription}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-black/[0.06] flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveDetail(item)}
                    className="h-10 px-3.5 rounded-xl border border-black/12 hover:bg-[#F8F7FA] text-xs font-semibold text-[#111111] transition-colors whitespace-nowrap cursor-pointer"
                  >
                    Guide & precautions
                  </button>

                  {isOwned ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#359F91] whitespace-nowrap">
                      <Check className="w-4 h-4" />
                      In routine
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleQuickAdd(item)}
                      className="h-10 px-3.5 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      Add to routine
                    </button>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* BUILD YOUR ROUTINE ORGANISER */}
      <section className="bw-card rounded-3xl p-5 sm:p-7 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono-editorial text-[#359F91]">Routine Organiser</p>
            <h2 className="text-xl font-bold text-[#111111] mt-0.5">Build your routine</h2>
            <p className="text-sm text-[#5C5C66] mt-0.5">
              Organise the products you already own into Morning, Afternoon, or Evening based on the directions on each pack.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setActiveTab('routine')}
            className="text-xs font-semibold text-[#76628C] hover:underline whitespace-nowrap self-start sm:self-auto cursor-pointer"
          >
            Edit full instructions →
          </button>
        </div>

        {state.routineProducts.length === 0 ? (
          <div className="rounded-2xl bg-[#F8F7FA] p-6 text-center space-y-2">
            <p className="text-sm font-medium text-[#111111]">
              Add products from the guide above to start organising your routine slots.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-black/[0.06] border border-black/[0.07] rounded-2xl overflow-hidden bg-white">
            {state.routineProducts.map((product) => (
              <div
                key={product.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <ProductVisual
                    type={product.visualType}
                    imageUrl={product.imageUrl}
                    alt={product.name}
                    size="sm"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#111111] truncate">{product.name}</p>
                    <p className="text-xs font-mono-editorial text-[#5C5C66]">
                      {product.category} · {product.frequency}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-3 sm:flex items-center gap-2 shrink-0 w-full sm:w-auto">
                  {(
                    [
                      { slot: 'morning' as TimeOfDay, label: 'Morning', icon: Sun },
                      { slot: 'afternoon' as TimeOfDay, label: 'Afternoon', icon: Sunset },
                      { slot: 'evening' as TimeOfDay, label: 'Evening', icon: Moon }
                    ] as const
                  ).map(({ slot, label, icon: Icon }) => {
                    const active = product.timeSlots.includes(slot);
                    return (
                      <button
                        key={slot}
                        type="button"
                        aria-pressed={active}
                        onClick={() =>
                          toggleOwnedProductSlot(product.id, product.timeSlots, slot)
                        }
                        className={`min-h-[42px] sm:min-h-[36px] px-2.5 sm:px-3 rounded-xl text-xs font-medium inline-flex items-center justify-center gap-1.5 border transition-colors whitespace-nowrap cursor-pointer ${
                          active
                            ? 'bg-[#359F91] text-white border-[#359F91]'
                            : 'bg-[#F8F7FA] text-[#5C5C66] border-transparent hover:border-black/15'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5 shrink-0" />
                        {label}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        )}

        <p className="text-xs text-[#5C5C66] leading-relaxed">
          Note: This organiser helps you schedule products you already own for consistency. It does not assess ingredient compatibility or replace medical or dermatological advice.
        </p>
      </section>

      {/* Product Detail Modal */}
      <AnimatePresence>
        {activeDetail && (
          <div
            className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="guide-detail-title"
          >
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setActiveDetail(null)}
              className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            />

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.2 }}
              className="relative z-10 w-full sm:max-w-lg bg-white rounded-t-3xl sm:rounded-3xl shadow-2xl border border-black/10 max-h-[90vh] flex flex-col overflow-hidden pb-safe"
            >
              <div className="sm:hidden pt-2.5 pb-1 flex justify-center" aria-hidden="true">
                <span className="w-10 h-1.5 rounded-full bg-black/15" />
              </div>
              <div className="px-5 sm:px-6 py-3 sm:py-4 border-b border-black/[0.06] flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs font-mono-editorial text-[#5C5C66]">
                    {activeDetail.category}
                  </p>
                  <h2 id="guide-detail-title" className="text-lg font-bold text-[#111111]">
                    {activeDetail.name}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveDetail(null)}
                  aria-label="Close product details"
                  className="w-10 h-10 rounded-xl flex items-center justify-center text-[#5C5C66] hover:bg-[#F8F7FA] cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5">
                <ProductVisual
                  type={activeDetail.visualType}
                  imageUrl={activeDetail.imageUrl}
                  alt={activeDetail.name}
                  size="lg"
                />

                <p className="text-sm text-[#111111]/85 leading-relaxed">
                  {activeDetail.shortDescription}
                </p>

                <div className="rounded-2xl bg-[#F8F7FA] p-4 space-y-1.5">
                  <p className="text-xs font-mono-editorial text-[#76628C] font-semibold">
                    Usage instructions
                  </p>
                  <p className="text-sm text-[#111111]/85 leading-relaxed">
                    {activeDetail.usageGuidance}
                  </p>
                </div>

                <div className="rounded-2xl bg-[#FDF0F1]/70 border border-[#E96369]/20 p-4 space-y-2">
                  <p className="text-xs font-mono-editorial text-[#B8323A] font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4" />
                    General precautions
                  </p>
                  <ul className="text-xs text-[#111111]/85 space-y-1.5 list-disc pl-4 leading-relaxed">
                    {activeDetail.precautions.map((item, idx) => (
                      <li key={idx}>{item}</li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                  <a
                    href={activeDetail.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#76628C] hover:underline"
                  >
                    Official Be Bodywise page
                    <ExternalLink className="w-4 h-4" />
                  </a>

                  {ownedCatalogIds.has(activeDetail.id) ? (
                    <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#359F91]">
                      <Check className="w-4 h-4" />
                      Already in your routine
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        handleQuickAdd(activeDetail);
                        setActiveDetail(null);
                      }}
                      className="h-11 px-5 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-sm font-semibold inline-flex items-center gap-2 transition-colors cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Add to my routine
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
