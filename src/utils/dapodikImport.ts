import * as XLSX from 'xlsx';
import { Gender, ProgramKeahlian, Student, StudentStatus } from '../types';

export interface ParsedDapodikResult {
  students: Array<Omit<Student, 'id'>>;
  sheetName: string;
  totalDataRows: number;
  skippedRows: number;
  detectedRombels: string[];
  detectedPrograms: string[];
  warnings: string[];
}

export interface MergeStudentsResult {
  merged: Student[];
  addedCount: number;
  updatedCount: number;
}

export type StudentImportField =
  | '__ignore__'
  | '__extra__'
  | 'regNo'
  | 'nipd'
  | 'nisn'
  | 'nik'
  | 'noKk'
  | 'name'
  | 'gender'
  | 'birthPlace'
  | 'birthDate'
  | 'religion'
  | 'citizenship'
  | 'address'
  | 'rtRw'
  | 'rt'
  | 'rw'
  | 'dusun'
  | 'kelurahan'
  | 'kecamatan'
  | 'kabupaten'
  | 'provinsi'
  | 'postalCode'
  | 'phone'
  | 'telp'
  | 'livingWith'
  | 'admissionDate'
  | 'admissionClass'
  | 'rombel'
  | 'program'
  | 'fase'
  | 'status'
  | 'prevSchool'
  | 'fatherName'
  | 'fatherJob'
  | 'fatherAddress'
  | 'motherName'
  | 'parentPhone'
  | 'notes'
  | 'akta'
  | 'kkDoc'
  | 'ijazahSmp'
  | 'pasFoto'
  | 'kip';

export const STUDENT_IMPORT_FIELD_OPTIONS: Array<{ value: StudentImportField; label: string }> = [
  { value: '__ignore__', label: '— Abaikan Kolom —' },
  { value: '__extra__', label: 'Data Tambahan (Biodata Lengkap)' },
  { value: 'name', label: 'Nama Lengkap *' },
  { value: 'nipd', label: 'NIPD / NIS' },
  { value: 'nisn', label: 'NISN' },
  { value: 'nik', label: 'NIK' },
  { value: 'noKk', label: 'No. KK' },
  { value: 'regNo', label: 'No. Registrasi / No. Urut' },
  { value: 'gender', label: 'Jenis Kelamin (L/P)' },
  { value: 'birthPlace', label: 'Tempat Lahir' },
  { value: 'birthDate', label: 'Tanggal Lahir' },
  { value: 'religion', label: 'Agama' },
  { value: 'citizenship', label: 'Kewarganegaraan' },
  { value: 'rombel', label: 'Kelas / Rombel Saat Ini' },
  { value: 'program', label: 'Program / Konsentrasi Keahlian' },
  { value: 'fase', label: 'Fase (E/F)' },
  { value: 'status', label: 'Status Peserta Didik' },
  { value: 'admissionDate', label: 'Tanggal Diterima' },
  { value: 'admissionClass', label: 'Kelas Diterima' },
  { value: 'address', label: 'Alamat Lengkap' },
  { value: 'rtRw', label: 'RT/RW' },
  { value: 'rt', label: 'RT' },
  { value: 'rw', label: 'RW' },
  { value: 'dusun', label: 'Dusun' },
  { value: 'kelurahan', label: 'Desa / Kelurahan' },
  { value: 'kecamatan', label: 'Kecamatan' },
  { value: 'kabupaten', label: 'Kabupaten / Kota' },
  { value: 'provinsi', label: 'Provinsi' },
  { value: 'postalCode', label: 'Kode Pos' },
  { value: 'phone', label: 'No. HP / WhatsApp Siswa' },
  { value: 'telp', label: 'Telepon' },
  { value: 'livingWith', label: 'Tinggal Dengan' },
  { value: 'prevSchool', label: 'Asal Sekolah (SMP/MTs)' },
  { value: 'fatherName', label: 'Nama Ayah' },
  { value: 'fatherJob', label: 'Pekerjaan Ayah' },
  { value: 'fatherAddress', label: 'Alamat Ayah' },
  { value: 'motherName', label: 'Nama Ibu' },
  { value: 'parentPhone', label: 'No. HP Orang Tua' },
  { value: 'notes', label: 'Catatan Khusus' },
  { value: 'akta', label: 'Dokumen: Akta Kelahiran' },
  { value: 'kkDoc', label: 'Dokumen: Kartu Keluarga' },
  { value: 'ijazahSmp', label: 'Dokumen: Ijazah SMP' },
  { value: 'pasFoto', label: 'Dokumen: Pas Foto' },
  { value: 'kip', label: 'Dokumen: KIP / PKH' },
];

export interface InspectedExcelColumn {
  colIndex: number;
  header: string;
  groupHeader: string;
  sampleValue: string;
  suggestedField: StudentImportField;
}

export interface InspectedExcelSheet {
  sheetName: string;
  headerRowIndex: number; // 0-indexed
  dataStartRowIndex: number; // 0-indexed
  totalRows: number;
  columns: InspectedExcelColumn[];
  previewRows: string[][];
}

