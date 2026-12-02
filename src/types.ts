export type WellnessGoal = 'Hair care' | 'Skin care' | 'Body care' | 'Supplements';

export type TimeOfDay = 'morning' | 'afternoon' | 'evening';

export type UsageFrequency =
  | 'Daily'
  | 'Alternate days'
  | '3x a week'
  | 'Weekly'
  | 'As directed on label';

export type ProductVisualType =
  | 'gummies-30'
  | 'gummies-60'
  | 'hair-serum'
  | 'body-wash'
  | 'face-wash'
  | 'rosemary-serum'
  | 'roll-on'
  | 'face-serum'
  | 'sunscreen'
  | 'shampoo'
  | 'custom';

export type BodiExpression =
  | 'welcome'
  | 'happy'
  | 'excited'
  | 'curious'
  | 'sleepy'
  | 'encouraging'
  | 'celebrating'
  | 'action_bottle'
  | 'action_calendar'
  | 'action_trophy';

export type NavTab = 'home' | 'routine' | 'progress' | 'guide' | 'profile';

export interface CatalogProduct {
  id: string;
  name: string;
  category: WellnessGoal;
  shortDescription: string;
  usageGuidance: string;
  precautions: string[];
  officialUrl: string;
  visualType: ProductVisualType;
  imageUrl?: string;
  defaultSlots: TimeOfDay[];
  isCoreOnboarding?: boolean;
}

export interface RoutineProduct {
  id: string;
  catalogId?: string;
  name: string;
  category: WellnessGoal;
  timeSlots: TimeOfDay[];
  frequency: UsageFrequency;
  usageInstructions: string;
  reminderEnabled: boolean;
  reminderTime: string;
  startDate: string; // YYYY-MM-DD
  visualType: ProductVisualType;
  imageUrl?: string;
  officialUrl?: string;
}

/**
 * Maps YYYY-MM-DD -> list of completed routine task keys (`${productId}::${timeSlot}`)
 */
export type CompletionLog = Record<string, string[]>;

export type ExperienceOption =
  | 'Comfortable & easy to keep up'
  | 'Enjoying the texture / experience'
  | 'No noticeable change yet'
  | 'Unsure — reviewing my routine';

export interface JournalEntry {
  id: string;
  date: string; // YYYY-MM-DD
  productId: string;
  productName: string;
  experience: ExperienceOption;
  changesNoticed: string;
  notes: string;
  createdAt: string;
}

export type CheckInConsistency =
  | "I've been consistent."
  | "I've missed a few days."
  | "I've stopped using the product."
  | "I'm unsure if I'm using it correctly.";

export type CheckInChanges =
  | 'Yes, positive changes.'
  | 'No noticeable changes yet.'
  | 'Some concerns or irritation.'
  | 'Too early to tell.';

export interface CheckInEntry {
  id: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
  consistencyAnswer: CheckInConsistency;
  changesAnswer: CheckInChanges;
  productName?: string;
  notes: string;
  bodiResponse: string;
  flaggedSafety: boolean;
}

export interface PhotoEntry {
  id: string;
  date: string; // YYYY-MM-DD
  productName?: string;
  note: string;
  dataUrl: string;
  createdAt: string;
}

export interface ReminderSettings {
  morningEnabled: boolean;
  morningTime: string;
  afternoonEnabled: boolean;
  afternoonTime: string;
  eveningEnabled: boolean;
  eveningTime: string;
  browserNotificationsEnabled: boolean;
}

export interface UserProfile {
  name: string;
  goals: WellnessGoal[];
  preferredTimes: TimeOfDay[];
}

export interface AppState {
  hasCompletedOnboarding: boolean;
  profile: UserProfile;
  routineProducts: RoutineProduct[];
  completionLog: CompletionLog;
  journalEntries: JournalEntry[];
  checkIns: CheckInEntry[];
  photos: PhotoEntry[];
  reminders: ReminderSettings;
}

export interface RoutineTaskInstance {
  taskKey: string;
  product: RoutineProduct;
  timeSlot: TimeOfDay;
}

export type BodiCelebrationMode = 'step' | 'slot' | 'all_done';

export interface BodiCelebrationEvent {
  id: number;
  mode: BodiCelebrationMode;
  expression: BodiExpression;
  headline: string;
  message: string;
  productName?: string;
  slotLabel?: string;
  completedCount: number;
  totalCount: number;
}

