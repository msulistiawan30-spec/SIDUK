import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import {
  ArrowLeft,
  AlertCircle,
  CheckCircle,
  FileSpreadsheet,
  Info,
  Layers,
  Table2,
  Upload,
  UploadCloud,
} from 'lucide-react';
import { ProgramKeahlian, Student } from '../types';
import {
  STUDENT_IMPORT_FIELD_OPTIONS,
  StudentImportField,
  InspectedExcelSheet,
  ParsedDapodikResult,
  buildStudentsFromMapping,
  inspectExcelSheet,
  readExcelWorkbook,
} from '../utils/dapodikImport';

interface ImportSummary {
  addedCount: number;
  updatedCount: number;
  totalCount: number;
  newClassesCount: number;
}

interface ExcelImportViewProps {
  programs: ProgramKeahlian[];
  currentStudentCount: number;
  onImport: (
    incoming: Array<Omit<Student, 'id'>>,
    mode: 'merge' | 'replace'
  ) => ImportSummary;
  onBackToList: () => void;
  onDownloadTemplate: () => void;
}

export const ExcelImportView: React.FC<ExcelImportViewProps> = ({
  programs,
  currentStudentCount,
  onImport,
  onBackToList,
  onDownloadTemplate,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [workbook, setWorkbook] = useState<XLSX.WorkBook | null>(null);
  const [sheetNames, setSheetNames] = useState<string[]>([]);
  const [selectedSheet, setSelectedSheet] = useState<string>('');
  const [headerRowNumber, setHeaderRowNumber] = useState<number>(1);
  const [inspected, setInspected] = useState<InspectedExcelSheet | null>(null);
  const [columnMappings, setColumnMappings] = useState<Record<number, StudentImportField>>({});
  const [importMode, setImportMode] = useState<'merge' | 'replace'>('merge');
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showAllColumns, setShowAllColumns] = useState(false);
  const [status, setStatus] = useState<'idle' | 'info' | 'success' | 'error'>('idle');
  const [message, setMessage] = useState('');
  const [resultInfo, setResultInfo] = useState<{
    parsed: ParsedDapodikResult;
    summary: ImportSummary;
  } | null>(null);

  const loadSheetInspection = (
    wb: XLSX.WorkBook,
    sheetName: string,
    preferredHeaderRowIndex?: number
  ) => {
    const ws = wb.Sheets[sheetName];
    if (!ws) return;
    const info = inspectExcelSheet(ws, sheetName, preferredHeaderRowIndex);
    setInspected(info);
    setHeaderRowNumber(info.headerRowIndex + 1);
    const initialMap: Record<number, StudentImportField> = {};
    info.columns.forEach((col) => {
      initialMap[col.colIndex] = col.suggestedField;
    });
    setColumnMappings(initialMap);
  };

  const handleFileSelected = async (file: File | null) => {
    if (!file) return;
    setSelectedFile(file);
    setResultInfo(null);
    setStatus('info');
    setMessage(`Membaca struktur file "${file.name}"...`);

    try {
      const { workbook: wb, sheetNames: names, defaultSheetName } = await readExcelWorkbook(file);
      setWorkbook(wb);
      setSheetNames(names);
      setSelectedSheet(defaultSheetName);
      loadSheetInspection(wb, defaultSheetName);
      setStatus('idle');
      setMessage('');
    } catch (err) {
      setWorkbook(null);
      setSheetNames([]);
      setSelectedSheet('');
      setInspected(null);
      setStatus('error');
      setMessage(
        err instanceof Error
          ? err.message
          : 'Gagal membaca file Excel. Pastikan file berformat .xlsx, .xls, atau .csv.'
      );
    }
  };

  const handleSheetChange = (name: string) => {
    setSelectedSheet(name);
    setResultInfo(null);
    if (workbook) {
      loadSheetInspection(workbook, name);
    }
  };

  const handleHeaderRowChange = (oneBasedRow: number) => {
    const clamped = Math.max(1, Math.min(25, Number.isFinite(oneBasedRow) ? oneBasedRow : 1));
    setHeaderRowNumber(clamped);
    setResultInfo(null);
    if (workbook && selectedSheet) {
      loadSheetInspection(workbook, selectedSheet, clamped - 1);
    }
  };

  const handleMappingChange = (colIndex: number, field: StudentImportField) => {
    setColumnMappings((prev) => ({
      ...prev,
      [colIndex]: field,
    }));
  };

  const mappedValues = inspected
    ? inspected.columns.map((c) => columnMappings[c.colIndex] ?? c.suggestedField)
    : [];
  const coreMappedCount = mappedValues.filter((v) => v !== '__ignore__' && v !== '__extra__').length;
  const extraMappedCount = mappedValues.filter((v) => v === '__extra__').length;
  const hasNameColumn = mappedValues.includes('name');

  const handleExecuteImport = () => {
    if (!workbook || !selectedSheet || !inspected) {
      setStatus('error');
      setMessage('Silakan pilih file Excel terlebih dahulu.');
      return;
    }
    if (!hasNameColumn) {
      setStatus('error');
      setMessage(
        'Pilih minimal satu kolom untuk dipetakan ke "Nama Lengkap *" sebelum menjalankan impor.'
      );
      return;
    }

    setIsProcessing(true);
    setResultInfo(null);
    setStatus('info');
    setMessage('Memproses seluruh baris data Excel ke dalam aplikasi...');

    try {
      const ws = workbook.Sheets[selectedSheet];
      const parsed = buildStudentsFromMapping(ws, inspected, columnMappings, programs);
      const summary = onImport(parsed.students, importMode);

      setResultInfo({ parsed, summary });
      setStatus('success');
      setMessage(
        `Berhasil mengimpor ${parsed.students.length} data siswa dari sheet "${parsed.sheetName}". ` +
          `${summary.addedCount} siswa baru ditambahkan, ${summary.updatedCount} siswa diperbarui ` +
          `(total saat ini: ${summary.totalCount} siswa).`
      );
    } catch (err) {
      setStatus('error');
      setMessage(err instanceof Error ? err.message : 'Terjadi kesalahan saat mengimpor file Excel.');
    } finally {
      setIsProcessing(false);
    }
  };

  const visibleColumns = inspected
    ? showAllColumns
      ? inspected.columns
      : inspected.columns.slice(0, 12)
    : [];

  return (
    <div className="space-y-6 pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-800 tracking-tight">
            Import File Excel Peserta Didik
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Unggah file Excel (.xlsx / .xls / .csv) apa pun — sistem memetakan kolom otomatis dan menyimpan seluruh data sesuai isi file Anda.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onDownloadTemplate}
            className="px-3.5 py-2 border border-emerald-500 text-emerald-700 hover:bg-emerald-50 rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer bg-white"
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Unduh Template Excel</span>
          </button>
          <button
            type="button"
            onClick={onBackToList}
            className="px-3.5 py-2 border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg font-bold text-xs flex items-center gap-1.5 cursor-pointer bg-white"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali</span>
          </button>
        </div>
      </div>

      {/* Status Alert */}
      {message && (
        <div
          className={`p-4 rounded-xl text-xs border space-y-2 ${
            status === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : status === 'info'
                ? 'bg-sky-50 border-sky-200 text-sky-800'
                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-2 font-semibold">
              {status === 'error' ? (
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
              ) : status === 'info' ? (
                <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
              ) : (
                <CheckCircle className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
              )}
              <span>{message}</span>
            </div>
            {status === 'success' && (
              <button
                type="button"
                onClick={onBackToList}
                className="px-4 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] shrink-0 cursor-pointer"
              >
                Lihat Daftar Siswa &rarr;
              </button>
            )}
          </div>
          {status === 'success' && resultInfo && (
            <div className="flex flex-wrap gap-2 pt-1 text-[11px] font-medium text-emerald-900">
              <span className="px-2 py-0.5 bg-white/80 border border-emerald-200 rounded-md">
                Rombel terdeteksi: <strong>{resultInfo.parsed.detectedRombels.length}</strong>
              </span>
              <span className="px-2 py-0.5 bg-white/80 border border-emerald-200 rounded-md">
                Program keahlian: <strong>{resultInfo.parsed.detectedPrograms.length}</strong>
              </span>
              {resultInfo.summary.newClassesCount > 0 && (
                <span className="px-2 py-0.5 bg-white/80 border border-emerald-200 rounded-md">
                  Rombel baru dibuat: <strong>{resultInfo.summary.newClassesCount}</strong>
                </span>
              )}
              {resultInfo.parsed.skippedRows > 0 && (
                <span className="px-2 py-0.5 bg-amber-100 border border-amber-200 text-amber-900 rounded-md">
                  Baris kosong/dilewati: <strong>{resultInfo.parsed.skippedRows}</strong>
                </span>
              )}
            </div>
          )}
        </div>
      )}

      {/* Step 1: Upload File */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#008ba3] text-white text-[11px] font-bold flex items-center justify-center">
              1
            </span>
            Pilih File Excel (.xlsx, .xls, .csv)
          </h2>
          <span className="text-[11px] text-slate-500">
            Data saat ini: <strong className="text-slate-700">{currentStudentCount}</strong> siswa
          </span>
        </div>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            const dropped = e.dataTransfer.files?.[0] || null;
            void handleFileSelected(dropped);
          }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition ${
            isDragging
              ? 'border-[#008ba3] bg-sky-50'
              : selectedFile
                ? 'border-emerald-300 bg-emerald-50/40'
                : 'border-slate-300 bg-slate-50/60 hover:border-[#008ba3] hover:bg-sky-50/30'
          }`}
        >
          <UploadCloud
            className={`w-10 h-10 mx-auto mb-2 ${selectedFile ? 'text-emerald-600' : 'text-[#008ba3]'}`}
          />
          <p className="text-sm font-bold text-slate-800">
            {selectedFile ? selectedFile.name : 'Klik untuk memilih file Excel atau tarik file ke sini'}
          </p>
          <p className="text-[11px] text-slate-500 mt-1">
            Mendukung file Template Excel aplikasi, file Export Dapodik, maupun file Excel sekolah dengan kolom bebas (.xlsx, .xls, .csv).
          </p>
          <input
            ref={fileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv"
            onChange={(e) => {
              const file = e.target.files?.[0] || null;
              void handleFileSelected(file);
            }}
            className="hidden"
          />
        </div>

        {/* Sheet & Header Row Selector */}
        {workbook && inspected && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 text-xs">
            <div>
              <label className="block font-bold text-slate-700 mb-1 flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#008ba3]" />
                <span>Pilih Sheet Excel</span>
              </label>
              <select
                value={selectedSheet}
                onChange={(e) => handleSheetChange(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 text-xs"
              >
                {sheetNames.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Baris Judul Kolom (Header)
              </label>
              <input
                type="number"
                min={1}
                max={25}
                value={headerRowNumber}
                onChange={(e) => handleHeaderRowChange(Number(e.target.value))}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white text-slate-800 text-xs"
              />
            </div>
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-2.5 flex flex-col justify-center">
              <span className="text-[10px] font-bold text-slate-500 uppercase">Ringkasan Terdeteksi</span>
              <span className="text-xs font-bold text-slate-800 mt-0.5">
                {inspected.totalRows} baris data &bull; {inspected.columns.length} kolom
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Step 2: Column Mapping */}
      {inspected && inspected.columns.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#008ba3] text-white text-[11px] font-bold flex items-center justify-center">
                2
              </span>
              Pemetaan Kolom Excel ke Aplikasi
            </h2>
            <div className="flex flex-wrap items-center gap-2 text-[11px]">
              <span className="px-2.5 py-0.5 rounded-full bg-cyan-50 border border-cyan-200 text-[#008ba3] font-bold">
                {coreMappedCount} Kolom Utama
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-700 font-bold">
                {extraMappedCount} Data Tambahan
              </span>
              {!hasNameColumn && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 font-bold">
                  Kolom &quot;Nama Lengkap&quot; belum dipilih
                </span>
              )}
            </div>
          </div>

          <p className="text-[11px] text-slate-500">
            Kolom yang sesuai otomatis dipetakan ke data inti aplikasi. Kolom lainnya otomatis disimpan sebagai{' '}
            <strong>Data Tambahan (Biodata Lengkap)</strong> agar seluruh isi Excel Anda ikut tersimpan dan bisa diekspor kembali tanpa hilang.
          </p>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] text-slate-600 uppercase">
                  <th className="py-2 px-3 font-bold">Kolom di Excel</th>
                  <th className="py-2 px-3 font-bold">Contoh Isi Data</th>
                  <th className="py-2 px-3 font-bold">Masuk ke Field Aplikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleColumns.map((col) => {
                  const selectedField = columnMappings[col.colIndex] ?? col.suggestedField;
                  return (
                    <tr key={col.colIndex} className="hover:bg-slate-50/70">
                      <td className="py-2 px-3 font-semibold text-slate-800 whitespace-nowrap">
                        {col.header}
                        {col.groupHeader && col.groupHeader.toLowerCase() !== col.header.toLowerCase() && (
                          <span className="block text-[10px] font-normal text-slate-400">
                            {col.groupHeader}
                          </span>
                        )}
                      </td>
                      <td className="py-2 px-3 text-slate-500 max-w-[220px] truncate">
                        {col.sampleValue || <span className="italic text-slate-300">(kosong)</span>}
                      </td>
                      <td className="py-2 px-3 min-w-[240px]">
                        <select
                          value={selectedField}
                          onChange={(e) =>
                            handleMappingChange(col.colIndex, e.target.value as StudentImportField)
                          }
                          className={`w-full px-2.5 py-1.5 border rounded-lg text-xs font-medium bg-white ${
                            selectedField === 'name'
                              ? 'border-[#008ba3] text-[#008ba3] bg-sky-50/40'
                              : selectedField === '__ignore__'
                                ? 'border-slate-200 text-slate-400'
                                : selectedField === '__extra__'
                                  ? 'border-emerald-300 text-emerald-800 bg-emerald-50/30'
                                  : 'border-slate-300 text-slate-800'
                          }`}
                        >
                          {STUDENT_IMPORT_FIELD_OPTIONS.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </select>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {inspected.columns.length > 12 && (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setShowAllColumns((v) => !v)}
                className="text-xs font-bold text-[#008ba3] hover:underline cursor-pointer"
              >
                {showAllColumns
                  ? 'Tampilkan lebih sedikit kolom'
                  : `Tampilkan semua ${inspected.columns.length} kolom`}
              </button>
            </div>
          )}
        </div>
      )}

      {/* Step 3: Preview & Confirm */}
      {inspected && inspected.previewRows.length > 0 && (
        <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-6 space-y-4">
          <div className="border-b border-slate-100 pb-3 flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-800 flex items-center gap-2">
              <span className="w-5 h-5 rounded-full bg-[#008ba3] text-white text-[11px] font-bold flex items-center justify-center">
                3
              </span>
              <Table2 className="w-4 h-4 text-[#008ba3]" />
              Pratinjau Data (5 Baris Pertama) &amp; Proses Import
            </h2>
            <span className="text-[11px] text-slate-500">
              Total siap impor: <strong className="text-slate-800">{inspected.totalRows}</strong> baris
            </span>
          </div>

          <div className="overflow-x-auto border border-slate-200 rounded-lg">
            <table className="w-full text-left border-collapse text-[11px]">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-slate-600">
                  {inspected.columns.slice(0, 10).map((col) => (
                    <th key={col.colIndex} className="py-2 px-2.5 font-bold whitespace-nowrap">
                      {col.header}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {inspected.previewRows.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50/70">
                    {inspected.columns.slice(0, 10).map((col, cIdx) => (
                      <td key={col.colIndex} className="py-1.5 px-2.5 text-slate-700 whitespace-nowrap max-w-[180px] truncate">
                        {row[cIdx] || '-'}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mode Selection */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
            <label
              className={`p-3 rounded-xl border cursor-pointer transition text-xs flex items-start gap-2.5 ${
                importMode === 'merge'
                  ? 'border-[#008ba3] bg-sky-50/60 text-slate-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="excelImportMode"
                checked={importMode === 'merge'}
                onChange={() => setImportMode('merge')}
                className="mt-0.5 accent-[#008ba3]"
              />
              <span>
                <strong className="block text-slate-800">Gabung &amp; Perbarui (Direkomendasikan)</strong>
                Cocokkan NISN/NIPD/Nama untuk memperbarui data yang sudah ada, menambahkan siswa baru, dan mempertahankan pas foto yang sudah diunggah.
              </span>
            </label>
            <label
              className={`p-3 rounded-xl border cursor-pointer transition text-xs flex items-start gap-2.5 ${
                importMode === 'replace'
                  ? 'border-amber-500 bg-amber-50/60 text-slate-800'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              <input
                type="radio"
                name="excelImportMode"
                checked={importMode === 'replace'}
                onChange={() => setImportMode('replace')}
                className="mt-0.5 accent-amber-600"
              />
              <span>
                <strong className="block text-slate-800">Ganti Semua Data</strong>
                Isi seluruh daftar peserta didik persis sesuai isi file Excel ini (pas foto yang cocok tetap dipertahankan).
              </span>
            </label>
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-3">
            <span className="text-[11px] text-slate-500">
              Data tersimpan otomatis di aplikasi, memperbarui jumlah siswa per kelas/jurusan tanpa menghapus wali kelas, dan tersinkron ke Cloud jika aktif.
            </span>
            <button
              type="button"
              onClick={handleExecuteImport}
              disabled={isProcessing || !hasNameColumn}
              className="px-6 py-2.5 bg-[#008ba3] hover:bg-[#007a8f] text-white rounded-lg font-extrabold text-xs shadow-xs cursor-pointer flex items-center gap-2 uppercase tracking-wide disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
            >
              <Upload className="w-4 h-4" />
              <span>
                {isProcessing ? 'Memproses...' : `Import Sekarang (${inspected.totalRows} Data)`}
              </span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
