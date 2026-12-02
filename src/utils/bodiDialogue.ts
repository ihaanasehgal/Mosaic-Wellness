import { BodiExpression } from '../types';

export interface BodiMoodState {
  expression: BodiExpression;
  headline: string;
  message: string;
}

export function getDashboardBodiState(params: {
  todayCompleted: number;
  todayTotal: number;
  currentStreak: number;
  missedYesterday: boolean;
  userName: string;
}): BodiMoodState {
  const { todayCompleted, todayTotal, currentStreak, missedYesterday } = params;

  if (todayTotal === 0) {
    return {
      expression: 'curious',
      headline: 'Ready when you are',
      message: "Hey! Let's build a routine that works for you. Add your first product to get started."
    };
  }

  if (todayCompleted >= todayTotal && todayTotal > 0) {
    if (currentStreak >= 7) {
      return {
        expression: 'celebrating',
        headline: `${currentStreak} days strong!`,
        message: 'Seven days and counting! That’s a lovely little habit forming.'
      };
    }
    return {
      expression: 'excited',
      headline: 'All ticked off today!',
      message: 'Look at you being consistent! Every small daily step counts.'
    };
  }

  if (missedYesterday && todayCompleted === 0) {
    return {
      expression: 'sleepy',
      headline: 'Fresh start today',
      message: 'No worries. We start again today — one gentle step at a time.'
    };
  }

  if (missedYesterday && todayCompleted > 0) {
    return {
      expression: 'encouraging',
      headline: 'Right back into rhythm',
      message: "That's the spirit! Picking it back up is what builds lasting habits."
    };
  }

  if (currentStreak >= 7 && todayCompleted === 0) {
    return {
      expression: 'celebrating',
      headline: `${currentStreak}-day streak active`,
      message: 'Seven days! That’s a lovely little habit forming. Ready for today?'
    };
  }

  if (todayCompleted > 0) {
    const remaining = todayTotal - todayCompleted;
    return {
      expression: 'encouraging',
      headline: 'Great momentum',
      message: `Look at you being consistent! Just ${remaining} more ${
        remaining === 1 ? 'step' : 'steps'
      } left in today's routine.`
    };
  }

  return {
    expression: 'happy',
    headline: 'A calm start to your day',
    message: "Hey! Your routine is lined up and ready whenever you are."
  };
}

export function getCheckInBodiResponse(
  consistency: string,
  changes: string
): { expression: BodiExpression; message: string; flaggedSafety: boolean; showInstructionsTip: boolean } {
  if (changes === 'Some concerns or irritation.') {
    return {
      expression: 'curious',
      message:
        "Thanks for sharing this right away. Your comfort always comes first — please review the product's safety guidance below and consider speaking with a qualified healthcare professional or dermatologist before continuing.",
      flaggedSafety: true,
      showInstructionsTip: true
    };
  }

  if (consistency === "I'm unsure if I'm using it correctly.") {
    return {
      expression: 'curious',
      message:
        'Great question to pause on! Always follow the directions printed on your product packaging, and feel free to check the Product Guide or reach out to Be Bodywise support anytime.',
      flaggedSafety: false,
      showInstructionsTip: true
    };
  }

  if (consistency === "I've missed a few days." || consistency === "I've stopped using the product.") {
    return {
      expression: 'encouraging',
      message:
        'No worries. We start again today! Life gets busy — adjusting your reminder times in My Routine can make things feel much lighter.',
      flaggedSafety: false,
      showInstructionsTip: false
    };
  }

  if (changes === 'Yes, positive changes.') {
    return {
      expression: 'celebrating',
      message:
        "Look at you being consistent! I've saved your notes in your Progress Timeline so you can look back on how your routine feels over time.",
      flaggedSafety: false,
      showInstructionsTip: false
    };
  }

  return {
    expression: 'excited',
    message:
      "Look at you being consistent! Staying steady is the part you can control — I've logged today's check-in in your journal.",
    flaggedSafety: false,
    showInstructionsTip: false
  };
}