const KNOWN_SMK_PROGRAM_ALIASES: Array<{ keywords: string[]; code: string; name: string }> = [
  { keywords: ['DPIB'], code: 'DPIB', name: 'DPIB' },
  { keywords: ['DPB'], code: 'DPB', name: 'DPB' },
  { keywords: ['LPFKK'], code: 'LPFKK', name: 'LPFKK' },
  { keywords: ['DKV'], code: 'DKV', name: 'Desain Komunikasi Visual' },
  { keywords: ['TKR', 'TKRO'], code: 'TKR', name: 'Teknik Kendaraan Ringan' },
  { keywords: ['TSM', 'TBSM'], code: 'TSM', name: 'TSM' },
  { keywords: ['TJKT', 'TKJ'], code: 'TJKT', name: 'Teknik Jaringan Komputer dan Telekomunikasi' },
  { keywords: ['PPLG', 'RPL'], code: 'RPL', name: 'Rekayasa Perangkat Lunak' },
  { keywords: ['AKL'], code: 'AKL', name: 'Akuntansi dan Keuangan Lembaga' },
  { keywords: ['MPLB', 'OTKP'], code: 'MPLB', name: 'Manajemen Perkantoran dan Layanan Bisnis' },
  { keywords: ['TBG', 'KULINER'], code: 'TBG', name: 'Tata Boga' },
  { keywords: ['TITL', 'TL'], code: 'TL', name: 'TL' },
];

function normalizeHeader(value: unknown): string {
  return String(value ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/[\r\n]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

function cleanHeaderKey(value: string): string {
  return value
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function pad2(num: number): string {
  return String(num).padStart(2, '0');
}

function formatDateValue(cell: XLSX.CellObject | undefined, rawVal: unknown): string {
  if (cell && cell.t === 'd' && cell.v instanceof Date && !Number.isNaN(cell.v.getTime())) {
    return `${cell.v.getFullYear()}-${pad2(cell.v.getMonth() + 1)}-${pad2(cell.v.getDate())}`;
  }

  if (cell && cell.t === 'n' && typeof cell.v === 'number' && cell.v > 1000 && cell.v < 100000) {
    const parsed = XLSX.SSF.parse_date_code(cell.v);
    if (parsed && parsed.y && parsed.m && parsed.d) {
      return `${parsed.y}-${pad2(parsed.m)}-${pad2(parsed.d)}`;
    }
  }

  const str = String(rawVal ?? cell?.w ?? cell?.v ?? '').trim();
  if (!str || str === '-') return '';

  const isoMatch = str.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})/);
  if (isoMatch) {
    return `${isoMatch[1]}-${pad2(Number(isoMatch[2]))}-${pad2(Number(isoMatch[3]))}`;
  }

  const dmyMatch = str.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4})/);
  if (dmyMatch) {
    return `${dmyMatch[3]}-${pad2(Number(dmyMatch[2]))}-${pad2(Number(dmyMatch[1]))}`;
  }

  return str;
}

function readCellText(cell: XLSX.CellObject | undefined, preferFormatted = false): string {
  if (!cell) return '';
  if (preferFormatted && cell.w !== undefined && cell.w !== null) {
    return String(cell.w).trim();
  }
  if (cell.v === undefined || cell.v === null) return '';
  if (typeof cell.v === 'number') {
    if (preferFormatted && cell.w) return String(cell.w).trim();
    if (Math.abs(cell.v) >= 1e9 && Number.isInteger(cell.v)) {
      return cell.v.toFixed(0);
    }
    return String(cell.v).trim();
  }
  if (cell.v instanceof Date && !Number.isNaN(cell.v.getTime())) {
    return `${cell.v.getFullYear()}-${pad2(cell.v.getMonth() + 1)}-${pad2(cell.v.getDate())}`;
  }
  return String(cell.v).replace(/\u00a0/g, ' ').trim();
}

function getCell(sheet: XLSX.WorkSheet, row: number, col: number): XLSX.CellObject | undefined {
  if (col < 0) return undefined;
  return sheet[XLSX.utils.encode_cell({ r: row, c: col })];
}

function buildMergedGrid(sheet: XLSX.WorkSheet, maxRows: number): string[][] {
  const ref = sheet['!ref'];
  if (!ref) return [];
  const range = XLSX.utils.decode_range(ref);
  const rowEnd = Math.min(range.e.r, maxRows - 1);
  const colEnd = range.e.c;

  const grid: string[][] = [];
  for (let r = 0; r <= rowEnd; r++) {
    const row: string[] = [];
    for (let c = 0; c <= colEnd; c++) {
      row.push(readCellText(getCell(sheet, r, c), true));
    }
    grid.push(row);
  }

  const merges = sheet['!merges'] || [];
  for (const merge of merges) {
    if (merge.s.r > rowEnd) continue;
    const topVal = readCellText(getCell(sheet, merge.s.r, merge.s.c), true);
    if (!topVal) continue;
    const endR = Math.min(merge.e.r, rowEnd);
    for (let r = merge.s.r; r <= endR; r++) {
      for (let c = merge.s.c; c <= merge.e.c; c++) {
        if (!grid[r][c]) grid[r][c] = topVal;
      }
    }
  }

  return grid;
}

function parseGender(value: string): Gender {
  const upper = value.trim().toUpperCase();
  if (upper === 'P' || upper.startsWith('PEREMPUAN') || upper === 'W' || upper.startsWith('WANITA')) {
    return 'P';
  }
  return 'L';
}

