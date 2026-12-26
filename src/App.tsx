import React, { useState, useEffect, useRef } from 'react';
import { LogOut } from 'lucide-react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  subscribeCloudAuth,
  signInCloudWithGoogle,
  signOutCloud,
  saveClassToCloud,
  deleteClassFromCloud,
  syncAllClassesToCloud,
  saveSchoolSettingsToCloud,
  syncAllAppDataToCloud,
  loadAllAppDataFromCloud,
  mergeStudentsPreservingLocalPhotos,
  scheduleDatasetCloudSync,
  CLOUD_DATASETS,
  FullCloudSyncSummary,
  isAssignedTeacher,
} from './services/firebase';
import { CloudSyncModal } from './components/CloudSyncModal';
import {
  Student,
  ProgramKeahlian,
  SchoolClass,
  SubjectScore,
  PKLRecord,
  UKKRecord,
  MutationRecord,
  AlumniTracer,
  SchoolSettings,
  AuditLogItem,
} from './types';
import {
  initialStudents,
  initialProgramKeahlian,
  initialClasses,
  initialSubjectScores,
  initialPKL,
  initialUKK,
  initialMutations,
  initialTracer,
  initialSchoolSettings,
  initialAuditLogs,
} from './data/initialData';
import { getOfficialNomorUrut } from './data/nomorUrutRegisterData';
import { mergeImportedStudents } from './utils/dapodikImport';
import {
  loadAllStudentPhotos,
  saveStudentPhotosBatch,
  extractDataPhotosFromStudents,
  safeSaveStudentsTextOnly,
  loadAllAppMedia,
  saveAppMedia,
  stripDataUrl,
  clearAllMedia,
  saveStudentPhoto,
  isAnyDataUrl,
} from './utils/mediaStorage';
import {
  loadStoredAuthUsers,
  saveStoredAuthUsers,
  StoredAuthUser,
} from './utils/auth';

import { LoginView } from './components/LoginView';
import { PublicVerificationView } from './components/PublicVerificationView';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { OfflineIndicator } from './components/PWAInstallButton';
import { DashboardView } from './components/DashboardView';
import { StudentManagement } from './components/StudentManagement';
import { BukuIndukPreviewModal } from './components/BukuIndukPreviewModal';
import { BukuKlapperView } from './components/BukuKlapperView';
import { PusatCetakView } from './components/PusatCetakView';
import { SmartChecklistView } from './components/SmartChecklistView';
import { SchoolSettingsView } from './components/SchoolSettingsView';
import { ProfileView } from './components/ProfileView';
import { OperationsViews } from './components/OperationsViews';
import { ReleaseModal } from './components/ReleaseModal';
import { ProgramKeahlianView } from './components/ProgramKeahlianView';
import { ClassManagementView } from './components/ClassManagementView';

// Dedicated PDF Page modules
import { RegisterNomorUrutView } from './components/RegisterNomorUrutView';
import { BukuPemeriksaanView } from './components/BukuPemeriksaanView';
import { MaintenancePowerToolsView } from './components/MaintenancePowerToolsView';
import { AuditLogView } from './components/AuditLogView';
import { RBACView } from './components/RBACView';
import { FormatBerkasWordView } from './components/FormatBerkasWordView';
import { KelulusanMassalView } from './components/KelulusanMassalView';
import { ManajemenKelulusanView } from './components/ManajemenKelulusanView';
import {
  MutasiPesertaDidikView,
  KenaikanKelasModal,
} from './components/ExtraOperationsViews';
import { OlahNilaiView } from './components/OlahNilaiView';
import { MataPelajaranView } from './components/MataPelajaranView';
import { TujuanPembelajaranView } from './components/TujuanPembelajaranView';
import { ManajemenPKLView } from './components/ManajemenPKLView';
import { ManajemenUKKView } from './components/ManajemenUKKView';
import { ManajemenMutasiView } from './components/ManajemenMutasiView';
import { TracerAlumniView } from './components/TracerAlumniView';
import { ArsipAlumniMutasiView } from './components/ArsipAlumniMutasiView';
import { UploadFotoMassalView } from './components/UploadFotoMassalView';
import { GoogleDriveView } from './components/GoogleDriveView';

