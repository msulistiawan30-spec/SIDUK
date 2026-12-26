import { Student } from '../types';

function normKey(key: string): string {
  return key
    .toLowerCase()
    .replace(/[^a-z0-9]/g, '')
    .trim();
}

/**
 * Looks up a biodata value from student.extraBiodata (case & punctuation insensitive)
 * and falls back to optional flat legacy fields on the student object.
 */
export function getStudentExtra(
  student: Student,
  aliases: string[],
  fallback = ''
): string {
  const extra = student.extraBiodata;
  if (extra && typeof extra === 'object') {
    const normalizedMap = new Map<string, string>();
    Object.entries(extra).forEach(([k, v]) => {
      if (v === undefined || v === null) return;
      const str = String(v).trim();
      if (!str || str === '-') return;
      normalizedMap.set(normKey(k), str);
    });

    for (const alias of aliases) {
      const exact = extra[alias];
      if (exact !== undefined && exact !== null && String(exact).trim() && String(exact).trim() !== '-') {
        return String(exact).trim();
      }
      const match = normalizedMap.get(normKey(alias));
      if (match) return match;
    }
  }

  const flat = student as unknown as Record<string, unknown>;
  for (const alias of aliases) {
    const val = flat[alias];
    if (val !== undefined && val !== null && String(val).trim() && String(val).trim() !== '-') {
      return String(val).trim();
    }
  }

  return fallback;
}

/**
 * Parses common Indonesian address components (RT/RW, Desa/Kel, Kecamatan, Kabupaten, Provinsi, Kode Pos)
 * from a combined address string when separate fields are not yet populated.
 */
export function parseAddressPartsFromString(rawAddress?: string): {
  street: string;
  rtRw: string;
  village: string;
  subdistrict: string;
  city: string;
  province: string;
  postalCode: string;
} {
  const addr = (rawAddress || '').trim();
  if (!addr || addr === '-') {
    return {
      street: '',
      rtRw: '',
      village: '',
      subdistrict: '',
      city: '',
      province: '',
      postalCode: '',
    };
  }

  const rtRwMatch =
    addr.match(/RT\.?\s*(\d+)\s*[/, ]\s*RW\.?\s*(\d+)/i) ||
    addr.match(/RT\s*[/]\s*RW\s*(\d+\s*[/]\s*\d+)/i);
  const rtRw = rtRwMatch
    ? rtRwMatch[2]
      ? `${rtRwMatch[1]}/${rtRwMatch[2]}`
      : rtRwMatch[1].replace(/\s+/g, '')
    : '';

  const villageMatch = addr.match(/(?:Desa\s*\/\s*Kel\.?|Desa|Kel\.?|Kelurahan)\s+([^,.;]+)/i);
  const village = villageMatch
    ? villageMatch[1].replace(/\s+(Kec\.?|Kecamatan|Kab\.?|Kabupaten).*$/i, '').trim()
    : '';

  const subdistrictMatch = addr.match(/(?:Kec\.?|Kecamatan)\s+([^,.;]+)/i);
  const subdistrict = subdistrictMatch
    ? subdistrictMatch[1].replace(/\s+(Kab\.?|Kabupaten|Kota|Prov\.?|Provinsi).*$/i, '').trim()
    : '';

  const cityMatch = addr.match(/(?:Kab\.?|Kabupaten|Kota)\s+([^,.;]+)/i);
  const city = cityMatch
    ? cityMatch[1].replace(/\s+(Prov\.?|Provinsi|\d{5}).*$/i, '').trim()
    : '';

  const provinceMatch = addr.match(/(?:Prov\.?|Provinsi)\s+([^,.;]+)/i);
  const province = provinceMatch ? provinceMatch[1].replace(/\s+\d{5}.*$/i, '').trim() : '';

  const postalMatch = addr.match(/\b(\d{5})\b/);
  const postalCode = postalMatch ? postalMatch[1] : '';

  return {
    street: addr,
    rtRw,
    village,
    subdistrict,
    city,
    province,
    postalCode,
  };
}

/**
 * Resolves a single clean biodata snapshot used consistently by
 * StudentEditView, BiodataRegisterPrintPages, and Excel export.
 */