function parseStatus(value: string): StudentStatus {
  const lower = value.trim().toLowerCase();
  if (lower.includes('lulus') || lower.includes('tamat')) return 'Lulus';
  if (lower.includes('keluar') && lower.includes('di')) return 'Dikeluarkan';
  if (lower.includes('mutasi') || lower.includes('pindah') || lower.includes('keluar')) return 'Mutasi Keluar';
  return 'Aktif';
}

function parseYesNo(value: string): boolean {
  const lower = value.trim().toLowerCase();
  return lower === 'ya' || lower === 'y' || lower === 'yes' || lower === 'true' || lower === '1' || lower === 'ada';
}

function detectFaseFromClass(className: string, explicitFase?: string): 'E' | 'F' {
  const exp = (explicitFase || '').trim().toUpperCase();
  if (exp === 'E' || exp === 'FASE E') return 'E';
  if (exp === 'F' || exp === 'FASE F') return 'F';

  const upper = className.trim().toUpperCase();
  if (/^(XII|XI|12|11)\b/.test(upper)) return 'F';
  return 'E';
}

function normalizeRombelName(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim();
}

function normalizeNisn(raw: string): string {
  const cleaned = raw.trim().replace(/\s+/g, '');
  if (!cleaned) return '';
  if (/^\d{7,9}$/.test(cleaned)) {
    return cleaned.padStart(10, '0');
  }
  return cleaned;
}

function normalizePhone(raw: string): string {
  const cleaned = raw.trim();
  if (!cleaned || cleaned === '-' || cleaned === '0') return '';
  return cleaned;
}

function detectProgramFromRombel(
  rombel: string,
  explicitProgram: string,
  existingPrograms: ProgramKeahlian[]
): string {
  const existingSorted = [...existingPrograms].sort(
    (a, b) => Math.max(b.code.length, b.name.length) - Math.max(a.code.length, a.name.length)
  );

  const cleanExplicit = explicitProgram.trim();
  if (cleanExplicit && cleanExplicit !== '-') {
    const lowerExp = cleanExplicit.toLowerCase();
    const matched = existingSorted.find(
      (p) => p.name.toLowerCase() === lowerExp || p.code.toLowerCase() === lowerExp
    );
    if (matched) return matched.name;
    return cleanExplicit;
  }

  const upperRombel = ` ${rombel.toUpperCase().replace(/[^A-Z0-9]+/g, ' ')} `;
  const byCodeSorted = [...existingPrograms].sort((a, b) => b.code.length - a.code.length);
  for (const prog of byCodeSorted) {
    const codeUpper = prog.code.trim().toUpperCase();
    if (codeUpper && upperRombel.includes(` ${codeUpper} `)) {
      return prog.name;
    }
    const nameUpper = prog.name.trim().toUpperCase();
    if (nameUpper && nameUpper.length >= 3 && rombel.toUpperCase().includes(nameUpper)) {
      return prog.name;
    }
  }

  for (const alias of KNOWN_SMK_PROGRAM_ALIASES) {
    for (const kw of alias.keywords) {
      if (upperRombel.includes(` ${kw} `)) {
        const matchedExisting = existingPrograms.find(
          (p) => p.code.toUpperCase() === alias.code || p.name.toLowerCase() === alias.name.toLowerCase()
        );
        return matchedExisting ? matchedExisting.name : alias.name;
      }
    }
  }

  const tokens = rombel
    .trim()
    .toUpperCase()
    .split(/[\s\-_/]+/)
    .filter((t) => t && !/^(X|XI|XII|10|11|12|[0-9]+|KELAS|FASE|E|F)$/.test(t));
  if (tokens.length > 0) {
    return tokens[0];
  }

  return existingPrograms[0]?.name || 'Umum';
}

function isLikelySubHeaderRow(row: string[]): boolean {
  const tokens = row.map((v) => cleanHeaderKey(normalizeHeader(v))).filter(Boolean);
  if (tokens.length < 3) return false;
  const subHeaderMatches = tokens.filter((t) =>
    ['nama', 'tahun lahir', 'jenjang pendidikan', 'pekerjaan', 'penghasilan', 'nik'].includes(t)
  );
  return subHeaderMatches.length >= 3;
}

