import { CompletionLog, RoutineProduct, RoutineTaskInstance, TimeOfDay } from '../types';

export function formatDateKey(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateKey(dateKey: string): Date {
  const [y, m, d] = dateKey.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function getTodayKey(): string {
  return formatDateKey(new Date());
}

export function getOffsetDateKey(daysOffset: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysOffset);
  return formatDateKey(d);
}

export function formatDisplayDate(dateKey: string): string {
  const d = parseDateKey(dateKey);
  return d.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric'
  });
}

export function formatShortDay(dateKey: string): { weekday: string; dayNum: number; monthShort: string } {
  const d = parseDateKey(dateKey);
  return {
    weekday: d.toLocaleDateString('en-US', { weekday: 'short' }),
    dayNum: d.getDate(),
    monthShort: d.toLocaleDateString('en-US', { month: 'short' })
  };
}

export function getTimeGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 17) return 'Good afternoon';
  return 'Good evening';
}

export function formatTime12h(time24: string): string {
  if (!time24 || !time24.includes(':')) return time24;
  const [hStr, mStr] = time24.split(':');
  const h = Number(hStr);
  const suffix = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${mStr} ${suffix}`;
}

export function getTaskKey(productId: string, timeSlot: TimeOfDay): string {
  return `${productId}::${timeSlot}`;
}

export function getRoutineTasks(products: RoutineProduct[]): RoutineTaskInstance[] {
  const slotOrder: TimeOfDay[] = ['morning', 'afternoon', 'evening'];
  const tasks: RoutineTaskInstance[] = [];
  for (const slot of slotOrder) {
    for (const product of products) {
      if (product.timeSlots.includes(slot)) {
        tasks.push({
          taskKey: getTaskKey(product.id, slot),
          product,
          timeSlot: slot
        });
      }
    }
  }
  return tasks;
}

export function getDayCompletionStats(
  dateKey: string,
  products: RoutineProduct[],
  completionLog: CompletionLog
): {
  completedCount: number;
  totalCount: number;
  percentage: number;
  status: 'complete' | 'partial' | 'missed' | 'empty';
} {
  const tasks = getRoutineTasks(products);
  const totalCount = tasks.length;
  const validKeys = new Set(tasks.map((t) => t.taskKey));
  const rawCompleted = completionLog[dateKey] || [];
  // Count any logged tasks that match current routine, or raw count if historical
  const matched = rawCompleted.filter((k) => validKeys.has(k));
  const completedCount =
    totalCount > 0 ? Math.min(totalCount, Math.max(matched.length, rawCompleted.length)) : rawCompleted.length;

  if (totalCount === 0) {
    return { completedCount: 0, totalCount: 0, percentage: 0, status: 'empty' };
  }

  const percentage = Math.round((completedCount / totalCount) * 100);
  if (completedCount >= totalCount) {
    return { completedCount, totalCount, percentage: 100, status: 'complete' };
  }
  if (completedCount > 0) {
    return { completedCount, totalCount, percentage, status: 'partial' };
  }
  return { completedCount: 0, totalCount, percentage: 0, status: 'missed' };
}

/**
 * Computes current consecutive days with at least 1 completed activity (or full day).
 * If today has no completions yet, checks backwards starting from yesterday so a live streak
 * isn't prematurely zeroed before the user completes today's morning routine.
 */
export function calculateCurrentStreak(
  products: RoutineProduct[],
  completionLog: CompletionLog
): { currentStreak: number; longestStreak: number; missedYesterday: boolean } {
  const todayKey = getTodayKey();
  const yesterdayKey = getOffsetDateKey(-1);

  const hasActivity = (key: string) => {
    const entries = completionLog[key];
    return Array.isArray(entries) && entries.length > 0;
  };

  const todayDone = hasActivity(todayKey);
  const yesterdayDone = hasActivity(yesterdayKey);
  const missedYesterday = !yesterdayDone && products.length > 0;

  let currentStreak = 0;
  let cursorOffset = todayDone ? 0 : -1;

  if (todayDone || yesterdayDone) {
    while (cursorOffset >= -365) {
      const k = getOffsetDateKey(cursorOffset);
      if (hasActivity(k)) {
        currentStreak += 1;
        cursorOffset -= 1;
      } else {
        break;
      }
    }
  }

  // Compute longest streak over the last 90 days
  let longestStreak = 0;
  let running = 0;
  for (let i = -90; i <= 0; i++) {
    const k = getOffsetDateKey(i);
    if (hasActivity(k)) {
      running += 1;
      if (running > longestStreak) longestStreak = running;
    } else {
      running = 0;
    }
  }

  return { currentStreak, longestStreak, missedYesterday };
}

export function getLastNDays(days: number): string[] {
  const result: string[] = [];
  for (let i = -(days - 1); i <= 0; i++) {
    result.push(getOffsetDateKey(i));
  }
  return result;
}

export function calculateWeeklyConsistency(
  products: RoutineProduct[],
  completionLog: CompletionLog
): { percentage: number; activeDays: number; totalCompletedActivities: number } {
  const last7 = getLastNDays(7);
  const tasks = getRoutineTasks(products);
  if (tasks.length === 0) {
    return { percentage: 0, activeDays: 0, totalCompletedActivities: 0 };
  }

  let totalPossible = 0;
  let totalDone = 0;
  let activeDays = 0;

  for (const key of last7) {
    const stats = getDayCompletionStats(key, products, completionLog);
    totalPossible += stats.totalCount;
    totalDone += stats.completedCount;
    if (stats.completedCount > 0) activeDays += 1;
  }

  const percentage = totalPossible > 0 ? Math.round((totalDone / totalPossible) * 100) : 0;
  return { percentage, activeDays, totalCompletedActivities: totalDone };
}
