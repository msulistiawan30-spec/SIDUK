import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  writeBatch,
  query,
  where,
  limit,
  serverTimestamp,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import type { SchoolClass, SchoolSettings } from '../types';

// Reuse existing Firebase app instance if already initialized (e.g. by googleDriveService)
const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);

const cloudGoogleProvider = new GoogleAuthProvider();
cloudGoogleProvider.setCustomParameters({
  prompt: 'select_account',
});

// =========================================================================
// STARTUP CONNECTION CHECK
// =========================================================================
let connectionTested = false;
export async function testConnection(): Promise<void> {
  if (connectionTested) return;
  connectionTested = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

testConnection();

// =========================================================================
// STRUCTURED FIRESTORE ERROR HANDLER
// =========================================================================
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// =========================================================================
// BLUEPRINT VALIDATION & SANITIZATION CONSTANTS (mirrors firebase-blueprint.json)
// =========================================================================
const ID_PATTERN = /^[a-zA-Z0-9_\-]+$/;
const LIMITS = {
  id: 128,
  className: 100,
  programKeahlian: 150,
  homeroomTeacher: 150,
  homeroomNip: 80,
  room: 100,
  studentCountMin: 0,
  studentCountMax: 1000,
  settingId: 64,
  schoolName: 180,
  npsn: 40,
  nss: 40,
  principalName: 150,
  principalNip: 80,
  administrationHead: 150,
  administrationNip: 80,
  activeAcademicYear: 40,
  curriculum: 120,
} as const;

const VALID_GRADES = new Set(['X', 'XI', 'XII']);
const VALID_FASES = new Set(['E', 'F']);
const VALID_SEMESTERS = new Set(['1 (Ganjil)', '2 (Genap)']);
const VALID_JENJANG = new Set(['SMK', 'SMA', 'MA', 'SMP', 'MTs', 'SD']);

function sanitizeId(raw: string, fallback = 'item'): string {
  const cleaned = String(raw || '')
    .trim()
    .replace(/[^a-zA-Z0-9_\-]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, LIMITS.id);
  return cleaned && ID_PATTERN.test(cleaned) ? cleaned : fallback;
}

function clampStr(raw: unknown, max: number, fallback = ''): string {
  const str = String(raw ?? '').trim();
  if (!str) return fallback;
  return str.slice(0, max);
}

function sanitizeClassPayload(cls: SchoolClass, uid: string) {
  const id = sanitizeId(cls.id, sanitizeId(cls.name, 'kelas'));
  const gradeLevel = VALID_GRADES.has(cls.gradeLevel) ? cls.gradeLevel : 'X';
  const fase = VALID_FASES.has(cls.fase) ? cls.fase : gradeLevel === 'X' ? 'E' : 'F';
  const rawCount = Number.isFinite(cls.studentCount) ? Math.round(cls.studentCount) : 0;
  const studentCount = Math.min(LIMITS.studentCountMax, Math.max(LIMITS.studentCountMin, rawCount));

  return {
    id,
    name: clampStr(cls.name, LIMITS.className, id),
    gradeLevel,
    programKeahlian: clampStr(cls.programKeahlian, LIMITS.programKeahlian, 'Umum'),
    fase,
    homeroomTeacher: clampStr(cls.homeroomTeacher, LIMITS.homeroomTeacher, 'Belum ditentukan'),
    homeroomNip: clampStr(cls.homeroomNip, LIMITS.homeroomNip, '-'),
    studentCount,
    room: clampStr(cls.room, LIMITS.room, '-'),
    updatedBy: sanitizeId(uid, 'unknown'),
  };
}

function sanitizeSettingsPayload(settings: SchoolSettings) {
  const academicYear = clampStr(settings.activeAcademicYear, LIMITS.activeAcademicYear, '2026/2027');
  const activeSemester = VALID_SEMESTERS.has(settings.activeSemester)
    ? settings.activeSemester
    : '1 (Ganjil)';
  const activeJenjang = VALID_JENJANG.has(settings.activeJenjang) ? settings.activeJenjang : 'SMK';

  return {
    id: 'main',
    name: clampStr(settings.name, LIMITS.schoolName, 'SMK'),
    npsn: clampStr(settings.npsn, LIMITS.npsn, ''),
    nss: clampStr(settings.nss, LIMITS.nss, ''),
    principalName: clampStr(settings.principalName, LIMITS.principalName, ''),
    principalNip: clampStr(settings.principalNip, LIMITS.principalNip, ''),
    administrationHead: clampStr(settings.administrationHead, LIMITS.administrationHead, ''),
    administrationNip: clampStr(settings.administrationNip, LIMITS.administrationNip, ''),
    activeAcademicYear: academicYear.length >= 4 ? academicYear : '2026/2027',
    activeSemester,
    activeJenjang,
    curriculum: clampStr(settings.curriculum, LIMITS.curriculum, ''),
  };
}

export function isAssignedTeacher(name?: string | null): boolean {
  const t = (name || '').trim();
  return Boolean(t && t !== '-' && !t.toLowerCase().includes('belum ditentukan'));
}

// =========================================================================
// AUTH HELPERS FOR CLOUD SYNC
// =========================================================================
export function subscribeCloudAuth(cb: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, cb);
}

