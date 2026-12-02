import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Bell,
  Check,
  Plus,
  Sun,
  Sunset,
  Moon,
  Sparkles,
  Trash2
} from 'lucide-react';
import { PRODUCT_CATALOG, WELLNESS_GOALS } from '../data/catalog';
import {
  CatalogProduct,
  ReminderSettings,
  RoutineProduct,
  TimeOfDay,
  WellnessGoal
} from '../types';
import { useApp } from '../context/AppContext';
import { getTodayKey } from '../utils/dateUtils';
import { BodiMascot } from './BodiMascot';
import { BrandLogo } from './BrandLogo';
import { ProductVisual } from './ProductVisual';

const CORE_PRODUCTS: CatalogProduct[] = PRODUCT_CATALOG.filter((p) => p.isCoreOnboarding);

interface ManualProductDraft {
  id: string;
  name: string;
  category: WellnessGoal;
}

export const OnboardingFlow: React.FC = () => {
  const { completeOnboarding, skipOnboardingToDemo, showToast } = useApp();

  const [step, setStep] = useState<number>(1);
  const [name, setName] = useState<string>('Tanjana');
  const [goals, setGoals] = useState<WellnessGoal[]>(['Hair care', 'Supplements']);
  const [selectedCatalogIds, setSelectedCatalogIds] = useState<string[]>([
    'biotin-gummies-30',
    'hair-growth-serum-50',
    'salicylic-face-wash'
  ]);
  const [manualProducts, setManualProducts] = useState<ManualProductDraft[]>([]);
  const [customName, setCustomName] = useState('');
  const [customCategory, setCustomCategory] = useState<WellnessGoal>('Skin care');
  const [showCustomForm, setShowCustomForm] = useState(false);

  const [preferredTimes, setPreferredTimes] = useState<TimeOfDay[]>(['morning', 'evening']);
  const [reminders, setReminders] = useState<ReminderSettings>({
    morningEnabled: true,
    morningTime: '08:30',
    afternoonEnabled: false,
    afternoonTime: '14:00',
    eveningEnabled: true,
    eveningTime: '21:30',
    browserNotificationsEnabled: false
  });
  const [notifStatusText, setNotifStatusText] = useState<string>('');

  const toggleGoal = (goal: WellnessGoal) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const toggleCatalogProduct = (id: string) => {
    setSelectedCatalogIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddManualProduct = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = customName.trim();
    if (!trimmed) return;
    setManualProducts((prev) => [
      ...prev,
      { id: `custom-${Date.now()}`, name: trimmed, category: customCategory }
    ]);
    setCustomName('');
    setShowCustomForm(false);
    showToast(`Added "${trimmed}"`, 'success');
  };

  const togglePreferredTime = (slot: TimeOfDay) => {
    setPreferredTimes((prev) => {
      const next = prev.includes(slot) ? prev.filter((t) => t !== slot) : [...prev, slot];
      setReminders((r) => ({
        ...r,
        morningEnabled: next.includes('morning'),
        afternoonEnabled: next.includes('afternoon'),
        eveningEnabled: next.includes('evening')
      }));
      return next;
    });
  };

  const requestBrowserNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifStatusText('Browser notifications are not supported on this device.');
      return;
    }
    if (Notification.permission === 'granted') {
      setReminders((r) => ({ ...r, browserNotificationsEnabled: !r.browserNotificationsEnabled }));
      setNotifStatusText('Permission granted. Reminders work while this browser tab stays open.');
      return;
    }
    if (Notification.permission === 'denied') {
      setNotifStatusText('Notifications are blocked in your browser settings. You can still use in-app reminders.');
      return;
    }
    const result = await Notification.requestPermission();
    if (result === 'granted') {
      setReminders((r) => ({ ...r, browserNotificationsEnabled: true }));
      setNotifStatusText('Browser notifications enabled while this app tab is open.');
    } else {
      setReminders((r) => ({ ...r, browserNotificationsEnabled: false }));
      setNotifStatusText('No problem — your routine reminders will stay visible inside the app.');
    }
  };

  const buildSelectedRoutineProducts = (): RoutineProduct[] => {
    const today = getTodayKey();
    const activeSlots: TimeOfDay[] = preferredTimes.length > 0 ? preferredTimes : ['morning'];

    const fromCatalog: RoutineProduct[] = selectedCatalogIds
      .map((cid) => CORE_PRODUCTS.find((p) => p.id === cid))
      .filter((p): p is CatalogProduct => Boolean(p))
      .map((item) => {
        const matchedSlots = item.defaultSlots.filter((s) => activeSlots.includes(s));
        const assignedSlots = matchedSlots.length > 0 ? matchedSlots : [activeSlots[0]];
        const primarySlot = assignedSlots[0];
        const slotTime =
          primarySlot === 'morning'
            ? reminders.morningTime
            : primarySlot === 'afternoon'
            ? reminders.afternoonTime
            : reminders.eveningTime;

        return {
          id: `prod-${item.id}`,
          catalogId: item.id,
          name: item.name,
          category: item.category,
          timeSlots: assignedSlots,
          frequency: 'Daily',
          usageInstructions: item.usageGuidance,
          reminderEnabled:
            primarySlot === 'morning'
              ? reminders.morningEnabled
              : primarySlot === 'afternoon'
              ? reminders.afternoonEnabled
              : reminders.eveningEnabled,
          reminderTime: slotTime,
          startDate: today,
          visualType: item.visualType,
          imageUrl: item.imageUrl,
          officialUrl: item.officialUrl
        };
      });

    const fromManual: RoutineProduct[] = manualProducts.map((m) => {
      const slot = activeSlots[0];
      return {
        id: m.id,
        name: m.name,
        category: m.category,
        timeSlots: [slot],
        frequency: 'Daily',
        usageInstructions: 'Follow the directions printed on your product packaging.',
        reminderEnabled: true,
        reminderTime:
          slot === 'morning'
            ? reminders.morningTime
            : slot === 'afternoon'
            ? reminders.afternoonTime
            : reminders.eveningTime,
        startDate: today,
        visualType: 'custom'
      };
    });

    return [...fromCatalog, ...fromManual];
  };

  const handleFinish = () => {
    const cleanName = name.trim() || 'Tanjana';
    const finalProducts = buildSelectedRoutineProducts();
    completeOnboarding({
      profile: {
        name: cleanName,
        goals: goals.length > 0 ? goals : ['Hair care'],
        preferredTimes: preferredTimes.length > 0 ? preferredTimes : ['morning', 'evening']
      },
      products: finalProducts,
      reminders
    });
  };

  const totalSelectedProducts = selectedCatalogIds.length + manualProducts.length;

  return (
    <div className="min-h-screen bg-white flex flex-col">
      {/* Top onboarding header */}
      <header className="w-full border-b-2 border-black/[0.08] bg-white/96 backdrop-blur-sm sticky top-0 z-20">
        <div className="h-[5px] w-full bw-brand-stripe" aria-hidden="true" />
        <div className="max-w-4xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 shrink-0">
            <BrandLogo heightClass="h-6 sm:h-7" />
            <span className="text-[10px] sm:text-[11px] font-mono-editorial font-bold uppercase tracking-[0.18em] text-[#76628C] border-l-2 border-[#359F91] pl-2.5">
              Companion
            </span>
          </div>

          {/* Step progress */}
          <div className="flex items-center gap-1.5 sm:gap-2" aria-label={`Step ${step} of 5`}>
            {[1, 2, 3, 4, 5].map((num) => (
              <span
                key={num}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  num === step
                    ? 'w-5 sm:w-7 bg-[#76628C]'
                    : num < step
                    ? 'w-3 sm:w-4 bg-[#359F91]'
                    : 'w-3 sm:w-4 bg-black/10'
                }`}
              />
            ))}
            <span className="ml-1 sm:ml-2 text-[11px] sm:text-xs font-mono-editorial text-[#5C5C66] tabular-nums">
              {step}/5
            </span>
          </div>

          {step === 1 ? (
            <button
              type="button"
              onClick={skipOnboardingToDemo}
              className="text-xs sm:text-sm font-medium text-[#5C5C66] hover:text-[#76628C] transition-colors whitespace-nowrap shrink-0 min-h-[44px] flex items-center cursor-pointer"
            >
              Skip
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setStep((s) => Math.max(1, s - 1))}
              className="inline-flex items-center gap-1 text-xs sm:text-sm font-medium text-[#5C5C66] hover:text-[#111111] transition-colors whitespace-nowrap shrink-0 min-h-[44px] cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}
        </div>
      </header>

      {/* Main wizard stage */}
      <main className="flex-1 flex items-start sm:items-center justify-center px-4 sm:px-8 py-6 sm:py-12 pb-safe">
        <div className="w-full max-w-3xl">
          <AnimatePresence mode="wait">
            {/* SCREEN 1: WELCOME */}
            {step === 1 && (
              <motion.section
                key="step-1"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="grid grid-cols-1 md:grid-cols-12 gap-8 md:gap-10 items-center"
              >
                <div className="md:col-span-5 flex flex-col items-center">
                  <div className="relative bg-gradient-to-br from-[#76628C] to-[#56426B] rounded-3xl p-6 sm:p-8 w-full flex flex-col items-center shadow-[0_20px_44px_-16px_rgba(118,98,140,0.6)]">
                    <div className="bg-white rounded-3xl p-4 shadow-sm">
                      <BodiMascot expression="welcome" size="lg" />
                    </div>
                    <div className="mt-4 bg-white rounded-2xl px-4 py-3 text-center shadow-sm w-full">
                      <p className="text-[11px] font-mono-editorial font-bold uppercase tracking-wider text-[#359F91] mb-0.5">
                        Bodi says
                      </p>
                      <p className="text-sm font-bold text-[#111111] leading-snug">
                        “Hey! Let’s build a routine that works for you.”
                      </p>
                    </div>
                  </div>
                </div>

                <div className="md:col-span-7 space-y-6">
                  <div>
                    <p className="text-xs font-mono-editorial uppercase tracking-[0.15em] text-[#359F91] font-bold mb-2">
                      Be Bodywise Companion
                    </p>
                    <h1 className="text-3xl sm:text-5xl font-extrabold text-[#111111] tracking-tight leading-[1.08]">
                      Your wellness journey,{' '}
                      <span className="text-[#76628C]">made simpler.</span>
                    </h1>
                    <p className="mt-3 text-base font-medium text-[#5C5C66] leading-relaxed">
                      A little help building better routines, one day at a time.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <label
                      htmlFor="onboarding-name"
                      className="block text-sm font-bold text-[#111111]"
                    >
                      What should Bodi call you?
                    </label>
                    <input
                      id="onboarding-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Your first name"
                      className="w-full max-w-sm h-12 px-4 rounded-2xl border-2 border-black/15 bg-white text-[#111111] text-base font-semibold placeholder:text-[#5C5C66]/60 focus:border-[#76628C] transition-colors"
                    />
                  </div>

                  <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 px-7 rounded-2xl bg-[#76628C] hover:bg-[#5B4771] active:scale-[0.98] text-white font-extrabold text-sm transition-all whitespace-nowrap shrink-0 shadow-[0_12px_26px_-10px_rgba(118,98,140,0.68)] cursor-pointer"
                    >
                      Let’s get started
                      <ArrowRight className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={skipOnboardingToDemo}
                      className="w-full sm:w-auto h-12 px-5 rounded-2xl border-2 border-black/15 hover:bg-[#F4F1F8] text-sm font-bold text-[#111111] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Explore sample dashboard
                    </button>
                  </div>
                </div>
              </motion.section>
            )}

            {/* SCREEN 2: YOUR GOALS */}
            {step === 2 && (
              <motion.section
                key="step-2"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-7"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <BodiMascot expression="curious" size="md" />
                  <div>
                    <p className="text-xs font-mono-editorial text-[#5C5C66] mb-1">
                      Step 2 · Your goals
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#76628C] tracking-tight">
                      What would you like to focus on?
                    </h2>
                    <p className="mt-1.5 text-sm sm:text-base text-[#5C5C66]">
                      Select as many as fit your current routine. You can update these anytime.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {WELLNESS_GOALS.map((goal) => {
                    const selected = goals.includes(goal.id);
                    return (
                      <motion.button
                        key={goal.id}
                        type="button"
                        whileTap={{ scale: 0.985 }}
                        onClick={() => toggleGoal(goal.id)}
                        aria-pressed={selected}
                        style={{
                          borderColor: selected ? goal.accent : undefined,
                          backgroundColor: selected ? `${goal.accent}12` : '#FFFFFF'
                        }}
                        className={`text-left rounded-2xl p-5 border transition-all cursor-pointer min-h-[104px] flex items-start justify-between gap-4 bw-card-interactive ${
                          selected ? 'shadow-xs' : 'border-black/10 hover:border-[#76628C]/40'
                        }`}
                      >
                        <div className="space-y-1.5">
                          <span
                            className="inline-block w-3 h-3 rounded-full"
                            style={{ backgroundColor: goal.accent }}
                            aria-hidden="true"
                          />
                          <h3 className="text-base font-semibold text-[#111111]">{goal.title}</h3>
                          <p className="text-sm text-[#5C5C66] leading-snug">{goal.subtitle}</p>
                        </div>
                        <span
                          style={selected ? { backgroundColor: goal.accent } : undefined}
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 mt-1 transition-colors ${
                            selected
                              ? 'text-white'
                              : 'border border-black/20 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </motion.button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-mono-editorial text-[#5C5C66] tabular-nums">
                    {goals.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(3)}
                    disabled={goals.length === 0}
                    className="inline-flex items-center gap-2 h-12 px-7 rounded-xl bg-[#76628C] hover:bg-[#614F75] disabled:opacity-45 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {/* SCREEN 3: YOUR PRODUCTS */}
            {step === 3 && (
              <motion.section
                key="step-3"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <BodiMascot expression="action_bottle" size="md" />
                  <div>
                    <p className="text-xs font-mono-editorial text-[#5C5C66] mb-1">
                      Step 3 · Your products
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#76628C] tracking-tight">
                      Which products are you currently using?
                    </h2>
                    <p className="mt-1.5 text-sm sm:text-base text-[#5C5C66]">
                      Pick from your Be Bodywise shelf or add any other product manually.
                    </p>
                  </div>
                </div>

                <div className="space-y-2.5">
                  {CORE_PRODUCTS.map((product) => {
                    const selected = selectedCatalogIds.includes(product.id);
                    return (
                      <button
                        key={product.id}
                        type="button"
                        onClick={() => toggleCatalogProduct(product.id)}
                        aria-pressed={selected}
                        className={`w-full text-left rounded-2xl p-3.5 sm:p-4 border transition-all flex items-center gap-4 cursor-pointer ${
                          selected
                            ? 'bg-[#EDF7F5]/45 border-[#359F91]'
                            : 'bg-white border-black/10 hover:border-[#76628C]/40'
                        }`}
                      >
                        <ProductVisual
                          type={product.visualType}
                          imageUrl={product.imageUrl}
                          alt={product.name}
                          size="sm"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm sm:text-base font-semibold text-[#111111] truncate">
                            {product.name}
                          </p>
                          <p className="text-xs font-mono-editorial text-[#5C5C66] mt-0.5">
                            {product.category}
                          </p>
                        </div>
                        <span
                          className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                            selected
                              ? 'bg-[#359F91] text-white'
                              : 'border border-black/20 text-transparent'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                        </span>
                      </button>
                    );
                  })}

                  {/* Manually added products */}
                  {manualProducts.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-2xl p-3.5 sm:p-4 border border-[#359F91] bg-[#EDF7F5]/45 flex items-center gap-4"
                    >
                      <ProductVisual type="custom" size="sm" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm sm:text-base font-semibold text-[#111111] truncate">
                          {item.name}
                        </p>
                        <p className="text-xs font-mono-editorial text-[#5C5C66] mt-0.5">
                          {item.category} · Added manually
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setManualProducts((prev) => prev.filter((p) => p.id !== item.id))
                        }
                        aria-label={`Remove ${item.name}`}
                        className="p-2 text-[#5C5C66] hover:text-[#E96369] rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add product manually */}
                {!showCustomForm ? (
                  <button
                    type="button"
                    onClick={() => setShowCustomForm(true)}
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#76628C] hover:text-[#614F75] py-2 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add a product manually
                  </button>
                ) : (
                  <form
                    onSubmit={handleAddManualProduct}
                    className="rounded-2xl bg-[#F8F7FA] border border-black/10 p-4 space-y-3"
                  >
                    <p className="text-sm font-semibold text-[#111111]">Add your own product</p>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={customName}
                        onChange={(e) => setCustomName(e.target.value)}
                        placeholder="e.g. Rosemary Hair Oil"
                        className="sm:col-span-2 h-11 px-3.5 rounded-xl border border-black/15 bg-white text-sm"
                        required
                      />
                      <select
                        value={customCategory}
                        onChange={(e) => setCustomCategory(e.target.value as WellnessGoal)}
                        className="h-11 px-3 rounded-xl border border-black/15 bg-white text-sm"
                      >
                        <option value="Hair care">Hair care</option>
                        <option value="Skin care">Skin care</option>
                        <option value="Body care">Body care</option>
                        <option value="Supplements">Supplements</option>
                      </select>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="submit"
                        className="h-10 px-4 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white text-sm font-medium cursor-pointer"
                      >
                        Add product
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowCustomForm(false)}
                        className="h-10 px-4 rounded-xl text-sm text-[#5C5C66] hover:text-[#111111] cursor-pointer"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-mono-editorial text-[#5C5C66] tabular-nums">
                    {totalSelectedProducts} {totalSelectedProducts === 1 ? 'product' : 'products'} chosen
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(4)}
                    className="inline-flex items-center gap-2 h-12 px-7 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {/* SCREEN 4: YOUR ROUTINE */}
            {step === 4 && (
              <motion.section
                key="step-4"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.2 }}
                className="space-y-7"
              >
                <div className="flex flex-col sm:flex-row sm:items-center gap-5">
                  <BodiMascot expression="action_calendar" size="md" />
                  <div>
                    <p className="text-xs font-mono-editorial text-[#5C5C66] mb-1">
                      Step 4 · Your routine
                    </p>
                    <h2 className="text-2xl sm:text-3xl font-bold text-[#76628C] tracking-tight">
                      When do you prefer to complete your routine?
                    </h2>
                    <p className="mt-1.5 text-sm sm:text-base text-[#5C5C66]">
                      Pick your best times of day and set gentle reminders that match your rhythm.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {(
                    [
                      {
                        slot: 'morning' as TimeOfDay,
                        label: 'Morning',
                        desc: 'Start the day fresh',
                        icon: Sun,
                        accent: '#F39A2F',
                        timeKey: 'morningTime' as const
                      },
                      {
                        slot: 'afternoon' as TimeOfDay,
                        label: 'Afternoon',
                        desc: 'Midday reset or lunch',
                        icon: Sunset,
                        accent: '#E96369',
                        timeKey: 'afternoonTime' as const
                      },
                      {
                        slot: 'evening' as TimeOfDay,
                        label: 'Evening',
                        desc: 'Wind down before bed',
                        icon: Moon,
                        accent: '#6299BA',
                        timeKey: 'eveningTime' as const
                      }
                    ] as const
                  ).map((item) => {
                    const selected = preferredTimes.includes(item.slot);
                    const Icon = item.icon;
                    return (
                      <div
                        key={item.slot}
                        style={{
                          borderColor: selected ? item.accent : undefined,
                          backgroundColor: selected ? `${item.accent}10` : '#FFFFFF'
                        }}
                        className={`rounded-2xl p-5 border transition-all flex flex-col justify-between gap-4 bw-card-interactive ${
                          selected ? 'shadow-xs' : 'border-black/10'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => togglePreferredTime(item.slot)}
                          aria-pressed={selected}
                          className="text-left w-full flex items-start justify-between gap-3 cursor-pointer"
                        >
                          <div>
                            <Icon className="w-5 h-5 mb-2" style={{ color: item.accent }} />
                            <h3 className="text-base font-semibold text-[#111111]">{item.label}</h3>
                            <p className="text-xs text-[#5C5C66] mt-0.5">{item.desc}</p>
                          </div>
                          <span
                            style={selected ? { backgroundColor: item.accent } : undefined}
                            className={`w-6 h-6 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                              selected
                                ? 'text-white'
                                : 'border border-black/20 text-transparent'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5" />
                          </span>
                        </button>

                        {selected && (
                          <div className="pt-3 border-t border-black/[0.06]">
                            <label className="block text-xs font-mono-editorial text-[#5C5C66] mb-1">
                              Reminder time
                            </label>
                            <input
                              type="time"
                              value={reminders[item.timeKey]}
                              onChange={(e) =>
                                setReminders((r) => ({ ...r, [item.timeKey]: e.target.value }))
                              }
                              className="w-full h-10 px-3 rounded-xl border border-black/15 bg-[#F8F7FA] text-sm font-mono-editorial tabular-nums"
                            />
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Honest browser notification opt-in */}
                <div className="rounded-2xl bg-[#F8F7FA] border border-black/[0.07] p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex items-start gap-3">
                    <Bell className="w-5 h-5 text-[#76628C] shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm font-semibold text-[#111111]">
                        Optional browser reminders
                      </p>
                      <p className="text-xs text-[#5C5C66] mt-0.5 leading-relaxed">
                        {notifStatusText ||
                          'Browser alerts only notify while this tab is open — they cannot run in the background when your browser is closed.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={requestBrowserNotifications}
                    className="h-10 px-4 rounded-xl border border-[#76628C]/30 bg-white hover:bg-[#F4F1F8] text-xs font-semibold text-[#76628C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {reminders.browserNotificationsEnabled ? 'Enabled (In-tab)' : 'Allow browser alerts'}
                  </button>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <span className="text-xs font-mono-editorial text-[#5C5C66]">
                    You can fine-tune per-product schedules anytime
                  </span>
                  <button
                    type="button"
                    onClick={() => setStep(5)}
                    disabled={preferredTimes.length === 0}
                    className="inline-flex items-center gap-2 h-12 px-7 rounded-xl bg-[#76628C] hover:bg-[#614F75] disabled:opacity-45 text-white font-semibold text-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Continue
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}

            {/* SCREEN 5: COMPLETION */}
            {step === 5 && (
              <motion.section
                key="step-5"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.22 }}
                className="text-center max-w-xl mx-auto space-y-6"
              >
                <div className="inline-flex items-center justify-center rounded-3xl bg-[#EDF7F5] px-8 py-6">
                  <BodiMascot expression="celebrating" size="xl" />
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-mono-editorial text-[#359F91] inline-flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Routine ready for {name.trim() || 'Tanjana'}
                  </p>
                  <h2 className="text-2xl sm:text-3xl font-bold text-[#76628C] tracking-tight">
                    You’re all set! Let’s make your routine a little easier.
                  </h2>
                  <p className="text-sm sm:text-base text-[#5C5C66] leading-relaxed">
                    Bodi will keep track of your daily check-offs, weekly rhythm, and personal experience notes right in this browser.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-3 text-left">
                  <div className="rounded-2xl bg-[#F4F1F8] border border-[#76628C]/20 p-4">
                    <p className="text-xs font-mono-editorial text-[#76628C]">Focus areas</p>
                    <p className="text-xl font-bold text-[#111111] tabular-nums mt-0.5">
                      {goals.length}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#EDF7F5] border border-[#359F91]/25 p-4">
                    <p className="text-xs font-mono-editorial text-[#359F91]">Products</p>
                    <p className="text-xl font-bold text-[#111111] tabular-nums mt-0.5">
                      {totalSelectedProducts}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-[#FEF6EB] border border-[#F39A2F]/30 p-4">
                    <p className="text-xs font-mono-editorial text-[#C97614]">Time slots</p>
                    <p className="text-xl font-bold text-[#111111] tabular-nums mt-0.5">
                      {preferredTimes.length}
                    </p>
                  </div>
                </div>

                <div className="pt-2">
                  <button
                    type="button"
                    onClick={handleFinish}
                    className="inline-flex items-center justify-center gap-2 h-12 px-8 rounded-xl bg-[#76628C] hover:bg-[#614F75] text-white font-semibold text-sm transition-colors cursor-pointer"
                  >
                    Go to my dashboard
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </motion.section>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
