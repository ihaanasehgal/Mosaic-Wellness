import { AppState, RoutineProduct } from '../types';
import { getOffsetDateKey, getTaskKey } from '../utils/dateUtils';

export const STORAGE_KEY = 'bodywise_companion_state_v1';

export function createDemoRoutineProducts(): RoutineProduct[] {
  const twoWeeksAgo = getOffsetDateKey(-14);
  const tenDaysAgo = getOffsetDateKey(-10);

  return [
    {
      id: 'prod-biotin-30',
      catalogId: 'biotin-gummies-30',
      name: 'Biotin Hair Gummies – 30 Gummies',
      category: 'Supplements',
      timeSlots: ['morning'],
      frequency: 'Daily',
      usageInstructions: 'Take with breakfast as directed on the Be Bodywise pack.',
      reminderEnabled: true,
      reminderTime: '08:30',
      startDate: twoWeeksAgo,
      visualType: 'gummies-30',
      imageUrl: '/assets/aistudio/image_f37b02e7.png',
      officialUrl: 'https://bebodywise.com/product/biotin-hair-gummies'
    },
    {
      id: 'prod-face-wash',
      catalogId: 'salicylic-face-wash',
      name: '1% Salicylic Acid Face Wash',
      category: 'Skin care',
      timeSlots: ['morning'],
      frequency: 'Daily',
      usageInstructions: 'Gentle cleanse per bottle directions; follow with moisturiser and SPF.',
      reminderEnabled: true,
      reminderTime: '08:30',
      startDate: tenDaysAgo,
      visualType: 'face-wash',
      imageUrl: '/assets/aistudio/image_ef40ab5a.png',
      officialUrl: 'https://bebodywise.com/product/salicylic-acid-face-wash'
    },
    {
      id: 'prod-hair-serum',
      catalogId: 'hair-growth-serum-50',
      name: 'Hair Growth Serum – 50 ml',
      category: 'Hair care',
      timeSlots: ['evening'],
      frequency: 'Daily',
      usageInstructions: 'Apply to clean, dry scalp before bed as directed on the bottle label.',
      reminderEnabled: true,
      reminderTime: '21:30',
      startDate: twoWeeksAgo,
      visualType: 'hair-serum',
      imageUrl: '/assets/aistudio/image_cb8f95ff.png',
      officialUrl: 'https://bebodywise.com/product/hair-growth-serum'
    },
    {
      id: 'prod-body-wash',
      catalogId: 'salicylic-body-wash',
      name: '2% Salicylic Acid Body Wash',
      category: 'Body care',
      timeSlots: ['evening'],
      frequency: 'Daily',
      usageInstructions: 'Use during evening shower as directed on the bottle; rinse thoroughly.',
      reminderEnabled: false,
      reminderTime: '21:00',
      startDate: tenDaysAgo,
      visualType: 'body-wash',
      imageUrl: '/assets/aistudio/image_62d2e21e.png',
      officialUrl: 'https://bebodywise.com/product/salicylic-acid-body-wash'
    }
  ];
}

export function createSeedState(hasCompletedOnboarding = false): AppState {
  const products = createDemoRoutineProducts();

  const k1 = getTaskKey('prod-biotin-30', 'morning');
  const k2 = getTaskKey('prod-face-wash', 'morning');
  const k3 = getTaskKey('prod-hair-serum', 'evening');
  const k4 = getTaskKey('prod-body-wash', 'evening');
  const allTasks = [k1, k2, k3, k4];

  // Realistic 10-day history yielding a live 6-day streak heading into today (completing today makes 7 days!)
  const completionLog: Record<string, string[]> = {
    [getOffsetDateKey(-10)]: [k1, k3],
    [getOffsetDateKey(-9)]: allTasks,
    [getOffsetDateKey(-8)]: allTasks,
    [getOffsetDateKey(-7)]: [], // one quiet missed day last week
    [getOffsetDateKey(-6)]: allTasks,
    [getOffsetDateKey(-5)]: allTasks,
    [getOffsetDateKey(-4)]: [k1, k2, k3],
    [getOffsetDateKey(-3)]: allTasks,
    [getOffsetDateKey(-2)]: allTasks,
    [getOffsetDateKey(-1)]: allTasks,
    [getOffsetDateKey(0)]: [k1] // Today: morning gummy done, rest ready to tick!
  };

  return {
    hasCompletedOnboarding,
    profile: {
      name: 'Tanjana',
      goals: ['Hair care', 'Skin care', 'Supplements'],
      preferredTimes: ['morning', 'evening']
    },
    routineProducts: products,
    completionLog,
    journalEntries: [
      {
        id: 'j-1',
        date: getOffsetDateKey(-3),
        productId: 'prod-hair-serum',
        productName: 'Hair Growth Serum – 50 ml',
        experience: 'Comfortable & easy to keep up',
        changesNoticed: 'Feels lightweight and absorbs quickly before sleep — no sticky pillow.',
        notes: 'Keeping the bottle right next to my bedside lamp made evening steps effortless.',
        createdAt: new Date(Date.now() - 3 * 86400000).toISOString()
      },
      {
        id: 'j-2',
        date: getOffsetDateKey(-6),
        productId: 'prod-biotin-30',
        productName: 'Biotin Hair Gummies – 30 Gummies',
        experience: 'Enjoying the texture / experience',
        changesNoticed: 'Easy to remember right after morning coffee.',
        notes: 'Too early to expect anything visible yet — focusing on building the habit first.',
        createdAt: new Date(Date.now() - 6 * 86400000).toISOString()
      }
    ],
    checkIns: [
      {
        id: 'ci-1',
        date: getOffsetDateKey(-5),
        createdAt: new Date(Date.now() - 5 * 86400000).toISOString(),
        consistencyAnswer: "I've been consistent.",
        changesAnswer: 'Too early to tell.',
        productName: 'Overall routine',
        notes: 'Morning reminders really helped me stay on track this week.',
        bodiResponse:
          "Look at you being consistent! Staying steady is the part you can control — I've logged today's check-in in your journal.",
        flaggedSafety: false
      }
    ],
    photos: [],
    reminders: {
      morningEnabled: true,
      morningTime: '08:30',
      afternoonEnabled: false,
      afternoonTime: '14:00',
      eveningEnabled: true,
      eveningTime: '21:30',
      browserNotificationsEnabled: false
    }
  };
}
