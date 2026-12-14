import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import type { Reminder, ReminderInput } from '../../types/reminder';
import {
  validateReminderInput,
  type ReminderValidationErrors,
} from '../../services/reminderService';

interface ReminderFormProps {
  open: boolean;
  initialReminder?: Reminder | null;
  onSave: (input: ReminderInput) => Promise<void>;
  onCancel: () => void;
}

export const ReminderForm: React.FC<ReminderFormProps> = ({
  open,
  initialReminder,
  onSave,
  onCancel,
}) => {
  const { t } = useTranslation();
  const [title, setTitle] = useState('');
  const [eventDate, setEventDate] = useState('');
  const [description, setDescription] = useState('');
  const [notificationEnabled, setNotificationEnabled] = useState(true);
  const [errors, setErrors] = useState<ReminderValidationErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (!open) return;
    if (initialReminder) {
      setTitle(initialReminder.title);
      setEventDate(initialReminder.eventDate);
      setDescription(initialReminder.description ?? '');
      setNotificationEnabled(initialReminder.notificationEnabled);
    } else {
      setTitle('');
      setEventDate('');
      setDescription('');
      setNotificationEnabled(true);
    }
    setErrors({});
    setIsSubmitting(false);
  }, [open, initialReminder]);

  useEffect(() => {
    if (!open) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const isEditing = Boolean(initialReminder);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload: ReminderInput = {
      title,
      eventDate,
      description,
      notificationEnabled,
    };

    const validation = validateReminderInput(payload);
    if (validation.title || validation.eventDate) {
      setErrors(validation);
      return;
    }

    setIsSubmitting(true);
    try {
      await onSave(payload);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/50 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-form-title"
      onClick={onCancel}
    >
      <div
        className="w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-slate-200 dark:bg-slate-700 sm:hidden" />

        <div className="flex items-center justify-between gap-4">
          <h2
            id="reminder-form-title"
            className="text-xl font-bold text-slate-900 dark:text-slate-100"
          >
            {isEditing ? t('form.editTitle') : t('form.addTitle')}
          </h2>
          <button
            type="button"
            onClick={onCancel}
            aria-label={t('form.cancel')}
            className="min-h-[44px] min-w-[44px] -m-2 flex items-center justify-center rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-teal-600"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="reminder-title"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t('form.titleLabel')}
            </label>
            <input
              id="reminder-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              placeholder={t('form.titlePlaceholder')}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'reminder-title-error' : undefined}
              className="w-full min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            {errors.title && (
              <p
                id="reminder-title-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {t(errors.title)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reminder-date"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t('form.dateLabel')}
            </label>
            <input
              id="reminder-date"
              type="date"
              value={eventDate}
              onChange={(e) => {
                setEventDate(e.target.value);
                if (errors.eventDate) {
                  setErrors((prev) => ({ ...prev, eventDate: undefined }));
                }
              }}
              aria-invalid={Boolean(errors.eventDate)}
              aria-describedby={errors.eventDate ? 'reminder-date-error' : undefined}
              className="w-full min-h-[48px] rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-2.5 text-base text-slate-900 dark:text-slate-100 focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
            {errors.eventDate && (
              <p
                id="reminder-date-error"
                role="alert"
                className="mt-1.5 text-xs font-medium text-rose-600 dark:text-rose-400"
              >
                {t(errors.eventDate)}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="reminder-description"
              className="block text-sm font-medium text-slate-800 dark:text-slate-200 mb-1.5"
            >
              {t('form.descriptionLabel')}
            </label>
            <textarea
              id="reminder-description"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={t('form.descriptionPlaceholder')}
              className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 px-4 py-3 text-base text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-teal-600 focus:bg-white dark:focus:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-teal-600/20 resize-none"
            />
          </div>

          <div className="flex items-center justify-between gap-4 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/60 p-4">
            <div className="min-w-0">
              <span className="block text-sm font-medium text-slate-900 dark:text-slate-100">
                {t('form.notificationLabel')}
              </span>
              <span className="mt-0.5 block text-xs text-slate-500 dark:text-slate-400">
                {t('form.notificationHint')}
              </span>
            </div>

            <button
              type="button"
              role="switch"
              aria-checked={notificationEnabled}
              aria-label={t('form.notificationLabel')}
              onClick={() => setNotificationEnabled((prev) => !prev)}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors focus-visible:outline-2 focus-visible:outline-teal-600 ${
                notificationEnabled
                  ? 'bg-teal-700 dark:bg-teal-600'
                  : 'bg-slate-300 dark:bg-slate-700'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                  notificationEnabled
                    ? 'ltr:translate-x-6 rtl:-translate-x-6'
                    : 'ltr:translate-x-1 rtl:-translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="pt-2 flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5">
            <button
              type="button"
              onClick={onCancel}
              className="min-h-[48px] px-5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors"
            >
              {t('form.cancel')}
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="min-h-[48px] px-6 py-2.5 rounded-xl bg-teal-700 hover:bg-teal-800 dark:bg-teal-600 dark:hover:bg-teal-500 text-sm font-semibold text-white transition-colors disabled:opacity-60"
            >
              {isEditing ? t('form.saveChanges') : t('form.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
