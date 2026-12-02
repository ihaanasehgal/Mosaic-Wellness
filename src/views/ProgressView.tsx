import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BarChart3,
  BookOpen,
  Camera,
  Check,
  Flame,
  Info,
  Lock,
  MessageCircleHeart,
  Plus,
  Sparkles,
  Trash2,
  X
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import {
  calculateCurrentStreak,
  calculateWeeklyConsistency,
  formatDisplayDate,
  formatShortDay,
  getDayCompletionStats,
  getLastNDays,
  getRoutineTasks,
  getTodayKey
} from '../utils/dateUtils';
import { BodiMascot } from '../components/BodiMascot';
import { ProductVisual } from '../components/ProductVisual';
import { ExperienceJournalSection } from '../components/ExperienceJournalSection';

type ProgressSubTab = 'rhythm' | 'journal' | 'photos';

async function compressImageToDataUrl(file: File, maxDimension = 960): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file'));
      img.onload = () => {
        const scale = Math.min(1, maxDimension / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  });
}

const PROGRESS_TABS: {
  id: ProgressSubTab;
  label: string;
  icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
  accent: string;
  softBg: string;
}[] = [
  { id: 'rhythm', label: 'Rhythm', icon: BarChart3, accent: '#359F91', softBg: '#EDF7F5' },
  { id: 'journal', label: 'Journal', icon: BookOpen, accent: '#76628C', softBg: '#F4F1F8' },
  { id: 'photos', label: 'Photos', icon: Camera, accent: '#6299BA', softBg: '#EFF5F9' }
];