function suggestFieldForHeader(
  headerText: string,
  subHeaderText: string,
  groupHeaderText: string
): StudentImportField {
  const h = cleanHeaderKey(normalizeHeader(headerText));
  const sub = cleanHeaderKey(normalizeHeader(subHeaderText));
  const grp = cleanHeaderKey(normalizeHeader(groupHeaderText));

  if (!h && !sub) return '__ignore__';
  if (h === 'no' || h === 'no urut') return '__ignore__';

  const contextGroup = h.includes('data ayah') || h.includes('ayah')
    ? 'ayah'
    : h.includes('data ibu') || h.includes('ibu')
      ? 'ibu'
      : h.includes('data wali') || h.includes('wali')
        ? 'wali'
        : grp.includes('orang tua')
          ? 'ortu'
          : grp.includes('wali')
            ? 'wali'
            : grp.includes('dokumen')
              ? 'dokumen'
              : grp.includes('pkl')
                ? 'pkl'
                : grp.includes('ukk')
                  ? 'ukk'
                  : '';

  // Keep PKL / UKK / Wali / Kesehatan / Pendidikan Sebelumnya detail fields in extraBiodata
  if (contextGroup === 'pkl' || contextGroup === 'ukk') return '__extra__';

  if (sub) {
    if (h.includes('data ayah')) {
      if (sub === 'nama' || sub.includes('nama lengkap')) return 'fatherName';
      if (sub === 'pekerjaan') return 'fatherJob';
      return '__extra__';
    }
    if (h.includes('data ibu')) {
      if (sub === 'nama' || sub.includes('nama lengkap')) return 'motherName';
      return '__extra__';
    }
    if (h.includes('data wali')) return '__extra__';
  }

  if (h === 'no registrasi' || h === 'nomor registrasi' || h === 'no urut buku induk') return 'regNo';
  if (h === 'nama' || h === 'nama lengkap' || h === 'nama peserta didik' || h === 'nama siswa') return 'name';
  if (h === 'nipd' || h === 'nis') return 'nipd';
  if (h === 'nisn') return 'nisn';
  if (h === 'nik' && contextGroup !== 'ayah' && contextGroup !== 'ibu' && contextGroup !== 'wali') return 'nik';
  if (h === 'no kk' || h === 'nomor kk' || h === 'no kartu keluarga') return 'noKk';
  if (h === 'jk' || h.startsWith('jenis kelamin') || h === 'kelamin') return 'gender';
  if (h === 'tempat lahir' || h === 'tmp lahir') return 'birthPlace';
  if (h.startsWith('tanggal lahir') || h.startsWith('tgl lahir')) return 'birthDate';
  if (h === 'agama') return 'religion';
  if (h === 'kewarganegaraan' || h === 'warga negara') return 'citizenship';
  if (h === 'alamat ayah') return 'fatherAddress';
  if (h === 'alamat ibu' || h === 'alamat wali') return '__extra__';
  if (h === 'alamat' || h === 'alamat lengkap') return 'address';
  if (h === 'rt rw') return 'rtRw';
  if (h === 'rt') return 'rt';
  if (h === 'rw') return 'rw';
  if (h === 'dusun') return 'dusun';
  if (h === 'kelurahan' || h === 'desa kelurahan' || h === 'desa') return 'kelurahan';
  if (h === 'kecamatan') return 'kecamatan';
  if (h === 'kabupaten' || h === 'kabupaten kota' || h === 'kota') return 'kabupaten';
  if (h === 'provinsi') return 'provinsi';
  if (h === 'kode pos' || h === 'kodepos') return 'postalCode';
  if (h.includes('hp orang tua') || h.includes('hp ortu') || h.includes('telp ortu')) return 'parentPhone';
  if (h === 'hp' || h.startsWith('no hp') || h.includes('whatsapp')) return 'phone';
  if (h === 'telepon' || h === 'telp' || h === 'no telp') return 'telp';
  if (h === 'jenis tinggal' || h === 'tinggal dengan') return 'livingWith';
  if (h === 'tanggal diterima' || h === 'tgl diterima') return 'admissionDate';
  if (h === 'kelas diterima') return 'admissionClass';
  if (h.includes('rombel saat ini') || h === 'rombel' || h === 'tingkat kelas' || h === 'kelas') return 'rombel';
  if (h.includes('program') || h.includes('konsentrasi') || h.includes('jurusan')) return 'program';
  if (h.startsWith('fase')) return 'fase';
  if (h.startsWith('status peserta didik') || h === 'status siswa' || h === 'status') return 'status';
  if (h.includes('sekolah asal') || h.includes('asal sekolah') || h.includes('lulusan dari')) return 'prevSchool';
  if (h.includes('nama lengkap ayah') || h === 'nama ayah') return 'fatherName';
  if (h === 'pekerjaan ayah') return 'fatherJob';
  if (h.includes('nama lengkap ibu') || h === 'nama ibu') return 'motherName';
  if (h.includes('catatan khusus')) return 'notes';
  if (h.includes('akta kelahiran')) return 'akta';
  if (h.includes('kartu keluarga')) return 'kkDoc';
  if (h.includes('ijazah smp')) return 'ijazahSmp';
  if (h.includes('pas foto')) return 'pasFoto';
  if (h.includes('penerima kip') || h.includes('penerima kps') || h.includes('kip pkh')) return 'kip';

  // Everything else (e.g., Gol Darah, TB/BB, Nama Wali, Hobi, No Ijazah, Pendidikan Ayah/Ibu, dll.)
  // is preserved automatically in extraBiodata so zero uploaded Excel data is lost!
  return '__extra__';
}

function detectBestHeaderRow(grid: string[][]): number {
  let bestRowIdx = 0;
  let bestScore = -1;

  for (let r = 0; r < grid.length; r++) {
    const keys = grid[r].map((v) => cleanHeaderKey(normalizeHeader(v)));
    const nonEmptyCount = keys.filter(Boolean).length;
    if (nonEmptyCount < 2) continue;

    let score = 0;
    if (keys.some((k) => k === 'nama' || k === 'nama lengkap' || k === 'nama peserta didik' || k === 'nama siswa')) score += 5;
    if (keys.some((k) => k === 'nisn')) score += 4;
    if (keys.some((k) => k === 'nipd' || k === 'nis')) score += 4;
    if (keys.some((k) => k === 'jk' || k.includes('jenis kelamin'))) score += 2;
    if (keys.some((k) => k.includes('rombel') || k === 'kelas' || k === 'tingkat kelas')) score += 3;
    if (keys.some((k) => k === 'nik')) score += 2;
    if (keys.some((k) => k.includes('tempat lahir') || k.includes('tanggal lahir'))) score += 2;
    if (score === 0 && nonEmptyCount >= 4) score = 1;

    if (score > bestScore) {
      bestScore = score;
      bestRowIdx = r;
    }
  }

  return bestRowIdx;
}

