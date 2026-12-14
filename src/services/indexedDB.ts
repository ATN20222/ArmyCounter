import type { AppSettings, Reminder } from '../types/reminder';
import { DEFAULT_APP_SETTINGS } from '../types/reminder';

const DB_NAME = 'personal-countdown-pwa-db';
const DB_VERSION = 1;
const REMINDERS_STORE = 'reminders';
const SETTINGS_STORE = 'settings';
const SETTINGS_KEY = 'app_settings';

interface SettingsRecord {
  key: string;
  value: AppSettings;
}

let dbPromise: Promise<IDBDatabase> | null = null;

export function isIndexedDBSupported(): boolean {
  return typeof window !== 'undefined' && 'indexedDB' in window;
}

export function openDatabase(): Promise<IDBDatabase> {
  if (!isIndexedDBSupported()) {
    return Promise.reject(new Error('INDEXEDDB_UNSUPPORTED'));
  }

  if (dbPromise) {
    return dbPromise;
  }

  dbPromise = new Promise((resolve, reject) => {
    const request = window.indexedDB.open(DB_NAME, DB_VERSION);

    request.onupgradeneeded = (event) => {
      const db = (event.target as IDBOpenDBRequest).result;

      if (!db.objectStoreNames.contains(REMINDERS_STORE)) {
        const remindersStore = db.createObjectStore(REMINDERS_STORE, {
          keyPath: 'id',
        });
        remindersStore.createIndex('eventDate', 'eventDate', { unique: false });
        remindersStore.createIndex('updatedAt', 'updatedAt', { unique: false });
      }

      if (!db.objectStoreNames.contains(SETTINGS_STORE)) {
        db.createObjectStore(SETTINGS_STORE, { keyPath: 'key' });
      }
    };

    request.onsuccess = () => {
      const db = request.result;
      db.onversionchange = () => {
        db.close();
        dbPromise = null;
      };
      resolve(db);
    };

    request.onerror = () => {
      dbPromise = null;
      reject(request.error ?? new Error('INDEXEDDB_OPEN_FAILED'));
    };

    request.onblocked = () => {
      dbPromise = null;
      reject(new Error('INDEXEDDB_BLOCKED'));
    };
  });

  return dbPromise;
}

export async function getAllRemindersFromDB(): Promise<Reminder[]> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REMINDERS_STORE, 'readonly');
    const store = tx.objectStore(REMINDERS_STORE);
    const req = store.getAll();

    req.onsuccess = () => resolve((req.result as Reminder[]) ?? []);
    req.onerror = () => reject(req.error ?? new Error('INDEXEDDB_READ_FAILED'));
  });
}

export async function putReminderInDB(reminder: Reminder): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REMINDERS_STORE, 'readwrite');
    const store = tx.objectStore(REMINDERS_STORE);
    store.put(reminder);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('INDEXEDDB_WRITE_FAILED'));
  });
}

export async function bulkPutRemindersInDB(reminders: Reminder[]): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REMINDERS_STORE, 'readwrite');
    const store = tx.objectStore(REMINDERS_STORE);
    for (const item of reminders) {
      store.put(item);
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('INDEXEDDB_BULK_WRITE_FAILED'));
  });
}

export async function deleteReminderFromDB(id: string): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REMINDERS_STORE, 'readwrite');
    const store = tx.objectStore(REMINDERS_STORE);
    store.delete(id);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('INDEXEDDB_DELETE_FAILED'));
  });
}

export async function replaceRemindersInDB(reminders: Reminder[]): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(REMINDERS_STORE, 'readwrite');
    const store = tx.objectStore(REMINDERS_STORE);
    store.clear();
    for (const item of reminders) {
      store.put(item);
    }

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('INDEXEDDB_REPLACE_FAILED'));
  });
}

export async function getSettingsFromDB(): Promise<AppSettings> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SETTINGS_STORE, 'readonly');
    const store = tx.objectStore(SETTINGS_STORE);
    const req = store.get(SETTINGS_KEY);

    req.onsuccess = () => {
      const record = req.result as SettingsRecord | undefined;
      if (!record?.value) {
        resolve({ ...DEFAULT_APP_SETTINGS });
        return;
      }
      resolve({
        ...DEFAULT_APP_SETTINGS,
        ...record.value,
        notificationHistory: Array.isArray(record.value.notificationHistory)
          ? record.value.notificationHistory
          : [],
      });
    };
    req.onerror = () => reject(req.error ?? new Error('INDEXEDDB_SETTINGS_READ_FAILED'));
  });
}

export async function saveSettingsInDB(settings: AppSettings): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(SETTINGS_STORE, 'readwrite');
    const store = tx.objectStore(SETTINGS_STORE);
    store.put({ key: SETTINGS_KEY, value: settings } satisfies SettingsRecord);

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('INDEXEDDB_SETTINGS_WRITE_FAILED'));
  });
}

export async function clearAllDatabaseData(): Promise<void> {
  const db = await openDatabase();
  return new Promise((resolve, reject) => {
    const tx = db.transaction([REMINDERS_STORE, SETTINGS_STORE], 'readwrite');
    tx.objectStore(REMINDERS_STORE).clear();
    tx.objectStore(SETTINGS_STORE).clear();

    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('INDEXEDDB_CLEAR_FAILED'));
  });
}
