import type { Student } from '../types';

const DB_NAME = 'siduk_media_db';
const DB_VERSION = 1;
const STUDENT_PHOTOS_STORE = 'student_photos';
const APP_MEDIA_STORE = 'app_media';

export type StudentPhotoSlot = 'masuk' | 'tamat';

export interface CompressOptions {
  maxWidth?: number;
  maxHeight?: number;
  quality?: number;
  preserveAlpha?: boolean;
}

let dbPromise: Promise<IDBDatabase> | null = null;

function openMediaDb(): Promise<IDBDatabase> {
  if (typeof indexedDB === 'undefined') {
    return Promise.reject(new Error('IndexedDB tidak tersedia di browser ini.'));
  }
  if (!dbPromise) {
    dbPromise = new Promise<IDBDatabase>((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STUDENT_PHOTOS_STORE)) {
          db.createObjectStore(STUDENT_PHOTOS_STORE);
        }
        if (!db.objectStoreNames.contains(APP_MEDIA_STORE)) {
          db.createObjectStore(APP_MEDIA_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => {
        dbPromise = null;
        reject(req.error || new Error('Gagal membuka penyimpanan foto browser.'));
      };
    });
  }
  return dbPromise;
}

export function isDataUrl(value?: string | null): value is string {
  return typeof value === 'string' && value.startsWith('data:image/');
}

export function isAnyDataUrl(value?: string | null): value is string {
  return typeof value === 'string' && value.startsWith('data:');
}

function makeStudentPhotoKey(studentId: string, slot: StudentPhotoSlot): string {
  return `${studentId}:${slot}`;
}

export async function compressImageDataUrl(
  dataUrl: string,
  options: CompressOptions = {}
): Promise<string> {
  if (!isDataUrl(dataUrl)) return dataUrl;
  const { maxWidth = 420, maxHeight = 560, quality = 0.82, preserveAlpha = false } = options;

  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error('Gagal memuat gambar untuk kompresi.'));
      el.src = dataUrl;
    });

    const srcW = img.naturalWidth || img.width;
    const srcH = img.naturalHeight || img.height;
    if (!srcW || !srcH) return dataUrl;

    const scale = Math.min(1, maxWidth / srcW, maxHeight / srcH);
    const targetW = Math.max(1, Math.round(srcW * scale));
    const targetH = Math.max(1, Math.round(srcH * scale));

    const canvas = document.createElement('canvas');
    canvas.width = targetW;
    canvas.height = targetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) return dataUrl;

    if (!preserveAlpha) {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, targetW, targetH);
    }
    ctx.drawImage(img, 0, 0, targetW, targetH);

    const mime = preserveAlpha ? 'image/png' : 'image/jpeg';
    const compressed = preserveAlpha
      ? canvas.toDataURL(mime)
      : canvas.toDataURL(mime, quality);

    // If PNG ended up bigger than original and alpha wasn't strictly smaller, keep original
    if (compressed.length < dataUrl.length || scale < 1) {
      return compressed;
    }
    return dataUrl;
  } catch {
    return dataUrl;
  }
}

export async function compressImageFile(
  file: File,
  options: CompressOptions = {}
): Promise<string> {
  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file gambar.'));
    reader.readAsDataURL(file);
  });
  if (!rawDataUrl) return '';
  return compressImageDataUrl(rawDataUrl, options);
}

