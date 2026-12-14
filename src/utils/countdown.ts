import type { Language, Reminder } from '../types/reminder';
import { parseLocalDate } from './dateUtils';

const MS_PER_DAY = 86_400_000;

export type CountdownStatus = 'future' | 'tomorrow' | 'today' | 'past';

export interface CountdownResult {
  daysRemaining: number;
  absDays: number;
  status: CountdownStatus;
  isPast: boolean;
  isToday: boolean;
  isTomorrow: boolean;
  isValid: boolean;
}

/**
 * Calculates remaining calendar days using the user's local calendar date
 * and UTC-normalized midnight timestamps to avoid DST and UTC-shift bugs.
 */
export function calculateCountdown(
  eventDateStr: string,
  referenceDate: Date = new Date()
): CountdownResult {
  const target = parseLocalDate(eventDateStr);
  if (!target) {
    return {
      daysRemaining: 0,
      absDays: 0,
      status: 'past',
      isPast: true,
      isToday: false,
      isTomorrow: false,
      isValid: false,
    };
  }

  const targetUtcMidnight = Date.UTC(
    target.getFullYear(),
    target.getMonth(),
    target.getDate()
  );
  const todayUtcMidnight = Date.UTC(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );

  const daysRemaining = Math.round((targetUtcMidnight - todayUtcMidnight) / MS_PER_DAY);
  const absDays = Math.abs(daysRemaining);

  let status: CountdownStatus = 'future';
  if (daysRemaining < 0) {
    status = 'past';
  } else if (daysRemaining === 0) {
    status = 'today';
  } else if (daysRemaining === 1) {
    status = 'tomorrow';
  }

  return {
    daysRemaining,
    absDays,
    status,
    isPast: daysRemaining < 0,
    isToday: daysRemaining === 0,
    isTomorrow: daysRemaining === 1,
    isValid: true,
  };
}

export function formatRemainingDaysLabel(
  daysRemaining: number,
  language: Language
): string {
  if (daysRemaining === 0) {
    return language === 'ar' ? 'النهارده اليوم المنتظر! 🎉' : 'Today is the big day! 🎉';
  }
  if (daysRemaining === 1) {
    return language === 'ar' ? 'فاضل يوم واحد' : '1 day left';
  }
  if (daysRemaining < 0) {
    return language === 'ar' ? 'الحدث انتهى' : 'Event has passed';
  }

  if (language === 'ar') {
    if (daysRemaining === 2) return 'فاضل يومين';
    if (daysRemaining >= 3 && daysRemaining <= 10) {
      return `فاضل ${daysRemaining} أيام`;
    }
    return `فاضل ${daysRemaining} يوم`;
  }

  return `${daysRemaining} days left`;
}

export function formatCountdownSentence(
  title: string,
  daysRemaining: number,
  language: Language
): string {
  if (daysRemaining === 0) {
    return language === 'ar'
      ? `النهارده ${title}! 🎉`
      : `Today is ${title}! 🎉`;
  }
  if (daysRemaining === 1) {
    return language === 'ar'
      ? `بكرة اليوم المنتظر: ${title}!`
      : `Tomorrow is ${title}!`;
  }
  if (daysRemaining < 0) {
    const abs = Math.abs(daysRemaining);
    if (language === 'ar') {
      if (abs === 1) return `فات يوم واحد على ${title}`;
      if (abs === 2) return `فات يومين على ${title}`;
      if (abs >= 3 && abs <= 10) return `فات ${abs} أيام على ${title}`;
      return `فات ${abs} يوم على ${title}`;
    }
    return abs === 1
      ? `1 day since ${title}`
      : `${abs} days since ${title}`;
  }

  if (language === 'ar') {
    return `${formatRemainingDaysLabel(daysRemaining, 'ar')} على ${title}! 🎉`;
  }
  return `${daysRemaining} days left until ${title}! 🎉`;
}

export function partitionAndSortReminders(
  reminders: Reminder[],
  referenceDate: Date = new Date()
): { upcoming: Reminder[]; pastOrCompleted: Reminder[] } {
  const upcoming: Array<{ reminder: Reminder; days: number }> = [];
  const pastOrCompleted: Array<{ reminder: Reminder; days: number }> = [];

  for (const reminder of reminders) {
    const countdown = calculateCountdown(reminder.eventDate, referenceDate);
    if (!reminder.completed && !countdown.isPast) {
      upcoming.push({ reminder, days: countdown.daysRemaining });
    } else {
      pastOrCompleted.push({ reminder, days: countdown.daysRemaining });
    }
  }

  upcoming.sort((a, b) => {
    if (a.days !== b.days) return a.days - b.days;
    return a.reminder.createdAt - b.reminder.createdAt;
  });

  pastOrCompleted.sort((a, b) => {
    if (a.days !== b.days) return b.days - a.days;
    return b.reminder.updatedAt - a.reminder.updatedAt;
  });

  return {
    upcoming: upcoming.map((x) => x.reminder),
    pastOrCompleted: pastOrCompleted.map((x) => x.reminder),
  };
}
