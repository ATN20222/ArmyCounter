import type { Reminder, ReminderInput } from '../types/reminder';
import { isValidDateString } from '../utils/dateUtils';
import {
  deleteReminderFromDB,
  getAllRemindersFromDB,
  putReminderInDB,
} from './indexedDB';

export interface ReminderValidationErrors {
  title?: 'validation.titleRequired';
  eventDate?: 'validation.dateRequired' | 'validation.dateInvalid';
}

export function generateId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `rem_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}

export function validateReminderInput(input: ReminderInput): ReminderValidationErrors {
  const errors: ReminderValidationErrors = {};

  if (!input.title || input.title.trim().length === 0) {
    errors.title = 'validation.titleRequired';
  }

  if (!input.eventDate || input.eventDate.trim().length === 0) {
    errors.eventDate = 'validation.dateRequired';
  } else if (!isValidDateString(input.eventDate)) {
    errors.eventDate = 'validation.dateInvalid';
  }

  return errors;
}

export async function fetchAllReminders(): Promise<Reminder[]> {
  return getAllRemindersFromDB();
}

export async function createReminder(input: ReminderInput): Promise<Reminder> {
  const now = Date.now();
  const reminder: Reminder = {
    id: generateId(),
    title: input.title.trim(),
    eventDate: input.eventDate.trim(),
    description: input.description?.trim() || undefined,
    notificationEnabled: Boolean(input.notificationEnabled),
    completed: false,
    createdAt: now,
    updatedAt: now,
  };

  await putReminderInDB(reminder);
  return reminder;
}

export async function updateReminder(
  existing: Reminder,
  input: ReminderInput
): Promise<Reminder> {
  const updated: Reminder = {
    ...existing,
    title: input.title.trim(),
    eventDate: input.eventDate.trim(),
    description: input.description?.trim() || undefined,
    notificationEnabled: Boolean(input.notificationEnabled),
    updatedAt: Date.now(),
  };

  await putReminderInDB(updated);
  return updated;
}

export async function setReminderNotification(
  existing: Reminder,
  enabled: boolean
): Promise<Reminder> {
  const updated: Reminder = {
    ...existing,
    notificationEnabled: enabled,
    updatedAt: Date.now(),
  };
  await putReminderInDB(updated);
  return updated;
}

export async function setReminderCompleted(
  existing: Reminder,
  completed: boolean
): Promise<Reminder> {
  const updated: Reminder = {
    ...existing,
    completed,
    updatedAt: Date.now(),
  };
  await putReminderInDB(updated);
  return updated;
}

export async function removeReminder(id: string): Promise<void> {
  await deleteReminderFromDB(id);
}