export async function saveStudentPhoto(
  studentId: string,
  slot: StudentPhotoSlot,
  dataUrl: string
): Promise<boolean> {
  if (!studentId || !isAnyDataUrl(dataUrl)) return false;
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STUDENT_PHOTOS_STORE, 'readwrite');
      tx.objectStore(STUDENT_PHOTOS_STORE).put(dataUrl, makeStudentPhotoKey(studentId, slot));
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function saveStudentPhotosBatch(
  entries: Array<{ studentId: string; slot: StudentPhotoSlot; dataUrl: string }>
): Promise<boolean> {
  const valid = entries.filter((e) => e.studentId && isAnyDataUrl(e.dataUrl));
  if (valid.length === 0) return true;
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STUDENT_PHOTOS_STORE, 'readwrite');
      const store = tx.objectStore(STUDENT_PHOTOS_STORE);
      for (const entry of valid) {
        store.put(entry.dataUrl, makeStudentPhotoKey(entry.studentId, entry.slot));
      }
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function loadAllStudentPhotos(): Promise<Map<string, { masuk?: string; tamat?: string }>> {
  const map = new Map<string, { masuk?: string; tamat?: string }>();
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STUDENT_PHOTOS_STORE, 'readonly');
      const req = tx.objectStore(STUDENT_PHOTOS_STORE).openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve();
          return;
        }
        const key = String(cursor.key || '');
        const value = typeof cursor.value === 'string' ? cursor.value : '';
        if (value) {
          const splitIdx = key.lastIndexOf(':');
          if (splitIdx > 0) {
            const studentId = key.slice(0, splitIdx);
            const slot = key.slice(splitIdx + 1) as StudentPhotoSlot;
            const current = map.get(studentId) || {};
            if (slot === 'masuk') current.masuk = value;
            else if (slot === 'tamat') current.tamat = value;
            map.set(studentId, current);
          }
        }
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore IndexedDB read errors
  }
  return map;
}

export async function saveAppMedia(key: string, dataUrl: string): Promise<boolean> {
  if (!key || !isAnyDataUrl(dataUrl)) return false;
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(APP_MEDIA_STORE, 'readwrite');
      tx.objectStore(APP_MEDIA_STORE).put(dataUrl, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function deleteAppMedia(key: string): Promise<void> {
  if (!key) return;
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(APP_MEDIA_STORE, 'readwrite');
      tx.objectStore(APP_MEDIA_STORE).delete(key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export async function loadAllAppMedia(): Promise<Record<string, string>> {
  const result: Record<string, string> = {};
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(APP_MEDIA_STORE, 'readonly');
      const req = tx.objectStore(APP_MEDIA_STORE).openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve();
          return;
        }
        const key = String(cursor.key || '');
        if (key && typeof cursor.value === 'string' && cursor.value) {
          result[key] = cursor.value;
        }
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });
  } catch {
    // ignore
  }
  return result;
}

export async function clearAllMedia(): Promise<void> {
  try {
    const db = await openMediaDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([STUDENT_PHOTOS_STORE, APP_MEDIA_STORE], 'readwrite');
      tx.objectStore(STUDENT_PHOTOS_STORE).clear();
      tx.objectStore(APP_MEDIA_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // ignore
  }
}

export function stripDataPhotosFromStudents(students: Student[]): Student[] {
  return students.map((s) => {
    const hasDataMasuk = isAnyDataUrl(s.photoUrl);
    const hasDataTamat = isAnyDataUrl(s.photoUrlTamat);
    if (!hasDataMasuk && !hasDataTamat) return s;
    return {
      ...s,
      photoUrl: hasDataMasuk ? '' : s.photoUrl,
      photoUrlTamat: hasDataTamat ? '' : s.photoUrlTamat,
    };
  });
}

export function extractDataPhotosFromStudents(
  students: Student[]
): Array<{ studentId: string; slot: StudentPhotoSlot; dataUrl: string }> {
  const entries: Array<{ studentId: string; slot: StudentPhotoSlot; dataUrl: string }> = [];
  for (const s of students) {
    if (!s.id) continue;
    if (isAnyDataUrl(s.photoUrl)) {
      entries.push({ studentId: s.id, slot: 'masuk', dataUrl: s.photoUrl });
    }
    if (isAnyDataUrl(s.photoUrlTamat)) {
      entries.push({ studentId: s.id, slot: 'tamat', dataUrl: s.photoUrlTamat });
    }
  }
  return entries;
}

export function safeSaveStudentsTextOnly(students: Student[]): boolean {
  try {
    const compact = stripDataPhotosFromStudents(students);
    localStorage.setItem('siduk_students', JSON.stringify(compact));
    return true;
  } catch {
    return false;
  }
}

export function stripDataUrl(value?: string): string {
  return isAnyDataUrl(value) ? '' : value || '';
}
