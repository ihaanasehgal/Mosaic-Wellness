import React, { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Bell,
  Calendar,
  Check,
  Flame,
  MessageCircleHeart,
  Moon,
  Plus,
  Sparkles,
  Sun,
  Sunset,
  TrendingUp
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { BodiExpression, TimeOfDay } from '../types';
import {
  calculateCurrentStreak,
  calculateWeeklyConsistency,
  formatDisplayDate,
  formatShortDay,
  formatTime12h,
  getDayCompletionStats,
  getLastNDays,
  getRoutineTasks,
  getTimeGreeting,
  getTodayKey
} from '../utils/dateUtils';
import { getDashboardBodiState } from '../utils/bodiDialogue';
import { BodiMascot } from '../components/BodiMascot';
import { ProductVisual } from '../components/ProductVisual';
import { TimeSlotUpsell } from '../components/TimeSlotUpsell';

const SLOT_META: Record<
  TimeOfDay,
  {
    label: string;
    icon: React.ComponentType<{ className?: string; style?: React.CSSProperties }>;
    accent: string;
    softBg: string;
  }
> = {
  morning: { label: 'Morning', icon: Sun, accent: '#F39A2F', softBg: '#FEF6EB' },
  afternoon: { label: 'Afternoon', icon: Sunset, accent: '#E96369', softBg: '#FDF0F1' },
  evening: { label: 'Evening', icon: Moon, accent: '#6299BA', softBg: '#EFF5F9' }
};

const BODI_TAP_CHEERS: { expression: BodiExpression; headline: string; message: string }[] = [
  {
    expression: 'excited',
    headline: 'High five!',
    message: 'Look at you showing up for yourself! Small daily wins build big habits.'
  },
  {
    expression: 'encouraging',
    headline: 'Quick wellness nudge',
    message: 'Take a deep breath and grab a sip of water — your routine is cheering you on.'
  },
  {
    expression: 'celebrating',
    headline: 'You’ve got rhythm',
    message: 'Consistency over perfection, always. Every single check-off counts!'
  },
  {
    expression: 'happy',
    headline: 'Always in your corner',
    message: 'Tap any step below when you’re ready — I’ll keep track of your streak.'
  }
];

export const HomeView: React.FC = () => {
  const { state, toggleTaskCompletion, openCheckIn, setActiveTab, bodiCelebration } = useApp();
  const todayKey = getTodayKey();
  const [selectedDateKey, setSelectedDateKey] = useState<string>(todayKey);
  const [bodiTapIndex, setBodiTapIndex] = useState<number | null>(null);
  const [bodiTapPulse, setBodiTapPulse] = useState<number>(0);
  const [justCheckedKey, setJustCheckedKey] = useState<string | null>(null);

  const isViewingToday = selectedDateKey === todayKey;
  const tasks = useMemo(() => getRoutineTasks(state.routineProducts), [state.routineProducts]);
  const todayStats = useMemo(
    () => getDayCompletionStats(todayKey, state.routineProducts, state.completionLog),
    [todayKey, state.routineProducts, state.completionLog]
  );
  const selectedStats = useMemo(
    () => getDayCompletionStats(selectedDateKey, state.routineProducts, state.completionLog),
    [selectedDateKey, state.routineProducts, state.completionLog]
  );
  const streakInfo = useMemo(
    () => calculateCurrentStreak(state.routineProducts, state.completionLog),
    [state.routineProducts, state.completionLog]
  );
  const weeklyStats = useMemo(
    () => calculateWeeklyConsistency(state.routineProducts, state.completionLog),
    [state.routineProducts, state.completionLog]
  );

  const defaultBodiState = useMemo(
    () =>
      getDashboardBodiState({
        todayCompleted: todayStats.completedCount,
        todayTotal: todayStats.totalCount,
        currentStreak: streakInfo.currentStreak,
        missedYesterday: streakInfo.missedYesterday,
        userName: state.profile.name
      }),
    [todayStats, streakInfo, state.profile.name]
  );

  const activeBodiState = bodiCelebration
    ? {
        expression: bodiCelebration.expression,
        headline: bodiCelebration.headline,
        message: bodiCelebration.message
      }
    : bodiTapIndex !== null
    ? BODI_TAP_CHEERS[bodiTapIndex % BODI_TAP_CHEERS.length]
    : defaultBodiState;

  const heroCelebrationKey = bodiCelebration ? bodiCelebration.id : bodiTapPulse;
  const heroMotionPreset = bodiCelebration
    ? bodiCelebration.mode === 'all_done' || bodiCelebration.mode === 'slot'
      ? 'dance'
      : 'jump'
    : bodiTapPulse > 0 && bodiTapIndex !== null
    ? 'jump'
    : 'idle';

  const handleTapBodi = () => {
    setBodiTapIndex((prev) => (prev === null ? 0 : prev + 1));
    setBodiTapPulse((n) => n + 1);
  };

  const handleToggleTask = (dateKey: string, taskKey: string, wasChecked: boolean) => {
    toggleTaskCompletion(dateKey, taskKey);
    setBodiTapIndex(null);
    if (!wasChecked) {
      setJustCheckedKey(taskKey);
      window.setTimeout(() => setJustCheckedKey((curr) => (curr === taskKey ? null : curr)), 750);
    }
  };

  const last7Days = useMemo(() => getLastNDays(7), []);
  const last7Stats = useMemo(
    () =>
      last7Days.map((key) => ({
        key,
        ...getDayCompletionStats(key, state.routineProducts, state.completionLog)
      })),
    [last7Days, state.routineProducts, state.completionLog]
  );

  const completedKeysForSelected = state.completionLog[selectedDateKey] || [];

  const groupedTasks = useMemo(() => {
    const groups: { slot: TimeOfDay; items: typeof tasks }[] = [];
    (['morning', 'afternoon', 'evening'] as TimeOfDay[]).forEach((slot) => {
      const items = tasks.filter((t) => t.timeSlot === slot);
      if (items.length > 0) groups.push({ slot, items });
    });
    return groups;
  }, [tasks]);

  const openSlotToRecommend = useMemo<TimeOfDay | null>(() => {
    const hour = new Date().getHours();
    const currentSlot: TimeOfDay = hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening';
    const slotOrder: TimeOfDay[] = [
      currentSlot,
      ...(['morning', 'afternoon', 'evening'] as TimeOfDay[]).filter((s) => s !== currentSlot)
    ];
    for (const slot of slotOrder) {
      if (!tasks.some((t) => t.timeSlot === slot)) {
        return slot;
      }
    }
    return null;
  }, [tasks]);

  const upcomingReminders = useMemo(() => {
    const list: { slot: TimeOfDay; label: string; time: string; count: number; accent: string }[] = [];
    const slotConfigs: { slot: TimeOfDay; enabled: boolean; time: string; label: string; accent: string }[] = [
      {
        slot: 'morning',
        enabled: state.reminders.morningEnabled,
        time: state.reminders.morningTime,
        label: 'Morning routine',
        accent: '#F39A2F'
      },
      {
        slot: 'afternoon',
        enabled: state.reminders.afternoonEnabled,
        time: state.reminders.afternoonTime,
        label: 'Afternoon routine',
        accent: '#E96369'
      },
      {
        slot: 'evening',
        enabled: state.reminders.eveningEnabled,
        time: state.reminders.eveningTime,
        label: 'Evening routine',
        accent: '#6299BA'
      }
    ];
    for (const s of slotConfigs) {
      const count = tasks.filter((t) => t.timeSlot === s.slot).length;
      if (s.enabled && count > 0) {
        list.push({ slot: s.slot, label: s.label, time: s.time, count, accent: s.accent });
      }
    }
    return list;
  }, [state.reminders, tasks]);

  const greeting = getTimeGreeting();
  const displayName = state.profile.name || 'Friend';
  const latestCheckIn = state.checkIns[0];

  // Progress ring math
  const ringRadius = 30;
  const ringCircumference = 2 * Math.PI * ringRadius;
  const ringOffset = ringCircumference * (1 - todayStats.percentage / 100);

  return (
    <div className="space-y-5 sm:space-y-7">
      {/* Bold Header Greeting */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-3.5 sm:gap-4">
        <div>
          <p className="text-xs font-mono-editorial uppercase tracking-[0.14em] text-[#359F91] font-bold">
            Be Bodywise Companion · {formatDisplayDate(todayKey)}
          </p>
          <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight mt-1">
            {greeting}, <span className="text-[#76628C]">{displayName}!</span>
          </h1>
          <p className="text-sm sm:text-base font-medium text-[#5C5C66] mt-0.5">
            Your products. Your routine. Your progress.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setActiveTab('routine')}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-6 rounded-2xl bg-[#76628C] hover:bg-[#5B4771] active:scale-[0.98] text-white text-sm font-extrabold transition-all whitespace-nowrap shrink-0 shadow-[0_10px_24px_-10px_rgba(118,98,140,0.65)] cursor-pointer"
        >
          <Plus className="w-4 h-4 stroke-[2.75]" />
          Manage routine
        </button>
      </header>

      {/* BOLD PURPLE STATEMENT HERO: Interactive Bodi & Live Progress Ring */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#76628C] via-[#6B5682] to-[#56426B] text-white p-5 sm:p-7 shadow-[0_18px_40px_-16px_rgba(118,98,140,0.58)]">
        {/* Subtle decorative brand orbs inside hero */}
        <div
          className="pointer-events-none absolute -top-14 -right-14 w-48 h-48 rounded-full opacity-25"
          style={{ background: 'radial-gradient(circle, #359F91 0%, transparent 70%)' }}
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-16 left-1/3 w-44 h-44 rounded-full opacity-20"
          style={{ background: 'radial-gradient(circle, #F39A2F 0%, transparent 70%)' }}
          aria-hidden="true"
        />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center gap-5 sm:gap-6">
          {/* Interactive tap-to-cheer Bodi */}
          <div className="flex items-center gap-4 sm:gap-5 flex-1">
            <motion.button
              type="button"
              onClick={handleTapBodi}
              whileHover={{ scale: 1.07, rotate: -2 }}
              whileTap={{ scale: 0.92, rotate: 4 }}
              title="Tap Bodi for a quick cheer!"
              aria-label="Tap Bodi for an encouraging message"
              className="relative bg-white rounded-3xl p-2.5 sm:p-3 shrink-0 shadow-[0_10px_24px_-8px_rgba(17,17,17,0.3)] cursor-pointer group"
            >
              <BodiMascot
                expression={activeBodiState.expression}
                size="sm"
                motionPreset={heroMotionPreset}
                celebrationKey={heroCelebrationKey}
                showMiniConfetti={Boolean(bodiCelebration) || bodiTapPulse > 0}
                className="sm:w-24 sm:h-24"
              />
              <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-full bg-[#F39A2F] text-white flex items-center justify-center shadow-sm border-2 border-white group-hover:scale-110 transition-transform">
                <Sparkles className="w-3.5 h-3.5" />
              </span>
            </motion.button>

            <div className="space-y-1.5 min-w-0">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs font-mono-editorial">
                <span className="text-[#F39A2F] font-bold uppercase tracking-wider">
                  Bodi · {activeBodiState.headline}
                </span>
                <span className="text-white/70">· Tap to cheer</span>
              </div>
              <AnimatePresence mode="wait">
                <motion.p
                  key={activeBodiState.message}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -4 }}
                  transition={{ duration: 0.16 }}
                  className="text-base sm:text-xl font-extrabold text-white leading-snug"
                >
                  “{activeBodiState.message}”
                </motion.p>
              </AnimatePresence>
            </div>
          </div>

          {/* Crisp High-Contrast Daily Progress Ring + Bar */}
          <div className="md:w-80 shrink-0 flex items-center gap-4 pt-4 md:pt-0 border-t md:border-t-0 md:border-l border-white/20 md:pl-6">
            <div className="relative w-[76px] h-[76px] shrink-0 flex items-center justify-center">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 72 72" aria-hidden="true">
                <circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill="none"
                  stroke="rgba(255,255,255,0.22)"
                  strokeWidth="7.5"
                />
                <motion.circle
                  cx="36"
                  cy="36"
                  r={ringRadius}
                  fill="none"
                  stroke={todayStats.percentage === 100 ? '#359F91' : '#F39A2F'}
                  strokeWidth="7.5"
                  strokeLinecap="round"
                  strokeDasharray={ringCircumference}
                  initial={false}
                  animate={{ strokeDashoffset: ringOffset }}
                  transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                />
              </svg>
              <span className="absolute text-sm font-extrabold font-mono-editorial text-white tabular-nums">
                {todayStats.percentage}%
              </span>
            </div>

            <div className="flex-1 min-w-0 space-y-2">
              <div className="flex items-baseline justify-between gap-2">
                <span className="text-xs font-mono-editorial text-white/80 uppercase tracking-wider">
                  Today
                </span>
                <span className="text-base font-extrabold text-white font-mono-editorial tabular-nums">
                  {todayStats.completedCount}/{todayStats.totalCount}
                </span>
              </div>
              <div
                className="h-3 w-full rounded-full bg-white/20 overflow-hidden"
                role="progressbar"
                aria-valuenow={todayStats.percentage}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label="Daily routine progress"
              >
                <motion.div
                  initial={false}
                  animate={{ width: `${todayStats.percentage}%` }}
                  transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                  className="h-full rounded-full"
                  style={{
                    background:
                      todayStats.percentage === 100
                        ? '#359F91'
                        : 'linear-gradient(90deg, #F39A2F 0%, #359F91 100%)'
                  }}
                />
              </div>
              <p className="text-xs font-semibold text-white/90 truncate">
                {todayStats.totalCount === 0
                  ? 'Add a product to begin'
                  : todayStats.percentage === 100
                  ? 'All done for today!'
                  : `${todayStats.totalCount - todayStats.completedCount} steps left today`}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* BOLD SOLID-COLOUR 3-COLUMN BRAND KPI BLOCKS */}
      <section className="grid grid-cols-3 gap-2.5 sm:gap-4" aria-label="Key consistency metrics">
        {/* Streak — Bold Solid Orange */}
        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          className="text-left rounded-2xl bg-[#F39A2F] text-white p-3.5 sm:p-5 flex items-center justify-between gap-2 sm:gap-4 shadow-[0_12px_26px_-12px_rgba(243,154,47,0.7)] bw-card-interactive cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-mono-editorial uppercase tracking-wider text-white/90 font-bold truncate">
              Streak
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums mt-0.5 leading-none">
              {streakInfo.currentStreak}
              <span className="text-sm sm:text-base font-bold text-white/90 ml-0.5">d</span>
            </p>
            <p className="text-[11px] sm:text-xs text-white/90 font-semibold mt-1 truncate">
              Best <span className="tabular-nums font-extrabold">{streakInfo.longestStreak}d</span>
            </p>
          </div>
          <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-white/20 text-white items-center justify-center shrink-0">
            <Flame className="w-6 h-6" />
          </div>
        </button>

        {/* 7-day consistency — Bold Solid Teal + Crisp White Sparkline */}
        <button
          type="button"
          onClick={() => setActiveTab('progress')}
          className="text-left rounded-2xl bg-[#359F91] text-white p-3.5 sm:p-5 flex items-center justify-between gap-2 sm:gap-4 shadow-[0_12px_26px_-12px_rgba(53,159,145,0.68)] bw-card-interactive cursor-pointer"
        >
          <div className="min-w-0 flex-1">
            <p className="text-[11px] sm:text-xs font-mono-editorial uppercase tracking-wider text-white/90 font-bold truncate">
              7-day rate
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums mt-0.5 leading-none">
              {weeklyStats.percentage}%
            </p>
            {/* Mini live 7-day sparkline bars */}
            <div className="mt-2 flex items-end gap-1 h-4" aria-hidden="true">
              {last7Stats.map((d) => (
                <span
                  key={d.key}
                  className="flex-1 rounded-full transition-all duration-300"
                  style={{
                    height: `${Math.max(24, d.percentage)}%`,
                    backgroundColor:
                      d.status === 'complete'
                        ? '#FFFFFF'
                        : d.status === 'partial'
                        ? '#F39A2F'
                        : 'rgba(255,255,255,0.28)'
                  }}
                />
              ))}
            </div>
          </div>
          <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-white/20 text-white items-center justify-center shrink-0">
            <TrendingUp className="w-6 h-6" />
          </div>
        </button>

        {/* Weekly activities — Bold Solid Blue */}
        <button
          type="button"
          onClick={() => setActiveTab('routine')}
          className="text-left rounded-2xl bg-[#6299BA] text-white p-3.5 sm:p-5 flex items-center justify-between gap-2 sm:gap-4 shadow-[0_12px_26px_-12px_rgba(98,153,186,0.68)] bw-card-interactive cursor-pointer"
        >
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-mono-editorial uppercase tracking-wider text-white/90 font-bold truncate">
              This week
            </p>
            <p className="text-2xl sm:text-3xl font-extrabold text-white tabular-nums mt-0.5 leading-none">
              {weeklyStats.totalCompletedActivities}
            </p>
            <p className="text-[11px] sm:text-xs text-white/90 font-semibold mt-1 truncate">
              <span className="tabular-nums font-extrabold">{state.routineProducts.length}</span>{' '}
              products
            </p>
          </div>
          <div className="hidden sm:flex w-12 h-12 rounded-2xl bg-white/20 text-white items-center justify-center shrink-0">
            <Calendar className="w-6 h-6" />
          </div>
        </button>
      </section>

      {/* Main 2-Column Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Today's Routine */}
        <section className="lg:col-span-7 bw-card rounded-3xl p-4 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#111111]">
                {isViewingToday
                  ? "Today's routine"
                  : `Routine · ${formatDisplayDate(selectedDateKey)}`}
              </h2>
              <p className="text-xs font-mono-editorial text-[#5C5C66] mt-0.5 tabular-nums">
                {selectedStats.completedCount} of {selectedStats.totalCount} completed
              </p>
            </div>

            {!isViewingToday && (
              <button
                type="button"
                onClick={() => setSelectedDateKey(todayKey)}
                className="text-xs font-semibold text-[#76628C] hover:underline cursor-pointer"
              >
                Back to today
              </button>
            )}
          </div>

          {groupedTasks.length === 0 ? (
            <div className="py-10 text-center space-y-4">
              <div className="flex justify-center">
                <BodiMascot expression="action_calendar" size="md" />
              </div>
              <div className="space-y-1 max-w-sm mx-auto">
                <p className="text-base font-semibold text-[#111111]">No routine steps yet</p>
                <p className="text-sm text-[#5C5C66]">
                  Add the Be Bodywise products you’re using to start ticking off your daily habit.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('routine')}
                className="inline-flex items-center gap-2 h-11 px-5 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-sm font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Add your first product
              </button>
              {openSlotToRecommend && (
                <div className="text-left pt-2">
                  <TimeSlotUpsell slot={openSlotToRecommend} variant="compact" />
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {groupedTasks.map(({ slot, items }) => {
                const meta = SLOT_META[slot];
                const SlotIcon = meta.icon;
                const slotCompleted = items.filter((item) =>
                  completedKeysForSelected.includes(item.taskKey)
                ).length;
                const slotAllDone = slotCompleted === items.length && items.length > 0;

                return (
                  <div key={slot} className="space-y-2.5">
                    {/* Bold Colour-Coded Time of Day Header */}
                    <div
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-2xl border"
                      style={{ backgroundColor: meta.softBg, borderColor: `${meta.accent}35` }}
                    >
                      <div className="flex items-center gap-2.5">
                        <span
                          className="w-7 h-7 rounded-xl flex items-center justify-center text-white shadow-xs"
                          style={{ backgroundColor: meta.accent }}
                        >
                          <SlotIcon className="w-4 h-4" />
                        </span>
                        <h3 className="text-sm font-extrabold text-[#111111]">{meta.label}</h3>
                      </div>
                      <span
                        className="text-xs font-mono-editorial font-bold tabular-nums"
                        style={{ color: slotAllDone ? '#359F91' : meta.accent }}
                      >
                        {slotAllDone ? 'Complete ✓' : `${slotCompleted}/${items.length} done`}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {items.map((item) => {
                        const checked = completedKeysForSelected.includes(item.taskKey);
                        const popped = justCheckedKey === item.taskKey;
                        return (
                          <motion.button
                            key={item.taskKey}
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            whileTap={{ scale: 0.985 }}
                            onClick={() =>
                              handleToggleTask(selectedDateKey, item.taskKey, checked)
                            }
                            className={`relative w-full text-left min-h-[64px] p-3.5 rounded-2xl border transition-all flex items-center gap-3.5 cursor-pointer ${
                              checked
                                ? 'bg-[#EDF7F5]/80 border-[#359F91]/45'
                                : 'bg-white border-black/[0.08] hover:border-[#76628C]/40 hover:bg-[#F8F7FA]/75'
                            }`}
                          >
                            {/* Tactile spring checkbox + inline brand confetti burst */}
                            <div className="relative shrink-0 flex items-center justify-center">
                              <motion.span
                                animate={popped ? { scale: [1, 1.32, 0.94, 1], rotate: [0, -8, 6, 0] } : { scale: 1 }}
                                transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
                                className={`w-6 h-6 rounded-lg flex items-center justify-center transition-colors ${
                                  checked
                                    ? 'bg-[#359F91] text-white shadow-xs'
                                    : 'border-2 border-black/20 bg-white text-transparent'
                                }`}
                              >
                                <Check className="w-4 h-4 stroke-[2.75]" />
                              </motion.span>
                              <AnimatePresence>
                                {popped && (
                                  <span
                                    className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-visible"
                                    aria-hidden="true"
                                  >
                                    {[
                                      { x: -18, y: -16, color: '#359F91' },
                                      { x: 0, y: -22, color: '#F39A2F' },
                                      { x: 18, y: -15, color: '#E96369' },
                                      { x: -20, y: 8, color: '#76628C' },
                                      { x: 20, y: 10, color: '#6299BA' },
                                      { x: 2, y: 20, color: '#F39A2F' }
                                    ].map((spark, sIdx) => (
                                      <motion.span
                                        key={sIdx}
                                        initial={{ opacity: 0, scale: 0.3, x: 0, y: 0 }}
                                        animate={{
                                          opacity: [0, 1, 0],
                                          scale: [0.4, 1.15, 0.3],
                                          x: spark.x,
                                          y: spark.y
                                        }}
                                        exit={{ opacity: 0 }}
                                        transition={{ duration: 0.52, ease: [0.16, 1, 0.3, 1] }}
                                        className="absolute w-1.5 h-1.5 rounded-full"
                                        style={{ backgroundColor: spark.color }}
                                      />
                                    ))}
                                  </span>
                                )}
                              </AnimatePresence>
                            </div>

                            <ProductVisual
                              type={item.product.visualType}
                              imageUrl={item.product.imageUrl}
                              alt={item.product.name}
                              size="sm"
                            />

                            <div className="flex-1 min-w-0">
                              <p
                                className={`text-sm sm:text-base font-semibold truncate transition-colors ${
                                  checked ? 'line-through text-[#5C5C66]' : 'text-[#111111]'
                                }`}
                              >
                                {item.product.name}
                              </p>
                              <p className="text-xs text-[#5C5C66] truncate mt-0.5">
                                {item.product.usageInstructions || item.product.category}
                              </p>
                            </div>

                            <span
                              className={`hidden sm:inline text-xs font-mono-editorial shrink-0 ${
                                checked ? 'text-[#359F91] font-semibold' : 'text-[#5C5C66]'
                              }`}
                            >
                              {checked ? 'Done!' : item.product.frequency}
                            </span>

                            {/* Celebratory +1 float when ticked */}
                            <AnimatePresence>
                              {popped && (
                                <motion.span
                                  initial={{ opacity: 0, y: 6, scale: 0.8 }}
                                  animate={{ opacity: 1, y: -14, scale: 1 }}
                                  exit={{ opacity: 0, y: -24 }}
                                  transition={{ duration: 0.45 }}
                                  className="pointer-events-none absolute right-4 top-2 text-xs font-mono-editorial font-bold text-[#359F91]"
                                >
                                  +1 Nice!
                                </motion.span>
                              )}
                            </AnimatePresence>
                          </motion.button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}

              {/* Tailored Be Bodywise suggestions when a time-of-day slot is empty */}
              {isViewingToday && openSlotToRecommend && (
                <TimeSlotUpsell slot={openSlotToRecommend} variant="compact" />
              )}
            </div>
          )}
        </section>

        {/* Right Column: Weekly Calendar + Vibrant Check-In Prompt + Reminders */}
        <div className="lg:col-span-5 space-y-5 sm:space-y-6">
          {/* Interactive Weekly Calendar */}
          <section className="bw-card rounded-3xl p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-bold text-[#111111]">This week</h2>
                <p className="text-xs text-[#5C5C66]">Tap any day to view or update logs</p>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('progress')}
                className="text-xs font-semibold text-[#76628C] hover:underline whitespace-nowrap cursor-pointer"
              >
                Full tracker →
              </button>
            </div>

            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {last7Days.map((dateKey) => {
                const { weekday, dayNum } = formatShortDay(dateKey);
                const stats = getDayCompletionStats(
                  dateKey,
                  state.routineProducts,
                  state.completionLog
                );
                const isSelected = dateKey === selectedDateKey;
                const isToday = dateKey === todayKey;

                let indicatorClass = 'bg-black/[0.06] text-[#5C5C66]';
                if (stats.status === 'complete') {
                  indicatorClass = 'bg-[#359F91] text-white shadow-xs';
                } else if (stats.status === 'partial') {
                  indicatorClass = 'bg-[#FEF6EB] text-[#B66A12] border border-[#F39A2F]/60';
                }

                return (
                  <motion.button
                    key={dateKey}
                    type="button"
                    whileTap={{ scale: 0.94 }}
                    onClick={() => setSelectedDateKey(dateKey)}
                    aria-label={`${formatDisplayDate(dateKey)}: ${stats.completedCount} of ${stats.totalCount} completed`}
                    className={`flex flex-col items-center gap-1.5 py-2.5 px-1 rounded-2xl transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-[#F4F1F8] ring-2 ring-[#76628C]'
                        : 'hover:bg-[#F8F7FA]'
                    }`}
                  >
                    <span className="text-[11px] font-mono-editorial text-[#5C5C66]">
                      {weekday.slice(0, 2)}
                    </span>
                    <span
                      className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-mono-editorial font-semibold tabular-nums ${indicatorClass}`}
                    >
                      {stats.status === 'complete' ? <Check className="w-4 h-4" /> : dayNum}
                    </span>
                    <span className="text-[10px] font-mono-editorial font-semibold text-[#76628C] h-3">
                      {isToday ? 'Today' : ''}
                    </span>
                  </motion.button>
                );
              })}
            </div>

            <div className="flex items-center gap-4 pt-2 border-t border-black/[0.06] text-xs text-[#5C5C66]">
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#359F91]" /> Complete
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#F39A2F]" /> Partial
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-black/15" /> Missed
              </span>
            </div>
          </section>

          {/* BOLD CORAL STATEMENT Weekly Check-In Card */}
          <section className="rounded-3xl bg-gradient-to-br from-[#E96369] to-[#D64E54] text-white p-5 sm:p-6 space-y-4 shadow-[0_16px_34px_-14px_rgba(233,99,105,0.6)] bw-card-interactive">
            <div className="flex items-center gap-4">
              <div className="bg-white rounded-2xl p-2 shadow-sm shrink-0">
                <BodiMascot expression="curious" size="sm" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-mono-editorial uppercase tracking-wider text-white/90 font-bold">
                  30-Second Check-In
                </p>
                <p className="text-base sm:text-lg font-extrabold text-white leading-snug">
                  “Quick catch-up? How’s your routine going?”
                </p>
              </div>
            </div>
            {latestCheckIn && (
              <p className="text-xs text-white/85 font-medium">
                Last check-in: {formatDisplayDate(latestCheckIn.date)} · {latestCheckIn.consistencyAnswer}
              </p>
            )}
            <button
              type="button"
              onClick={openCheckIn}
              className="w-full h-11 rounded-2xl bg-white hover:bg-[#FEF6EB] active:scale-[0.98] text-[#111111] text-sm font-extrabold inline-flex items-center justify-center gap-2 transition-all shadow-xs cursor-pointer"
            >
              <MessageCircleHeart className="w-4 h-4 text-[#E96369]" />
              Start 30-second check-in
            </button>
          </section>

          {/* Warm Orange-Accented Upcoming Reminders */}
          <section className="rounded-3xl bg-white border border-[#F39A2F]/25 p-5 sm:p-6 space-y-4 shadow-[0_8px_24px_-16px_rgba(243,154,47,0.22)]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="w-8 h-8 rounded-xl bg-[#FEF6EB] flex items-center justify-center">
                  <Bell className="w-4 h-4 text-[#F39A2F]" />
                </span>
                <h2 className="text-base font-bold text-[#111111]">Upcoming reminders</h2>
              </div>
              <button
                type="button"
                onClick={() => setActiveTab('profile')}
                className="text-xs font-semibold text-[#76628C] hover:underline cursor-pointer"
              >
                Edit times
              </button>
            </div>

            {upcomingReminders.length === 0 ? (
              <p className="text-sm text-[#5C5C66]">
                No reminders active right now. Set gentle morning or evening nudges in Profile.
              </p>
            ) : (
              <ul className="divide-y divide-black/[0.06]">
                {upcomingReminders.map((rem) => (
                  <li
                    key={rem.slot}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">{rem.label}</p>
                      <p className="text-xs text-[#5C5C66] tabular-nums">
                        {rem.count} {rem.count === 1 ? 'activity' : 'activities'} scheduled
                      </p>
                    </div>
                    <span
                      className="text-sm font-mono-editorial font-bold tabular-nums"
                      style={{ color: rem.accent }}
                    >
                      {formatTime12h(rem.time)}
                    </span>
                  </li>
                ))}
              </ul>
            )}

            <p className="text-xs text-[#5C5C66] leading-relaxed pt-1">
              {state.reminders.browserNotificationsEnabled
                ? 'Browser alerts active while this tab remains open.'
                : 'In-app schedule active. Enable optional tab-open alerts in Profile.'}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
};
