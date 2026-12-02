import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AppState,
  BodiCelebrationEvent,
  BodiExpression,
  CheckInEntry,
  JournalEntry,
  NavTab,
  PhotoEntry,
  ReminderSettings,
  RoutineProduct,
  TimeOfDay,
  UserProfile
} from '../types';
import { createSeedState, STORAGE_KEY } from '../data/seedData';
import {
  getDayCompletionStats,
  getOffsetDateKey,
  getRoutineTasks,
  getTaskKey,
  getTodayKey
} from '../utils/dateUtils';

export interface ToastMessage {
  id: string;
  type: 'success' | 'info' | 'error';
  message: string;
}

interface AppContextValue {
  state: AppState;
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  isCheckInOpen: boolean;
  openCheckIn: () => void;
  closeCheckIn: () => void;
  celebrationTrigger: number;
  bodiCelebration: BodiCelebrationEvent | null;
  dismissBodiCelebration: () => void;
  toasts: ToastMessage[];
  showToast: (message: string, type?: ToastMessage['type']) => void;
  dismissToast: (id: string) => void;
  completeOnboarding: (payload: {
    profile: UserProfile;
    products: RoutineProduct[];
    reminders: ReminderSettings;
  }) => void;
  skipOnboardingToDemo: () => void;
  replayOnboarding: () => void;
  resetDemoData: () => void;
  toggleTaskCompletion: (dateKey: string, taskKey: string) => void;
  addRoutineProduct: (product: Omit<RoutineProduct, 'id'>) => void;
  updateRoutineProduct: (id: string, updates: Partial<Omit<RoutineProduct, 'id'>>) => void;
  deleteRoutineProduct: (id: string) => void;
  updateProductSlots: (id: string, slots: TimeOfDay[]) => void;
  addJournalEntry: (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => void;
  deleteJournalEntry: (id: string) => void;
  addCheckIn: (entry: Omit<CheckInEntry, 'id' | 'createdAt'>) => CheckInEntry;
  addPhotoEntry: (entry: Omit<PhotoEntry, 'id' | 'createdAt'>) => void;
  deletePhotoEntry: (id: string) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
  updateReminders: (updates: Partial<ReminderSettings>) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      const fallback = createSeedState(false);
      return {
        ...fallback,
        ...parsed,
        profile: { ...fallback.profile, ...(parsed.profile || {}) },
        reminders: { ...fallback.reminders, ...(parsed.reminders || {}) },
        routineProducts: Array.isArray(parsed.routineProducts)
          ? parsed.routineProducts
          : fallback.routineProducts,
        completionLog: parsed.completionLog || fallback.completionLog,
        journalEntries: Array.isArray(parsed.journalEntries)
          ? parsed.journalEntries
          : fallback.journalEntries,
        checkIns: Array.isArray(parsed.checkIns) ? parsed.checkIns : fallback.checkIns,
        photos: Array.isArray(parsed.photos) ? parsed.photos : fallback.photos
      };
    }
  } catch {
    // Fallback cleanly if storage is unavailable or corrupted
  }
  return createSeedState(false);
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<AppState>(loadInitialState);
  const stateRef = useRef<AppState>(state);
  stateRef.current = state;
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [isCheckInOpen, setIsCheckInOpen] = useState(false);
  const [celebrationTrigger, setCelebrationTrigger] = useState(0);
  const [bodiCelebration, setBodiCelebration] = useState<BodiCelebrationEvent | null>(null);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const firedNotificationsRef = useRef<Set<string>>(new Set());
  const celebrationTimerRef = useRef<number | null>(null);

  const triggerBodiCelebration = useCallback((event: Omit<BodiCelebrationEvent, 'id'>) => {
    if (celebrationTimerRef.current) {
      window.clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setBodiCelebration({ ...event, id });
    setCelebrationTrigger((n) => n + 1);
    const duration = event.mode === 'all_done' ? 4200 : event.mode === 'slot' ? 2800 : 2100;
    celebrationTimerRef.current = window.setTimeout(() => {
      setBodiCelebration((curr) => (curr && curr.id === id ? null : curr));
      celebrationTimerRef.current = null;
    }, duration);
  }, []);

  const dismissBodiCelebration = useCallback(() => {
    if (celebrationTimerRef.current) {
      window.clearTimeout(celebrationTimerRef.current);
      celebrationTimerRef.current = null;
    }
    setBodiCelebration(null);
  }, []);

  useEffect(() => {
    return () => {
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const showToast = useCallback((message: string, type: ToastMessage['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, type, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  // Persist to localStorage whenever state updates
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      showToast('Storage is almost full. Consider removing older photos to save space.', 'error');
    }
  }, [state, showToast]);

  // Lightweight in-tab browser reminder loop (only while tab is open and permission granted)
  useEffect(() => {
    if (!state.reminders.browserNotificationsEnabled) return;
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;

    const checkReminders = () => {
      const now = new Date();
      const hh = String(now.getHours()).padStart(2, '0');
      const mm = String(now.getMinutes()).padStart(2, '0');
      const currentHHMM = `${hh}:${mm}`;
      const todayKey = getTodayKey();

      const slots: { slot: TimeOfDay; enabled: boolean; time: string; label: string }[] = [
        {
          slot: 'morning',
          enabled: state.reminders.morningEnabled,
          time: state.reminders.morningTime,
          label: 'Morning routine'
        },
        {
          slot: 'afternoon',
          enabled: state.reminders.afternoonEnabled,
          time: state.reminders.afternoonTime,
          label: 'Afternoon routine'
        },
        {
          slot: 'evening',
          enabled: state.reminders.eveningEnabled,
          time: state.reminders.eveningTime,
          label: 'Evening routine'
        }
      ];

      for (const s of slots) {
        const fireKey = `${todayKey}-${s.slot}-${s.time}`;
        if (s.enabled && s.time === currentHHMM && !firedNotificationsRef.current.has(fireKey)) {
          firedNotificationsRef.current.add(fireKey);
          new Notification(`Bodywise Companion · ${s.label}`, {
            body: `Hey ${state.profile.name || 'there'}! Bodi here — your ${s.label.toLowerCase()} is ready whenever you are.`
          });
        }
      }
    };

    const interval = window.setInterval(checkReminders, 30000);
    return () => window.clearInterval(interval);
  }, [state.reminders, state.profile.name]);

  const completeOnboarding = useCallback(
    (payload: { profile: UserProfile; products: RoutineProduct[]; reminders: ReminderSettings }) => {
      const allKeys = payload.products.flatMap((p) => p.timeSlots.map((slot) => getTaskKey(p.id, slot)));
      // Seed realistic prior 5-day consistency history matching their chosen products so progress charts are immediately meaningful
      const seededHistory: Record<string, string[]> = {};
      if (allKeys.length > 0) {
        seededHistory[getOffsetDateKey(-6)] = allKeys;
        seededHistory[getOffsetDateKey(-5)] = allKeys.slice(0, Math.max(1, allKeys.length - 1));
        seededHistory[getOffsetDateKey(-4)] = [];
        seededHistory[getOffsetDateKey(-3)] = allKeys;
        seededHistory[getOffsetDateKey(-2)] = allKeys;
        seededHistory[getOffsetDateKey(-1)] = allKeys;
        seededHistory[getOffsetDateKey(0)] = [];
      }

      setState((prev) => ({
        ...prev,
        hasCompletedOnboarding: true,
        profile: payload.profile,
        routineProducts: payload.products,
        reminders: payload.reminders,
        completionLog: seededHistory
      }));
      setActiveTab('home');
      triggerBodiCelebration({
        mode: 'slot',
        expression: 'celebrating',
        headline: 'Routine ready!',
        message: 'Let’s make your daily habit feel light and easy.',
        completedCount: 0,
        totalCount: allKeys.length
      });
      showToast('Your personalised routine is ready!', 'success');
    },
    [showToast, triggerBodiCelebration]
  );

  const skipOnboardingToDemo = useCallback(() => {
    setState(createSeedState(true));
    setActiveTab('home');
    showToast('Loaded sample routine for Tanjana.', 'info');
  }, [showToast]);

  const replayOnboarding = useCallback(() => {
    setState((prev) => ({ ...prev, hasCompletedOnboarding: false }));
  }, []);

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState(true);
    setState(fresh);
    setActiveTab('home');
    showToast('Demo data restored to default.', 'info');
  }, [showToast]);

  const toggleTaskCompletion = useCallback(
    (dateKey: string, taskKey: string) => {
      const currentState = stateRef.current;
      const currentList = currentState.completionLog[dateKey] || [];
      const exists = currentList.includes(taskKey);
      const nextList = exists
        ? currentList.filter((k) => k !== taskKey)
        : [...currentList, taskKey];

      const nextLog = {
        ...currentState.completionLog,
        [dateKey]: nextList
      };

      setState((prev) => {
        const prevList = prev.completionLog[dateKey] || [];
        const updatedList = prevList.includes(taskKey)
          ? prevList.filter((k) => k !== taskKey)
          : [...prevList, taskKey];
        return {
          ...prev,
          completionLog: {
            ...prev.completionLog,
            [dateKey]: updatedList
          }
        };
      });

      if (!exists) {
        const stats = getDayCompletionStats(dateKey, currentState.routineProducts, nextLog);
        const allTasks = getRoutineTasks(currentState.routineProducts);
        const matchedTask = allTasks.find((t) => t.taskKey === taskKey);
        const slotName = matchedTask?.timeSlot;
        const slotLabel =
          slotName === 'morning'
            ? 'Morning'
            : slotName === 'afternoon'
            ? 'Afternoon'
            : slotName === 'evening'
            ? 'Evening'
            : undefined;
        const slotTasks = slotName ? allTasks.filter((t) => t.timeSlot === slotName) : [];
        const slotJustCompleted =
          slotTasks.length > 0 && slotTasks.every((t) => nextList.includes(t.taskKey));

        if (stats.totalCount > 0 && stats.completedCount === stats.totalCount) {
          triggerBodiCelebration({
            mode: 'all_done',
            expression: 'celebrating',
            headline: 'All done for today!',
            message: `Look at you being consistent, ${currentState.profile.name || 'friend'}! Every single step is ticked off.`,
            productName: matchedTask?.product.name,
            slotLabel,
            completedCount: stats.completedCount,
            totalCount: stats.totalCount
          });
        } else if (slotJustCompleted && slotLabel) {
          triggerBodiCelebration({
            mode: 'slot',
            expression: 'celebrating',
            headline: `${slotLabel} routine complete!`,
            message: matchedTask
              ? `Finished ${matchedTask.product.name} — lovely rhythm!`
              : `Your ${slotLabel.toLowerCase()} steps are all checked off.`,
            productName: matchedTask?.product.name,
            slotLabel,
            completedCount: stats.completedCount,
            totalCount: stats.totalCount
          });
        } else {
          const stepCheers: { expression: BodiExpression; headline: string; message: string }[] = [
            {
              expression: 'happy',
              headline: 'Step ticked!',
              message: matchedTask
                ? `${matchedTask.product.name} — nicely done!`
                : 'Nice one! Another step ticked off.'
            },
            {
              expression: 'excited',
              headline: 'Look at you go!',
              message: matchedTask
                ? `Checked off ${matchedTask.product.name}. Keep that lovely rhythm!`
                : 'Small daily check-offs build steady habits.'
            },
            {
              expression: 'encouraging',
              headline: 'Habit building!',
              message: matchedTask
                ? `${matchedTask.product.name} logged — Bodi is cheering you on!`
                : 'Every little step counts today.'
            }
          ];
          const pick = stepCheers[stats.completedCount % stepCheers.length];
          triggerBodiCelebration({
            mode: 'step',
            expression: pick.expression,
            headline: pick.headline,
            message: pick.message,
            productName: matchedTask?.product.name,
            slotLabel,
            completedCount: stats.completedCount,
            totalCount: stats.totalCount
          });
        }
      }
    },
    [triggerBodiCelebration]
  );

  const addRoutineProduct = useCallback(
    (product: Omit<RoutineProduct, 'id'>) => {
      const id = `prod-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setState((prev) => ({
        ...prev,
        routineProducts: [...prev.routineProducts, { ...product, id }]
      }));
      showToast(`Added "${product.name}" to your routine.`, 'success');
    },
    [showToast]
  );

  const updateRoutineProduct = useCallback(
    (id: string, updates: Partial<Omit<RoutineProduct, 'id'>>) => {
      setState((prev) => ({
        ...prev,
        routineProducts: prev.routineProducts.map((p) => (p.id === id ? { ...p, ...updates } : p))
      }));
      showToast('Routine updated.', 'success');
    },
    [showToast]
  );

  const deleteRoutineProduct = useCallback(
    (id: string) => {
      setState((prev) => {
        const target = prev.routineProducts.find((p) => p.id === id);
        if (target) {
          window.setTimeout(() => showToast(`Removed "${target.name}" from your routine.`, 'info'), 20);
        }
        return {
          ...prev,
          routineProducts: prev.routineProducts.filter((p) => p.id !== id)
        };
      });
    },
    [showToast]
  );

  const updateProductSlots = useCallback(
    (id: string, slots: TimeOfDay[]) => {
      if (slots.length === 0) {
        showToast('Keep at least one routine time slot selected.', 'error');
        return;
      }
      setState((prev) => ({
        ...prev,
        routineProducts: prev.routineProducts.map((p) =>
          p.id === id ? { ...p, timeSlots: slots } : p
        )
      }));
    },
    [showToast]
  );

  const addJournalEntry = useCallback(
    (entry: Omit<JournalEntry, 'id' | 'createdAt'>) => {
      const created: JournalEntry = {
        ...entry,
        id: `j-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setState((prev) => ({
        ...prev,
        journalEntries: [created, ...prev.journalEntries]
      }));
      showToast('Experience note saved to your journal.', 'success');
    },
    [showToast]
  );

  const deleteJournalEntry = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        journalEntries: prev.journalEntries.filter((j) => j.id !== id)
      }));
      showToast('Journal entry deleted.', 'info');
    },
    [showToast]
  );

  const addCheckIn = useCallback(
    (entry: Omit<CheckInEntry, 'id' | 'createdAt'>): CheckInEntry => {
      const created: CheckInEntry = {
        ...entry,
        id: `ci-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setState((prev) => ({
        ...prev,
        checkIns: [created, ...prev.checkIns]
      }));
      showToast('30-second check-in logged!', 'success');
      return created;
    },
    [showToast]
  );

  const addPhotoEntry = useCallback(
    (entry: Omit<PhotoEntry, 'id' | 'createdAt'>) => {
      const created: PhotoEntry = {
        ...entry,
        id: `ph-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      setState((prev) => ({
        ...prev,
        photos: [created, ...prev.photos]
      }));
      showToast('Photo saved privately in your browser.', 'success');
    },
    [showToast]
  );

  const deletePhotoEntry = useCallback(
    (id: string) => {
      setState((prev) => ({
        ...prev,
        photos: prev.photos.filter((p) => p.id !== id)
      }));
      showToast('Photo removed from this browser.', 'info');
    },
    [showToast]
  );

  const updateProfile = useCallback(
    (updates: Partial<UserProfile>) => {
      setState((prev) => ({
        ...prev,
        profile: { ...prev.profile, ...updates }
      }));
      showToast('Profile settings saved.', 'success');
    },
    [showToast]
  );

  const updateReminders = useCallback(
    (updates: Partial<ReminderSettings>) => {
      setState((prev) => ({
        ...prev,
        reminders: { ...prev.reminders, ...updates }
      }));
      showToast('Reminder preferences updated.', 'success');
    },
    [showToast]
  );

  return (
    <AppContext.Provider
      value={{
        state,
        activeTab,
        setActiveTab,
        isCheckInOpen,
        openCheckIn: () => setIsCheckInOpen(true),
        closeCheckIn: () => setIsCheckInOpen(false),
        celebrationTrigger,
        bodiCelebration,
        dismissBodiCelebration,
        toasts,
        showToast,
        dismissToast,
        completeOnboarding,
        skipOnboardingToDemo,
        replayOnboarding,
        resetDemoData,
        toggleTaskCompletion,
        addRoutineProduct,
        updateRoutineProduct,
        deleteRoutineProduct,
        updateProductSlots,
        addJournalEntry,
        deleteJournalEntry,
        addCheckIn,
        addPhotoEntry,
        deletePhotoEntry,
        updateProfile,
        updateReminders
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