export async function readExcelWorkbook(
  file: File
): Promise<{ workbook: XLSX.WorkBook; sheetNames: string[]; defaultSheetName: string }> {
  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array', cellDates: true });
  if (!workbook.SheetNames || workbook.SheetNames.length === 0) {
    throw new Error('File Excel tidak memiliki sheet yang dapat dibaca.');
  }

  const defaultSheetName =
    workbook.SheetNames.find((n) => n.toLowerCase().includes('peserta didik')) ||
    workbook.SheetNames[0];

  return {
    workbook,
    sheetNames: workbook.SheetNames,
    defaultSheetName,
  };
}

export function inspectExcelSheet(
  sheet: XLSX.WorkSheet,
  sheetName: string,
  preferredHeaderRowIndex?: number
): InspectedExcelSheet {
  const ref = sheet['!ref'];
  if (!ref) {
    return {
      sheetName,
      headerRowIndex: 0,
      dataStartRowIndex: 1,
      totalRows: 0,
      columns: [],
      previewRows: [],
    };
  }

  const range = XLSX.utils.decode_range(ref);
  const grid = buildMergedGrid(sheet, Math.min(25, range.e.r + 1));
  const headerRowIndex =
    preferredHeaderRowIndex !== undefined &&
    preferredHeaderRowIndex >= 0 &&
    preferredHeaderRowIndex <= range.e.r
      ? preferredHeaderRowIndex
      : detectBestHeaderRow(grid);

  const headerRow = grid[headerRowIndex] || [];
  const nextRow = grid[headerRowIndex + 1] || [];
  const prevRow = headerRowIndex > 0 ? grid[headerRowIndex - 1] : [];
  const hasSubHeader = isLikelySubHeaderRow(nextRow);
  const dataStartRowIndex = hasSubHeader ? headerRowIndex + 2 : headerRowIndex + 1;

  const colCount = Math.max(range.e.c + 1, headerRow.length);
  const usedCoreFields = new Set<StudentImportField>();
  const columns: InspectedExcelColumn[] = [];

  for (let c = 0; c < colCount; c++) {
    const rawHeader = (headerRow[c] || '').trim();
    const subHeader = hasSubHeader ? (nextRow[c] || '').trim() : '';
    const groupHeader = (prevRow[c] || '').trim();
    const displayHeader = subHeader && rawHeader && subHeader.toLowerCase() !== rawHeader.toLowerCase()
      ? `${rawHeader} - ${subHeader}`
      : rawHeader || subHeader || `Kolom ${XLSX.utils.encode_col(c)}`;

    // Find first non-empty sample value in the first 5 data rows
    let sampleValue = '';
    for (let r = dataStartRowIndex; r <= Math.min(range.e.r, dataStartRowIndex + 4); r++) {
      const val = readCellText(getCell(sheet, r, c), true);
      if (val) {
        sampleValue = val;
        break;
      }
    }

    // Skip completely empty trailing columns
    if (!rawHeader && !subHeader && !sampleValue) continue;

    let suggested = suggestFieldForHeader(rawHeader, subHeader, groupHeader);
    // Avoid auto-mapping two columns to the exact same unique core field
    if (
      suggested !== '__ignore__' &&
      suggested !== '__extra__' &&
      usedCoreFields.has(suggested)
    ) {
      suggested = '__extra__';
    } else if (suggested !== '__ignore__' && suggested !== '__extra__') {
      usedCoreFields.add(suggested);
    }

    columns.push({
      colIndex: c,
      header: displayHeader,
      groupHeader,
      sampleValue,
      suggestedField: suggested,
    });
  }

  // Count non-empty data rows and capture first 5 preview rows
  const previewRows: string[][] = [];
  let totalRows = 0;
  for (let r = dataStartRowIndex; r <= range.e.r; r++) {
    let hasValue = false;
    for (const col of columns) {
      if (readCellText(getCell(sheet, r, col.colIndex), true)) {
        hasValue = true;
        break;
      }
    }
    if (!hasValue) continue;
    totalRows += 1;
    if (previewRows.length < 5) {
      previewRows.push(columns.map((col) => readCellText(getCell(sheet, r, col.colIndex), true)));
    }
  }

  return {
    sheetName,
    headerRowIndex,
    dataStartRowIndex,
    totalRows,
    columns,
    previewRows,
  };
}