export async function signInCloudWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, cloudGoogleProvider);
  return result.user;
}

export async function signOutCloud(): Promise<void> {
  await signOut(auth);
}

// =========================================================================
// FIRESTORE OPERATIONS: SCHOOL CLASSES & WALI KELAS
// =========================================================================
export async function loadClassesFromCloud(): Promise<SchoolClass[]> {
  const user = auth.currentUser;
  if (!user) return [];
  const path = 'schoolClasses';
  try {
    const q = query(collection(db, path), limit(100));
    const snapshot = await getDocs(q);
    return snapshot.docs.map((d) => {
      const data = d.data();
      return {
        id: String(data.id || d.id),
        name: String(data.name || ''),
        gradeLevel: (VALID_GRADES.has(data.gradeLevel) ? data.gradeLevel : 'X') as 'X' | 'XI' | 'XII',
        programKeahlian: String(data.programKeahlian || ''),
        fase: (VALID_FASES.has(data.fase) ? data.fase : 'E') as 'E' | 'F',
        homeroomTeacher: String(data.homeroomTeacher || 'Belum ditentukan'),
        homeroomNip: String(data.homeroomNip || '-'),
        studentCount: Number(data.studentCount) || 0,
        room: String(data.room || '-'),
      };
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, path);
  }
}

export async function saveClassToCloud(cls: SchoolClass): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const payload = sanitizeClassPayload(cls, user.uid);
  const path = `schoolClasses/${payload.id}`;
  const ref = doc(db, 'schoolClasses', payload.id);
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: payload.name,
        gradeLevel: payload.gradeLevel,
        programKeahlian: payload.programKeahlian,
        fase: payload.fase,
        homeroomTeacher: payload.homeroomTeacher,
        homeroomNip: payload.homeroomNip,
        studentCount: payload.studentCount,
        room: payload.room,
        updatedBy: payload.updatedBy,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteClassFromCloud(classId: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const safeId = classId.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  if (!safeId) return;
  const path = `schoolClasses/${safeId}`;
  try {
    await deleteDoc(doc(db, 'schoolClasses', safeId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function syncAllClassesToCloud(classes: SchoolClass[]): Promise<number> {
  const user = auth.currentUser;
  if (!user) throw new Error('Belum masuk ke akun Google untuk sinkronisasi cloud.');
  const path = 'schoolClasses';
  try {
    const existingSnap = await getDocs(query(collection(db, path), limit(100)));
    const existingIds = new Set(existingSnap.docs.map((d) => d.id));

    const batch = writeBatch(db);
    const items = classes.slice(0, 100);
    for (const cls of items) {
      const payload = sanitizeClassPayload(cls, user.uid);
      const ref = doc(db, path, payload.id);
      if (existingIds.has(payload.id)) {
        batch.update(ref, {
          name: payload.name,
          gradeLevel: payload.gradeLevel,
          programKeahlian: payload.programKeahlian,
          fase: payload.fase,
          homeroomTeacher: payload.homeroomTeacher,
          homeroomNip: payload.homeroomNip,
          studentCount: payload.studentCount,
          room: payload.room,
          updatedBy: payload.updatedBy,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(ref, {
          ...payload,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    }
    await batch.commit();
    return items.length;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// FIRESTORE OPERATIONS: SCHOOL SETTINGS
// =========================================================================
export async function loadSchoolSettingsFromCloud(): Promise<Partial<SchoolSettings> | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const path = 'schoolSettings/main';
  try {
    const snap = await getDoc(doc(db, 'schoolSettings', 'main'));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      name: String(data.name || ''),
      npsn: String(data.npsn || ''),
      nss: String(data.nss || ''),
      principalName: String(data.principalName || ''),
      principalNip: String(data.principalNip || ''),
      administrationHead: String(data.administrationHead || ''),
      administrationNip: String(data.administrationNip || ''),
      activeAcademicYear: String(data.activeAcademicYear || '2026/2027'),
      activeSemester: (VALID_SEMESTERS.has(data.activeSemester)
        ? data.activeSemester
        : '1 (Ganjil)') as '1 (Ganjil)' | '2 (Genap)',
      activeJenjang: (VALID_JENJANG.has(data.activeJenjang)
        ? data.activeJenjang
        : 'SMK') as SchoolSettings['activeJenjang'],
      curriculum: String(data.curriculum || ''),
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveSchoolSettingsToCloud(settings: SchoolSettings): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const payload = sanitizeSettingsPayload(settings);
  const path = 'schoolSettings/main';
  const ref = doc(db, 'schoolSettings', 'main');
  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await updateDoc(ref, {
        name: payload.name,
        npsn: payload.npsn,
        nss: payload.nss,
        principalName: payload.principalName,
        principalNip: payload.principalNip,
        administrationHead: payload.administrationHead,
        administrationNip: payload.administrationNip,
        activeAcademicYear: payload.activeAcademicYear,
        activeSemester: payload.activeSemester,
        activeJenjang: payload.activeJenjang,
        curriculum: payload.curriculum,
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(ref, {
        ...payload,
        ownerId: sanitizeId(user.uid, 'unknown'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

// =========================================================================
// FULL APP DATASET SYNC (ALL SIDUK MODULES)
// =========================================================================
export type CloudDatasetKey =
  | 'students'
  | 'programs'
  | 'mataPelajaran'
  | 'tujuanPembelajaran'
  | 'studentGrades'
  | 'pkl'
  | 'ukk'
  | 'mutasi'
  | 'kelulusan'
  | 'lulusMassal'
  | 'arsipAlumni'
  | 'tracerAlumni'
  | 'inspections'
  | 'userProfile'
  | 'auditLogs'
  | 'rbacUsers';

export interface CloudDatasetSpec {
  key: CloudDatasetKey;
  localStorageKey: string;
  label: string;
  storageType: 'list' | 'map' | 'object';
  chunkSize: number;
  maxItems?: number;
}

export const CLOUD_DATASETS: CloudDatasetSpec[] = [
  { key: 'students', localStorageKey: 'siduk_students', label: 'Data Peserta Didik', storageType: 'list', chunkSize: 100 },
  { key: 'programs', localStorageKey: 'siduk_programs', label: 'Program Keahlian', storageType: 'list', chunkSize: 100 },
  { key: 'mataPelajaran', localStorageKey: 'siduk_mata_pelajaran', label: 'Mata Pelajaran', storageType: 'list', chunkSize: 150 },
  { key: 'tujuanPembelajaran', localStorageKey: 'siduk_tujuan_pembelajaran', label: 'Tujuan Pembelajaran', storageType: 'list', chunkSize: 150 },
  { key: 'studentGrades', localStorageKey: 'siduk_student_grades_map', label: 'Olah Nilai & Rapor', storageType: 'map', chunkSize: 30 },
  { key: 'pkl', localStorageKey: 'siduk_pkl_datastore', label: 'Manajemen PKL', storageType: 'map', chunkSize: 10 },
  { key: 'ukk', localStorageKey: 'siduk_ukk_datastore', label: 'Manajemen UKK', storageType: 'map', chunkSize: 10 },
  { key: 'mutasi', localStorageKey: 'siduk_mutasi_datastore', label: 'Manajemen Mutasi', storageType: 'list', chunkSize: 100 },
  { key: 'kelulusan', localStorageKey: 'siduk_kelulusan_datastore', label: 'Manajemen Kelulusan', storageType: 'list', chunkSize: 100 },
  { key: 'lulusMassal', localStorageKey: 'siduk_lulus_massal_students', label: 'Kelulusan Massal', storageType: 'list', chunkSize: 100 },
  { key: 'arsipAlumni', localStorageKey: 'siduk_arsip_alumni_mutasi_data', label: 'Arsip Alumni & Mutasi', storageType: 'list', chunkSize: 100 },
  { key: 'tracerAlumni', localStorageKey: 'siduk_alumni_tracer_datastore', label: 'Tracer Study Alumni', storageType: 'list', chunkSize: 100 },
  { key: 'inspections', localStorageKey: 'siduk_inspections', label: 'Buku Pemeriksaan', storageType: 'list', chunkSize: 100 },
  { key: 'userProfile', localStorageKey: 'siduk_user_profile', label: 'Profil Pengguna', storageType: 'object', chunkSize: 1 },
  { key: 'auditLogs', localStorageKey: 'siduk_audit_logs', label: 'Audit Log Sistem', storageType: 'list', chunkSize: 100, maxItems: 200 },
  { key: 'rbacUsers', localStorageKey: 'buku_induk_rbac_users_v1', label: 'Akun Pengguna & RBAC', storageType: 'list', chunkSize: 50 },
];

const DATASET_SPEC_BY_KEY = new Map<CloudDatasetKey, CloudDatasetSpec>(
  CLOUD_DATASETS.map((spec) => [spec.key, spec])
);

const MAX_CHUNKS = 200;

/**
 * Recursively strips `undefined` (unsupported by Firestore) and large base64 `data:` blobs
 * so every document stays compact and well below Firestore's 1 MiB limit.
 */
function stripForFirestore(value: unknown): unknown {
  if (value === undefined) return null;
  if (value === null) return null;
  if (typeof value === 'string') {
    if (value.startsWith('data:') && value.length > 200) {
      return '';
    }
    return value;
  }
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : 0;
  }
  if (typeof value === 'boolean') return value;
  if (Array.isArray(value)) {
    return value.map((item) => stripForFirestore(item));
  }
  if (typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === undefined) continue;
      if (typeof v === 'function') continue;
      out[k] = stripForFirestore(v);
    }
    return out;
  }
  return null;
}

export function getLocalDatasetCounts(): Record<CloudDatasetKey, number | null> {
  const counts = {} as Record<CloudDatasetKey, number | null>;
  for (const spec of CLOUD_DATASETS) {
    try {
      const raw = localStorage.getItem(spec.localStorageKey);
      if (!raw) {
        counts[spec.key] = null;
        continue;
      }
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        counts[spec.key] = parsed.length;
      } else if (parsed && typeof parsed === 'object') {
        counts[spec.key] = spec.storageType === 'object' ? 1 : Object.keys(parsed).length;
      } else {
        counts[spec.key] = null;
      }
    } catch {
      counts[spec.key] = null;
    }
  }
  return counts;
}

export function mergeStudentsPreservingLocalPhotos<
  T extends { id?: string; nipd?: string; photoUrl?: string; photoUrlTamat?: string }
>(localStudents: T[], cloudStudents: T[]): T[] {
  const localById = new Map<string, T>();
  const localByNipd = new Map<string, T>();
  for (const s of localStudents) {
    if (s.id) localById.set(s.id, s);
    if (s.nipd) localByNipd.set(s.nipd, s);
  }
  return cloudStudents.map((cs) => {
    const match = (cs.id && localById.get(cs.id)) || (cs.nipd && localByNipd.get(cs.nipd));
    if (!match) return cs;
    const localPhotoIsData = typeof match.photoUrl === 'string' && match.photoUrl.startsWith('data:');
    const localTamatIsData =
      typeof match.photoUrlTamat === 'string' && match.photoUrlTamat.startsWith('data:');
    return {
      ...cs,
      photoUrl: !cs.photoUrl && localPhotoIsData ? match.photoUrl : cs.photoUrl,
      photoUrlTamat: !cs.photoUrlTamat && localTamatIsData ? match.photoUrlTamat : cs.photoUrlTamat,
    };
  });
}

export async function saveDatasetToCloud(
  datasetKey: CloudDatasetKey,
  rawData: unknown
): Promise<{ itemCount: number; chunkCount: number }> {
  const user = auth.currentUser;
  if (!user) throw new Error('Belum masuk ke akun Google untuk sinkronisasi cloud.');
  const spec = DATASET_SPEC_BY_KEY.get(datasetKey);
  if (!spec) throw new Error(`Dataset tidak dikenal: ${datasetKey}`);

  const uid = sanitizeId(user.uid, 'unknown');
  const manifestPath = `appDatasets/${datasetKey}`;
  const manifestRef = doc(db, 'appDatasets', datasetKey);
  const chunksColRef = collection(db, 'appDatasets', datasetKey, 'chunks');

  try {
    const cleaned = stripForFirestore(rawData);
    const chunksToWrite: Array<{ chunkIndex: number; items?: unknown[]; data?: Record<string, unknown> }> = [];
    let itemCount = 0;

    if (spec.storageType === 'list') {
      const list = Array.isArray(cleaned) ? cleaned : [];
      const bounded = spec.maxItems ? list.slice(0, spec.maxItems) : list;
      itemCount = bounded.length;
      for (let i = 0; i < bounded.length && chunksToWrite.length < MAX_CHUNKS; i += spec.chunkSize) {
        chunksToWrite.push({
          chunkIndex: chunksToWrite.length,
          items: bounded.slice(i, i + spec.chunkSize),
        });
      }
    } else if (spec.storageType === 'map') {
      const obj = cleaned && typeof cleaned === 'object' && !Array.isArray(cleaned)
        ? (cleaned as Record<string, unknown>)
        : {};
      const entries = Object.entries(obj);
      itemCount = entries.length;
      for (let i = 0; i < entries.length && chunksToWrite.length < MAX_CHUNKS; i += spec.chunkSize) {
        const sliceObj: Record<string, unknown> = {};
        for (const [k, v] of entries.slice(i, i + spec.chunkSize)) {
          sliceObj[k] = v;
        }
        chunksToWrite.push({
          chunkIndex: chunksToWrite.length,
          data: sliceObj,
        });
      }
    } else {
      const obj = cleaned && typeof cleaned === 'object' && !Array.isArray(cleaned)
        ? (cleaned as Record<string, unknown>)
        : {};
      itemCount = Object.keys(obj).length > 0 ? 1 : 0;
      if (itemCount > 0) {
        chunksToWrite.push({ chunkIndex: 0, data: obj });
      }
    }

    const [manifestSnap, existingChunksSnap] = await Promise.all([
      getDoc(manifestRef),
      getDocs(query(chunksColRef, where('datasetKey', '==', datasetKey), limit(MAX_CHUNKS))),
    ]);
    const existingChunkIds = new Set(existingChunksSnap.docs.map((d) => d.id));
    const nextChunkIds = new Set(chunksToWrite.map((c) => `chunk-${c.chunkIndex}`));

    const batch = writeBatch(db);
    if (manifestSnap.exists()) {
      batch.update(manifestRef, {
        storageType: spec.storageType,
        chunkCount: chunksToWrite.length,
        itemCount,
        updatedBy: uid,
        updatedAt: serverTimestamp(),
      });
    } else {
      batch.set(manifestRef, {
        datasetKey,
        storageType: spec.storageType,
        chunkCount: chunksToWrite.length,
        itemCount,
        updatedBy: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    for (const chunk of chunksToWrite) {
      const chunkId = `chunk-${chunk.chunkIndex}`;
      const chunkRef = doc(db, 'appDatasets', datasetKey, 'chunks', chunkId);
      const payload =
        spec.storageType === 'list'
          ? { chunkIndex: chunk.chunkIndex, items: chunk.items || [], updatedBy: uid, updatedAt: serverTimestamp() }
          : { chunkIndex: chunk.chunkIndex, data: chunk.data || {}, updatedBy: uid, updatedAt: serverTimestamp() };

      if (existingChunkIds.has(chunkId)) {
        batch.update(chunkRef, payload);
      } else {
        batch.set(chunkRef, {
          ...payload,
          datasetKey,
          createdAt: serverTimestamp(),
        });
      }
    }

    // Delete obsolete chunks if dataset shrank
    for (const oldId of existingChunkIds) {
      if (!nextChunkIds.has(oldId)) {
        batch.delete(doc(db, 'appDatasets', datasetKey, 'chunks', oldId));
      }
    }

    await batch.commit();
    return { itemCount, chunkCount: chunksToWrite.length };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, manifestPath);
  }
}

export async function loadDatasetFromCloud(datasetKey: CloudDatasetKey): Promise<unknown | null> {
  const user = auth.currentUser;
  if (!user) return null;
  const spec = DATASET_SPEC_BY_KEY.get(datasetKey);
  if (!spec) return null;

  const manifestPath = `appDatasets/${datasetKey}`;
  try {
    const manifestSnap = await getDoc(doc(db, 'appDatasets', datasetKey));
    if (!manifestSnap.exists()) return null;

    const chunksSnap = await getDocs(
      query(
        collection(db, 'appDatasets', datasetKey, 'chunks'),
        where('datasetKey', '==', datasetKey),
        limit(MAX_CHUNKS)
      )
    );
    const docs = chunksSnap.docs
      .map((d) => d.data())
      .sort((a, b) => Number(a.chunkIndex || 0) - Number(b.chunkIndex || 0));

    if (spec.storageType === 'list') {
      const combined: unknown[] = [];
      for (const d of docs) {
        if (Array.isArray(d.items)) {
          combined.push(...d.items);
        }
      }
      return combined;
    }

    if (spec.storageType === 'map') {
      const merged: Record<string, unknown> = {};
      for (const d of docs) {
        if (d.data && typeof d.data === 'object' && !Array.isArray(d.data)) {
          Object.assign(merged, d.data);
        }
      }
      return merged;
    }

    const first = docs[0];
    return first && first.data && typeof first.data === 'object' ? first.data : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, manifestPath);
  }
}

export interface FullCloudSyncSummary {
  classesCount: number;
  assignedTeachersCount: number;
  settingsSaved: boolean;
  savedModules: { key: CloudDatasetKey; label: string; itemCount: number }[];
  failedModules: { key: CloudDatasetKey; label: string; error: string }[];
  syncedAt: string;
}

export async function syncAllAppDataToCloud(params: {
  classes: SchoolClass[];
  schoolSettings: SchoolSettings;
  overrides?: Partial<Record<CloudDatasetKey, unknown>>;
}): Promise<FullCloudSyncSummary> {
  const user = auth.currentUser;
  if (!user) throw new Error('Belum masuk ke akun Google untuk sinkronisasi cloud.');

  const classesCount = await syncAllClassesToCloud(params.classes);
  const assignedTeachersCount = params.classes.filter((c) =>
    isAssignedTeacher(c.homeroomTeacher)
  ).length;

  await saveSchoolSettingsToCloud(params.schoolSettings);

  const savedModules: { key: CloudDatasetKey; label: string; itemCount: number }[] = [];
  const failedModules: { key: CloudDatasetKey; label: string; error: string }[] = [];

  for (const spec of CLOUD_DATASETS) {
    let rawData: unknown = undefined;
    if (params.overrides && spec.key in params.overrides) {
      rawData = params.overrides[spec.key];
    } else {
      try {
        const stored = localStorage.getItem(spec.localStorageKey);
        if (stored) rawData = JSON.parse(stored);
      } catch {
        rawData = undefined;
      }
    }

    if (rawData === undefined || rawData === null) continue;
    if (Array.isArray(rawData) && rawData.length === 0) continue;
    if (
      !Array.isArray(rawData) &&
      typeof rawData === 'object' &&
      Object.keys(rawData as Record<string, unknown>).length === 0
    ) {
      continue;
    }

    try {
      const result = await saveDatasetToCloud(spec.key, rawData);
      savedModules.push({ key: spec.key, label: spec.label, itemCount: result.itemCount });
    } catch (err) {
      failedModules.push({
        key: spec.key,
        label: spec.label,
        error: err instanceof Error ? err.message : String(err),
      });
    }
  }

  return {
    classesCount,
    assignedTeachersCount,
    settingsSaved: true,
    savedModules,
    failedModules,
    syncedAt: new Date().toLocaleTimeString('id-ID', { hour12: false }),
  };
}

export interface FullCloudLoadResult {
  classes: SchoolClass[];
  settings: Partial<SchoolSettings> | null;
  datasets: Partial<Record<CloudDatasetKey, unknown>>;
  loadedModules: { key: CloudDatasetKey; label: string; itemCount: number }[];
}

export async function loadAllAppDataFromCloud(): Promise<FullCloudLoadResult> {
  const user = auth.currentUser;
  if (!user) {
    return { classes: [], settings: null, datasets: {}, loadedModules: [] };
  }

  const [classes, settings, manifestsSnap] = await Promise.all([
    loadClassesFromCloud(),
    loadSchoolSettingsFromCloud(),
    getDocs(query(collection(db, 'appDatasets'), limit(50))).catch((err) =>
      handleFirestoreError(err, OperationType.LIST, 'appDatasets')
    ),
  ]);

  const availableKeys = new Set<string>(manifestsSnap.docs.map((d) => d.id));
  const datasets: Partial<Record<CloudDatasetKey, unknown>> = {};
  const loadedModules: { key: CloudDatasetKey; label: string; itemCount: number }[] = [];

  for (const spec of CLOUD_DATASETS) {
    if (!availableKeys.has(spec.key)) continue;
    const loaded = await loadDatasetFromCloud(spec.key);
    if (loaded === null || loaded === undefined) continue;
    datasets[spec.key] = loaded;
    const itemCount = Array.isArray(loaded)
      ? loaded.length
      : typeof loaded === 'object'
      ? spec.storageType === 'object'
        ? 1
        : Object.keys(loaded as Record<string, unknown>).length
      : 0;
    loadedModules.push({ key: spec.key, label: spec.label, itemCount });
  }

  return { classes, settings, datasets, loadedModules };
}

// =========================================================================
// DEBOUNCED AUTO-SYNC HELPER (QUOTA-SAFE)
// =========================================================================
const pendingSyncTimers = new Map<string, ReturnType<typeof setTimeout>>();

export function scheduleDatasetCloudSync(
  datasetKey: CloudDatasetKey,
  getData: () => unknown,
  onResult?: (ok: boolean) => void,
  delayMs = 2500
): void {
  if (!auth.currentUser || !auth.currentUser.emailVerified) return;
  const existingTimer = pendingSyncTimers.get(datasetKey);
  if (existingTimer) clearTimeout(existingTimer);
  const timer = setTimeout(() => {
    pendingSyncTimers.delete(datasetKey);
    if (!auth.currentUser || !auth.currentUser.emailVerified) return;
    void saveDatasetToCloud(datasetKey, getData())
      .then(() => onResult?.(true))
      .catch(() => onResult?.(false));
  }, delayMs);
  pendingSyncTimers.set(datasetKey, timer);
}