export const ProgressView: React.FC = () => {
  const {
    state,
    openCheckIn,
    toggleTaskCompletion,
    addPhotoEntry,
    deletePhotoEntry,
    showToast,
    bodiCelebration
  } = useApp();

  const todayKey = getTodayKey();
  const last14Days = useMemo(() => getLastNDays(14), []);
  const [activeSubTab, setActiveSubTab] = useState<ProgressSubTab>('rhythm');
  const [selectedDay, setSelectedDay] = useState<string>(todayKey);
  const [bodiTapCount, setBodiTapCount] = useState(0);

  // Photo journal state
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [showPhotoComposer, setShowPhotoComposer] = useState(false);
  const [photoDate, setPhotoDate] = useState(todayKey);
  const [photoProduct, setPhotoProduct] = useState(state.routineProducts[0]?.name || 'Overall routine');
  const [photoNote, setPhotoNote] = useState('');
  const [lightboxPhoto, setLightboxPhoto] = useState<{
    dataUrl: string;
    date: string;
    note: string;
    productName?: string;
  } | null>(null);

  const streakInfo = useMemo(
    () => calculateCurrentStreak(state.routineProducts, state.completionLog),
    [state.routineProducts, state.completionLog]
  );
  const weeklyStats = useMemo(
    () => calculateWeeklyConsistency(state.routineProducts, state.completionLog),
    [state.routineProducts, state.completionLog]
  );
  const allTasks = useMemo(() => getRoutineTasks(state.routineProducts), [state.routineProducts]);
  const totalLoggedAllTime = useMemo(
    () => Object.values(state.completionLog).reduce((acc, arr) => acc + arr.length, 0),
    [state.completionLog]
  );

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      showToast('Please select an image file (JPG, PNG, or WebP).', 'error');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      addPhotoEntry({
        date: photoDate || todayKey,
        productName: photoProduct,
        note: photoNote.trim(),
        dataUrl: compressed
      });
      setPhotoNote('');
      setShowPhotoComposer(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      showToast('Could not process that image. Please try another photo.', 'error');
    }
  };

  const selectedDayCompleted = state.completionLog[selectedDay] || [];
  const selectedDayStats = useMemo(
    () => getDayCompletionStats(selectedDay, state.routineProducts, state.completionLog),
    [selectedDay, state.routineProducts, state.completionLog]
  );

  // Weekly consistency circular gauge math
  const ringRadius = 34;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - weeklyStats.percentage / 100);

  const bodiHeadline =
    streakInfo.currentStreak >= 7
      ? '7-day habit glow!'
      : streakInfo.currentStreak >= 3
      ? `${streakInfo.currentStreak}-day rhythm!`
      : streakInfo.currentStreak > 0
      ? 'Nice momentum!'
      : 'Fresh start today!';

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Bold Compact Header */}
      <header className="flex items-center justify-between gap-3">
        <div>
          <p className="text-[11px] font-mono-editorial uppercase tracking-[0.16em] text-[#359F91] font-bold">
            Be Bodywise Companion
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight">
            My <span className="text-[#76628C]">Progress</span>
          </h1>
        </div>

        <button
          type="button"
          onClick={openCheckIn}
          className="inline-flex items-center justify-center gap-1.5 h-11 px-5 rounded-2xl bg-[#76628C] hover:bg-[#5B4771] active:scale-[0.98] text-white text-xs sm:text-sm font-extrabold transition-all whitespace-nowrap shrink-0 shadow-[0_10px_22px_-10px_rgba(118,98,140,0.6)] cursor-pointer"
        >
          <MessageCircleHeart className="w-4 h-4" />
          Check-In
        </button>
      </header>

      {/* BOLD TEAL STATEMENT HERO: Bodi + White Consistency Ring + 3 Solid Color Tiles */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#359F91] via-[#2D8D80] to-[#237469] text-white p-5 sm:p-6 shadow-[0_18px_40px_-16px_rgba(53,159,145,0.58)]">
        <div
          className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, #F39A2F 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          {/* Interactive Bodi + Weekly Ring */}
          <div className="flex items-center gap-4">
            <motion.button
              type="button"
              onClick={() => setBodiTapCount((c) => c + 1)}
              whileHover={{ scale: 1.07 }}
              whileTap={{ scale: 0.92 }}
              aria-label="Tap Bodi to celebrate"
              className="relative rounded-3xl bg-white p-2 shadow-sm shrink-0 cursor-pointer"
            >
              <BodiMascot
                expression={
                  bodiCelebration
                    ? bodiCelebration.expression
                    : bodiTapCount % 2 === 1
                    ? 'celebrating'
                    : streakInfo.currentStreak >= 7
                    ? 'action_trophy'
                    : streakInfo.currentStreak >= 3
                    ? 'excited'
                    : 'encouraging'
                }
                motionPreset={
                  bodiCelebration
                    ? bodiCelebration.mode === 'all_done' || bodiCelebration.mode === 'slot'
                      ? 'dance'
                      : 'jump'
                    : bodiTapCount > 0
                    ? 'jump'
                    : 'idle'
                }
                celebrationKey={bodiCelebration ? bodiCelebration.id : bodiTapCount}
                showMiniConfetti={Boolean(bodiCelebration) || bodiTapCount > 0}
                size="sm"
                className="sm:w-20 sm:h-20"
              />
              <span className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-[#F39A2F] text-white border-2 border-white flex items-center justify-center shadow-xs">
                <Sparkles className="w-3 h-3" />
              </span>
            </motion.button>

            {/* Big Weekly Consistency Ring */}
            <div className="relative w-20 h-20 shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 80 80" aria-hidden="true">
                <circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.25)"
                  strokeWidth="8.5"
                />
                <motion.circle
                  cx="40"
                  cy="40"
                  r={ringRadius}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="8.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={false}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-base font-extrabold font-mono-editorial text-white tabular-nums leading-none">
                  {weeklyStats.percentage}%
                </span>
                <span className="text-[9px] font-mono-editorial text-white/80 mt-0.5">7 days</span>
              </div>
            </div>

            <div className="min-w-0">
              <p className="text-lg sm:text-xl font-extrabold text-white leading-snug">
                {bodiHeadline}
              </p>
              <p className="text-xs font-mono-editorial text-white/85 font-semibold tabular-nums mt-0.5">
                {weeklyStats.activeDays}/7 active days
              </p>
            </div>
          </div>

          {/* 3 Bold Solid Color Tiles */}
          <div className="grid grid-cols-3 gap-2.5 md:w-76 shrink-0">
            <div className="rounded-2xl bg-[#F39A2F] text-white px-3 py-2.5 text-center shadow-sm">
              <Flame className="w-4 h-4 text-white mx-auto" />
              <p className="text-xl font-extrabold tabular-nums leading-tight mt-0.5">
                {streakInfo.currentStreak}d
              </p>
              <p className="text-[10px] font-mono-editorial uppercase tracking-wider text-white/90 font-bold">
                Streak
              </p>
            </div>

            <div className="rounded-2xl bg-[#76628C] text-white px-3 py-2.5 text-center shadow-sm">
              <Check className="w-4 h-4 text-white mx-auto stroke-[3]" />
              <p className="text-xl font-extrabold tabular-nums leading-tight mt-0.5">
                {totalLoggedAllTime}
              </p>
              <p className="text-[10px] font-mono-editorial uppercase tracking-wider text-white/90 font-bold">
                Ticks
              </p>
            </div>

            <button
              type="button"
              onClick={openCheckIn}
              className="rounded-2xl bg-[#E96369] text-white px-3 py-2.5 text-center shadow-sm hover:brightness-105 active:scale-[0.97] transition-all cursor-pointer"
            >
              <MessageCircleHeart className="w-4 h-4 text-white mx-auto" />
              <p className="text-xl font-extrabold tabular-nums leading-tight mt-0.5">
                {state.checkIns.length}
              </p>
              <p className="text-[10px] font-mono-editorial uppercase tracking-wider text-white/90 font-bold">
                Check-ins
              </p>
            </button>
          </div>
        </div>
      </section>

      {/* BOLD SOLID-COLOR 3-TAB VIEW SWITCHER */}
      <nav
        aria-label="Progress sections"
        className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#F4F1F8] border-2 border-black/[0.06]"
      >
        {PROGRESS_TABS.map((tab) => {
          const active = activeSubTab === tab.id;
          const Icon = tab.icon;
          const badgeCount =
            tab.id === 'journal'
              ? state.journalEntries.length + state.checkIns.length
              : tab.id === 'photos'
              ? state.photos.length
              : null;

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id)}
              className={`relative h-12 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-extrabold transition-colors cursor-pointer ${
                active ? 'text-white' : 'text-[#5C5C66] hover:text-[#111111]'
              }`}
            >
              {active && (
                <motion.span
                  layoutId="progress-subtab-pill"
                  transition={{ type: 'spring', stiffness: 440, damping: 30 }}
                  style={{ backgroundColor: tab.accent }}
                  className="absolute inset-0 rounded-xl shadow-sm"
                  aria-hidden="true"
                />
              )}
              <Icon
                className="relative z-10 w-4 h-4 shrink-0"
                style={{ color: active ? '#FFFFFF' : tab.accent }}
              />
              <span className="relative z-10">{tab.label}</span>
              {badgeCount !== null && badgeCount > 0 && (
                <span
                  className="relative z-10 text-[10px] font-mono-editorial font-bold px-1.5 py-0.5 rounded-md tabular-nums"
                  style={{
                    backgroundColor: active ? 'rgba(255,255,255,0.24)' : 'rgba(17,17,17,0.08)',
                    color: active ? '#FFFFFF' : '#5C5C66'
                  }}
                >
                  {badgeCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      {/* ACTIVE SUB-VIEW */}
      <AnimatePresence mode="wait">
        {/* TAB 1: RHYTHM (Charts + 14-Day Visual Heatmap + Tap-to-Tick Cards) */}
        {activeSubTab === 'rhythm' && (
          <motion.div
            key="tab-rhythm"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start"
          >
            {/* Left: Visual Bar Chart + 14-Day Calendar */}
            <section className="lg:col-span-7 bw-card rounded-3xl p-4 sm:p-6 space-y-5">
              {/* 7-Day Animated Bar Chart */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold text-[#111111]">This Week</h2>
                  <div className="flex items-center gap-3 text-[11px] font-mono-editorial text-[#5C5C66]">
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#359F91]" /> Full
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <span className="w-2 h-2 rounded-full bg-[#F39A2F]" /> Partial
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-7 gap-2 items-end h-32 pt-2 px-1">
                  {last14Days.slice(-7).map((dateKey) => {
                    const { weekday } = formatShortDay(dateKey);
                    const stats = getDayCompletionStats(
                      dateKey,
                      state.routineProducts,
                      state.completionLog
                    );
                    const isSelected = dateKey === selectedDay;
                    const barColor =
                      stats.status === 'complete'
                        ? '#359F91'
                        : stats.status === 'partial'
                        ? '#F39A2F'
                        : '#E5E1EC';

                    return (
                      <motion.button
                        key={dateKey}
                        type="button"
                        whileTap={{ scale: 0.94 }}
                        onClick={() => setSelectedDay(dateKey)}
                        className="h-full flex flex-col items-center justify-end gap-1.5 cursor-pointer group"
                      >
                        <span
                          className={`text-[10px] font-mono-editorial font-semibold tabular-nums ${
                            stats.status === 'complete'
                              ? 'text-[#359F91]'
                              : stats.status === 'partial'
                              ? 'text-[#C97614]'
                              : 'text-[#5C5C66]/65'
                          }`}
                        >
                          {stats.percentage}%
                        </span>
                        <div
                          className={`w-full max-w-[38px] h-20 rounded-2xl bg-[#F8F7FA] p-1 flex items-end overflow-hidden transition-all ${
                            isSelected ? 'ring-2 ring-[#76628C] ring-offset-1' : 'group-hover:bg-[#F4F1F8]'
                          }`}
                        >
                          <motion.div
                            initial={false}
                            animate={{ height: `${Math.max(14, stats.percentage)}%` }}
                            transition={{ type: 'spring', stiffness: 320, damping: 26 }}
                            className="w-full rounded-xl flex items-start justify-center pt-1"
                            style={{ backgroundColor: barColor }}
                          >
                            {stats.status === 'complete' && (
                              <Check className="w-3 h-3 text-white stroke-[3]" />
                            )}
                          </motion.div>
                        </div>
                        <span
                          className={`text-[11px] font-mono-editorial ${
                            isSelected ? 'text-[#76628C] font-bold' : 'text-[#5C5C66]'
                          }`}
                        >
                          {weekday.slice(0, 2)}
                        </span>
                      </motion.button>
                    );
                  })}
                </div>
              </div>

              {/* 14-Day Visual Tile Grid */}
              <div className="pt-4 border-t border-black/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-mono-editorial text-[#5C5C66]">Last 14 days</h3>
                  <span className="text-xs font-mono-editorial font-semibold text-[#76628C]">
                    {formatDisplayDate(selectedDay)}
                  </span>
                </div>

                <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
                  {last14Days.map((dateKey) => {
                    const { dayNum } = formatShortDay(dateKey);
                    const stats = getDayCompletionStats(
                      dateKey,
                      state.routineProducts,
                      state.completionLog
                    );
                    const isSelected = dateKey === selectedDay;

                    let tileStyle = 'bg-[#F8F7FA] text-[#5C5C66] border-transparent';
                    if (stats.status === 'complete') {
                      tileStyle = 'bg-[#359F91] text-white border-[#359F91] shadow-xs';
                    } else if (stats.status === 'partial') {
                      tileStyle = 'bg-[#FEF6EB] text-[#B8680F] border-[#F39A2F]/45';
                    }

                    return (
                      <motion.button
                        key={dateKey}
                        type="button"
                        whileTap={{ scale: 0.93 }}
                        onClick={() => setSelectedDay(dateKey)}
                        aria-label={`${formatDisplayDate(dateKey)}: ${stats.completedCount} of ${stats.totalCount}`}
                        className={`h-12 rounded-2xl border flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${tileStyle} ${
                          isSelected ? 'ring-2 ring-[#76628C] ring-offset-2' : ''
                        }`}
                      >
                        <span className="text-xs font-bold font-mono-editorial tabular-nums">
                          {dayNum}
                        </span>
                        {stats.status === 'complete' ? (
                          <Check className="w-3 h-3 stroke-[3]" />
                        ) : stats.status === 'partial' ? (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#F39A2F]" />
                        ) : (
                          <span className="w-1 h-1 rounded-full bg-black/15" />
                        )}
                      </motion.button>
                    );
                  })}
                </div>
              </div>
            </section>

            {/* Right: Selected Day Tap-to-Tick Deck */}
            <section className="lg:col-span-5 bw-card rounded-3xl p-4 sm:p-6 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] font-mono-editorial text-[#359F91] font-semibold">
                    {selectedDay === todayKey ? 'Today' : formatDisplayDate(selectedDay)}
                  </p>
                  <h2 className="text-base font-bold text-[#111111]">Tap to tick</h2>
                </div>
                <span className="text-sm font-bold font-mono-editorial text-[#76628C] tabular-nums">
                  {selectedDayStats.completedCount}/{selectedDayStats.totalCount}
                </span>
              </div>

              {allTasks.length === 0 ? (
                <div className="py-8 text-center">
                  <BodiMascot expression="action_calendar" size="sm" className="mx-auto" />
                  <p className="text-xs text-[#5C5C66] mt-2">Add products in My Routine first.</p>
                </div>
              ) : (
                <div className="space-y-2">
                  {allTasks.map((task) => {
                    const done = selectedDayCompleted.includes(task.taskKey);
                    const slotColor =
                      task.timeSlot === 'morning'
                        ? '#F39A2F'
                        : task.timeSlot === 'afternoon'
                        ? '#E96369'
                        : '#6299BA';

                    return (
                      <motion.button
                        key={task.taskKey}
                        type="button"
                        whileTap={{ scale: 0.98 }}
                        onClick={() => toggleTaskCompletion(selectedDay, task.taskKey)}
                        className={`w-full text-left p-2.5 rounded-2xl border transition-all flex items-center gap-3 cursor-pointer ${
                          done
                            ? 'bg-[#EDF7F5]/80 border-[#359F91]/45'
                            : 'bg-white border-black/[0.08] hover:border-[#76628C]/35'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-colors ${
                            done
                              ? 'bg-[#359F91] text-white'
                              : 'border-2 border-black/15 bg-white text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5 stroke-[3]" />
                        </span>

                        <ProductVisual
                          type={task.product.visualType}
                          imageUrl={task.product.imageUrl}
                          alt={task.product.name}
                          size="sm"
                        />

                        <div className="min-w-0 flex-1">
                          <p
                            className={`text-xs sm:text-sm font-semibold truncate ${
                              done ? 'line-through text-[#5C5C66]' : 'text-[#111111]'
                            }`}
                          >
                            {task.product.name.split('–')[0].trim()}
                          </p>
                          <span
                            className="text-[11px] font-mono-editorial capitalize"
                            style={{ color: slotColor }}
                          >
                            {task.timeSlot}
                          </span>
                        </div>
                      </motion.button>
                    );
                  })}
                </div>
              )}
            </section>
          </motion.div>
        )}

        {/* TAB 2: JOURNAL & STORY FEED */}
        {activeSubTab === 'journal' && (
          <motion.div
            key="tab-journal"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
          >
            <ExperienceJournalSection />
          </motion.div>
        )}

        {/* TAB 3: PRIVATE PHOTO GALLERY */}
        {activeSubTab === 'photos' && (
          <motion.section
            key="tab-photos"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.16 }}
            className="bw-card rounded-3xl p-4 sm:p-6 space-y-5"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base font-bold text-[#111111]">Snapshots</h2>
                <span className="inline-flex items-center gap-1 text-[11px] font-mono-editorial text-[#359F91]">
                  <Lock className="w-3 h-3" />
                  Private on device
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowPhotoComposer((v) => !v)}
                className="h-9 px-3.5 rounded-xl bg-[#76628C] hover:bg-[#614F75] active:scale-[0.98] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                {showPhotoComposer ? 'Close' : 'Add photo'}
              </button>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handlePhotoUpload}
              className="hidden"
              id="photo-upload-input"
            />

            <AnimatePresence initial={false}>
              {showPhotoComposer && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="overflow-hidden"
                >
                  <div className="rounded-2xl bg-[#EFF5F9]/75 border border-[#6299BA]/25 p-4 grid grid-cols-1 sm:grid-cols-12 gap-3 items-center">
                    <input
                      type="date"
                      value={photoDate}
                      onChange={(e) => setPhotoDate(e.target.value)}
                      aria-label="Photo date"
                      className="sm:col-span-3 h-10 px-3 rounded-xl border border-black/12 bg-white text-xs font-mono-editorial"
                    />
                    <select
                      value={photoProduct}
                      onChange={(e) => setPhotoProduct(e.target.value)}
                      aria-label="Photo product"
                      className="sm:col-span-3 h-10 px-3 rounded-xl border border-black/12 bg-white text-xs"
                    >
                      <option value="Overall routine">Overall routine</option>
                      {state.routineProducts.map((p) => (
                        <option key={p.id} value={p.name}>
                          {p.name.split('–')[0].trim()}
                        </option>
                      ))}
                    </select>
                    <input
                      type="text"
                      value={photoNote}
                      onChange={(e) => setPhotoNote(e.target.value)}
                      placeholder="Short caption (optional)"
                      aria-label="Photo caption"
                      className="sm:col-span-4 h-10 px-3 rounded-xl border border-black/12 bg-white text-xs"
                    />
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="sm:col-span-2 h-10 px-3 rounded-xl bg-[#359F91] hover:bg-[#2B8579] text-white text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      Choose
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3.5">
              {/* Friendly visual upload tile right inside the grid */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="aspect-square rounded-2xl border-2 border-dashed border-[#6299BA]/40 bg-[#EFF5F9]/45 hover:bg-[#EFF5F9] flex flex-col items-center justify-center gap-2 text-[#3F7394] transition-colors cursor-pointer"
              >
                <span className="w-11 h-11 rounded-2xl bg-white shadow-xs flex items-center justify-center">
                  <Camera className="w-5 h-5 text-[#6299BA]" />
                </span>
                <span className="text-xs font-semibold">Add snapshot</span>
              </button>

              {state.photos.map((photo) => (
                <figure
                  key={photo.id}
                  className="group relative rounded-2xl overflow-hidden border border-black/[0.08] bg-white"
                >
                  <button
                    type="button"
                    onClick={() => setLightboxPhoto(photo)}
                    className="block w-full aspect-square overflow-hidden bg-[#F8F7FA] cursor-pointer"
                  >
                    <img
                      src={photo.dataUrl}
                      alt={`Snapshot ${formatDisplayDate(photo.date)}`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform"
                    />
                  </button>
                  <figcaption className="p-2 flex items-center justify-between gap-1.5">
                    <div className="min-w-0">
                      <p className="text-[11px] font-mono-editorial font-semibold text-[#111111]">
                        {formatDisplayDate(photo.date)}
                      </p>
                      {photo.note && (
                        <p className="text-[11px] text-[#5C5C66] truncate">{photo.note}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => deletePhotoEntry(photo.id)}
                      aria-label="Remove photo"
                      className="p-1 text-[#5C5C66] hover:text-[#E96369] rounded-lg cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </figcaption>
                </figure>
              ))}
            </div>
          </motion.section>
        )}
      </AnimatePresence>

      {/* Subtle, concise 1-line honest note */}
      <p className="text-[11px] text-[#5C5C66] flex items-center justify-center gap-1.5 pt-1 text-center">
        <Info className="w-3.5 h-3.5 text-[#6299BA] shrink-0" />
        Tracks routine consistency & personal notes — individual results vary.
      </p>

      {/* Lightbox for full-size photo view */}
      {lightboxPhoto && (
        <div
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setLightboxPhoto(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="bg-white rounded-3xl overflow-hidden max-w-xl w-full shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-black/[0.06] flex items-center justify-between">
              <div className="text-xs font-mono-editorial text-[#5C5C66]">
                {formatDisplayDate(lightboxPhoto.date)}
              </div>
              <button
                type="button"
                onClick={() => setLightboxPhoto(null)}
                aria-label="Close photo preview"
                className="p-1.5 rounded-lg hover:bg-[#F8F7FA] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={lightboxPhoto.dataUrl}
              alt="Full-size progress snapshot"
              className="w-full max-h-[65vh] object-contain bg-[#F8F7FA]"
            />
            {lightboxPhoto.note && (
              <p className="px-5 py-3.5 text-sm text-[#111111]">{lightboxPhoto.note}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
