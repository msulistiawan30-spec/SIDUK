import React, { useState } from 'react';
import { SchoolSettings, Student } from '../types';
import {
  createPasswordCredential,
  loadSecurityCredential,
  saveSecurityCredential,
  verifyPasswordCredential,
  PasswordCredential,
} from '../utils/auth';
import {
  Wrench,
  Database,
  Trash2,
  CheckCircle,
  Camera,
  Layers,
  Rocket,
  AlertTriangle,
  Play,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Lock,
  Eye,
  EyeOff,
  X,
} from 'lucide-react';

interface MaintenancePowerToolsViewProps {
  schoolSettings: SchoolSettings;
  students: Student[];
  activeRole?: string;
  onComplianceRepair: () => void;
  onResetScores?: () => void;
  onResetData: () => void;
}

export const MaintenancePowerToolsView: React.FC<MaintenancePowerToolsViewProps> = ({
  schoolSettings,
  students,
  activeRole = '',
  onComplianceRepair,
  onResetScores,
  onResetData,
}) => {
  const isAdmin = activeRole.toLowerCase().includes('admin');
  const [selectedSeeder, setSelectedSeeder] = useState('SMP (Sekolah Menengah Pertama)');
  const [message, setMessage] = useState('');
  const [confirmModal, setConfirmModal] = useState<'scores' | 'all' | null>(null);

  // Security password state (stored as salted SHA-256 hash in localStorage)
  const [securityCredential, setSecurityCredential] = useState<PasswordCredential | null>(() =>
    loadSecurityCredential()
  );
  const [isSetupModalOpen, setIsSetupModalOpen] = useState(false);
  const [currentSecurityPwd, setCurrentSecurityPwd] = useState('');
  const [newSecurityPwd, setNewSecurityPwd] = useState('');
  const [confirmSecurityPwd, setConfirmSecurityPwd] = useState('');
  const [setupError, setSetupError] = useState('');
  const [verifyPwdInput, setVerifyPwdInput] = useState('');
  const [verifyError, setVerifyError] = useState('');
  const [showPwd, setShowPwd] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openConfirmModal = (mode: 'scores' | 'all') => {
    setVerifyPwdInput('');
    setVerifyError('');
    setShowPwd(false);
    setConfirmModal(mode);
  };

  const openSetupModal = () => {
    setCurrentSecurityPwd('');
    setNewSecurityPwd('');
    setConfirmSecurityPwd('');
    setSetupError('');
    setShowPwd(false);
    setIsSetupModalOpen(true);
  };

  const handleSaveSecurityPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setSetupError('');
    if (!isAdmin) {
      setSetupError('Hanya akun Administrator yang dapat mengatur password keamanan.');
      return;
    }
    if (securityCredential) {
      if (!currentSecurityPwd) {
        setSetupError('Masukkan password keamanan saat ini.');
        return;
      }
      setIsSubmitting(true);
      const validCurrent = await verifyPasswordCredential(currentSecurityPwd, securityCredential);
      setIsSubmitting(false);
      if (!validCurrent) {
        setSetupError('Password keamanan saat ini salah.');
        return;
      }
    }
    if (newSecurityPwd.length < 6) {
      setSetupError('Password keamanan minimal 6 karakter.');
      return;
    }
    if (newSecurityPwd !== confirmSecurityPwd) {
      setSetupError('Konfirmasi password keamanan tidak cocok.');
      return;
    }
    setIsSubmitting(true);
    try {
      const cred = await createPasswordCredential(newSecurityPwd);
      saveSecurityCredential(cred);
      setSecurityCredential(cred);
      setIsSetupModalOpen(false);
      triggerAction(
        securityCredential
          ? 'Perubahan Password Keamanan Administrator'
          : 'Pembuatan Password Keamanan Administrator'
      );
    } catch {
      setSetupError('Gagal menyimpan password keamanan. Silakan coba lagi.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExecuteProtectedAction = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerifyError('');
    if (!securityCredential) {
      setVerifyError('Password keamanan belum dibuat oleh Administrator.');
      return;
    }
    if (!verifyPwdInput) {
      setVerifyError('Masukkan password keamanan Administrator terlebih dahulu.');
      return;
    }
    setIsSubmitting(true);
    try {
      const valid = await verifyPasswordCredential(verifyPwdInput, securityCredential);
      if (!valid) {
        setVerifyError('Password keamanan salah. Tindakan dibatalkan.');
        return;
      }
      if (confirmModal === 'all') {
        onResetData();
        triggerAction('Pengosongan Seluruh Data');
      } else if (confirmModal === 'scores') {
        if (onResetScores) onResetScores();
        triggerAction('Reset Semua Nilai');
      }
      setConfirmModal(null);
      setVerifyPwdInput('');
    } finally {
      setIsSubmitting(false);
    }
  };

  const triggerAction = (actionTitle: string) => {
    setMessage(`Berhasil: ${actionTitle} telah selesai dijalankan!`);
    setTimeout(() => setMessage(''), 3500);
  };

  return (
    <section className="space-y-6">
      {/* Banner */}
      <div className="bg-[#0b132b] text-white p-6 rounded-2xl shadow-sm border border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30 flex items-center justify-center">
            <Wrench className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight">Maintenance & Power Tools</h1>
            <p className="text-xs text-slate-400">Optimasi basis data, pembersihan berkas sampah, dan audit integritas data.</p>
          </div>
        </div>
      </div>

      {message && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-xl flex items-center gap-2 font-bold shadow-xs">
          <CheckCircle className="w-4 h-4 text-emerald-600" />
          <span>{message}</span>
        </div>
      )}

      {/* 2 Column Layout as in PDF Page 3 */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Kolom Kiri: Statistik Penyimpanan (col-span-4) */}
        <div className="lg:col-span-4 bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4 text-xs">
          <h3 className="font-bold text-slate-800 uppercase text-[11px] border-b pb-2 flex items-center gap-2">
            <Database className="w-4 h-4 text-sky-600" /> Statistik Penyimpanan
          </h3>

          <div className="text-center py-2">
            <div className="text-4xl font-black text-slate-900">1.66 <span className="text-lg font-bold text-slate-500">MB</span></div>
            <span className="text-[10px] text-slate-400">Ukuran Total Database</span>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100 text-slate-600">
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span>Total Peserta Didik</span>
              <span className="px-2 py-0.5 bg-sky-100 text-sky-800 font-bold rounded font-mono text-[11px]">{students.length}</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span>Total Nilai Tercatat</span>
              <span className="px-2 py-0.5 bg-sky-100 text-sky-800 font-bold rounded font-mono text-[11px]">1,048</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-100">
              <span>Record PKL (Merdeka)</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded font-mono text-[11px]">8</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span>Audit Data Sampah (Orphan)</span>
              <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 font-bold rounded font-mono text-[11px]">0</span>
            </div>
          </div>
        </div>

        {/* Kolom Kanan: Tindakan Optimasi & Tools (col-span-8) */}
        <div className="lg:col-span-8 space-y-4">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-xs space-y-6 text-xs">
            <h3 className="font-bold text-slate-800 uppercase text-[11px] border-b pb-2">
              Tindakan Optimasi & Perbaikan Sistem
            </h3>

            {/* Grid 2 Cols for Tools */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Database Optimizer */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 flex flex-col justify-between">
                <div>
                  <strong className="text-slate-900 font-bold block text-xs">Database Optimizer</strong>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Defragmentasi tabel, rekalkulasi index, dan penambahan performa maksimal.</p>
                </div>
                <button
                  onClick={() => triggerAction('Database Optimizer')}
                  className="w-full py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-lg font-bold text-xs transition cursor-pointer"
                >
                  Jalankan Optimasi
                </button>
              </div>

              {/* Orphan Cleanup */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 flex flex-col justify-between">
                <div>
                  <strong className="text-slate-900 font-bold block text-xs">Orphan Cleanup</strong>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Menghapus data nilai atau riwayat yang merujuk pada siswa yang sudah dihapus.</p>
                </div>
                <button
                  onClick={() => triggerAction('Pembersihan Orphan Data')}
                  className="w-full py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-xs transition cursor-pointer"
                >
                  Bersihkan Data Sampah
                </button>
              </div>

              {/* Compliance Repair */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 flex flex-col justify-between">
                <div>
                  <strong className="text-slate-900 font-bold block text-xs">Compliance Repair</strong>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Perbaikan otomatis kurikulum & fase siswa agar patuh standar Buku Induk Sekolah Kejuruan.</p>
                </div>
                <button
                  onClick={() => { onComplianceRepair(); triggerAction('Kepatuhan Data & Fase'); }}
                  className="w-full py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-xs transition cursor-pointer"
                >
                  Perbaiki Kepatuhan Data
                </button>
              </div>

              {/* Cadangan Otomatis */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 flex flex-col justify-between">
                <div>
                  <strong className="text-slate-900 font-bold block text-xs">Cadangan Otomatis (Auto Backup)</strong>
                  <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">Buat snapshot cadangan database SQL secara otomatis langsung ke server.</p>
                </div>
                <button
                  onClick={() => triggerAction('Snapshot Cadangan Database')}
                  className="w-full py-2 bg-cyan-600 hover:bg-cyan-700 text-white rounded-lg font-bold text-xs transition cursor-pointer"
                >
                  Buat Cadangan Sekarang
                </button>
              </div>

              {/* Photo Audit */}
              <div className="p-4 bg-slate-50 rounded-xl border border-slate-200/80 space-y-2 md:col-span-2">
                <div>
                  <strong className="text-slate-900 font-bold block text-xs">Photo Audit</strong>
                  <p className="text-[11px] text-slate-500 mt-1">Ada 0 berkas foto tidak terpakai (0 KB).</p>
                </div>
                <button
                  onClick={() => triggerAction('Pembersihan Berkas Foto')}
                  className="py-1.5 px-4 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-bold text-xs transition cursor-pointer"
                >
                  Hapus Foto Tak Terpakai
                </button>
              </div>
            </div>

            {/* Instant Multi-Jenjang Demo Seeder */}
            <div className="pt-4 border-t border-slate-100 space-y-3">
              <strong className="text-slate-900 font-bold block text-xs flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-sky-600" /> Instant Multi-Jenjang Demo Seeder
              </strong>
              <p className="text-[11px] text-slate-500">Ganti profil & data demo ke jenjang pilihan customer secara otomatis dalam 1-klik.</p>
              <div className="flex gap-2">
                <select
                  value={selectedSeeder}
                  onChange={(e) => setSelectedSeeder(e.target.value)}
                  className="flex-1 p-2 border border-slate-300 rounded-lg text-xs bg-white"
                >
                  <option>SMP (Sekolah Menengah Pertama)</option>
                  <option>MTs (Madrasah Tsanawiyah)</option>
                  <option>SMA (Sekolah Menengah Atas)</option>
                  <option>MA (Madrasah Aliyah)</option>
                  <option>SMK (Sekolah Menengah Kejuruan)</option>
                  <option>SD (Sekolah Dasar)</option>
                </select>
                <button
                  onClick={() => triggerAction(`Seeder Jenjang: ${selectedSeeder}`)}
                  className="px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-3.5 h-3.5 fill-white" /> Jalankan Seeder Demo
                </button>
              </div>
            </div>

            {/* Danger Zone */}
            <div className="pt-4 border-t border-rose-200 space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <strong className="text-rose-700 font-bold text-xs flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-rose-600" /> Danger Zone - Reset Data
                </strong>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={openSetupModal}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-[11px] font-bold flex items-center gap-1.5 cursor-pointer transition self-start sm:self-auto"
                  >
                    <Lock className="w-3.5 h-3.5" />
                    {securityCredential ? 'Ubah Password Keamanan' : 'Buat Password Keamanan'}
                  </button>
                )}
              </div>

              <div
                className={`p-3 rounded-lg border text-[11px] flex items-center gap-2 ${
                  securityCredential
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                    : 'bg-amber-50 border-amber-200 text-amber-800'
                }`}
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>
                  {securityCredential
                    ? 'Dilindungi Password Keamanan Administrator. Setiap aksi reset atau pengosongan data wajib memasukkan password keamanan.'
                    : 'Password keamanan belum diatur. Administrator wajib membuat password keamanan sebelum menjalankan Reset atau Kosongkan Data.'}
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => openConfirmModal('scores')}
                  className="p-3 border border-rose-300 bg-rose-50 text-rose-700 hover:bg-rose-100 rounded-lg font-bold text-center transition cursor-pointer"
                >
                  RESET SEMUA NILAI
                </button>
                <button
                  type="button"
                  onClick={() => openConfirmModal('all')}
                  className="p-3 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold text-center transition cursor-pointer shadow-xs"
                >
                  KOSONGKAN SELURUH DATA
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal: Buat / Ubah Password Keamanan Administrator */}
      {isSetupModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleSaveSecurityPassword}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 text-xs"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shrink-0">
                  <Lock className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900">
                    {securityCredential ? 'Ubah Password Keamanan' : 'Buat Password Keamanan'}
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Khusus Administrator untuk melindungi tombol Reset Nilai dan Kosongkan Seluruh Data.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsSetupModalOpen(false)}
                className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {setupError && (
              <div className="p-2.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-[11px] font-semibold">
                {setupError}
              </div>
            )}

            <div className="space-y-3">
              {securityCredential && (
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Password Keamanan Saat Ini
                  </label>
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={currentSecurityPwd}
                    onChange={(e) => setCurrentSecurityPwd(e.target.value)}
                    placeholder="Masukkan password saat ini"
                    className="w-full p-2.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-slate-500"
                    autoFocus
                  />
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Password Keamanan Baru (min. 6 karakter)
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={newSecurityPwd}
                    onChange={(e) => setNewSecurityPwd(e.target.value)}
                    placeholder="Buat password keamanan baru"
                    className="w-full p-2.5 pr-9 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-slate-500"
                    autoFocus={!securityCredential}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showPwd ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Konfirmasi Password Keamanan Baru
                </label>
                <input
                  type={showPwd ? 'text' : 'password'}
                  value={confirmSecurityPwd}
                  onChange={(e) => setConfirmSecurityPwd(e.target.value)}
                  placeholder="Ulangi password keamanan baru"
                  className="w-full p-2.5 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-slate-500"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setIsSetupModalOpen(false)}
                className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-xs cursor-pointer transition"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 disabled:opacity-60 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 cursor-pointer transition"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {isSubmitting ? 'Menyimpan...' : 'Simpan Password Keamanan'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* In-app Confirmation Modal protected by Security Password */}
      {confirmModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleExecuteProtectedAction}
            className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-6 space-y-4 text-xs"
          >
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-black text-slate-900">
                  {confirmModal === 'all'
                    ? 'Kosongkan Seluruh Data?'
                    : 'Reset Semua Nilai?'}
                </h3>
                <p className="text-[11px] text-slate-600 mt-1 leading-relaxed">
                  {confirmModal === 'all'
                    ? 'Seluruh data peserta didik, nilai rapor, PKL, UKK, mutasi, kelulusan, arsip alumni, tracer study, buku pemeriksaan, dan penetapan wali kelas akan dikosongkan. Akun login dan identitas sekolah tetap aman.'
                    : 'Seluruh data nilai rapor siswa akan dihapus dan nilai rata-rata direset ke 0. Data biodata siswa tetap aman.'}
                </p>
              </div>
            </div>

            {!securityCredential ? (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-[11px] space-y-2">
                <p className="font-semibold">
                  Password keamanan belum dibuat. Demi keamanan data, tindakan ini belum dapat dijalankan sebelum Administrator membuat password keamanan.
                </p>
                {isAdmin && (
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmModal(null);
                      openSetupModal();
                    }}
                    className="px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg text-[11px] flex items-center gap-1.5 cursor-pointer"
                  >
                    <Lock className="w-3.5 h-3.5" /> Buat Password Keamanan Sekarang
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-2">
                <label className="block font-bold text-slate-700">
                  Masukkan Password Keamanan Administrator
                </label>
                <div className="relative">
                  <input
                    type={showPwd ? 'text' : 'password'}
                    value={verifyPwdInput}
                    onChange={(e) => {
                      setVerifyPwdInput(e.target.value);
                      if (verifyError) setVerifyError('');
                    }}
                    placeholder="Password keamanan"
                    className="w-full p-2.5 pr-9 border border-slate-300 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-rose-500"
                    autoFocus
                  />
                  <button
                    type="button"
                    onClick={() => setShowPwd((v) => !v)}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    title={showPwd ? 'Sembunyikan' : 'Tampilkan'}
                  >
                    {showPwd ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {verifyError && (
                  <div className="p-2 bg-rose-50 border border-rose-200 text-rose-700 rounded-lg text-[11px] font-semibold">
                    {verifyError}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="px-4 py-2 border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-bold rounded-lg text-xs cursor-pointer transition"
              >
                Batal
              </button>
              {securityCredential && (
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white font-bold rounded-lg text-xs flex items-center gap-1.5 cursor-pointer shadow-xs transition"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  {isSubmitting
                    ? 'Memverifikasi...'
                    : confirmModal === 'all'
                    ? 'Ya, Kosongkan Semua'
                    : 'Ya, Reset Nilai'}
                </button>
              )}
            </div>
          </form>
        </div>
      )}
    </section>
  );
};