export function buildStudentsFromMapping(
  sheet: XLSX.WorkSheet,
  inspected: InspectedExcelSheet,
  columnMappings: Record<number, StudentImportField>,
  existingPrograms: ProgramKeahlian[]
): ParsedDapodikResult {
  const ref = sheet['!ref'];
  if (!ref) {
    throw new Error(`Sheet "${inspected.sheetName}" kosong.`);
  }
  const range = XLSX.utils.decode_range(ref);

  const fieldToCol = new Map<StudentImportField, number>();
  const extraCols: InspectedExcelColumn[] = [];

  inspected.columns.forEach((col) => {
    const mapped = columnMappings[col.colIndex] ?? col.suggestedField;
    if (mapped === '__ignore__') return;
    if (mapped === '__extra__') {
      extraCols.push(col);
      return;
    }
    if (!fieldToCol.has(mapped)) {
      fieldToCol.set(mapped, col.colIndex);
    }
  });

  const nameCol = fieldToCol.get('name');
  if (nameCol === undefined) {
    throw new Error(
      'Kolom "Nama Lengkap" wajib dipetakan terlebih dahulu agar data peserta didik dapat masuk ke aplikasi.'
    );
  }

  const readField = (r: number, field: StudentImportField, preferFormatted = false): string => {
    const col = fieldToCol.get(field);
    if (col === undefined) return '';
    return readCellText(getCell(sheet, r, col), preferFormatted);
  };

  const readDateField = (r: number, field: StudentImportField): string => {
    const col = fieldToCol.get(field);
    if (col === undefined) return '';
    const cell = getCell(sheet, r, col);
    return formatDateValue(cell, cell?.v);
  };

  const students: Array<Omit<Student, 'id'>> = [];
  const rombelSet = new Set<string>();
  const programSet = new Set<string>();
  const warnings: string[] = [];
  let totalDataRows = 0;
  let skippedRows = 0;

  if (!fieldToCol.has('rombel')) {
    warnings.push('Kolom Kelas/Rombel tidak dipetakan; kelas akan diisi default.');
  }

  for (let r = inspected.dataStartRowIndex; r <= range.e.r; r++) {
    const rawName = readField(r, 'name');
    const lowerName = normalizeHeader(rawName);
    if (!rawName || lowerName === '-' || lowerName === 'nama' || lowerName === 'nama lengkap') {
      // Check if row has any other meaningful text before silently ignoring
      const anyVal = inspected.columns.some((col) => readCellText(getCell(sheet, r, col.colIndex), true));
      if (anyVal) skippedRows += 1;
      continue;
    }

    totalDataRows += 1;

    const nisn = normalizeNisn(readField(r, 'nisn', true));
    const nipd = readField(r, 'nipd', true);
    const nik = readField(r, 'nik', true);
    const noKk = readField(r, 'noKk', true);

    const rombelRaw = readField(r, 'rombel');
    const currentClass = normalizeRombelName(rombelRaw) || 'X Umum';
    rombelSet.add(currentClass);

    const explicitProgram = readField(r, 'program');
    const programKeahlian = detectProgramFromRombel(currentClass, explicitProgram, existingPrograms);
    programSet.add(programKeahlian);

    const explicitFase = readField(r, 'fase');
    const fase = detectFaseFromClass(currentClass, explicitFase);

    const gender = parseGender(readField(r, 'gender'));
    const birthPlace = readField(r, 'birthPlace') || '-';
    const birthDate = readDateField(r, 'birthDate');
    const religion = readField(r, 'religion') || 'Islam';
    const citizenship = readField(r, 'citizenship') || 'Indonesia';

    const baseAddr = readField(r, 'address');
    const rtRwExplicit = readField(r, 'rtRw', true);
    const rt = readField(r, 'rt', true);
    const rw = readField(r, 'rw', true);
    const dusun = readField(r, 'dusun');
    const kelurahan = readField(r, 'kelurahan');
    const kecamatan = readField(r, 'kecamatan');
    const kabupaten = readField(r, 'kabupaten');
    const provinsi = readField(r, 'provinsi');
    const postalCode = readField(r, 'postalCode', true);

    const addrParts: string[] = [];
    if (baseAddr) addrParts.push(baseAddr);
    if (rtRwExplicit && !baseAddr.toLowerCase().includes('rt')) {
      addrParts.push(`RT/RW ${rtRwExplicit}`);
    } else if ((rt || rw) && !baseAddr.toLowerCase().includes('rt')) {
      addrParts.push(`RT ${rt || '0'}/RW ${rw || '0'}`);
    }
    if (dusun && !baseAddr.toLowerCase().includes(dusun.toLowerCase())) {
      addrParts.push(`Dsn. ${dusun}`);
    }
    if (kelurahan && !baseAddr.toLowerCase().includes(kelurahan.toLowerCase())) {
      addrParts.push(`Desa/Kel. ${kelurahan}`);
    }
    if (kecamatan && !baseAddr.toLowerCase().includes(kecamatan.toLowerCase())) {
      addrParts.push(`Kec. ${kecamatan}`);
    }
    if (kabupaten && !baseAddr.toLowerCase().includes(kabupaten.toLowerCase())) {
      addrParts.push(kabupaten);
    }
    if (provinsi && !baseAddr.toLowerCase().includes(provinsi.toLowerCase())) {
      addrParts.push(provinsi);
    }
    if (postalCode && !baseAddr.includes(postalCode)) {
      addrParts.push(postalCode);
    }
    const address = addrParts.join(', ') || '-';

    const phone = normalizePhone(readField(r, 'phone', true)) || normalizePhone(readField(r, 'telp', true));
    const parentPhone = normalizePhone(readField(r, 'parentPhone', true)) || phone;

    const livingWith = readField(r, 'livingWith') || 'Orang Tua';
    const admissionDate = readDateField(r, 'admissionDate') || new Date().toISOString().slice(0, 10);
    const admissionClass = normalizeRombelName(readField(r, 'admissionClass')) || currentClass;

    const prevSchool = readField(r, 'prevSchool') || '-';
    const fatherName = readField(r, 'fatherName') || '-';
    const fatherJob = readField(r, 'fatherJob') || '-';
    const fatherAddress = readField(r, 'fatherAddress') || address;
    const motherName = readField(r, 'motherName') || '-';

    const statusText = readField(r, 'status');
    const status: StudentStatus = statusText ? parseStatus(statusText) : 'Aktif';

    const regNoRaw = readField(r, 'regNo');
    const regNoNum = Number(regNoRaw);
    const registrationNumber = Number.isFinite(regNoNum) && regNoNum > 0 ? Math.floor(regNoNum) : undefined;

    const notes = readField(r, 'notes');

    const aktaVal = readField(r, 'akta');
    const kkVal = readField(r, 'kkDoc');
    const ijazahVal = readField(r, 'ijazahSmp');
    const pasFotoVal = readField(r, 'pasFoto');
    const kipVal = readField(r, 'kip');

    // Collect every non-empty extra column so no uploaded Excel data is ever lost
    const extraBiodata: Record<string, string> = {};
    extraCols.forEach((col) => {
      const val = readCellText(getCell(sheet, r, col.colIndex), true);
      if (val && val !== '-') {
        extraBiodata[col.header] = val;
      }
    });
    // Also store structured address parts cleanly for Edit view, Register print, and round-trip Excel export
    if (baseAddr) extraBiodata['JALAN'] = baseAddr;
    if (rtRwExplicit) {
      extraBiodata['RT/RW'] = rtRwExplicit;
    } else if (rt || rw) {
      extraBiodata['RT/RW'] = `${rt || '0'}/${rw || '0'}`;
    }
    if (dusun) extraBiodata['DUSUN'] = dusun;
    if (kelurahan) extraBiodata['DESA/KELURAHAN'] = kelurahan;
    if (kecamatan) extraBiodata['KECAMATAN'] = kecamatan;
    if (kabupaten) extraBiodata['KABUPATEN/KOTA'] = kabupaten;
    if (provinsi) extraBiodata['PROVINSI'] = provinsi;
    if (postalCode) extraBiodata['KODE POS'] = postalCode;

    students.push({
      nipd: nipd || '-',
      nisn: nisn || '',
      nik: nik || '',
      noKk: noKk || '',
      fullName: rawName.toUpperCase(),
      gender,
      birthPlace,
      birthDate,
      religion,
      citizenship,
      address,
      phone,
      livingWith,
      admissionDate,
      admissionClass,
      currentClass,
      programKeahlian,
      fatherName,
      motherName,
      parentJob: fatherJob,
      parentPhone,
      parentAddress: fatherAddress,
      prevSchool,
      status,
      photoUrl: '',
      avgScore: 0,
      documents: {
        akta: aktaVal ? parseYesNo(aktaVal) : true,
        kk: kkVal ? parseYesNo(kkVal) : Boolean(noKk),
        ijazahSmp: ijazahVal ? parseYesNo(ijazahVal) : true,
        pasFoto: pasFotoVal ? parseYesNo(pasFotoVal) : false,
        kipOrPkh: kipVal ? parseYesNo(kipVal) : false,
      },
      fase,
      catatanKhusus: notes || undefined,
      registrationNumber,
      extraBiodata: Object.keys(extraBiodata).length > 0 ? extraBiodata : undefined,
    });
  }

  if (students.length === 0) {
    throw new Error(
      `Tidak ada baris data siswa yang valid ditemukan pada sheet "${inspected.sheetName}". Periksa kembali pemilihan Baris Header dan pemetaan kolom "Nama Lengkap".`
    );
  }

  return {
    students,
    sheetName: inspected.sheetName,
    totalDataRows,
    skippedRows,
    detectedRombels: Array.from(rombelSet).sort(),
    detectedPrograms: Array.from(programSet).sort(),
    warnings,
  };
}

