import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertTriangle,
  Calendar,
  Check,
  Clock,
  Plus,
  SlidersHorizontal,
  Smile,
  Sparkles,
  Trash2
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BodiExpression, ExperienceOption, WellnessGoal } from '../types';
import { formatDisplayDate, getOffsetDateKey, getTodayKey } from '../utils/dateUtils';
import { BodiMascot } from './BodiMascot';
import { ProductVisual } from './ProductVisual';

const EXPERIENCE_CARDS: {
  value: ExperienceOption;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  accent: string;
  softBg: string;
  bodiMood: BodiExpression;
  bodiLine: string;
}[] = [
  {
    value: 'Comfortable & easy to keep up',
    label: 'Easy habit',
    icon: Smile,
    accent: '#359F91',
    softBg: '#EDF7F5',
    bodiMood: 'happy',
    bodiLine: 'Effortless wins!'
  },
  {
    value: 'Enjoying the texture / experience',
    label: 'Loving it',
    icon: Sparkles,
    accent: '#76628C',
    softBg: '#F4F1F8',
    bodiMood: 'excited',
    bodiLine: 'Makes routine fun!'
  },
  {
    value: 'No noticeable change yet',
    label: 'Early days',
    icon: Clock,
    accent: '#6299BA',
    softBg: '#EFF5F9',
    bodiMood: 'encouraging',
    bodiLine: 'Consistency first.'
  },
  {
    value: 'Unsure — reviewing my routine',
    label: 'Tweaking',
    icon: SlidersHorizontal,
    accent: '#F39A2F',
    softBg: '#FEF6EB',
    bodiMood: 'curious',
    bodiLine: 'Small tweaks help!'
  }
];

const QUICK_CHIPS_BY_CATEGORY: Record<WellnessGoal | 'overall', string[]> = {
  'Hair care': ['Lightweight', 'Non-sticky', 'Comfy scalp', 'Too early'],
  'Skin care': ['Gentle rinse', 'No dryness', 'Feels fresh', 'Too early'],
  'Body care': ['Nice lather', 'Feels smooth', 'Easy shower', 'Too early'],
  Supplements: ['Yummy taste', 'Easy 1-a-day', 'With meals', 'Too early'],
  overall: ['Auto-pilot', 'Reminders helped', 'Back on track', 'Too early']
};

type TimelineFilter = 'all' | 'checkins' | 'journal';

function getShortProductName(name: string): string {
  return name.split('–')[0].trim();
}

