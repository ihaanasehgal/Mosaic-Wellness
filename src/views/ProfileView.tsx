import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  Info,
  Moon,
  RotateCcw,
  Save,
  Sparkles,
  Sun,
  Sunset
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { WELLNESS_GOALS } from '../data/catalog';
import { TimeOfDay, WellnessGoal } from '../types';
import { BodiMascot } from '../components/BodiMascot';
import { ProductVisual } from '../components/ProductVisual';

export const ProfileView: React.FC = () => {
  const {
    state,
    updateProfile,
    updateReminders,
    resetDemoData,
    replayOnboarding,
    setActiveTab,
    showToast
  } = useApp();

  const [name, setName] = useState(state.profile.name);
  const [goals, setGoals] = useState<WellnessGoal[]>(state.profile.goals);
  const [preferredTimes, setPreferredTimes] = useState<TimeOfDay[]>(state.profile.preferredTimes);

  const [morningEnabled, setMorningEnabled] = useState(state.reminders.morningEnabled);
  const [morningTime, setMorningTime] = useState(state.reminders.morningTime);
  const [afternoonEnabled, setAfternoonEnabled] = useState(state.reminders.afternoonEnabled);
  const [afternoonTime, setAfternoonTime] = useState(state.reminders.afternoonTime);
  const [eveningEnabled, setEveningEnabled] = useState(state.reminders.eveningEnabled);
  const [eveningTime, setEveningTime] = useState(state.reminders.eveningTime);
  const [browserNotifs, setBrowserNotifs] = useState(state.reminders.browserNotificationsEnabled);
  const [notifFeedback, setNotifFeedback] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    setName(state.profile.name);
    setGoals(state.profile.goals);
    setPreferredTimes(state.profile.preferredTimes);
  }, [state.profile]);

  useEffect(() => {
    setMorningEnabled(state.reminders.morningEnabled);
    setMorningTime(state.reminders.morningTime);
    setAfternoonEnabled(state.reminders.afternoonEnabled);
    setAfternoonTime(state.reminders.afternoonTime);
    setEveningEnabled(state.reminders.eveningEnabled);
    setEveningTime(state.reminders.eveningTime);
    setBrowserNotifs(state.reminders.browserNotificationsEnabled);
  }, [state.reminders]);

  const toggleGoal = (goal: WellnessGoal) => {
    setGoals((prev) =>
      prev.includes(goal) ? prev.filter((g) => g !== goal) : [...prev, goal]
    );
  };

  const togglePreferredTime = (slot: TimeOfDay) => {
    setPreferredTimes((prev) =>
      prev.includes(slot) ? prev.filter((s) => s !== slot) : [...prev, slot]
    );
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      showToast('Please enter your name.', 'error');
      return;
    }
    updateProfile({
      name: trimmed,
      goals: goals.length > 0 ? goals : ['Hair care'],
      preferredTimes: preferredTimes.length > 0 ? preferredTimes : ['morning']
    });
  };

  const handleSaveReminders = (e: React.FormEvent) => {
    e.preventDefault();
    updateReminders({
      morningEnabled,
      morningTime,
      afternoonEnabled,
      afternoonTime,
      eveningEnabled,
      eveningTime,
      browserNotificationsEnabled: browserNotifs
    });
  };

  const handleRequestNotifications = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) {
      setNotifFeedback('This browser does not support desktop or web notifications.');
      return;
    }

    if (browserNotifs) {
      setBrowserNotifs(false);
      updateReminders({ browserNotificationsEnabled: false });
      setNotifFeedback('In-tab browser alerts turned off.');
      return;
    }

    if (Notification.permission === 'denied') {
      setNotifFeedback(
        'Notifications are blocked in your browser site settings. Re-enable them in your address bar to use alerts.'
      );
      return;
    }

    const permission =
      Notification.permission === 'granted'
        ? 'granted'
        : await Notification.requestPermission();

    if (permission === 'granted') {
      setBrowserNotifs(true);
      updateReminders({ browserNotificationsEnabled: true });
      setNotifFeedback('Permission granted! Reminders will notify while this browser tab stays open.');
    } else {
      setBrowserNotifs(false);
      setNotifFeedback('Permission was not granted. Your schedule remains visible inside the app.');
    }
  };

  const handleSendTestNotification = () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission === 'granted') {
      new Notification('Bodywise Companion', {
        body: `Hey ${state.profile.name || 'there'}! Bodi says your routine reminders are working.`
      });
      showToast('Test browser notification sent.', 'info');
    } else {
      showToast('Enable browser notifications first to send a test alert.', 'error');
    }
  };

  return (
    <div className="space-y-8">
      {/* Bold Header */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="bg-[#E96369] rounded-3xl p-2 shadow-[0_12px_26px_-10px_rgba(233,99,105,0.6)]">
            <div className="bg-white rounded-2xl p-1">
              <BodiMascot expression="welcome" size="sm" animateFloat={false} />
            </div>
          </div>
          <div>
            <p className="text-[11px] font-mono-editorial uppercase tracking-[0.16em] text-[#E96369] font-bold">
              Be Bodywise Companion · Local profile
            </p>
            <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111111] tracking-tight mt-0.5">
              Profile & <span className="text-[#76628C]">Settings</span>
            </h1>
          </div>
        </div>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Edit Profile & Wellness Goals */}
        <form
          onSubmit={handleSaveProfile}
          className="lg:col-span-7 bw-card rounded-3xl p-5 sm:p-6 space-y-6"
        >
          <div>
            <h2 className="text-lg font-bold text-[#111111]">Edit profile</h2>
            <p className="text-xs text-[#5C5C66] mt-0.5">
              Customise how Bodi greets you and what areas you’re focusing on.
            </p>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="profile-name" className="block text-sm font-medium text-[#111111]">
              Your name
            </label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full max-w-md h-11 px-3.5 rounded-xl border border-black/15 text-sm"
            />
          </div>

          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-[#111111]">
              Selected wellness goals
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {WELLNESS_GOALS.map((goal) => {
                const selected = goals.includes(goal.id);
                return (
                  <button
                    key={goal.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => toggleGoal(goal.id)}
                    style={{
                      borderColor: selected ? goal.accent : undefined,
                      backgroundColor: selected ? `${goal.accent}14` : '#FFFFFF'
                    }}
                    className={`min-h-[48px] px-4 py-3 rounded-xl border text-left flex items-center justify-between gap-2 transition-all active:scale-[0.985] cursor-pointer ${
                      selected
                        ? 'text-[#111111] font-semibold'
                        : 'border-black/10 text-[#5C5C66] hover:border-[#76628C]/40'
                    }`}
                  >
                    <span className="inline-flex items-center gap-2 text-sm">
                      <span
                        className="w-2.5 h-2.5 rounded-full shrink-0"
                        style={{ backgroundColor: goal.accent }}
                        aria-hidden="true"
                      />
                      {goal.title}
                    </span>
                    <span
                      style={selected ? { backgroundColor: goal.accent } : undefined}
                      className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 transition-colors ${
                        selected ? 'text-white' : 'border border-black/20 text-transparent'
                      }`}
                    >
                      <Check className="w-3 h-3" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <span className="block text-sm font-medium text-[#111111]">
              Preferred routine times
            </span>
            <div className="grid grid-cols-3 gap-2.5">
              {(
                [
                  { id: 'morning' as TimeOfDay, label: 'Morning', icon: Sun, accent: '#F39A2F', bg: '#FEF6EB' },
                  { id: 'afternoon' as TimeOfDay, label: 'Afternoon', icon: Sunset, accent: '#E96369', bg: '#FDF0F1' },
                  { id: 'evening' as TimeOfDay, label: 'Evening', icon: Moon, accent: '#6299BA', bg: '#EFF5F9' }
                ] as const
              ).map(({ id, label, icon: Icon, accent, bg }) => {
                const selected = preferredTimes.includes(id);
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => togglePreferredTime(id)}
                    style={
                      selected
                        ? { borderColor: accent, backgroundColor: bg, color: '#111111' }
                        : undefined
                    }
                    className={`h-11 rounded-xl border text-xs sm:text-sm font-medium inline-flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer ${
                      selected
                        ? 'font-semibold'
                        : 'border-black/10 bg-white text-[#5C5C66]'
                    }`}
                  >
                    <Icon className="w-4 h-4" style={{ color: selected ? accent : undefined }} />
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 sm:h-11 px-6 rounded-xl bg-[#76628C] hover:bg-[#614F75] active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
            >
              <Save className="w-4 h-4" />
              Save profile
            </button>
          </div>
        </form>

        {/* Right column: Active Products Summary + Data Controls */}
        <div className="lg:col-span-5 space-y-6">
          <section className="bw-card rounded-3xl p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#111111]">
                Products currently in use
              </h2>
              <button
                type="button"
                onClick={() => setActiveTab('routine')}
                className="text-xs font-semibold text-[#76628C] hover:underline cursor-pointer"
              >
                Manage →
              </button>
            </div>

            {state.routineProducts.length === 0 ? (
              <p className="text-sm text-[#5C5C66]">No products added yet.</p>
            ) : (
              <ul className="divide-y divide-black/[0.06]">
                {state.routineProducts.map((p) => (
                  <li key={p.id} className="py-2.5 first:pt-0 last:pb-0 flex items-center gap-3">
                    <ProductVisual
                      type={p.visualType}
                      imageUrl={p.imageUrl}
                      alt={p.name}
                      size="sm"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-semibold text-[#111111] truncate">{p.name}</p>
                      <p className="text-xs font-mono-editorial text-[#5C5C66]">
                        {p.category} · {p.timeSlots.join(', ')}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="bw-card rounded-3xl p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-[#111111]">Demo & onboarding</h2>
            <p className="text-xs text-[#5C5C66] leading-relaxed">
              Everything is stored locally in your browser via LocalStorage so your progress stays saved across refreshes.
            </p>

            <div className="flex flex-col gap-2.5">
              <button
                type="button"
                onClick={replayOnboarding}
                className="w-full h-11 px-4 rounded-xl border border-black/12 hover:bg-[#F8F7FA] text-sm font-medium text-[#111111] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4 text-[#76628C]" />
                Replay onboarding flow
              </button>

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full h-11 px-4 rounded-xl border border-[#E96369]/35 hover:bg-[#FDF0F1] text-sm font-medium text-[#B8323A] inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  Reset demo data
                </button>
              ) : (
                <div className="rounded-2xl bg-[#FDF0F1] border border-[#E96369]/30 p-3.5 space-y-2.5">
                  <p className="text-xs text-[#111111] font-medium">
                    Restore sample routine, streak history, and journal entries for Tanjana?
                  </p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        resetDemoData();
                        setConfirmReset(false);
                      }}
                      className="h-9 px-3.5 rounded-xl bg-[#E96369] text-white text-xs font-semibold cursor-pointer"
                    >
                      Yes, reset demo
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="h-9 px-3 rounded-xl text-xs font-medium text-[#5C5C66] cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </section>
        </div>
      </div>

      {/* Reminder Settings */}
      <form
        onSubmit={handleSaveReminders}
        className="bw-card rounded-3xl p-5 sm:p-6 space-y-6"
      >
        <div className="flex items-center gap-2.5">
          <Bell className="w-5 h-5 text-[#F39A2F]" />
          <div>
            <h2 className="text-lg font-bold text-[#111111]">Reminder settings</h2>
            <p className="text-xs text-[#5C5C66]">
              Configure your daily routine schedule and optional browser alerts.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            {
              label: 'Morning reminder',
              enabled: morningEnabled,
              setEnabled: setMorningEnabled,
              time: morningTime,
              setTime: setMorningTime,
              icon: Sun,
              accent: '#F39A2F',
              bg: '#FEF6EB'
            },
            {
              label: 'Afternoon reminder',
              enabled: afternoonEnabled,
              setEnabled: setAfternoonEnabled,
              time: afternoonTime,
              setTime: setAfternoonTime,
              icon: Sunset,
              accent: '#E96369',
              bg: '#FDF0F1'
            },
            {
              label: 'Evening reminder',
              enabled: eveningEnabled,
              setEnabled: setEveningEnabled,
              time: eveningTime,
              setTime: setEveningTime,
              icon: Moon,
              accent: '#6299BA',
              bg: '#EFF5F9'
            }
          ].map((item) => {
            const SlotIcon = item.icon;
            return (
              <div
                key={item.label}
                style={
                  item.enabled
                    ? { backgroundColor: item.bg, borderColor: `${item.accent}40` }
                    : undefined
                }
                className={`rounded-2xl border p-4 space-y-3 transition-colors ${
                  item.enabled ? '' : 'bg-[#F8F7FA] border-black/[0.06]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-2 text-sm font-semibold text-[#111111]">
                    <SlotIcon className="w-4 h-4" style={{ color: item.accent }} />
                    {item.label}
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={item.enabled}
                    onClick={() => item.setEnabled(!item.enabled)}
                    style={item.enabled ? { backgroundColor: item.accent } : undefined}
                    className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer ${
                      item.enabled ? '' : 'bg-black/20'
                    }`}
                  >
                    <span
                      className={`block w-5 h-5 rounded-full bg-white transition-transform ${
                        item.enabled ? 'translate-x-5' : 'translate-x-0'
                      }`}
                    />
                  </button>
                </div>
                <input
                  type="time"
                  disabled={!item.enabled}
                  value={item.time}
                  onChange={(e) => item.setTime(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-black/15 bg-white text-sm font-mono-editorial tabular-nums disabled:opacity-45"
                />
              </div>
            );
          })}
        </div>

        {/* Browser notification permission & honest limitation notice */}
        <div className="rounded-2xl bg-[#EFF5F9] border border-[#6299BA]/25 p-4 space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-[#6299BA] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-[#111111]">
                  Browser notifications (tab-open only)
                </p>
                <p className="text-xs text-[#5C5C66] leading-relaxed">
                  {notifFeedback ||
                    'Because this is a browser-based app without a background push server, browser alerts only fire while this tab remains open. They will not trigger when your browser is closed.'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={handleRequestNotifications}
                className="h-10 px-4 rounded-xl bg-white border border-[#76628C]/30 hover:bg-[#F4F1F8] text-xs font-semibold text-[#76628C] transition-colors whitespace-nowrap cursor-pointer"
              >
                {browserNotifs ? 'Turn off alerts' : 'Enable browser alerts'}
              </button>
              {browserNotifs && (
                <button
                  type="button"
                  onClick={handleSendTestNotification}
                  className="h-10 px-3.5 rounded-xl bg-[#359F91] hover:bg-[#2B8579] text-white text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  Test alert
                </button>
              )}
            </div>
          </div>
        </div>

        <div>
          <button
            type="submit"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 h-12 sm:h-11 px-6 rounded-xl bg-[#76628C] hover:bg-[#614F75] active:scale-[0.98] text-white text-sm font-semibold transition-all cursor-pointer"
          >
            <Save className="w-4 h-4" />
            Save reminder times
          </button>
        </div>
      </form>
    </div>
  );
};