export async function parseDapodikExcelFile(
  file: File,
  existingPrograms: ProgramKeahlian[]
): Promise<ParsedDapodikResult> {
  const { workbook, sheetNames } = await readExcelWorkbook(file);

  const orderedSheets = [...sheetNames].sort((a, b) => {
    const aPref = a.toLowerCase().includes('peserta didik') ? -1 : 0;
    const bPref = b.toLowerCase().includes('peserta didik') ? -1 : 0;
    return aPref - bPref;
  });

  for (const name of orderedSheets) {
    const ws = workbook.Sheets[name];
    if (!ws) continue;
    const inspected = inspectExcelSheet(ws, name);
    const hasName = inspected.columns.some((c) => c.suggestedField === 'name');
    const hasStudentMeta = inspected.columns.some((c) =>
      ['nisn', 'nipd', 'nik', 'rombel', 'gender'].includes(c.suggestedField)
    );
    if (hasName && hasStudentMeta) {
      const mapping: Record<number, StudentImportField> = {};
      inspected.columns.forEach((c) => {
        mapping[c.colIndex] = c.suggestedField;
      });
      return buildStudentsFromMapping(ws, inspected, mapping, existingPrograms);
    }
  }

  throw new Error(
    'Format kolom file Excel tidak dikenali. Gunakan menu "Import File Excel" untuk memetakan kolom secara manual, atau pastikan menggunakan file asli hasil Export Daftar Peserta Didik dari Dapodik.'
  );
}