export const ExperienceJournalSection: React.FC = () => {
  const { state, addJournalEntry, deleteJournalEntry, openCheckIn } = useApp();

  const todayKey = getTodayKey();
  const yesterdayKey = getOffsetDateKey(-1);

  const [dateMode, setDateMode] = useState<'today' | 'yesterday' | 'custom'>('today');
  const [customDate, setCustomDate] = useState(todayKey);
  const [selectedProductId, setSelectedProductId] = useState<string>(
    state.routineProducts[0]?.id || 'overall'
  );
  const [experience, setExperience] = useState<ExperienceOption>(EXPERIENCE_CARDS[0].value);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [customObservation, setCustomObservation] = useState('');
  const [justSaved, setJustSaved] = useState(false);

  const [timelineFilter, setTimelineFilter] = useState<TimelineFilter>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const activeDate =
    dateMode === 'today' ? todayKey : dateMode === 'yesterday' ? yesterdayKey : customDate;

  const selectedProduct = useMemo(
    () => state.routineProducts.find((p) => p.id === selectedProductId) || null,
    [state.routineProducts, selectedProductId]
  );

  const activeMoodCard = useMemo(
    () => EXPERIENCE_CARDS.find((c) => c.value === experience) || EXPERIENCE_CARDS[0],
    [experience]
  );

  const quickChips = useMemo(() => {
    const key: WellnessGoal | 'overall' = selectedProduct ? selectedProduct.category : 'overall';
    return QUICK_CHIPS_BY_CATEGORY[key];
  }, [selectedProduct]);

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleSaveEntry = (e: React.FormEvent) => {
    e.preventDefault();
    const productName = selectedProduct ? selectedProduct.name : 'Overall routine';
    const combinedObservation = [...selectedTags, customObservation.trim()]
      .filter(Boolean)
      .join(' · ');

    addJournalEntry({
      date: activeDate || todayKey,
      productId: selectedProduct?.id || 'overall',
      productName,
      experience,
      changesNoticed: combinedObservation || activeMoodCard.label,
      notes: ''
    });

    setSelectedTags([]);
    setCustomObservation('');
    setJustSaved(true);
    window.setTimeout(() => setJustSaved(false), 1400);
  };

  const timelineItems = useMemo(() => {
    const combined: (
      | { kind: 'checkin'; sortKey: string; data: (typeof state.checkIns)[number] }
      | { kind: 'journal'; sortKey: string; data: (typeof state.journalEntries)[number] }
    )[] = [];

    if (timelineFilter === 'all' || timelineFilter === 'checkins') {
      state.checkIns.forEach((ci) =>
        combined.push({ kind: 'checkin', sortKey: `${ci.date}-${ci.createdAt}`, data: ci })
      );
    }
    if (timelineFilter === 'all' || timelineFilter === 'journal') {
      state.journalEntries.forEach((j) =>
        combined.push({ kind: 'journal', sortKey: `${j.date}-${j.createdAt}`, data: j })
      );
    }

    return combined.sort((a, b) => (a.sortKey < b.sortKey ? 1 : -1));
  }, [state.checkIns, state.journalEntries, timelineFilter]);

  const productLookupByName = useMemo(() => {
    const map = new Map<string, (typeof state.routineProducts)[number]>();
    state.routineProducts.forEach((p) => map.set(p.name, p));
    return map;
  }, [state.routineProducts]);

  const totalCount = state.checkIns.length + state.journalEntries.length;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* LEFT: VISUAL 5-SECOND QUICK LOG */}
      <section className="lg:col-span-5 bw-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <BodiMascot expression={activeMoodCard.bodiMood} size="xs" animateFloat={false} />
            <div>
              <h2 className="text-base font-bold text-[#111111]">Quick Log</h2>
              <p className="text-[11px] font-mono-editorial text-[#76628C]">
                “{activeMoodCard.bodiLine}”
              </p>
            </div>
          </div>

          <div
            className="inline-flex items-center gap-0.5 p-1 rounded-xl bg-[#F8F7FA] border border-black/[0.06]"
            role="group"
            aria-label="Date"
          >
            <button
              type="button"
              onClick={() => setDateMode('today')}
              className={`h-7 px-2.5 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                dateMode === 'today'
                  ? 'bg-white text-[#76628C] font-semibold shadow-xs'
                  : 'text-[#5C5C66]'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => setDateMode('yesterday')}
              className={`h-7 px-2 rounded-lg text-[11px] font-medium transition-colors cursor-pointer ${
                dateMode === 'yesterday'
                  ? 'bg-white text-[#76628C] font-semibold shadow-xs'
                  : 'text-[#5C5C66]'
              }`}
            >
              Yest.
            </button>
            <button
              type="button"
              onClick={() => setDateMode('custom')}
              aria-label="Pick date"
              className={`h-7 w-7 rounded-lg inline-flex items-center justify-center transition-colors cursor-pointer ${
                dateMode === 'custom' ? 'bg-white text-[#76628C] shadow-xs' : 'text-[#5C5C66]'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <AnimatePresence initial={false}>
          {dateMode === 'custom' && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <input
                type="date"
                value={customDate}
                max={todayKey}
                onChange={(e) => setCustomDate(e.target.value)}
                aria-label="Custom journal date"
                className="w-full h-10 px-3 rounded-xl border border-black/12 bg-[#F8F7FA] text-sm font-mono-editorial"
              />
            </motion.div>
          )}
        </AnimatePresence>

        <form onSubmit={handleSaveEntry} className="space-y-4">
          {/* Visual Product Shelf */}
          <div className="flex gap-2 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1 -mx-1 px-1">
            {state.routineProducts.map((product) => {
              const active = selectedProductId === product.id;
              return (
                <motion.button
                  key={product.id}
                  type="button"
                  whileTap={{ scale: 0.96 }}
                  aria-pressed={active}
                  onClick={() => {
                    setSelectedProductId(product.id);
                    setSelectedTags([]);
                  }}
                  className={`relative snap-start shrink-0 w-20 rounded-2xl p-2 border transition-all cursor-pointer flex flex-col items-center gap-1 ${
                    active
                      ? 'bg-[#F4F1F8] border-[#76628C] ring-2 ring-[#76628C]/20'
                      : 'bg-white border-black/[0.08] hover:border-[#76628C]/35'
                  }`}
                >
                  {active && (
                    <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#359F91] text-white flex items-center justify-center">
                      <Check className="w-2.5 h-2.5 stroke-[3]" />
                    </span>
                  )}
                  <ProductVisual
                    type={product.visualType}
                    imageUrl={product.imageUrl}
                    alt={product.name}
                    size="sm"
                  />
                  <span className="text-[10px] font-semibold text-[#111111] text-center line-clamp-1 w-full">
                    {getShortProductName(product.name)}
                  </span>
                </motion.button>
              );
            })}

            <motion.button
              type="button"
              whileTap={{ scale: 0.96 }}
              aria-pressed={selectedProductId === 'overall'}
              onClick={() => {
                setSelectedProductId('overall');
                setSelectedTags([]);
              }}
              className={`relative snap-start shrink-0 w-20 rounded-2xl p-2 border transition-all cursor-pointer flex flex-col items-center gap-1 ${
                selectedProductId === 'overall'
                  ? 'bg-[#F4F1F8] border-[#76628C] ring-2 ring-[#76628C]/20'
                  : 'bg-white border-black/[0.08] hover:border-[#76628C]/35'
              }`}
            >
              {selectedProductId === 'overall' && (
                <span className="absolute top-1 right-1 w-4 h-4 rounded-full bg-[#359F91] text-white flex items-center justify-center">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </span>
              )}
              <div className="w-12 h-12 rounded-xl bg-[#EDF7F5] flex items-center justify-center">
                <BodiMascot expression="happy" size="xs" animateFloat={false} />
              </div>
              <span className="text-[10px] font-semibold text-[#111111] text-center">Overall</span>
            </motion.button>
          </div>

          {/* 4 Visual Mood Tiles (Zero extra paragraphs) */}
          <div className="grid grid-cols-2 gap-2">
            {EXPERIENCE_CARDS.map((card) => {
              const active = experience === card.value;
              const Icon = card.icon;
              return (
                <motion.button
                  key={card.value}
                  type="button"
                  whileTap={{ scale: 0.97 }}
                  aria-pressed={active}
                  onClick={() => setExperience(card.value)}
                  className={`rounded-2xl px-3 py-3 border transition-all cursor-pointer flex items-center gap-2.5 ${
                    active ? 'border-transparent' : 'bg-white border-black/[0.08] hover:border-black/20'
                  }`}
                  style={
                    active
                      ? { backgroundColor: card.softBg, boxShadow: `0 0 0 2px ${card.accent}` }
                      : undefined
                  }
                >
                  <span
                    className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
                    style={{
                      backgroundColor: active ? card.accent : card.softBg,
                      color: active ? '#FFFFFF' : card.accent
                    }}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  <span className="text-xs font-bold text-[#111111] truncate">{card.label}</span>
                </motion.button>
              );
            })}
          </div>

          {/* Tap Chips + Quick 1-liner */}
          <div className="space-y-2">
            <div className="flex flex-wrap gap-1.5">
              {quickChips.map((chip) => {
                const selected = selectedTags.includes(chip);
                return (
                  <motion.button
                    key={chip}
                    type="button"
                    whileTap={{ scale: 0.95 }}
                    aria-pressed={selected}
                    onClick={() => toggleTag(chip)}
                    className={`h-8 px-2.5 rounded-xl text-xs font-medium border transition-colors cursor-pointer inline-flex items-center gap-1 ${
                      selected
                        ? 'bg-[#359F91] text-white border-[#359F91]'
                        : 'bg-[#F8F7FA] text-[#111111]/80 border-black/[0.06] hover:border-[#76628C]/40'
                    }`}
                  >
                    {selected ? <Check className="w-3 h-3" /> : <Plus className="w-3 h-3 opacity-55" />}
                    <span>{chip}</span>
                  </motion.button>
                );
              })}
            </div>

            <input
              type="text"
              value={customObservation}
              onChange={(e) => setCustomObservation(e.target.value)}
              placeholder="Quick note (optional)…"
              aria-label="Quick note"
              className="w-full h-10 px-3.5 rounded-xl border border-black/12 bg-white text-sm placeholder:text-[#5C5C66]/60 focus:border-[#76628C] transition-colors"
            />
          </div>

          <button
            type="submit"
            className={`w-full h-11 rounded-xl text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer ${
              justSaved ? 'bg-[#359F91]' : 'bg-[#76628C] hover:bg-[#614F75]'
            }`}
          >
            {justSaved ? (
              <>
                <Check className="w-4 h-4" />
                Saved!
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Save note
              </>
            )}
          </button>
        </form>
      </section>

      {/* RIGHT: CRISP VISUAL STORY FEED */}
      <section className="lg:col-span-7 bw-card rounded-3xl p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-base font-bold text-[#111111]">Story Feed</h2>

          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-[#F8F7FA] border border-black/[0.06]">
            {(
              [
                { id: 'all' as TimelineFilter, label: 'All', count: totalCount },
                { id: 'checkins' as TimelineFilter, label: 'Check-ins', count: state.checkIns.length },
                { id: 'journal' as TimelineFilter, label: 'Notes', count: state.journalEntries.length }
              ] as const
            ).map((tab) => {
              const active = timelineFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setTimelineFilter(tab.id)}
                  className={`h-7 px-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap cursor-pointer inline-flex items-center gap-1 ${
                    active
                      ? 'bg-white text-[#76628C] font-semibold shadow-xs'
                      : 'text-[#5C5C66] hover:text-[#111111]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span className="font-mono-editorial text-[10px] opacity-70 tabular-nums">
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {timelineItems.length === 0 ? (
          <div className="py-10 text-center space-y-3">
            <div className="flex justify-center">
              <BodiMascot expression="curious" size="md" />
            </div>
            <p className="text-sm font-semibold text-[#111111]">No notes yet</p>
            <button
              type="button"
              onClick={openCheckIn}
              className="h-9 px-4 rounded-xl bg-[#F4F1F8] hover:bg-[#76628C]/15 text-[#76628C] text-xs font-semibold transition-colors cursor-pointer"
            >
              Quick Check-In
            </button>
          </div>
        ) : (
          <ol className="space-y-3">
            <AnimatePresence initial={false}>
              {timelineItems.map((item) => {
                if (item.kind === 'checkin') {
                  const ci = item.data;
                  const checkinMood: BodiExpression = ci.flaggedSafety
                    ? 'curious'
                    : ci.consistencyAnswer === "I've been consistent."
                    ? 'excited'
                    : 'encouraging';

                  return (
                    <motion.li
                      key={ci.id}
                      layout
                      initial={{ opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className="rounded-2xl bg-[#F4F1F8]/70 border border-[#76628C]/15 p-3.5 space-y-2"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white border border-black/[0.05] flex items-center justify-center shrink-0">
                          <BodiMascot expression={checkinMood} size="xs" animateFloat={false} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-mono-editorial font-semibold text-[#76628C]">
                              Check-In
                            </span>
                            <span className="text-[11px] font-mono-editorial text-[#5C5C66]">
                              {formatDisplayDate(ci.date)}
                            </span>
                          </div>
                          <p className="text-sm font-bold text-[#111111] truncate">
                            {ci.consistencyAnswer}
                          </p>
                          <p className="text-xs text-[#5C5C66] truncate">{ci.changesAnswer}</p>
                        </div>
                      </div>

                      {ci.notes && (
                        <p className="text-xs text-[#111111]/80 pl-1">“{ci.notes}”</p>
                      )}

                      {ci.flaggedSafety && (
                        <div className="rounded-xl bg-[#FDF0F1] border border-[#E96369]/25 px-3 py-2 text-[11px] text-[#B8323A] flex items-center gap-1.5">
                          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                          Review packaging or consult a professional.
                        </div>
                      )}
                    </motion.li>
                  );
                }

                const j = item.data;
                const linkedProduct =
                  state.routineProducts.find((p) => p.id === j.productId) ||
                  productLookupByName.get(j.productName);
                const moodMeta =
                  EXPERIENCE_CARDS.find((c) => c.value === j.experience) || EXPERIENCE_CARDS[0];
                const MoodIcon = moodMeta.icon;

                return (
                  <motion.li
                    key={j.id}
                    layout
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.18 }}
                    className="rounded-2xl bg-white border border-black/[0.08] p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="flex items-start gap-3 min-w-0 flex-1">
                      {linkedProduct ? (
                        <ProductVisual
                          type={linkedProduct.visualType}
                          imageUrl={linkedProduct.imageUrl}
                          alt={linkedProduct.name}
                          size="sm"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-[#EDF7F5] flex items-center justify-center shrink-0">
                          <BodiMascot expression="happy" size="xs" animateFloat={false} />
                        </div>
                      )}

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-[11px] font-mono-editorial">
                          <span
                            className="inline-flex items-center gap-1 font-semibold"
                            style={{ color: moodMeta.accent }}
                          >
                            <MoodIcon className="w-3 h-3" />
                            {moodMeta.label}
                          </span>
                          <span className="text-[#5C5C66]">· {formatDisplayDate(j.date)}</span>
                        </div>
                        <p className="text-sm font-bold text-[#111111] truncate mt-0.5">
                          {getShortProductName(j.productName)}
                        </p>
                        {j.changesNoticed && (
                          <p className="text-xs text-[#5C5C66] line-clamp-2 mt-0.5">
                            {j.changesNoticed}
                          </p>
                        )}
                      </div>
                    </div>

                    {confirmDeleteId === j.id ? (
                      <div className="inline-flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            deleteJournalEntry(j.id);
                            setConfirmDeleteId(null);
                          }}
                          className="h-7 px-2 rounded-lg bg-[#E96369] text-white text-[11px] font-semibold cursor-pointer"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="h-7 px-1.5 rounded-lg text-[11px] text-[#5C5C66] cursor-pointer"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(j.id)}
                        aria-label="Delete note"
                        className="p-1.5 text-[#5C5C66] hover:text-[#E96369] hover:bg-[#FDF0F1] rounded-lg transition-colors shrink-0 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ol>
        )}
      </section>
    </div>
  );
};