export function resolveStudentBiodata(student: Student) {
  const parsedAddr = parseAddressPartsFromString(student.address);

  const rtRaw = getStudentExtra(student, ['RT']);
  const rwRaw = getStudentExtra(student, ['RW']);
  const combinedRtRw =
    getStudentExtra(student, ['RT/RW', 'rtRw', 'RT RW']) ||
    (rtRaw || rwRaw ? `${rtRaw || '0'}/${rwRaw || '0'}` : '') ||
    parsedAddr.rtRw;

  const rawVillage =
    getStudentExtra(student, ['DESA/KELURAHAN', 'Desa', 'Kelurahan', 'village']) ||
    parsedAddr.village;

  const rawSubdistrict =
    getStudentExtra(student, ['KECAMATAN', 'subdistrict']) ||
    parsedAddr.subdistrict;

  const rawCity =
    getStudentExtra(student, ['KABUPATEN/KOTA', 'Kabupaten', 'Kota', 'city']) ||
    parsedAddr.city;

  const rawProvince =
    getStudentExtra(student, ['PROVINSI', 'province']) ||
    parsedAddr.province;

  const rawPostalCode =
    getStudentExtra(student, ['KODE POS', 'kodePos', 'postalCode']) ||
    parsedAddr.postalCode;

  const rawChildStatus = getStudentExtra(student, ['STATUS ANAK', 'childStatus', 'Anak Yatim/Yatim Piatu']);
  const childStatus =
    rawChildStatus && rawChildStatus.toLowerCase() !== 'lengkap'
      ? rawChildStatus
      : 'Anak Kandung';

  return {
    nickname: getStudentExtra(student, ['NAMA PANGGILAN', 'nickname', 'Panggilan']),
    childNumber: getStudentExtra(student, ['ANAK KE', 'childNumber', 'Anak Ke-']),
    siblingCount: getStudentExtra(student, ['JML. SAUDARA KANDUNG', 'JML SAUDARA KANDUNG', 'Jumlah Saudara Kandung', 'Sdr. Kandung', 'siblingCount']),
    stepSiblingCount: getStudentExtra(student, ['JML. SAUDARA TIRI', 'Jumlah Saudara Tiri', 'stepSiblingCount']),
    adoptedSiblingCount: getStudentExtra(student, ['JML. SAUDARA ANGKAT', 'Jumlah Saudara Angkat', 'adoptedSiblingCount']),
    childStatus,
    dailyLanguage: getStudentExtra(student, ['BAHASA SEHARI-HARI', 'Bahasa', 'dailyLanguage']),
    streetAddress: getStudentExtra(student, ['JALAN', 'streetAddress']) || student.address || '',
    rtRw: combinedRtRw,
    dusun: getStudentExtra(student, ['DUSUN', 'dusun']),
    village: rawVillage,
    subdistrict: rawSubdistrict,
    city: rawCity,
    province: rawProvince,
    postalCode: rawPostalCode,
    email: getStudentExtra(student, ['E-MAIL PRIBADI', 'E-Mail', 'Email', 'email']),
    distanceToSchool: getStudentExtra(student, ['JARAK KE SEKOLAH', 'Jarak Rumah ke Sekolah (KM)', 'Jarak Rumah ke Sekolah', 'distanceToSchool']),
    transport: getStudentExtra(student, ['TRANSPORTASI', 'Alat Transportasi', 'transport']),
    bloodType: getStudentExtra(student, ['GOL. DARAH', 'Golongan Darah', 'bloodType']),
    weight: getStudentExtra(student, ['BERAT BADAN (KG)', 'Berat Badan', 'weight']),
    height: getStudentExtra(student, ['TINGGI BADAN (CM)', 'Tinggi Badan', 'height']),
    diseaseHistory: getStudentExtra(student, ['PENYAKIT PERNAH DIDERITA', 'Penyakit yang pernah diderita', 'diseaseHistory']),
    physicalCondition: getStudentExtra(student, ['KELAINAN JASMANI', 'physicalCondition']),
    ijazahSmpDate: getStudentExtra(student, ['TGL IJAZAH/STTB (YYYY-MM-DD)', 'Tanggal Ijazah/STTB', 'ijazahSmpDate']),
    ijazahSmpNumber: getStudentExtra(student, ['NO. IJAZAH/STTB', 'No Seri Ijazah', 'Nomor Ijazah/STTB', 'ijazahSmpNumber']),
    prevStudyDuration: getStudentExtra(student, ['LAMA BELAJAR', 'prevStudyDuration']),
    transcriptNumber: getStudentExtra(student, ['NO. TRANSKRIP NILAI SMK', 'Nomor Transkrip Nilai', 'transcriptNumber']),
    transferFromSchool: getStudentExtra(student, ['PINDAHAN DARI SEKOLAH', 'transferFromSchool']),
    transferFromLevel: getStudentExtra(student, ['PINDAHAN DARI TINGKAT', 'transferFromLevel']),
    transferDate: getStudentExtra(student, ['DITERIMA TGL (PINDAHAN)', 'transferDate']),
    transferLetterNumber: getStudentExtra(student, ['NO. SURAT KETERANGAN PINDAH', 'transferLetterNumber']),
    transferReason: getStudentExtra(student, ['ALASAN PINDAH', 'transferReason']),
    programGroup: getStudentExtra(student, ['KELOMPOK', 'programGroup']),
    fatherReligion: getStudentExtra(student, ['AGAMA AYAH', 'fatherReligion']),
    fatherCitizenship: getStudentExtra(student, ['KEWARGANEGARAAN AYAH', 'fatherCitizenship']),
    fatherEducation: getStudentExtra(student, ['PENDIDIKAN TERAKHIR AYAH', 'Data Ayah - Jenjang Pendidikan', 'fatherEducation']),
    fatherIncome: getStudentExtra(student, ['PENGHASILAN AYAH', 'Data Ayah - Penghasilan', 'fatherIncome']),
    fatherPhone: getStudentExtra(student, ['NO. HP AYAH', 'fatherPhone']),
    fatherStatus: getStudentExtra(student, ['KEADAAN AYAH', 'fatherStatus']),
    motherReligion: getStudentExtra(student, ['AGAMA IBU', 'motherReligion']),
    motherCitizenship: getStudentExtra(student, ['KEWARGANEGARAAN IBU', 'motherCitizenship']),
    motherEducation: getStudentExtra(student, ['PENDIDIKAN TERAKHIR IBU', 'Data Ibu - Jenjang Pendidikan', 'motherEducation']),
    motherJob: getStudentExtra(student, ['PEKERJAAN IBU', 'Data Ibu - Pekerjaan', 'motherJob']),
    motherIncome: getStudentExtra(student, ['PENGHASILAN IBU', 'Data Ibu - Penghasilan', 'motherIncome']),
    motherAddress: getStudentExtra(student, ['ALAMAT IBU', 'motherAddress']),
    motherPhone: getStudentExtra(student, ['NO. HP IBU', 'motherPhone']),
    motherStatus: getStudentExtra(student, ['KEADAAN IBU', 'motherStatus']),
    guardianName: getStudentExtra(student, ['NAMA LENGKAP WALI', 'Data Wali - Nama', 'Nama Wali', 'guardianName']),
    guardianRelation: getStudentExtra(student, ['HUBUNGAN KELUARGA WALI', 'Hubungan Keluarga', 'guardianRelation']),
    guardianReligion: getStudentExtra(student, ['AGAMA WALI', 'guardianReligion']),
    guardianCitizenship: getStudentExtra(student, ['KEWARGANEGARAAN WALI', 'guardianCitizenship']),
    guardianEducation: getStudentExtra(student, ['PENDIDIKAN TERAKHIR WALI', 'Data Wali - Jenjang Pendidikan', 'guardianEducation']),
    guardianJob: getStudentExtra(student, ['PEKERJAAN WALI', 'Data Wali - Pekerjaan', 'guardianJob']),
    guardianIncome: getStudentExtra(student, ['PENGHASILAN WALI', 'Data Wali - Penghasilan', 'guardianIncome']),
    guardianAddress: getStudentExtra(student, ['ALAMAT WALI', 'guardianAddress']),
    guardianPhone: getStudentExtra(student, ['NO. HP WALI', 'guardianPhone']),
    hobbyArtSport: getStudentExtra(student, ['HOBI: KESENIAN / OLAHRAGA', 'Kesenian / Olahraga', 'hobbyArtSport']),
    hobbyOrgOther: getStudentExtra(student, ['HOBI: ORGANISASI / LAIN-LAIN', 'Organisasi / Lain-lain', 'hobbyOrgOther']),
    leaveDate: getStudentExtra(student, ['TGL MENINGGALKAN SEKOLAH', 'Tanggal Meninggalkan Sekolah', 'leaveDate']),
    leaveReason: getStudentExtra(student, ['ALASAN MENINGGALKAN SEKOLAH', 'Alasan Meninggalkan Sekolah', 'leaveReason']),
    graduationDate: getStudentExtra(student, ['TAMAT TGL / IJAZAH SMK', 'Tamat Tanggal', 'graduationDate']),
    certificateNumber: getStudentExtra(student, ['NO. IJAZAH SMK', 'Nomor Ijazah', 'certificateNumber']),
    continueTo: getStudentExtra(student, ['MELANJUTKAN KE / BEKERJA DI', 'Melanjutkan Ke', 'continueTo']),
    workStartDate: getStudentExtra(student, ['TGL MULAI BEKERJA', 'workStartDate']),
    companyName: getStudentExtra(student, ['NAMA PERUSAHAAN', 'companyName']),
    workIncome: getStudentExtra(student, ['PENGHASILAN BEKERJA', 'workIncome']),
  };
}