function makeStudentIdentityKey(s: Pick<Student, 'nisn' | 'nipd' | 'fullName' | 'birthDate'>): string[] {
  const keys: string[] = [];
  const cleanNisn = (s.nisn || '').trim();
  if (cleanNisn && cleanNisn !== '-' && cleanNisn.length >= 6) {
    keys.push(`nisn:${cleanNisn}`);
  }
  const cleanNipd = (s.nipd || '').trim().toLowerCase();
  if (cleanNipd && cleanNipd !== '-') {
    keys.push(`nipd:${cleanNipd}`);
  }
  const cleanName = (s.fullName || '').trim().toUpperCase().replace(/\s+/g, ' ');
  if (cleanName) {
    keys.push(`name:${cleanName}|${(s.birthDate || '').trim()}`);
  }
  return keys;
}

export function mergeImportedStudents(
  existing: Student[],
  incoming: Array<Omit<Student, 'id'>>,
  mode: 'merge' | 'replace'
): MergeStudentsResult {
  const stamp = Date.now();

  const existingByKey = new Map<string, number>();
  existing.forEach((st, idx) => {
    makeStudentIdentityKey(st).forEach((k) => {
      if (!existingByKey.has(k)) existingByKey.set(k, idx);
    });
  });

  if (mode === 'replace') {
    const replaced: Student[] = incoming.map((inc, idx) => {
      let prevMatch: Student | undefined;
      for (const k of makeStudentIdentityKey(inc)) {
        const foundIdx = existingByKey.get(k);
        if (foundIdx !== undefined) {
          prevMatch = existing[foundIdx];
          break;
        }
      }
      return {
        ...inc,
        id: prevMatch?.id || `s-imp-${stamp}-${idx + 1}`,
        registrationNumber: inc.registrationNumber ?? idx + 1,
        photoUrl: prevMatch?.photoUrl?.startsWith('data:')
          ? prevMatch.photoUrl
          : inc.photoUrl || prevMatch?.photoUrl || '',
        photoUrlTamat: prevMatch?.photoUrlTamat?.startsWith('data:')
          ? prevMatch.photoUrlTamat
          : prevMatch?.photoUrlTamat,
        avgScore: prevMatch?.avgScore ?? inc.avgScore,
      };
    });
    return {
      merged: replaced,
      addedCount: replaced.length,
      updatedCount: 0,
    };
  }

  const result = existing.map((s) => ({ ...s }));
  let maxReg = result.reduce((max, s) => Math.max(max, s.registrationNumber || 0), 0);
  let addedCount = 0;
  let updatedCount = 0;

  incoming.forEach((inc, idx) => {
    let matchedIdx: number | undefined;
    for (const k of makeStudentIdentityKey(inc)) {
      const foundIdx = existingByKey.get(k);
      if (foundIdx !== undefined) {
        matchedIdx = foundIdx;
        break;
      }
    }

    if (matchedIdx !== undefined) {
      const prev = result[matchedIdx];
      const mergedExtra =
        prev.extraBiodata || inc.extraBiodata
          ? { ...(prev.extraBiodata || {}), ...(inc.extraBiodata || {}) }
          : undefined;

      result[matchedIdx] = {
        ...prev,
        ...inc,
        id: prev.id,
        registrationNumber: inc.registrationNumber ?? prev.registrationNumber,
        nipd: inc.nipd && inc.nipd !== '-' ? inc.nipd : prev.nipd,
        nisn: inc.nisn || prev.nisn,
        nik: inc.nik || prev.nik,
        noKk: inc.noKk || prev.noKk,
        birthPlace: inc.birthPlace && inc.birthPlace !== '-' ? inc.birthPlace : prev.birthPlace,
        birthDate: inc.birthDate || prev.birthDate,
        address: inc.address && inc.address !== '-' ? inc.address : prev.address,
        phone: inc.phone || prev.phone,
        parentPhone: inc.parentPhone || prev.parentPhone,
        fatherName: inc.fatherName && inc.fatherName !== '-' ? inc.fatherName : prev.fatherName,
        motherName: inc.motherName && inc.motherName !== '-' ? inc.motherName : prev.motherName,
        parentJob: inc.parentJob && inc.parentJob !== '-' ? inc.parentJob : prev.parentJob,
        parentAddress: inc.parentAddress && inc.parentAddress !== '-' ? inc.parentAddress : prev.parentAddress,
        prevSchool: inc.prevSchool && inc.prevSchool !== '-' ? inc.prevSchool : prev.prevSchool,
        photoUrl: prev.photoUrl?.startsWith('data:') ? prev.photoUrl : prev.photoUrl || inc.photoUrl || '',
        photoUrlTamat: prev.photoUrlTamat,
        avgScore: prev.avgScore,
        catatanKhusus: inc.catatanKhusus || prev.catatanKhusus,
        extraBiodata: mergedExtra,
      };
      updatedCount += 1;
    } else {
      maxReg += 1;
      const newStudent: Student = {
        ...inc,
        id: `s-imp-${stamp}-${idx + 1}`,
        registrationNumber: inc.registrationNumber ?? maxReg,
      };
      const newIdx = result.length;
      result.push(newStudent);
      makeStudentIdentityKey(newStudent).forEach((k) => {
        if (!existingByKey.has(k)) existingByKey.set(k, newIdx);
      });
      addedCount += 1;
    }
  });

  return {
    merged: result,
    addedCount,
    updatedCount,
  };
}
