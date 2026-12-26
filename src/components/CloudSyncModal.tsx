import React from 'react';
import {
  Cloud,
  CloudOff,
  Upload,
  RefreshCw,
  LogOut,
  X,
  CheckCircle2,
  AlertTriangle,
  Database,
  ShieldCheck,
} from 'lucide-react';
import {
  CLOUD_DATASETS,
  CloudDatasetKey,
  FullCloudSyncSummary,
  getLocalDatasetCounts,
} from '../services/firebase';

interface CloudSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  cloudUserEmail: string | null;
  isCloudSyncing: boolean;
  cloudSyncNotice: { type: 'success' | 'error' | 'info'; text: string } | null;
  lastSummary: FullCloudSyncSummary | null;
  classesCount: number;
  assignedTeachersCount: number;
  onConnectCloud: () => void;
  onDisconnectCloud: () => void;
  onPushAllToCloud: () => void;
  onPullAllFromCloud: () => void;
}

export const CloudSyncModal: React.FC<CloudSyncModalProps> = ({
  isOpen,
  onClose,
  cloudUserEmail,
  isCloudSyncing,
  cloudSyncNotice,
  lastSummary,
  classesCount,
  assignedTeachersCount,
  onConnectCloud,
  onDisconnectCloud,
  onPushAllToCloud,
  onPullAllFromCloud,
}) => {
  if (!isOpen) return null;

  const localCounts = getLocalDatasetCounts();
  const savedByKey = new Map<CloudDatasetKey, number>(
    (lastSummary?.savedModules || []).map((m) => [m.key, m.itemCount])
  );
  const failedByKey = new Set<CloudDatasetKey>(
    (lastSummary?.failedModules || []).map((m) => m.key)
  );

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-sky-500/20 border border-sky-400/30 flex items-center justify-center">
              <Database className="w-5 h-5 text-sky-300" />
            </div>
            <div>
              <h3 className="text-sm font-black tracking-tight">
                Sinkronisasi Cloud Firestore (Semua Data)
              </h3>
              <p className="text-[11px] text-slate-300">
                Simpan dan pulihkan seluruh data sekolah, siswa, nilai, kelas, dan arsip antar perangkat.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer"
            title="Tutup"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 overflow-y-auto text-xs">
          {/* Connection Status Card */}
          <div
            className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
              cloudUserEmail
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-sky-50 border-sky-200 text-sky-900'
            }`}
          >
            <div className="flex items-start gap-2.5">
              {cloudUserEmail ? (
                <Cloud className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
              ) : (
                <CloudOff className="w-5 h-5 text-sky-600 shrink-0 mt-0.5" />
              )}
              <div>
                <div className="font-bold">
                  {cloudUserEmail ? 'Terhubung ke Cloud Firestore' : 'Belum Terhubung ke Cloud'}
                </div>
                <div className="text-[11px] opacity-90 mt-0.5">
                  {cloudUserEmail
                    ? `Akun aktif: ${cloudUserEmail}${lastSummary ? ` • Terakhir sinkron pukul ${lastSummary.syncedAt}` : ''}`
                    : 'Hubungkan akun Google Administrator agar seluruh perubahan tersimpan di database cloud.'}
                </div>
              </div>
            </div>

            {!cloudUserEmail ? (
              <button
                type="button"
                disabled={isCloudSyncing}
                onClick={onConnectCloud}
                className="px-4 py-2 bg-[#0284c7] hover:bg-[#0369a1] disabled:opacity-60 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shrink-0 transition"
              >
                <Cloud className="w-4 h-4" />
                {isCloudSyncing ? 'Menghubungkan...' : 'Hubungkan Google'}
              </button>
            ) : (
              <button
                type="button"
                disabled={isCloudSyncing}
                onClick={onDisconnectCloud}
                className="px-3 py-1.5 bg-white hover:bg-rose-50 disabled:opacity-60 border border-rose-200 text-rose-600 font-bold rounded-lg text-[11px] flex items-center gap-1 cursor-pointer shrink-0 transition"
              >
                <LogOut className="w-3.5 h-3.5" />
                Putuskan
              </button>
            )}
          </div>

          {/* Notice Banner */}
          {cloudSyncNotice && (
            <div
              className={`p-3 rounded-xl border text-[11px] font-semibold flex items-start gap-2 ${
                cloudSyncNotice.type === 'error'
                  ? 'bg-rose-50 border-rose-200 text-rose-800'
                  : cloudSyncNotice.type === 'success'
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                  : 'bg-sky-50 border-sky-200 text-sky-800'
              }`}
            >
              {cloudSyncNotice.type === 'error' ? (
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>{cloudSyncNotice.text}</span>
            </div>
          )}

          {/* Primary Actions */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <button
              type="button"
              disabled={isCloudSyncing}
              onClick={onPushAllToCloud}
              className="w-full px-4 py-3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-xs transition"
            >
              <Upload className={`w-4 h-4 ${isCloudSyncing ? 'animate-pulse' : ''}`} />
              {isCloudSyncing ? 'Menyinkronkan Semua Data...' : 'Simpan Semua Data ke Cloud'}
            </button>
            <button
              type="button"
              disabled={isCloudSyncing}
              onClick={onPullAllFromCloud}
              className="w-full px-4 py-3 bg-white hover:bg-slate-50 disabled:opacity-60 border border-slate-300 text-slate-800 font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer transition"
            >
              <RefreshCw className={`w-4 h-4 ${isCloudSyncing ? 'animate-spin' : ''}`} />
              {isCloudSyncing ? 'Memuat Data...' : 'Muat Semua Data dari Cloud'}
            </button>
          </div>

          {/* Module Checklist */}
          <div className="border border-slate-200 rounded-xl overflow-hidden">
            <div className="px-4 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-700">Cakupan Data yang Tersimpan</span>
              <span className="text-[11px] font-semibold text-slate-500">
                {CLOUD_DATASETS.length + 2} Modul
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px bg-slate-100 max-h-64 overflow-y-auto">
              {/* Classes & Homeroom */}
              <div className="bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">Daftar Kelas &amp; Wali Kelas</div>
                  <div className="text-[10px] text-slate-500">
                    {classesCount} kelas ({assignedTeachersCount} wali kelas terisi)
                  </div>
                </div>
                {lastSummary && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </div>

              {/* School Settings */}
              <div className="bg-white px-3.5 py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-semibold text-slate-800 truncate">Pengaturan Sekolah</div>
                  <div className="text-[10px] text-slate-500">Identitas, Tahun Ajaran, Semester</div>
                </div>
                {lastSummary?.settingsSaved && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                )}
              </div>

              {/* All other datasets */}
              {CLOUD_DATASETS.map((spec) => {
                const count = localCounts[spec.key];
                const savedCount = savedByKey.get(spec.key);
                const hasFailed = failedByKey.has(spec.key);
                return (
                  <div
                    key={spec.key}
                    className="bg-white px-3.5 py-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="font-semibold text-slate-800 truncate">{spec.label}</div>
                      <div className="text-[10px] text-slate-500">
                        {savedCount !== undefined
                          ? `Tersimpan: ${savedCount} data`
                          : count !== null
                          ? `Lokal: ${count} data`
                          : 'Belum ada perubahan lokal'}
                      </div>
                    </div>
                    {hasFailed ? (
                      <AlertTriangle className="w-4 h-4 text-rose-500 shrink-0" />
                    ) : savedCount !== undefined ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Info Note */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-start gap-2 text-[11px] text-slate-600">
            <ShieldCheck className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <p>
              Semua teks data disimpan otomatis dalam potongan terstruktur agar cepat dan hemat kuota.
              Foto pas siswa/logo berukuran besar (base64) tetap disimpan di perangkat lokal agar tidak
              melebihi batas kapasitas dokumen cloud, dan tidak akan tertimpa saat memuat ulang data.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