export default function App() {
  // Authentication State
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('siduk_auth') === 'true';
  });
  const [activeRole, setActiveRole] = useState<string>(() => {
    return localStorage.getItem('siduk_role') || 'ADMIN';
  });
  const [activeUser, setActiveUser] = useState<string>(() => {
    return localStorage.getItem('siduk_user') || 'admin';
  });

  // User Profile State (Matching screenshot default)
  const [userProfile, setUserProfile] = useState<{
    fullName: string;
    username: string;
    nip: string;
    jabatan: string;
    avatarUrl?: string;
  }>(() => {
    try {
      const saved = localStorage.getItem('siduk_user_profile');
      if (saved) return JSON.parse(saved);
    } catch {
      // fallback to default profile
    }
    return {
      fullName: 'M. EKO HARIS SULISTIAWAN',
      username: 'admin',
      nip: '-',
      jabatan: 'Kepala Tata Usaha',
      avatarUrl: '',
    };
  });

  // Presentation Mode State (Full screen dashboard presentation)
  const [isPresentationMode, setIsPresentationMode] = useState<boolean>(false);

  // Navigation State
  const [currentMenu, setCurrentMenu] = useState<string>('dashboard');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState<boolean>(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState<boolean>(false);
  const [isPublicVerification, setIsPublicVerification] = useState<boolean>(false);

  // Core Data States (with LocalStorage)
  const [schoolSettings, setSchoolSettings] = useState<SchoolSettings>(() => {
    const saved = localStorage.getItem('siduk_school_settings');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const rawLogo = parsed.logoUrl || './assets/logo-smkn-dander.png';
        const normalizedLogo =
          typeof rawLogo === 'string' && rawLogo.startsWith('/assets/')
            ? `.${rawLogo}`
            : rawLogo;
        return {
          ...initialSchoolSettings,
          ...parsed,
          logoUrl: normalizedLogo,
        };
      } catch {
        return initialSchoolSettings;
      }
    }
    return initialSchoolSettings;
  });

  const [students, setStudents] = useState<Student[]>(() => {
    const DATASET_VERSION = '1145-v1';
    const currentVersion = localStorage.getItem('siduk_dataset_version');
    const saved = localStorage.getItem('siduk_students');
    if (saved) {
      try {
        const parsed: Student[] = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          (currentVersion === 'custom-imported' || currentVersion === 'cleared')
        ) {
          return parsed;
        }
        if (currentVersion === DATASET_VERSION && parsed.length >= 1145) {
          const seen = new Set<string>();
          return parsed.map((s, idx) => {
            const officialReg = getOfficialNomorUrut(s, idx + 1);
            if (!s.id || seen.has(s.id)) {
              const uniqueId = `s-${String(idx + 1).padStart(3, '0')}`;
              seen.add(uniqueId);
              return { ...s, id: uniqueId, registrationNumber: officialReg };
            }
            seen.add(s.id);
            return s.registrationNumber === officialReg
              ? s
              : { ...s, registrationNumber: officialReg };
          });
        }
        // Migrate old 60-student dataset to synchronized 1145 master dataset
        if (Array.isArray(parsed) && parsed.length > 0) {
          const masterNipds = new Set(initialStudents.map((m) => m.nipd));
          const savedByNipd = new Map(parsed.map((s) => [s.nipd, s]));
          const customAdded = parsed.filter(
            (s) => s.nipd && !masterNipds.has(s.nipd) && s.fullName !== 'BUNGA GOODAYANA'
          );
          const mergedMaster = initialStudents.map((master) => {
            const existing = savedByNipd.get(master.nipd);
            if (!existing) return master;
            const hasUploadedPhoto = existing.photoUrl?.startsWith('data:');
            const hasUploadedTamat = existing.photoUrlTamat?.startsWith('data:');
            return {
              ...master,
              status: existing.status || master.status,
              catatanKhusus: existing.catatanKhusus || master.catatanKhusus,
              avgScore: existing.avgScore ?? master.avgScore,
              documents: existing.documents || master.documents,
              photoUrl: hasUploadedPhoto ? existing.photoUrl : master.photoUrl,
              photoUrlTamat: hasUploadedTamat ? existing.photoUrlTamat : master.photoUrlTamat,
            };
          });
          localStorage.setItem('siduk_dataset_version', DATASET_VERSION);
          return [...customAdded, ...mergedMaster];
        }
      } catch {
        localStorage.setItem('siduk_dataset_version', DATASET_VERSION);
        return initialStudents;
      }
    }
    localStorage.setItem('siduk_dataset_version', DATASET_VERSION);
    return initialStudents;
  });

  const [programs, setPrograms] = useState<ProgramKeahlian[]>(() => {
    const currentVersion = localStorage.getItem('siduk_dataset_version');
    const saved = localStorage.getItem('siduk_programs');
    if (saved) {
      try {
        const parsed: ProgramKeahlian[] = JSON.parse(saved);
        if (
          Array.isArray(parsed) &&
          (currentVersion === 'custom-imported' || currentVersion === 'cleared')
        ) {
          return parsed;
        }
        const total = parsed.reduce((sum, p) => sum + (p.totalStudents || 0), 0);
        if (total >= 1145) return parsed;
      } catch {
        // fallback to synced initialProgramKeahlian
      }
    }
    return initialProgramKeahlian;
  });
  const saveClassesToStorage = (updated: SchoolClass[]): boolean => {
    try {
      const homeroomMap: Record<string, { homeroomTeacher: string; homeroomNip: string }> = {};
      updated.forEach((c) => {
        const teacher = c.homeroomTeacher?.trim();
        const nip = c.homeroomNip?.trim();
        if (
          (teacher && teacher !== '-' && !teacher.toLowerCase().includes('belum ditentukan')) ||
          (nip && nip !== '-')
        ) {
          homeroomMap[c.id] = {
            homeroomTeacher: teacher || 'Belum ditentukan',
            homeroomNip: nip || '-',
          };
        }
      });
      localStorage.setItem('siduk_homeroom_map', JSON.stringify(homeroomMap));
      localStorage.setItem('siduk_classes', JSON.stringify(updated));
      return true;
    } catch {
      return false;
    }
  };

  const [classes, setClasses] = useState<SchoolClass[]>(() => {
    let homeroomMap: Record<string, { homeroomTeacher: string; homeroomNip: string }> = {};
    try {
      const rawMap = localStorage.getItem('siduk_homeroom_map');
      if (rawMap) {
        const parsedMap = JSON.parse(rawMap);
        if (parsedMap && typeof parsedMap === 'object') {
          homeroomMap = parsedMap;
        }
      }
    } catch {
      // ignore corrupted homeroom backup
    }

    try {
      const saved = localStorage.getItem('siduk_classes');
      if (saved) {
        const parsed: SchoolClass[] = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed.map((c) => {
            const backup = homeroomMap[c.id];
            const currentTeacher = c.homeroomTeacher?.trim() || '';
            const isMissingTeacher =
              !currentTeacher ||
              currentTeacher === '-' ||
              currentTeacher.toLowerCase().includes('belum ditentukan');
            if (isMissingTeacher && backup?.homeroomTeacher) {
              return {
                ...c,
                homeroomTeacher: backup.homeroomTeacher,
                homeroomNip:
                  c.homeroomNip && c.homeroomNip !== '-' ? c.homeroomNip : backup.homeroomNip || '-',
              };
            }
            return c;
          });
        }
      }
    } catch {
      // fallback to initialClasses with homeroom backup restored
    }

    return initialClasses.map((c) => {
      const backup = homeroomMap[c.id];
      if (!backup) return c;
      return {
        ...c,
        homeroomTeacher: backup.homeroomTeacher || c.homeroomTeacher,
        homeroomNip: backup.homeroomNip || c.homeroomNip,
      };
    });
  });
  const [scores] = useState<SubjectScore[]>(initialSubjectScores);
  const [pklList] = useState<PKLRecord[]>(initialPKL);
  const [ukkList] = useState<UKKRecord[]>(initialUKK);
  const [mutations] = useState<MutationRecord[]>(initialMutations);
  const [tracers] = useState<AlumniTracer[]>(initialTracer);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>(() => {
    try {
      const saved = localStorage.getItem('siduk_audit_logs');
      return saved ? JSON.parse(saved) : initialAuditLogs;
    } catch {
      return initialAuditLogs;
    }
  });

  // Modal States
  const [previewStudent, setPreviewStudent] = useState<Student | null>(null);
  const [selectedStudentForManagement, setSelectedStudentForManagement] = useState<Student | null>(null);
  const [isReleaseModalOpen, setIsReleaseModalOpen] = useState<boolean>(false);

  // Sync to localStorage safely with binary data: URLs stripped so 5MB quota never blocks saves
  useEffect(() => {
    try {
      const compactSettings: SchoolSettings = {
        ...schoolSettings,
        logoUrl: stripDataUrl(schoolSettings.logoUrl),
        stampUrl: stripDataUrl(schoolSettings.stampUrl),
        signatureUrl: stripDataUrl(schoolSettings.signatureUrl),
      };
      localStorage.setItem('siduk_school_settings', JSON.stringify(compactSettings));
    } catch {
      // ignore storage write errors
    }
  }, [schoolSettings]);

  useEffect(() => {
    safeSaveStudentsTextOnly(students);
  }, [students]);

  // Migrate any existing data: images out of localStorage into IndexedDB and hydrate media on startup
  useEffect(() => {
    let active = true;
    const hydrateMedia = async () => {
      // 1. Migrate any legacy data: URLs sitting in localStorage into IndexedDB first
      const legacyStudentPhotos = extractDataPhotosFromStudents(studentsRef.current);
      if (legacyStudentPhotos.length > 0) {
        await saveStudentPhotosBatch(legacyStudentPhotos);
        safeSaveStudentsTextOnly(studentsRef.current);
      }

      if (isAnyDataUrl(userProfileRef.current.avatarUrl)) {
        await saveAppMedia('profile_avatar', userProfileRef.current.avatarUrl);
      }
      if (isAnyDataUrl(schoolSettings.logoUrl)) {
        await saveAppMedia('school_logo', schoolSettings.logoUrl);
      }
      if (isAnyDataUrl(schoolSettings.stampUrl)) {
        await saveAppMedia('school_stamp', schoolSettings.stampUrl);
      }
      if (isAnyDataUrl(schoolSettings.signatureUrl)) {
        await saveAppMedia('school_signature', schoolSettings.signatureUrl);
      }

      // 2. Load all persisted photos from IndexedDB into React state
      const [photoMap, appMedia] = await Promise.all([
        loadAllStudentPhotos(),
        loadAllAppMedia(),
      ]);
      if (!active) return;

      if (photoMap.size > 0) {
        setStudents((prev) => {
          let changed = false;
          const next = prev.map((s) => {
            const stored = photoMap.get(s.id);
            if (!stored) return s;
            const nextMasuk = stored.masuk || s.photoUrl;
            const nextTamat = stored.tamat || s.photoUrlTamat;
            if (nextMasuk === s.photoUrl && nextTamat === s.photoUrlTamat) return s;
            changed = true;
            return { ...s, photoUrl: nextMasuk, photoUrlTamat: nextTamat };
          });
          return changed ? next : prev;
        });
      }

      if (appMedia.profile_avatar) {
        setUserProfile((prev) =>
          prev.avatarUrl === appMedia.profile_avatar
            ? prev
            : { ...prev, avatarUrl: appMedia.profile_avatar }
        );
      }

      if (appMedia.school_logo || appMedia.school_stamp || appMedia.school_signature) {
        setSchoolSettings((prev) => {
          const nextLogo = appMedia.school_logo || prev.logoUrl;
          const nextStamp = appMedia.school_stamp || prev.stampUrl;
          const nextSig = appMedia.school_signature || prev.signatureUrl;
          if (
            nextLogo === prev.logoUrl &&
            nextStamp === prev.stampUrl &&
            nextSig === prev.signatureUrl
          ) {
            return prev;
          }
          return {
            ...prev,
            logoUrl: nextLogo,
            stampUrl: nextStamp,
            signatureUrl: nextSig,
          };
        });
      }
    };
    void hydrateMedia();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('siduk_programs', JSON.stringify(programs));
    } catch {
      // ignore storage write errors
    }
  }, [programs]);

  useEffect(() => {
    saveClassesToStorage(classes);
  }, [classes]);

  // Firebase Cloud Sync States
  const [cloudUser, setCloudUser] = useState<FirebaseUser | null>(null);
  const [isCloudSyncing, setIsCloudSyncing] = useState<boolean>(false);
  const [isCloudSyncModalOpen, setIsCloudSyncModalOpen] = useState<boolean>(false);
  const [cloudReloadVersion, setCloudReloadVersion] = useState<number>(0);
  const [lastCloudSummary, setLastCloudSummary] = useState<FullCloudSyncSummary | null>(null);
  const [cloudSyncNotice, setCloudSyncNotice] = useState<{
    type: 'success' | 'error' | 'info';
    text: string;
  } | null>(null);
  const classesRef = useRef<SchoolClass[]>(classes);
  const studentsRef = useRef<Student[]>(students);
  const programsRef = useRef<ProgramKeahlian[]>(programs);
  const userProfileRef = useRef(userProfile);
  const auditLogsRef = useRef<AuditLogItem[]>(auditLogs);
  const skipAutoSyncRef = useRef<boolean>(true);
  const autoSyncReadyRef = useRef<boolean>(false);

  useEffect(() => {
    classesRef.current = classes;
  }, [classes]);
  useEffect(() => {
    studentsRef.current = students;
  }, [students]);
  useEffect(() => {
    programsRef.current = programs;
  }, [programs]);
  useEffect(() => {
    userProfileRef.current = userProfile;
  }, [userProfile]);
  useEffect(() => {
    auditLogsRef.current = auditLogs;
  }, [auditLogs]);

  const mergeClassesPreferAssigned = (
    localList: SchoolClass[],
    cloudList: SchoolClass[]
  ): SchoolClass[] => {
    const cloudById = new Map(cloudList.map((c) => [c.id, c]));
    const merged = localList.map((localCls) => {
      const cloudCls = cloudById.get(localCls.id);
      if (!cloudCls) return localCls;
      cloudById.delete(localCls.id);
      const localHasTeacher = isAssignedTeacher(localCls.homeroomTeacher);
      const cloudHasTeacher = isAssignedTeacher(cloudCls.homeroomTeacher);
      if (cloudHasTeacher) {
        return {
          ...localCls,
          ...cloudCls,
          studentCount: localCls.studentCount || cloudCls.studentCount,
        };
      }
      if (localHasTeacher) {
        return localCls;
      }
      return {
        ...localCls,
        ...cloudCls,
        studentCount: localCls.studentCount || cloudCls.studentCount,
      };
    });
    cloudById.forEach((extraCls) => merged.push(extraCls));
    return merged;
  };

  const pullCloudData = async (silentIfEmpty = false) => {
    setIsCloudSyncing(true);
    skipAutoSyncRef.current = true;
    try {
      const result = await loadAllAppDataFromCloud();
      const loadedKeys: string[] = [];

      if (result.classes.length > 0) {
        const merged = mergeClassesPreferAssigned(classesRef.current, result.classes);
        setClasses(merged);
        saveClassesToStorage(merged);
        loadedKeys.push('Kelas & Wali Kelas');
      }

      if (result.settings) {
        setSchoolSettings((prev) => ({ ...prev, ...result.settings }));
        loadedKeys.push('Pengaturan Sekolah');
      }

      for (const spec of CLOUD_DATASETS) {
        const value = result.datasets[spec.key];
        if (value === undefined || value === null) continue;

        if (spec.key === 'students' && Array.isArray(value) && value.length > 0) {
          const storedPhotos = await loadAllStudentPhotos();
          const baseLocal = studentsRef.current.map((s) => {
            const p = storedPhotos.get(s.id);
            if (!p) return s;
            return {
              ...s,
              photoUrl: p.masuk || s.photoUrl,
              photoUrlTamat: p.tamat || s.photoUrlTamat,
            };
          });
          const mergedStudents = mergeStudentsPreservingLocalPhotos(
            baseLocal,
            value as Student[]
          ).map((s) => {
            const p = storedPhotos.get(s.id);
            if (!p) return s;
            return {
              ...s,
              photoUrl: isAnyDataUrl(s.photoUrl) ? s.photoUrl : p.masuk || s.photoUrl,
              photoUrlTamat: isAnyDataUrl(s.photoUrlTamat)
                ? s.photoUrlTamat
                : p.tamat || s.photoUrlTamat,
            };
          });
          setStudents(mergedStudents);
          safeSaveStudentsTextOnly(mergedStudents);
          loadedKeys.push(spec.label);
          continue;
        }

        if (spec.key === 'rbacUsers' && Array.isArray(value) && value.length > 0) {
          const localUsers = loadStoredAuthUsers();
          const cloudUsers = value as StoredAuthUser[];
          const cloudByUser = new Map<string, StoredAuthUser>();
          for (const cu of cloudUsers) {
            const key = String(cu.username || '').trim().toLowerCase();
            if (key) cloudByUser.set(key, cu);
          }
          const mergedUsers: StoredAuthUser[] = [];
          const handled = new Set<string>();
          for (const lu of localUsers) {
            const key = String(lu.username || '').trim().toLowerCase();
            if (!key) {
              mergedUsers.push(lu);
              continue;
            }
            handled.add(key);
            const cu = cloudByUser.get(key);
            if (!cu) {
              mergedUsers.push(lu);
              continue;
            }
            const localTs = Number(lu.updatedAtMs || 0);
            const cloudTs = Number(cu.updatedAtMs || 0);
            mergedUsers.push(localTs >= cloudTs ? lu : cu);
          }
          for (const cu of cloudUsers) {
            const key = String(cu.username || '').trim().toLowerCase();
            if (key && !handled.has(key)) {
              mergedUsers.push(cu);
            }
          }
          saveStoredAuthUsers(mergedUsers);
          loadedKeys.push(spec.label);
          continue;
        }

        if (spec.key === 'programs' && Array.isArray(value) && value.length > 0) {
          setPrograms(value as ProgramKeahlian[]);
          try {
            localStorage.setItem(spec.localStorageKey, JSON.stringify(value));
          } catch {
            // ignore quota errors
          }
          loadedKeys.push(spec.label);
          continue;
        }

        if (spec.key === 'auditLogs' && Array.isArray(value)) {
          setAuditLogs(value as AuditLogItem[]);
          try {
            localStorage.setItem(spec.localStorageKey, JSON.stringify(value));
          } catch {
            // ignore quota errors
          }
          loadedKeys.push(spec.label);
          continue;
        }

        if (spec.key === 'userProfile' && value && typeof value === 'object') {
          const incomingProfile = value as Partial<typeof userProfile>;
          const appMedia = await loadAllAppMedia();
          const mergedProfile = {
            ...userProfileRef.current,
            ...incomingProfile,
            avatarUrl:
              incomingProfile.avatarUrl ||
              appMedia.profile_avatar ||
              (isAnyDataUrl(userProfileRef.current.avatarUrl)
                ? userProfileRef.current.avatarUrl
                : ''),
          };
          setUserProfile(mergedProfile);
          try {
            localStorage.setItem(
              spec.localStorageKey,
              JSON.stringify({
                ...mergedProfile,
                avatarUrl: stripDataUrl(mergedProfile.avatarUrl),
              })
            );
          } catch {
            // ignore quota errors
          }
          loadedKeys.push(spec.label);
          continue;
        }

        try {
          localStorage.setItem(spec.localStorageKey, JSON.stringify(value));
          loadedKeys.push(spec.label);
        } catch {
          // ignore quota errors
        }
      }

      if (loadedKeys.length > 0) {
        setCloudReloadVersion((v) => v + 1);
        setCloudSyncNotice({
          type: 'success',
          text: `Berhasil memuat ${loadedKeys.length} modul dari Cloud (${loadedKeys.slice(0, 4).join(', ')}${loadedKeys.length > 4 ? ', dll.' : ''}).`,
        });
      } else if (!silentIfEmpty) {
        setCloudSyncNotice({
          type: 'info',
          text: 'Belum ada data cadangan di cloud. Klik "Simpan Semua Data ke Cloud" untuk mencadangkan seluruh data aplikasi saat ini.',
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isDenied = message.toLowerCase().includes('permission') || message.toLowerCase().includes('denied');
      let detail = '';
      try {
        const parsed = JSON.parse(message) as { path?: string };
        if (parsed.path) detail = ` (${parsed.path})`;
      } catch {
        // non-JSON error
      }
      setCloudSyncNotice({
        type: 'error',
        text: isDenied
          ? `Akses cloud ditolak${detail}. Pastikan masuk dengan akun Google Administrator terverifikasi (msulistiawan30@admin.smk.belajar.id) lalu klik "Muat Semua Data dari Cloud" kembali.`
          : 'Gagal memuat data dari cloud. Periksa koneksi internet Anda.',
      });
    } finally {
      setIsCloudSyncing(false);
      window.setTimeout(() => {
        skipAutoSyncRef.current = false;
        autoSyncReadyRef.current = true;
      }, 400);
    }
  };

  useEffect(() => {
    const unsubscribe = subscribeCloudAuth((user) => {
      setCloudUser(user);
      if (user && user.emailVerified) {
        void pullCloudData(true);
      } else {
        autoSyncReadyRef.current = false;
      }
    });
    return unsubscribe;
  }, []);

  // Debounced auto-sync for top-level datasets when Cloud is connected
  useEffect(() => {
    if (!cloudUser || !autoSyncReadyRef.current || skipAutoSyncRef.current) return;
    scheduleDatasetCloudSync('students', () => studentsRef.current);
  }, [students, cloudUser]);

  useEffect(() => {
    if (!cloudUser || !autoSyncReadyRef.current || skipAutoSyncRef.current) return;
    scheduleDatasetCloudSync('programs', () => programsRef.current);
  }, [programs, cloudUser]);

  useEffect(() => {
    if (!cloudUser || !autoSyncReadyRef.current || skipAutoSyncRef.current) return;
    scheduleDatasetCloudSync('auditLogs', () => auditLogsRef.current);
  }, [auditLogs, cloudUser]);

  const handleConnectCloud = async () => {
    setIsCloudSyncing(true);
    setCloudSyncNotice(null);
    try {
      const user = await signInCloudWithGoogle();
      setCloudUser(user);
      if (!user.emailVerified) {
        setCloudSyncNotice({
          type: 'error',
          text: 'Email Google belum terverifikasi. Gunakan akun Google terverifikasi.',
        });
        return;
      }
      await pullCloudData(false);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/popup-closed-by-user') {
        setCloudSyncNotice({
          type: 'info',
          text: 'Login Google dibatalkan.',
        });
      } else {
        setCloudSyncNotice({
          type: 'error',
          text: 'Gagal menghubungkan akun Google untuk sinkronisasi cloud.',
        });
      }
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handleDisconnectCloud = async () => {
    try {
      await signOutCloud();
      setCloudUser(null);
      autoSyncReadyRef.current = false;
      setCloudSyncNotice({
        type: 'info',
        text: 'Koneksi cloud diputuskan. Data lokal di browser tetap aman.',
      });
    } catch {
      setCloudSyncNotice({
        type: 'error',
        text: 'Gagal memutuskan koneksi cloud.',
      });
    }
  };

  const handlePushClassesToCloud = async () => {
    if (!cloudUser) {
      await handleConnectCloud();
      return;
    }
    setIsCloudSyncing(true);
    try {
      const summary = await syncAllAppDataToCloud({
        classes: classesRef.current,
        schoolSettings,
        overrides: {
          students: studentsRef.current,
          programs: programsRef.current,
          userProfile: userProfileRef.current,
          auditLogs: auditLogsRef.current,
        },
      });
      setLastCloudSummary(summary);
      if (summary.failedModules.length > 0) {
        setCloudSyncNotice({
          type: 'error',
          text: `Sebagian data tersimpan (${summary.savedModules.length} modul + kelas & pengaturan), namun ${summary.failedModules.length} modul gagal: ${summary.failedModules.map((f) => f.label).join(', ')}.`,
        });
      } else {
        setCloudSyncNotice({
          type: 'success',
          text: `Semua data berhasil disimpan ke Cloud Firestore (${summary.classesCount} kelas, ${summary.assignedTeachersCount} wali kelas terisi, pengaturan sekolah, dan ${summary.savedModules.length} modul).`,
        });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      const isDenied = message.toLowerCase().includes('permission') || message.toLowerCase().includes('denied');
      let detail = '';
      try {
        const parsed = JSON.parse(message) as { path?: string };
        if (parsed.path) detail = ` (${parsed.path})`;
      } catch {
        // non-JSON error
      }
      setCloudSyncNotice({
        type: 'error',
        text: isDenied
          ? `Gagal menyimpan ke cloud${detail}: pastikan akun Google Administrator terverifikasi (msulistiawan30@admin.smk.belajar.id) sudah terhubung.`
          : 'Gagal menyimpan ke cloud. Periksa koneksi internet Anda.',
      });
    } finally {
      setIsCloudSyncing(false);
    }
  };

  const handlePullClassesFromCloud = async () => {
    if (!cloudUser) {
      await handleConnectCloud();
      return;
    }
    await pullCloudData(false);
  };

  const handleUpdateClasses = (updated: SchoolClass[], changedClass?: SchoolClass): boolean => {
    setClasses(updated);
    const localSaved = saveClassesToStorage(updated);
    if (cloudUser) {
      if (changedClass) {
        void saveClassToCloud(changedClass)
          .then(() => {
            setCloudSyncNotice({
              type: 'success',
              text: `Wali kelas ${changedClass.name} tersimpan lokal & disinkronkan ke Cloud.`,
            });
          })
          .catch(() => {
            setCloudSyncNotice({
              type: 'error',
              text: `Tersimpan lokal, namun gagal sinkron ${changedClass.name} ke Cloud. Klik "Simpan Semua Data ke Cloud" nanti.`,
            });
          });
      } else {
        void syncAllClassesToCloud(updated)
          .then((count) => {
            setCloudSyncNotice({
              type: 'success',
              text: `${count} data kelas & wali kelas tersimpan lokal & disinkronkan ke Cloud.`,
            });
          })
          .catch(() => {
            setCloudSyncNotice({
              type: 'error',
              text: 'Data wali kelas tersimpan lokal, namun gagal sinkron ke Cloud. Klik "Simpan Semua Data ke Cloud" nanti.',
            });
          });
      }
    }
    return localSaved;
  };

  const handleDeleteClass = (target: SchoolClass): boolean => {
    const updated = classesRef.current.filter((c) => c.id !== target.id);
    setClasses(updated);
    const localSaved = saveClassesToStorage(updated);
    addAuditLog('Hapus Kelas', `Kelas ${target.name} dihapus (tidak ada siswa)`);
    if (cloudUser) {
      void deleteClassFromCloud(target.id)
        .then(() => {
          setCloudSyncNotice({
            type: 'success',
            text: `Kelas ${target.name} dihapus lokal & disinkronkan ke Cloud.`,
          });
        })
        .catch(() => {
          setCloudSyncNotice({
            type: 'error',
            text: `Kelas ${target.name} dihapus lokal, namun gagal sinkron penghapusan ke Cloud.`,
          });
        });
    }
    return localSaved;
  };

  useEffect(() => {
    try {
      localStorage.setItem('siduk_audit_logs', JSON.stringify(auditLogs));
    } catch {
      // ignore storage write errors
    }
  }, [auditLogs]);

  // Auth Handlers
  const handleLogin = (role: string, user: string) => {
    setIsLoggedIn(true);
    setActiveRole(role);
    setActiveUser(user);
    localStorage.setItem('siduk_auth', 'true');
    localStorage.setItem('siduk_role', role);
    localStorage.setItem('siduk_user', user);

    // Record login in audit log
    addAuditLog('Login ke Sistem', `Autentikasi akun ${user} (${role})`);
  };

  const handleLogout = () => {
    setIsLogoutModalOpen(true);
  };

  const handleConfirmLogout = () => {
    setIsLogoutModalOpen(false);
    setIsLoggedIn(false);
    localStorage.setItem('siduk_auth', 'false');
    localStorage.removeItem('siduk_role');
    localStorage.removeItem('siduk_user');
    addAuditLog('Logout dari Sistem', `Sesi diakhiri oleh ${activeUser}`);
  };

  // Helper Audit Log
  const addAuditLog = (action: string, target: string) => {
    const newLog: AuditLogItem = {
      id: 'log-' + Date.now(),
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      user: `${activeUser} (${activeRole})`,
      role: activeRole,
      action,
      target,
      ipAddress: '192.168.1.105',
    };
    setAuditLogs((prev) => [newLog, ...prev]);
  };

  // Student CRUD Handlers
  const handleAddStudent = (newStudentData: Omit<Student, 'id'>) => {
    const newId = 's-' + Date.now();
    const newStudent: Student = {
      id: newId,
      ...newStudentData,
    };
    setStudents((prev) => [newStudent, ...prev]);
    addAuditLog('Tambah Peserta Didik Baru', `${newStudent.fullName} (${newStudent.nipd})`);
  };

  const handleImportStudents = (
    incoming: Array<Omit<Student, 'id'>>,
    mode: 'merge' | 'replace'
  ): { addedCount: number; updatedCount: number; totalCount: number; newClassesCount: number } => {
    const { merged, addedCount, updatedCount } = mergeImportedStudents(
      studentsRef.current,
      incoming,
      mode
    );

    try {
      localStorage.setItem('siduk_dataset_version', 'custom-imported');
    } catch {
      // ignore storage quota errors
    }
    safeSaveStudentsTextOnly(merged);
    setStudents(merged);

    // Sync classes student counts & add any newly detected rombels while keeping assigned homeroom teachers
    const classCounts = new Map<string, { name: string; count: number; program: string; fase: 'E' | 'F' }>();
    merged.forEach((s) => {
      const key = s.currentClass.trim().toLowerCase();
      if (!key) return;
      const prev = classCounts.get(key);
      if (prev) {
        prev.count += 1;
      } else {
        classCounts.set(key, {
          name: s.currentClass.trim(),
          count: 1,
          program: s.programKeahlian,
          fase: s.fase,
        });
      }
    });

    const existingClassKeys = new Set<string>();
    const updatedClasses: SchoolClass[] = classesRef.current.map((cls) => {
      const key = cls.name.trim().toLowerCase();
      existingClassKeys.add(key);
      const matched = classCounts.get(key);
      return {
        ...cls,
        studentCount: matched ? matched.count : 0,
      };
    });

    let newClassesCount = 0;
    classCounts.forEach((info, key) => {
      if (!existingClassKeys.has(key)) {
        const upper = info.name.toUpperCase();
        const gradeLevel: 'X' | 'XI' | 'XII' = upper.startsWith('XII') || upper.startsWith('12')
          ? 'XII'
          : upper.startsWith('XI') || upper.startsWith('11')
            ? 'XI'
            : 'X';
        updatedClasses.push({
          id: `c-imp-${key.replace(/[^a-z0-9]+/g, '-')}`,
          name: info.name,
          gradeLevel,
          programKeahlian: info.program,
          fase: info.fase,
          homeroomTeacher: 'Belum ditentukan',
          homeroomNip: '-',
          studentCount: info.count,
          room: '-',
        });
        newClassesCount += 1;
      }
    });

    setClasses(updatedClasses);
    saveClassesToStorage(updatedClasses);

    // Sync programs totalStudents & add any newly detected programs
    const programCounts = new Map<string, number>();
    merged.forEach((s) => {
      const key = s.programKeahlian.trim().toLowerCase();
      if (!key) return;
      programCounts.set(key, (programCounts.get(key) || 0) + 1);
    });

    const existingProgKeys = new Set<string>();
    const updatedPrograms: ProgramKeahlian[] = programsRef.current.map((prog) => {
      const key = prog.name.trim().toLowerCase();
      existingProgKeys.add(key);
      return {
        ...prog,
        totalStudents: programCounts.get(key) || 0,
      };
    });

    programCounts.forEach((count, key) => {
      if (!existingProgKeys.has(key)) {
        const sample = merged.find((s) => s.programKeahlian.trim().toLowerCase() === key);
        const name = sample?.programKeahlian.trim() || key.toUpperCase();
        updatedPrograms.push({
          code: name.replace(/[^a-zA-Z0-9]/g, '').slice(0, 6).toUpperCase() || 'PROG',
          name,
          konsentrasi: name,
          description: 'Otomatis dari Import Dapodik',
          headOfProgram: `Kajur ${name}`,
          totalStudents: count,
          category: 'Program Keahlian',
        });
      }
    });

    setPrograms(updatedPrograms);
    try {
      localStorage.setItem('siduk_programs', JSON.stringify(updatedPrograms));
    } catch {
      // ignore storage quota errors
    }

    addAuditLog(
      'Import Data Dapodik',
      `${mode === 'replace' ? 'Ganti data' : 'Gabung data'}: ${addedCount} baru, ${updatedCount} diperbarui (total ${merged.length} siswa)`
    );

    return {
      addedCount,
      updatedCount,
      totalCount: merged.length,
      newClassesCount,
    };
  };

  const handleUpdateStudent = (updatedStudent: Student) => {
    if (updatedStudent.id && isAnyDataUrl(updatedStudent.photoUrl)) {
      void saveStudentPhoto(updatedStudent.id, 'masuk', updatedStudent.photoUrl);
    }
    if (updatedStudent.id && isAnyDataUrl(updatedStudent.photoUrlTamat)) {
      void saveStudentPhoto(updatedStudent.id, 'tamat', updatedStudent.photoUrlTamat);
    }
    setStudents((prev) =>
      prev.map((s) => (s.id === updatedStudent.id ? updatedStudent : s))
    );
    addAuditLog('Perbarui Biodata Siswa', `${updatedStudent.fullName} (${updatedStudent.nipd})`);
  };

  const handleDeleteStudent = (id: string) => {
    const target = students.find((s) => s.id === id);
    setStudents((prev) => prev.filter((s) => s.id !== id));
    if (target) {
      addAuditLog('Hapus Peserta Didik', `${target.fullName} (${target.nipd})`);
    }
  };

  const handleToggleStudentDoc = (
    studentId: string,
    docKey: 'akta' | 'kk' | 'ijazahSmp' | 'pasFoto'
  ) => {
    setStudents((prev) =>
      prev.map((s) => {
        if (s.id === studentId) {
          return {
            ...s,
            documents: {
              ...s.documents,
              [docKey]: !s.documents[docKey],
            },
          };
        }
        return s;
      })
    );
  };

  const handleSaveSettings = (newSettings: SchoolSettings) => {
    setSchoolSettings(newSettings);
    addAuditLog('Perbarui Pengaturan Sekolah', `Identitas instansi ${newSettings.name}`);
    if (cloudUser) {
      void saveSchoolSettingsToCloud(newSettings)
        .then(() => {
          setCloudSyncNotice({
            type: 'success',
            text: 'Pengaturan sekolah tersimpan lokal & disinkronkan ke Cloud.',
          });
        })
        .catch(() => {
          setCloudSyncNotice({
            type: 'error',
            text: 'Pengaturan tersimpan lokal, namun gagal sinkron ke Cloud.',
          });
        });
    }
  };

  const handleRestoreData = (data: any) => {
    if (data.schoolSettings) setSchoolSettings(data.schoolSettings);
    if (data.students) setStudents(data.students);
    addAuditLog('Pemulihan Cadangan Database', 'Restorasi data lengkap dari berkas JSON');
  };

  const handleResetScores = () => {
    try {
      localStorage.setItem('siduk_student_grades_map', '{}');
    } catch {
      // ignore storage errors
    }
    setStudents((prev) => prev.map((s) => ({ ...s, avgScore: 0 })));
    setCloudReloadVersion((v) => v + 1);
    addAuditLog('Reset Semua Nilai', 'Seluruh nilai rapor siswa telah direset');
  };

  const handleResetAllData = () => {
    const keysToClear = [
      'siduk_student_grades_map',
      'siduk_pkl_datastore',
      'siduk_ukk_datastore',
      'siduk_mutasi_datastore',
      'siduk_kelulusan_datastore',
      'siduk_lulus_massal_students',
      'siduk_arsip_alumni_mutasi_data',
      'siduk_alumni_tracer_datastore',
      'siduk_inspections',
      'siduk_homeroom_map',
    ];
    for (const key of keysToClear) {
      try {
        localStorage.removeItem(key);
      } catch {
        // ignore storage errors
      }
    }
    try {
      localStorage.setItem('siduk_dataset_version', 'cleared');
      localStorage.setItem('siduk_students', '[]');
    } catch {
      // ignore storage errors
    }
    void clearAllMedia();
    setStudents([]);
    const clearedClasses = classesRef.current.map((c) => ({
      ...c,
      homeroomTeacher: 'Belum ditentukan',
      homeroomNip: '-',
      studentCount: 0,
    }));
    setClasses(clearedClasses);
    saveClassesToStorage(clearedClasses);
    setCloudReloadVersion((v) => v + 1);
    addAuditLog(
      'Kosongkan Seluruh Data',
      'Seluruh data siswa, nilai, PKL, UKK, mutasi, kelulusan, arsip alumni, dan wali kelas dikosongkan'
    );
  };

  // If user is not logged in, show Login Screen (Page 1) or Public Verification View
  if (!isLoggedIn) {
    if (isPublicVerification) {
      return (
        <>
          <PublicVerificationView
            schoolSettings={schoolSettings}
            students={students}
            onBackToLogin={() => setIsPublicVerification(false)}
          />
          <OfflineIndicator />
        </>
      );
    }
    return (
      <>
        <LoginView
          schoolSettings={schoolSettings}
          onLogin={handleLogin}
          onOpenVerification={() => setIsPublicVerification(true)}
        />
        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="flex flex-col md:flex-row min-h-screen bg-[#f8fafc] text-slate-800 antialiased font-sans">
      {/* Sidebar Navigation - Hidden in presentation mode */}
      {!isPresentationMode && (
        <Sidebar
          currentMenu={currentMenu}
          onSelectMenu={(menu) => {
            setCurrentMenu(menu);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          schoolSettings={schoolSettings}
          activeRole={activeRole}
          currentUser={userProfile}
          onLogout={handleLogout}
          isOpenMobile={isMobileSidebarOpen}
          onCloseMobile={() => setIsMobileSidebarOpen(false)}
        />
      )}

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-h-screen overflow-y-auto">
        {/* Topbar Header - Hidden in presentation mode */}
        {!isPresentationMode && (
          <Header
            onToggleMobileSidebar={() => setIsMobileSidebarOpen(true)}
            students={students}
            onSelectStudent={(student) => {
              setSelectedStudentForManagement(student);
              setCurrentMenu('siswa');
            }}
            schoolSettings={schoolSettings}
            currentUser={userProfile}
            onOpenReleaseModal={() => setIsReleaseModalOpen(true)}
            cloudUserEmail={cloudUser?.email || null}
            isCloudSyncing={isCloudSyncing}
            onOpenCloudSyncModal={() => setIsCloudSyncModalOpen(true)}
          />
        )}

        {/* Dynamic Body Content */}
        <div
          key={cloudReloadVersion}
          className={`flex-1 ${isPresentationMode ? 'p-4 md:p-6 lg:p-8' : 'p-4 md:p-8'}`}
        >
          {currentMenu === 'dashboard' && (
            <DashboardView
              students={students}
              programs={programs}
              schoolSettings={schoolSettings}
              onNavigate={(menu) => setCurrentMenu(menu)}
              onOpenStudent={(student) => {
                setSelectedStudentForManagement(student);
                setCurrentMenu('siswa');
              }}
              onOpenReleaseModal={() => setIsReleaseModalOpen(true)}
              isPresentationMode={isPresentationMode}
              onTogglePresentationMode={() => setIsPresentationMode(!isPresentationMode)}
            />
          )}

          {currentMenu === 'siswa' && (
            <StudentManagement
              students={students}
              programs={programs}
              classes={classes}
              scores={scores}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
              onAddStudent={handleAddStudent}
              onImportStudents={handleImportStudents}
              onUpdateStudent={handleUpdateStudent}
              onDeleteStudent={handleDeleteStudent}
              onNavigateToArsip={() => setCurrentMenu('arsip-alumni')}
              onNavigateToUploadFoto={() => setCurrentMenu('upload-foto-massal')}
              selectedStudentFromApp={selectedStudentForManagement}
            />
          )}

          {currentMenu === 'upload-foto-massal' && (
            <UploadFotoMassalView
              students={students}
              schoolSettings={schoolSettings}
              classes={classes}
              onUpdateStudents={(updated) => {
                const photoEntries = extractDataPhotosFromStudents(updated);
                if (photoEntries.length > 0) {
                  void saveStudentPhotosBatch(photoEntries);
                }
                studentsRef.current = updated;
                setStudents(updated);
              }}
              onNavigate={(menu) => setCurrentMenu(menu)}
              onOpenStudent={(student) => setPreviewStudent(student)}
            />
          )}

          {currentMenu === 'register-induk' && (
            <RegisterNomorUrutView
              students={students}
              schoolSettings={schoolSettings}
              classes={classes}
              programs={programs}
              onOpenStudent={(student) => {
                setSelectedStudentForManagement(student);
                setCurrentMenu('siswa');
              }}
              onNavigate={(menu) => setCurrentMenu(menu)}
            />
          )}

          {currentMenu === 'buku-klapper' && (
            <BukuKlapperView
              students={students}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
            />
          )}

          {currentMenu === 'pusat-cetak' && (
            <PusatCetakView
              students={students}
              schoolSettings={schoolSettings}
              classes={classes}
              programs={programs}
              onOpenStudent={(student) => setPreviewStudent(student)}
              onNavigate={(menu) => setCurrentMenu(menu)}
            />
          )}

          {currentMenu === 'buku-pemeriksaan' && (
            <BukuPemeriksaanView schoolSettings={schoolSettings} />
          )}

          {currentMenu === 'smart-checklist' && (
            <SmartChecklistView
              students={students}
              schoolSettings={schoolSettings}
              classes={classes}
              programs={programs}
              onUpdateStudent={handleUpdateStudent}
              onToggleDoc={handleToggleStudentDoc}
              onOpenStudent={(student) => setPreviewStudent(student)}
              onNavigate={(menu) => setCurrentMenu(menu)}
            />
          )}

          {currentMenu === 'kelulusan' && (
            <ManajemenKelulusanView
              students={students}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
            />
          )}

          {currentMenu === 'validasi-kelulusan' && (
            <KelulusanMassalView
              students={students}
              classes={classes}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
              onNavigate={(menu) => setCurrentMenu(menu)}
              onUpdateStudents={(updated) => setStudents(updated)}
            />
          )}

          {currentMenu === 'kelas' && (
            <ClassManagementView
              students={students}
              programs={programs}
              classes={classes}
              scores={scores}
              schoolSettings={schoolSettings}
              activeRole={activeRole}
              initialSubView="list"
              onOpenStudent={(student) => setPreviewStudent(student)}
              onNavigate={(menu) => setCurrentMenu(menu)}
              onAddStudent={handleAddStudent}
              onUpdateClasses={handleUpdateClasses}
              onDeleteClass={handleDeleteClass}
              cloudUserEmail={cloudUser?.email || null}
              isCloudSyncing={isCloudSyncing}
              cloudSyncNotice={cloudSyncNotice}
              onConnectCloud={handleConnectCloud}
              onDisconnectCloud={handleDisconnectCloud}
              onPushClassesToCloud={handlePushClassesToCloud}
              onPullClassesFromCloud={handlePullClassesFromCloud}
            />
          )}

          {currentMenu === 'kenaikan-massal' && (
            <ClassManagementView
              students={students}
              programs={programs}
              classes={classes}
              scores={scores}
              schoolSettings={schoolSettings}
              activeRole={activeRole}
              initialSubView="kenaikan"
              onOpenStudent={(student) => setPreviewStudent(student)}
              onNavigate={(menu) => setCurrentMenu(menu)}
              onAddStudent={handleAddStudent}
              onUpdateClasses={handleUpdateClasses}
              onDeleteClass={handleDeleteClass}
              cloudUserEmail={cloudUser?.email || null}
              isCloudSyncing={isCloudSyncing}
              cloudSyncNotice={cloudSyncNotice}
              onConnectCloud={handleConnectCloud}
              onDisconnectCloud={handleDisconnectCloud}
              onPushClassesToCloud={handlePushClassesToCloud}
              onPullClassesFromCloud={handlePullClassesFromCloud}
            />
          )}

          {currentMenu === 'mutasi' && (
            <ManajemenMutasiView
              students={students}
              schoolSettings={schoolSettings}
              initialMode="manajemen"
              onNavigate={(menu) => setCurrentMenu(menu)}
              onUpdateStudent={handleUpdateStudent}
              onUpdateStudents={(updated) => setStudents(updated)}
            />
          )}

          {currentMenu === 'buku-mutasi' && (
            <ManajemenMutasiView
              students={students}
              schoolSettings={schoolSettings}
              initialMode="buku_mutasi"
              onNavigate={(menu) => setCurrentMenu(menu)}
              onUpdateStudent={handleUpdateStudent}
              onUpdateStudents={(updated) => setStudents(updated)}
            />
          )}

          {currentMenu === 'arsip-alumni' && (
            <ArsipAlumniMutasiView
              students={students}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
              onNavigate={(menu) => setCurrentMenu(menu)}
            />
          )}

          {currentMenu === 'nilai' && (
            <OlahNilaiView
              students={students}
              programs={programs}
              classes={classes}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
              onOpenKenaikanModal={() => setCurrentMenu('kenaikan-massal')}
            />
          )}

          {currentMenu === 'mapel' && <MataPelajaranView programs={programs} />}

          {currentMenu === 'tp' && <TujuanPembelajaranView />}

          {currentMenu === 'pkl' && (
            <ManajemenPKLView
              students={students}
              classes={classes}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
            />
          )}

          {currentMenu === 'ukk' && (
            <ManajemenUKKView
              students={students}
              classes={classes}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
            />
          )}

          {currentMenu === 'template-dokumen' && (
            <FormatBerkasWordView
              schoolSettings={schoolSettings}
              students={students}
            />
          )}

          {currentMenu === 'google-drive' && (
            <GoogleDriveView
              students={students}
              schoolSettings={schoolSettings}
              onNavigate={(menu) => setCurrentMenu(menu)}
            />
          )}

          {currentMenu === 'profil' && (
            <ProfileView
              schoolSettings={schoolSettings}
              activeRole={activeRole}
              currentUser={userProfile}
              onUpdateProfile={(updated) => {
                const newProfile = { ...userProfile, ...updated };
                if (isAnyDataUrl(newProfile.avatarUrl)) {
                  void saveAppMedia('profile_avatar', newProfile.avatarUrl);
                }
                setUserProfile(newProfile);
                try {
                  localStorage.setItem(
                    'siduk_user_profile',
                    JSON.stringify({
                      ...newProfile,
                      avatarUrl: stripDataUrl(newProfile.avatarUrl),
                    })
                  );
                } catch {
                  // ignore storage errors
                }
                addAuditLog('Perbarui Profil Pengguna', `Nama: ${updated.fullName}, Jabatan: ${updated.jabatan}`);
                scheduleDatasetCloudSync('userProfile', () => newProfile);
              }}
            />
          )}

          {currentMenu === 'pengaturan' && (
            <SchoolSettingsView
              settings={schoolSettings}
              students={students}
              onSaveSettings={handleSaveSettings}
              onRestoreData={handleRestoreData}
              onNavigate={(menu) => setCurrentMenu(menu)}
            />
          )}

          {currentMenu === 'maintenance' && (
            <MaintenancePowerToolsView
              students={students}
              schoolSettings={schoolSettings}
              activeRole={activeRole}
              onResetScores={handleResetScores}
              onResetData={handleResetAllData}
              onComplianceRepair={() => addAuditLog('Compliance Repair', 'Validasi dan perbaikan data selesai')}
            />
          )}

          {currentMenu === 'audit-log' && (
            <AuditLogView
              logs={auditLogs}
              onClearLogs={() => setAuditLogs([])}
              onBackToSettings={() => setCurrentMenu('pengaturan')}
            />
          )}

          {(currentMenu === 'rbac' || currentMenu === 'manajemen-pengguna') && (
            <RBACView
              initialTab={currentMenu === 'manajemen-pengguna' ? 'pengguna' : 'matriks'}
              activeRole={activeRole}
            />
          )}

          {currentMenu === 'keahlian' && (
            <ProgramKeahlianView
              programs={programs}
              schoolSettings={schoolSettings}
              onUpdatePrograms={(updated) => setPrograms(updated)}
              onAddAuditLog={(action, details) => addAuditLog(action, details)}
            />
          )}

          {currentMenu === 'tracer' && (
            <TracerAlumniView
              students={students}
              schoolSettings={schoolSettings}
              onOpenStudent={(student) => setPreviewStudent(student)}
              onNavigate={(menu) => setCurrentMenu(menu)}
            />
          )}
        </div>
      </main>

      {/* Official A4 Buku Induk Preview & Print Modal */}
      <BukuIndukPreviewModal
        student={previewStudent}
        schoolSettings={schoolSettings}
        onClose={() => setPreviewStudent(null)}
        onUpdateStudent={handleUpdateStudent}
      />

      {/* Release Notes Modal */}
      <ReleaseModal
        isOpen={isReleaseModalOpen}
        onClose={() => setIsReleaseModalOpen(false)}
      />

      {/* Global Full Cloud Sync Modal */}
      <CloudSyncModal
        isOpen={isCloudSyncModalOpen}
        onClose={() => setIsCloudSyncModalOpen(false)}
        cloudUserEmail={cloudUser?.email || null}
        isCloudSyncing={isCloudSyncing}
        cloudSyncNotice={cloudSyncNotice}
        lastSummary={lastCloudSummary}
        classesCount={classes.length}
        assignedTeachersCount={classes.filter((c) => isAssignedTeacher(c.homeroomTeacher)).length}
        onConnectCloud={handleConnectCloud}
        onDisconnectCloud={handleDisconnectCloud}
        onPushAllToCloud={handlePushClassesToCloud}
        onPullAllFromCloud={handlePullClassesFromCloud}
      />

      {/* Logout Confirmation Modal */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-sm w-full p-6 text-center space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="w-14 h-14 rounded-full bg-rose-50 text-rose-600 flex items-center justify-center mx-auto text-2xl shadow-inner">
              <LogOut className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 tracking-tight">Konfirmasi Keluar Sesi</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Apakah Anda yakin ingin mengakhiri sesi akun <strong>{activeUser}</strong>? Perubahan yang belum disimpan mungkin akan hilang.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setIsLogoutModalOpen(false)}
                className="px-4 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleConfirmLogout}
                className="px-4 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Ya, Logout</span>
              </button>
            </div>
          </div>
        </div>
      )}

      <OfflineIndicator />
    </div>
  );
}
