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
} from '../types';
import { officialRegister1144 } from './nomorUrutRegisterData';

export const initialSchoolSettings: SchoolSettings = {
  name: 'SMKN DANDER',
  logoUrl: './assets/logo-smkn-dander.png',
  npsn: '20541259',
  nss: '',
  principalName: 'Dr. Molyono,.M.Pd',
  principalNip: '',
  showPrincipalNipText: true,
  signaturePrefix: 'Mengetahui,',
  signatureRole: 'Kepala Sekolah,',
  administrationHead: 'M. Eko Haris Sulistiawan,.S.Sos',
  administrationNip: '-',
  showAdminNipText: true,
  administrationRole: 'Kepala Urusan Tata Usaha',
  address: 'Jl. KHR. Moh Rosyid Desa Sumbertlaseh Kec. Dander Bojonegoro',
  kelurahan: 'Desa Sumbertlaseh',
  district: 'Dander',
  regency: 'Bojonegoro',
  province: 'Jawa Timur',
  postalCode: '62171',
  schoolStatus: 'Negeri',
  accreditation: 'A',
  foundationName: '',
  phone: '',
  email: 'smkn_dander@yahoo.co.id',
  website: 'www.sekolah.sch.id',
  reportProgramList: '',
  provincialEducationService: 'Dinas Pendidikan Provinsi',
  branchOffice: 'Cabang Dinas Bojonegoro',
  activeAcademicYear: '2026/2027',
  activeSemester: '1 (Ganjil)',
  activeJenjang: 'SMK',
  curriculum: 'Kurikulum Merdeka Mandiri Berbagi',
  photoDisplayMode: 'Cetak Pas Foto Digital Siswa (Tercetak Warna di Kertas A4)',
  photoBoxSize: '3 × 4 cm (Standar Buku Induk & Ijazah)',
  photoCaptionText: 'Cap tiga jari tengah tangan kiri & tanda tangan di atas pas photo',
  graduationMeetingDate: '',
  certificateDate: '',
};

const baseProgramKeahlian: ProgramKeahlian[] = [
  {
    code: 'DKV',
    name: 'Desain Komunikasi Visual',
    konsentrasi: 'Desain Komunikasi Visual',
    description: 'Otomatis dari Import Dapodik',
    headOfProgram: 'Kajur DKV',
    totalStudents: 103,
    category: 'Seni dan Ekonomi Kreatif',
  },
  {
    code: 'DPB',
    name: 'DPB',
    konsentrasi: 'DPB',
    description: 'Otomatis dari Import Dapodik',
    headOfProgram: 'Kajur DPB',
    totalStudents: 102,
    category: 'Teknologi Manufaktur',
  },
  {
    code: 'DPIB',
    name: 'DPIB',
    konsentrasi: 'DPIB',
    description: 'Otomatis dari Import Dapodik',
    headOfProgram: 'Kajur DPIB',
    totalStudents: 106,
    category: 'Teknologi Konstruksi dan Properti',
  },
  {
    code: 'LPFKK',
    name: 'LPFKK',
    konsentrasi: 'LPFKK',
    description: 'Otomatis dari Import Dapodik',
    headOfProgram: 'Kajur LPFKK',
    totalStudents: 107,
    category: 'Teknologi Informasi',
  },
  {
    code: 'TKR',
    name: 'Teknik Kendaraan Ringan',
    konsentrasi: 'Teknik Kendaraan Ringan',
    description: 'Otomatis dari Import Dapodik',
    headOfProgram: 'Kajur TKR',
    totalStudents: 314,
    category: 'Teknik Otomotif',
  },
  {
    code: 'TL',
    name: 'TL',
    konsentrasi: 'TL',
    description: 'Otomatis dari Import Dapodik',
    headOfProgram: 'Kajur TL',
    totalStudents: 103,
    category: 'Teknologi Ketenagalistrikan',
  },
  {
    code: 'TSM',
    name: 'TSM',
    konsentrasi: 'TSM',
    description: 'Otomatis dari Import Dapodik',
    headOfProgram: 'Kajur TSM',
    totalStudents: 310,
    category: 'Teknik Otomotif',
  },
];

const baseClasses: SchoolClass[] = [
  // Tingkat X (11 Rombel - Fase E)
  { id: 'c-x-dkv', name: 'X DKV', gradeLevel: 'X', programKeahlian: 'Desain Komunikasi Visual', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'R. DKV 1' },
  { id: 'c-x-dpb', name: 'X DPB', gradeLevel: 'X', programKeahlian: 'DPB', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'R. DPB 1' },
  { id: 'c-x-dpib', name: 'X DPIB', gradeLevel: 'X', programKeahlian: 'DPIB', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'R. DPIB 1' },
  { id: 'c-x-lpfkk', name: 'X LPFKK', gradeLevel: 'X', programKeahlian: 'LPFKK', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'R. LPFKK 1' },
  { id: 'c-x-tkr1', name: 'X TKR 1', gradeLevel: 'X', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'Bengkel TKR 1' },
  { id: 'c-x-tkr2', name: 'X TKR 2', gradeLevel: 'X', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Bengkel TKR 2' },
  { id: 'c-x-tkr3', name: 'X TKR 3', gradeLevel: 'X', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'Bengkel TKR 3' },
  { id: 'c-x-tl', name: 'X TL', gradeLevel: 'X', programKeahlian: 'TL', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'Lab Listrik 1' },
  { id: 'c-x-tsm1', name: 'X TSM 1', gradeLevel: 'X', programKeahlian: 'TSM', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'Bengkel TSM 1' },
  { id: 'c-x-tsm2', name: 'X TSM 2', gradeLevel: 'X', programKeahlian: 'TSM', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Bengkel TSM 2' },
  { id: 'c-x-tsm3', name: 'X TSM 3', gradeLevel: 'X', programKeahlian: 'TSM', fase: 'E', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Bengkel TSM 3' },

  // Tingkat XI (11 Rombel - Fase F)
  { id: 'c-xi-dkv', name: 'XI DKV', gradeLevel: 'XI', programKeahlian: 'Desain Komunikasi Visual', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'R. DKV 2' },
  { id: 'c-xi-dpb', name: 'XI DPB', gradeLevel: 'XI', programKeahlian: 'DPB', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 33, room: 'R. DPB 2' },
  { id: 'c-xi-dpib', name: 'XI DPIB', gradeLevel: 'XI', programKeahlian: 'DPIB', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'R. DPIB 2' },
  { id: 'c-xi-lpfkk', name: 'XI LPFKK', gradeLevel: 'XI', programKeahlian: 'LPFKK', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'R. LPFKK 2' },
  { id: 'c-xi-tkr1', name: 'XI TKR 1', gradeLevel: 'XI', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'Bengkel TKR 1' },
  { id: 'c-xi-tkr2', name: 'XI TKR 2', gradeLevel: 'XI', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Bengkel TKR 2' },
  { id: 'c-xi-tkr3', name: 'XI TKR 3', gradeLevel: 'XI', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 34, room: 'Bengkel TKR 3' },
  { id: 'c-xi-tl', name: 'XI TL', gradeLevel: 'XI', programKeahlian: 'TL', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Lab Listrik 2' },
  { id: 'c-xi-tsm1', name: 'XI TSM 1', gradeLevel: 'XI', programKeahlian: 'TSM', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 33, room: 'Bengkel TSM 1' },
  { id: 'c-xi-tsm2', name: 'XI TSM 2', gradeLevel: 'XI', programKeahlian: 'TSM', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Bengkel TSM 2' },
  { id: 'c-xi-tsm3', name: 'XI TSM 3', gradeLevel: 'XI', programKeahlian: 'TSM', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 34, room: 'Bengkel TSM 3' },

  // Tingkat XII (11 Rombel - Fase F)
  { id: 'c-xii-dkv', name: 'XII DKV', gradeLevel: 'XII', programKeahlian: 'Desain Komunikasi Visual', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 32, room: 'R. DKV 3' },
  { id: 'c-xii-dpb', name: 'XII DPB', gradeLevel: 'XII', programKeahlian: 'DPB', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 33, room: 'R. DPB 3' },
  { id: 'c-xii-dpib', name: 'XII DPIB', gradeLevel: 'XII', programKeahlian: 'DPIB', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'R. DPIB 3' },
  { id: 'c-xii-lpfkk', name: 'XII LPFKK', gradeLevel: 'XII', programKeahlian: 'LPFKK', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'R. LPFKK 3' },
  { id: 'c-xii-tkr1', name: 'XII TKR 1', gradeLevel: 'XII', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Bengkel Utama' },
  { id: 'c-xii-tkr2', name: 'XII TKR 2', gradeLevel: 'XII', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 31, room: 'Bengkel Utama' },
  { id: 'c-xii-tkr3', name: 'XII TKR 3', gradeLevel: 'XII', programKeahlian: 'Teknik Kendaraan Ringan', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 36, room: 'Bengkel Utama' },
  { id: 'c-xii-tl', name: 'XII TL', gradeLevel: 'XII', programKeahlian: 'TL', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 32, room: 'Lab Listrik 3' },
  { id: 'c-xii-tsm1', name: 'XII TSM 1', gradeLevel: 'XII', programKeahlian: 'TSM', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 34, room: 'Bengkel Utama' },
  { id: 'c-xii-tsm2', name: 'XII TSM 2', gradeLevel: 'XII', programKeahlian: 'TSM', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 33, room: 'Bengkel Utama' },
  { id: 'c-xii-tsm3', name: 'XII TSM 3', gradeLevel: 'XII', programKeahlian: 'TSM', fase: 'F', homeroomTeacher: 'Belum ditentukan', homeroomNip: '-', studentCount: 35, room: 'Bengkel Utama' },
];

// Detailed overrides for first 60 master students
const rawStudentList = [
  { reg: 1, nipd: '5330/906.017', nisn: '0118624888', name: 'A. RIZKI ALFINUN NAJIB', gender: 'L', cls: 'X TSM 1', fase: 'E', jurusan: 'TSM', place: 'BOJONEGORO', birth: '2011-02-19' },
  { reg: 2, nipd: '5223/2123.016', nisn: '0104687213', name: 'ABDUL ROHIM', gender: 'L', cls: 'X TKR 1', fase: 'E', jurusan: 'Teknik Kendaraan Ringan', place: 'Rambah Muda', birth: '2010-05-04' },
  { reg: 3, nipd: '5546/379.128', nisn: '0114920556', name: 'ABEL CAHAYA KIRANA', gender: 'P', cls: 'X DPB', fase: 'E', jurusan: 'DPB', place: 'Bojonegoro', birth: '2011-01-20' },
  { reg: 4, nipd: '4401/575.006', nisn: '3090827365', name: 'ABI FIRMANSYAH', gender: 'L', cls: 'XII DPIB', fase: 'F', jurusan: 'DPIB', place: 'Bojonegoro', birth: '2009-01-06' },
  { reg: 5, nipd: '4827/2015.016', nisn: '0109990716', name: 'ACHMAD AGIEF ZAM ZAMI', gender: 'L', cls: 'XI TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'BOJONEGORO', birth: '2010-06-23' },
  { reg: 6, nipd: '5187/646.006', nisn: '0114945118', name: 'ACHMAD AIDIL ROHMAN', gender: 'L', cls: 'X DPIB', fase: 'E', jurusan: 'DPIB', place: 'Bojonegoro', birth: '2011-04-23' },
  { reg: 7, nipd: '5115/339.111', nisn: '0092638578', name: 'ACHMAD AZAM AL MUBAROQ', gender: 'L', cls: 'XI DKV', fase: 'F', jurusan: 'Desain Komunikasi Visual', place: 'Bojonegoro', birth: '2009-12-06' },
  { reg: 8, nipd: '4935/798.017', nisn: '0095612503', name: 'ACHMAD BUSTOMI ANWAR', gender: 'L', cls: 'XI TSM 1', fase: 'F', jurusan: 'TSM', place: 'BOJONEGORO', birth: '2009-05-22' },
  { reg: 9, nipd: '4725/303.111', nisn: '0078245359', name: 'ACHMAD DANUARTA', gender: 'L', cls: 'XII DKV', fase: 'F', jurusan: 'Desain Komunikasi Visual', place: 'BOJONEGORO', birth: '2007-03-14' },
  { reg: 10, nipd: '5043/490.021', nisn: '3099595017', name: 'ACHMAD FAHRI MUNTAHA', gender: 'L', cls: 'XI TL', fase: 'F', jurusan: 'TL', place: 'BOJONEGORO', birth: '2009-06-13' },
  { reg: 11, nipd: '5331/907.017', nisn: '0102268106', name: 'ACHMAD HADI PRAYUDA', gender: 'L', cls: 'X TSM 1', fase: 'E', jurusan: 'TSM', place: 'BOJONEGORO', birth: '2010-06-17' },
  { reg: 12, nipd: '5224/2124.016', nisn: '0109039026', name: 'ACHMAD KHOIRUDIN', gender: 'L', cls: 'X TKR 1', fase: 'E', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2010-09-03' },
  { reg: 13, nipd: '5438/526.021', nisn: '0102766972', name: 'ACHMAD MALIK', gender: 'L', cls: 'X TL', fase: 'E', jurusan: 'TL', place: 'Bojonegoro', birth: '2010-02-27' },
  { reg: 14, nipd: '4792/611.006', nisn: '3093314905', name: 'ACHMAD NIZHAR NAUFAL AMRULLAH', gender: 'L', cls: 'XI DPIB', fase: 'F', jurusan: 'DPIB', place: 'Bojonegoro', birth: '2009-03-31' },
  { reg: 15, nipd: '5225/2125.016', nisn: '0111704830', name: 'ACHMAD NUR FADILAH', gender: 'L', cls: 'X TKR 1', fase: 'E', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2011-01-17' },
  { reg: 16, nipd: '4829/2017.016', nisn: '3109033137', name: "ACHMAD QUDUS AZKANA'IM", gender: 'L', cls: 'XI TKR 2', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2010-09-03' },
  { reg: 17, nipd: '5226/2126.016', nisn: '0097469302', name: 'ACHMAD RIZQO AFANDY', gender: 'L', cls: 'X TKR 1', fase: 'E', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2009-07-14' },
  { reg: 18, nipd: '4830/2018.016', nisn: '3102724271', name: "ACHMAD ROFI'I", gender: 'L', cls: 'XI TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2010-02-27' },
  { reg: 19, nipd: '5332/908.017', nisn: '0107300386', name: 'ACHMAD SEPTI KURNIAWAN', gender: 'L', cls: 'X TSM 1', fase: 'E', jurusan: 'TSM', place: 'Bojonegoro', birth: '2010-07-30' },
  { reg: 20, nipd: '5333/909.017', nisn: '0096141696', name: 'ACHMAD YUSUP CHOIRUDIN', gender: 'L', cls: 'X TSM 1', fase: 'E', jurusan: 'TSM', place: 'Bojonegoro', birth: '2009-06-14' },
  { reg: 21, nipd: '5044/491.021', nisn: '0097730751', name: 'ACHMAD ZIDAN MAROYA', gender: 'L', cls: 'XI TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2009-07-27' },
  { reg: 22, nipd: '4510/1907.016', nisn: '3082080086', name: 'ACHMAD. SAIFUL ROCHIM', gender: 'L', cls: 'XII TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2008-02-08' },
  { reg: 23, nipd: '4511/1908.016', nisn: '3086650495', name: 'ACHMAD. SAIFUL ROCHMAN', gender: 'L', cls: 'XII TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2008-06-15' },
  { reg: 24, nipd: '5045/492.021', nisn: '0106176638', name: 'ADAM MARFINDA KHAIRAMA', gender: 'L', cls: 'XI TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2010-06-17' },
  { reg: 25, nipd: '5079/302.072', nisn: '0099328134', name: 'ADILIA SYAHRANI PUTRI', gender: 'P', cls: 'XI LPFKK', fase: 'F', jurusan: 'LPFKK', place: 'Bojonegoro', birth: '2009-09-30' },
  { reg: 26, nipd: '4756/306.128', nisn: '0091938339', name: 'ADINDA MEISYA KIRANI', gender: 'P', cls: 'XII DPB', fase: 'F', jurusan: 'DPB', place: 'Bojonegoro', birth: '2009-01-19' },
  { reg: 27, nipd: '5547/380.128', nisn: '0104728091', name: 'ADINDA PUTRI ARVIYANA', gender: 'P', cls: 'X DPB', fase: 'E', jurusan: 'DPB', place: 'Bojonegoro', birth: '2010-04-17' },
  { reg: 28, nipd: '5439/527.021', nisn: '0109913126', name: 'ADITIA DWI SAPUTRA', gender: 'L', cls: 'X TL', fase: 'E', jurusan: 'TL', place: 'Bojonegoro', birth: '2010-09-19' },
  { reg: 29, nipd: '4512/1909.016', nisn: '0099974296', name: 'ADITIYA PRATAMA KIZIANTO', gender: 'L', cls: 'XII TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2009-09-29' },
  { reg: 30, nipd: '5334/910.017', nisn: '0111855464', name: 'ADITYA BAGUS PRATAMA', gender: 'L', cls: 'X TSM 1', fase: 'E', jurusan: 'TSM', place: 'Bojonegoro', birth: '2011-01-18' },
  { reg: 31, nipd: '5227/2127.016', nisn: '0104005239', name: 'ADITYA CANDRA SURA', gender: 'L', cls: 'X TKR 1', fase: 'E', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2010-04-05' },
  { reg: 32, nipd: '5510/375.111', nisn: '0119483350', name: 'ADITYA IQBAL RAMADHANI', gender: 'L', cls: 'X DKV', fase: 'E', jurusan: 'Desain Komunikasi Visual', place: 'Bojonegoro', birth: '2011-03-12' },
  { reg: 33, nipd: '4618/691.017', nisn: '3080831744', name: 'ADITYA MIKA DANUARTA', gender: 'L', cls: 'XII TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2008-08-31' },
  { reg: 34, nipd: '4654/454.021', nisn: '0088050708', name: 'ADITYA PRATAMA', gender: 'L', cls: 'XII TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2008-08-05' },
  { reg: 35, nipd: '4831/2019.016', nisn: '3098484253', name: 'ADITYA PUTRA PERDANA', gender: 'L', cls: 'XI TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2009-08-14' },
  { reg: 36, nipd: '4832/2020.016', nisn: '0097084550', name: 'ADITYA PUTRA RAMADHAN', gender: 'L', cls: 'XI TKR 2', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2009-09-08' },
  { reg: 37, nipd: '4402/576.006', nisn: '0087247495', name: 'ADRIAN TRI SAPUTRA', gender: 'L', cls: 'XII DPIB', fase: 'F', jurusan: 'DPIB', place: 'Bojonegoro', birth: '2008-07-24' },
  { reg: 38, nipd: '4513/1910.016', nisn: '0092648301', name: 'AFIN GAZA HABIBURROHMAN ARIYADI', gender: 'L', cls: 'XII TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2009-02-26' },
  { reg: 39, nipd: '4690/490.021', nisn: '0091657864', name: 'AFRIZAL FERI ANDIKA', gender: 'L', cls: 'XII TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2009-01-16' },
  { reg: 40, nipd: '4514/1911.016', nisn: '0072891586', name: 'AGUNG PRAMUDYA BIMANTARA', gender: 'L', cls: 'XII TKR 1', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2007-02-28' },
  { reg: 41, nipd: '5335/911.017', nisn: '0102350756', name: 'AGUS GILANG RAHMADANI', gender: 'L', cls: 'X TSM 1', fase: 'E', jurusan: 'TSM', place: 'Bojonegoro', birth: '2010-02-23' },
  { reg: 42, nipd: '4936/799.017', nisn: '3089976366', name: 'AGUS MAULANA', gender: 'L', cls: 'XI TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2008-09-17' },
  { reg: 43, nipd: '4833/2021.016', nisn: '0098740898', name: 'AGUS RAMADHANY', gender: 'L', cls: 'XI TKR 2', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2009-08-27' },
  { reg: 44, nipd: '4937/800.017', nisn: '3116511928', name: 'AHMAD AFGAN DEWANTORO', gender: 'L', cls: 'XI TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2011-06-15' },
  { reg: 45, nipd: '4619/692.017', nisn: '0096550294', name: 'AHMAD AFRIAN SAPUTRA', gender: 'L', cls: 'XII TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2009-06-25' },
  { reg: 46, nipd: '4655/455.021', nisn: '0092171534', name: 'AHMAD AKBAR EKA PUTRA', gender: 'L', cls: 'XII TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2009-02-17' },
  { reg: 47, nipd: '5228/2128.016', nisn: '0119422623', name: "AHMAD ALI'ZAM PRATAMA", gender: 'L', cls: 'X TKR 1', fase: 'E', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2011-09-24' },
  { reg: 48, nipd: '5116/340.111', nisn: '3092446837', name: 'AHMAD ALIF ROMDHONI', gender: 'L', cls: 'XI DKV', fase: 'F', jurusan: 'Desain Komunikasi Visual', place: 'Bojonegoro', birth: '2009-09-24' },
  { reg: 49, nipd: '5336/912.017', nisn: '0108065598', name: 'AHMAD ALIF TOHARI', gender: 'L', cls: 'X TSM 1', fase: 'E', jurusan: 'TSM', place: 'Bojonegoro', birth: '2010-08-06' },
  { reg: 50, nipd: '5046/493.021', nisn: '0104800355', name: 'AHMAD BASIT PRATAMA', gender: 'L', cls: 'XI TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2010-04-18' },
  { reg: 51, nipd: '4938/801.017', nisn: '0106874344', name: 'AHMAD BAYU AGUNG ABDULLAH', gender: 'L', cls: 'XI TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2010-06-18' },
  { reg: 52, nipd: '4620/693.017', nisn: '0085603505', name: 'AHMAD BURHAN RAMADANI', gender: 'L', cls: 'XII TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2008-05-16' },
  { reg: 53, nipd: '5188/647.006', nisn: '0111663313', name: 'AHMAD BUSTOMI', gender: 'L', cls: 'X DPIB', fase: 'E', jurusan: 'DPIB', place: 'Bojonegoro', birth: '2011-01-16' },
  { reg: 54, nipd: '4657/457.021', nisn: '3085781325', name: 'AHMAD CHOIRUL MUALIMIN', gender: 'L', cls: 'XII TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2008-05-18' },
  { reg: 55, nipd: '4621/694.017', nisn: '0084519497', name: 'AHMAD DANIES MAHAT MAYOVA', gender: 'L', cls: 'XII TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2008-04-15' },
  { reg: 56, nipd: '4834/2022.016', nisn: '0095076563', name: 'AHMAD DANU SANJAYA', gender: 'L', cls: 'XI TKR 2', fase: 'F', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2009-05-07' },
  { reg: 57, nipd: '5229/2129.016', nisn: '0115257751', name: 'AHMAD DIO ALFARIZKY', gender: 'L', cls: 'X TKR 1', fase: 'E', jurusan: 'Teknik Kendaraan Ringan', place: 'Bojonegoro', birth: '2011-05-25' },
  { reg: 58, nipd: '5047/494.021', nisn: '0094395595', name: 'AHMAD DWI FERDIANTO', gender: 'L', cls: 'XI TL', fase: 'F', jurusan: 'TL', place: 'Bojonegoro', birth: '2009-04-19' },
  { reg: 59, nipd: '4726/304.111', nisn: '0095470232', name: 'AHMAD DWI PAMBUDI', gender: 'L', cls: 'XII DKV', fase: 'F', jurusan: 'Desain Komunikasi Visual', place: 'Bojonegoro', birth: '2009-05-17' },
  { reg: 60, nipd: '4939/802.017', nisn: '0104865372', name: 'AHMAD EFENDI', gender: 'L', cls: 'XI TSM 1', fase: 'F', jurusan: 'TSM', place: 'Bojonegoro', birth: '2010-04-18' },
];

const rawMapByNipd = new Map(rawStudentList.map((item) => [item.nipd, item]));

function mapClassToProgram(cls: string): string {
  const upper = cls.toUpperCase();
  if (upper.includes('DKV')) return 'Desain Komunikasi Visual';
  if (upper.includes('TKR')) return 'Teknik Kendaraan Ringan';
  if (upper.includes('DPIB')) return 'DPIB';
  if (upper.includes('DPB')) return 'DPB';
  if (upper.includes('LPFKK')) return 'LPFKK';
  if (upper.includes('TSM')) return 'TSM';
  if (upper.includes('TL')) return 'TL';
  return 'TSM';
}

const masterRegister1145 = [
  ...officialRegister1144.map((r) => ({ ...r, statusOverride: undefined as Student['status'] | undefined })),
  {
    reg: 1145,
    nipd: '5479/343.072',
    nisn: '0107600739',
    fullName: 'BUNGA GOODAYANA',
    gender: 'P',
    currentClass: 'X LPFKK / Fase E',
    statusOverride: 'Mutasi Keluar' as Student['status'],
  },
];

export const initialStudents: Student[] = masterRegister1145.map((rec, idx) => {
  const raw = rawMapByNipd.get(rec.nipd);
  const isFirst = idx === 0;
  const parts = rec.currentClass.split('/');
  const cls = raw?.cls || (parts[0] ? parts[0].trim() : 'X TSM 1');
  const fase: 'E' | 'F' =
    (raw?.fase as 'E' | 'F') ||
    (rec.currentClass.includes('Fase E') || cls.startsWith('X ') ? 'E' : 'F');
  const programKeahlian = raw?.jurusan || mapClassToProgram(cls);
  const gender = ((raw?.gender || rec.gender) === 'P' ? 'P' : 'L') as 'L' | 'P';
  const defaultYear = cls.startsWith('XII') ? '2008' : cls.startsWith('XI') ? '2009' : '2010';
  const month = String((idx % 12) + 1).padStart(2, '0');
  const day = String((idx % 28) + 1).padStart(2, '0');
  const nipdDigits = rec.nipd.replace(/\D/g, '').padEnd(8, '0');

  return {
    id: `s-${String(idx + 1).padStart(3, '0')}`,
    registrationNumber: rec.reg,
    nipd: rec.nipd,
    nisn: rec.nisn,
    nik: isFirst ? '3522141902110003' : `352214${day}${month}${defaultYear.slice(2)}${nipdDigits.slice(0, 4)}`,
    noKk: isFirst ? '3522141901070502' : `3522140107${nipdDigits.slice(0, 6)}`,
    fullName: raw?.name || rec.fullName,
    gender,
    birthPlace: isFirst ? 'BOJONEGORO' : (raw?.place || 'Bojonegoro'),
    birthDate: isFirst ? '19-02-2011' : (raw?.birth || `${defaultYear}-${month}-${day}`),
    religion: 'Islam',
    citizenship: isFirst ? 'WNI' : 'Indonesia',
    address: isFirst
      ? 'Desa Bendo RT 15 RW 2 RT.15/RW.2 Santren Desa/Kel. Bendo Kec. Kapas'
      : 'Kab. Bojonegoro, Jawa Timur',
    phone: isFirst ? '0883135085708' : '',
    livingWith: isFirst ? '-' : 'Orang Tua Kandung',
    admissionDate: isFirst ? '22-10-2026' : (cls.startsWith('XII') ? '2024-07-15' : cls.startsWith('XI') ? '2025-07-14' : '2026-07-13'),
    admissionClass: cls,
    currentClass: cls,
    programKeahlian,
    fatherName: isFirst ? 'NGAJIB (Masih Hidup)' : '-',
    motherName: '-',
    parentJob: '-',
    parentPhone: isFirst ? '0883135085708' : '',
    parentAddress: isFirst ? '-' : 'Kab. Bojonegoro, Jawa Timur',
    prevSchool: isFirst ? '-' : 'SMP Negeri Bojonegoro',
    status: rec.statusOverride || (cls.startsWith('XII') ? 'Lulus' : 'Aktif'),
    photoUrl: isFirst
      ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=RizkiAlfinun&clothing=collarAndSweater&mouth=smile'
      : '',
    photoUrlTamat: isFirst
      ? 'https://api.dicebear.com/7.x/avataaars/svg?seed=RizkiAlfinun&clothing=collarAndSweater&mouth=smile'
      : undefined,
    avgScore: 85 + (idx % 10),
    documents: {
      akta: idx % 4 !== 0,
      kk: idx % 3 !== 0,
      ijazahSmp: true,
      pasFoto: isFirst,
      kipOrPkh: idx % 6 === 0,
    },
    fase,
    catatanKhusus: rec.statusOverride === 'Mutasi Keluar'
      ? 'Mutasi keluar tgl 02-11-2026: Keluar'
      : 'Aktif berprestasi dalam kegiatan intrakurikuler dan kepramukaan.',
  };
});

export const initialProgramKeahlian: ProgramKeahlian[] = baseProgramKeahlian.map((prog) => ({
  ...prog,
  totalStudents: initialStudents.filter(
    (s) => s.programKeahlian.toLowerCase() === prog.name.toLowerCase()
  ).length,
}));

export const initialClasses: SchoolClass[] = baseClasses.map((cls) => ({
  ...cls,
  studentCount: initialStudents.filter(
    (s) => s.currentClass.toLowerCase().trim() === cls.name.toLowerCase().trim()
  ).length,
}));

export const initialPKL: PKLRecord[] = [
  {
    id: 'pkl-1',
    studentId: 's-001',
    studentName: 'Ahmad Hidayat',
    classGrade: 'XI TKJ 1',
    programKeahlian: 'Teknik Komputer dan Jaringan',
    companyName: 'PT Telkom Indonesia (Witel Majalengka)',
    companyAddress: 'Jl. RA Kartini No. 15, Cirebon',
    companyField: 'Telekomunikasi & Jaringan Fiber',
    mentorName: 'Bambang Supriyadi, S.T.',
    supervisorTeacher: 'M. Fikri Maulana, S.Pd.',
    period: '01 Juli 2026 - 31 Desember 2026',
    score: 93,
    predicate: 'Sangat Memuaskan',
    status: 'Sedang Berjalan',
  },
  {
    id: 'pkl-2',
    studentId: 's-002',
    studentName: 'Anisa Pratama',
    classGrade: 'XI AKL 1',
    programKeahlian: 'Akuntansi dan Keuangan Lembaga',
    companyName: 'KPP Pratama Majalengka',
    companyAddress: 'Jl. KH Abdul Halim No. 90',
    companyField: 'Perpajakan & Pembukuan',
    mentorName: 'Siti Sarah, S.E.',
    supervisorTeacher: 'Ratna Dewi, S.E.',
    period: '01 Juli 2026 - 31 Desember 2026',
    score: 96,
    predicate: 'Sangat Memuaskan',
    status: 'Sedang Berjalan',
  },
];

export const initialUKK: UKKRecord[] = [
  {
    id: 'ukk-1',
    studentId: 's-031',
    studentName: 'Zaki Gunawan',
    programKeahlian: 'Rekayasa Perangkat Lunak',
    clusterScheme: 'Skema Pemrograman Berorientasi Objek & REST API',
    assessorInternal: 'Diana Wijayanti, S.Kom., M.Cs.',
    assessorExternal: 'Ir. Taufik Hidayat, M.T. (PT Telkom)',
    externalCompany: 'PT Telkom (LSP Informatika)',
    practicalScore: 94,
    theoryScore: 90,
    finalScore: 92,
    status: 'Sangat Kompeten',
    certificateNumber: 'LSP-TI/UKK/SMK1/2026/0014',
  },
];

export const initialMutations: MutationRecord[] = [
  {
    id: 'mut-1',
    studentId: 's-001',
    studentName: 'Ahmad Nugraha',
    nipd: '24SMK0041',
    nisn: '0081000041',
    type: 'Mutasi Keluar',
    date: '2025-07-20',
    schoolTargetOrOrigin: 'SMK Negeri 2 Cirebon',
    letterNumber: '421.3/084/SMKN1-MJL/VII/2025',
    reason: 'Pindah domisili mengikuti orang tua',
    status: 'Disetujui',
  },
  {
    id: 'mut-2',
    studentId: 's-002',
    studentName: 'Fajar Setiawan',
    nipd: '24SMK0045',
    nisn: '0081000045',
    type: 'Mutasi Keluar',
    date: '2025-08-14',
    schoolTargetOrOrigin: 'SMK Negeri 1 Bandung',
    letterNumber: '421.3/099/SMKN1-MJL/VIII/2025',
    reason: 'Pindah tempat kerja wali',
    status: 'Disetujui',
  },
];

export const initialTracer: AlumniTracer[] = [
  {
    id: 'tr-1',
    studentId: 's-031',
    studentName: 'Ahmad Nugraha',
    nisn: '0081000041',
    graduationYear: '2025/2026',
    programKeahlian: 'Akuntansi dan Keuangan Lembaga',
    category: 'Bekerja',
    institutionName: 'Bank Mandiri KCP Majalengka',
    fieldOrMajor: 'Customer Service Representative',
    monthlyIncome: 'Rp 4.500.000 - Rp 6.000.000',
    contactNumber: '081377889900',
  },
  {
    id: 'tr-2',
    studentId: 's-032',
    studentName: 'Fajar Setiawan',
    nisn: '0081000045',
    graduationYear: '2025/2026',
    programKeahlian: 'Teknik Kendaraan Ringan Otomotif',
    category: 'Bekerja',
    institutionName: 'Auto2000 Cirebon',
    fieldOrMajor: 'Teknisi Servis Berkala',
    monthlyIncome: 'Rp 4.800.000 - Rp 6.200.000',
    contactNumber: '085712399990',
  },
  {
    id: 'tr-3',
    studentId: 's-033',
    studentName: 'Muhammad Setiawan',
    nisn: '0081000033',
    graduationYear: '2025/2026',
    programKeahlian: 'Teknik Komputer dan Jaringan',
    category: 'Kuliah',
    institutionName: 'Politeknik Negeri Bandung',
    fieldOrMajor: 'D4 Teknik Telekomunikasi',
    contactNumber: '081299900112',
  },
  {
    id: 'tr-4',
    studentId: 's-034',
    studentName: 'Zaki Gunawan',
    nisn: '0081000037',
    graduationYear: '2025/2026',
    programKeahlian: 'Rekayasa Perangkat Lunak',
    category: 'Bekerja',
    institutionName: 'PT Syntax Trust Teknologi',
    fieldOrMajor: 'Junior Fullstack Web Developer',
    monthlyIncome: 'Rp 5.500.000 - Rp 7.500.000',
    contactNumber: '087812349000',
  },
];

export const initialAuditLogs: AuditLogItem[] = [
  {
    id: 'log-1',
    timestamp: '20 September 2026 22:15',
    user: 'Administrator Sistem',
    role: 'ADMIN',
    action: 'DOWNLOAD_PDF_BUKU_INDUK',
    target: 'Download PDF Buku Induk untuk Ahmad Hidayat (ID: 17)',
    ipAddress: '103.166.227.141',
  },
  {
    id: 'log-2',
    timestamp: '20 September 2026 21:31',
    user: 'Administrator Sistem',
    role: 'ADMIN',
    action: 'DOWNLOAD_PDF_BUKU_INDUK',
    target: 'Download PDF Buku Induk untuk Ahmad Hidayat (ID: 17)',
    ipAddress: '103.166.227.141',
  },
  {
    id: 'log-3',
    timestamp: '20 September 2026 21:16',
    user: 'Administrator Sistem',
    role: 'ADMIN',
    action: 'SIMPAN_NILAI',
    target: 'Menyimpan nilai siswa ID 17, Semester 2',
    ipAddress: '103.166.227.141',
  },
  {
    id: 'log-4',
    timestamp: '20 September 2026 21:16',
    user: 'Administrator Sistem',
    role: 'ADMIN',
    action: 'SIMPAN_NILAI',
    target: 'Menyimpan nilai siswa ID 17, Semester 1',
    ipAddress: '103.166.227.141',
  },
];

export const initialSubjectScores: SubjectScore[] = [
  { id: 'sc-1', studentId: 's-001', studentName: 'Ahmad Hidayat', subjectName: 'Bahasa Indonesia', category: 'Umum', semester: 1, tpCode: 'TP 1.1', tpDescription: 'Menemukan informasi penting dalam teks laporan hasil observasi dan editorial.', formativeScore: 82, summativeScore: 95, finalScore: 88, predicate: 'Sangat Baik' },
  { id: 'sc-2', studentId: 's-001', studentName: 'Ahmad Hidayat', subjectName: 'Bahasa Inggris', category: 'Umum', semester: 1, tpCode: 'TP 1.2', tpDescription: 'Mengidentifikasi makna dan fungsi sosial percakapan transaksional.', formativeScore: 80, summativeScore: 80, finalScore: 80, predicate: 'Baik' },
  { id: 'sc-3', studentId: 's-001', studentName: 'Ahmad Hidayat', subjectName: 'Matematika', category: 'Umum', semester: 1, tpCode: 'TP 1.3', tpDescription: 'Menganalisis barisan, deret aritmetika dan fungsi eksponensial.', formativeScore: 83, summativeScore: 85, finalScore: 84, predicate: 'Baik' },
  { id: 'sc-4', studentId: 's-001', studentName: 'Ahmad Hidayat', subjectName: 'Pendidikan Agama dan Budi Pekerti', category: 'Umum', semester: 1, tpCode: 'TP 1.4', tpDescription: 'Menganalisis hukum tajwid dan implementasi akhlak mulia dalam muamalah.', formativeScore: 94, summativeScore: 77, finalScore: 85, predicate: 'Baik' },
  { id: 'sc-5', studentId: 's-001', studentName: 'Ahmad Hidayat', subjectName: 'Administrasi Infrastruktur Jaringan', category: 'Kejuruan', semester: 1, tpCode: 'TP 3.1', tpDescription: 'Merancang topologi subnetting IPv4/IPv6 dan konfigurasi routing dinamis.', formativeScore: 80, summativeScore: 83, finalScore: 82, predicate: 'Baik' },
  { id: 'sc-6', studentId: 's-001', studentName: 'Ahmad Hidayat', subjectName: 'Administrasi Sistem Jaringan', category: 'Kejuruan', semester: 1, tpCode: 'TP 3.2', tpDescription: 'Mengadministrasikan server jaringan DHCP, DNS, Web, dan Mail server Linux.', formativeScore: 78, summativeScore: 77, finalScore: 78, predicate: 'Baik' },
  { id: 'sc-7', studentId: 's-001', studentName: 'Ahmad Hidayat', subjectName: 'Dasar Program Keahlian TKJ', category: 'Kejuruan', semester: 1, tpCode: 'TP 2.1', tpDescription: 'Menganalisis prinsip kerja perangkat keras komputer dan media transmisi jaringan.', formativeScore: 80, summativeScore: 85, finalScore: 83, predicate: 'Baik' },
];

export const initialMataPelajaran = [
  { no: '#0', kelompok: 'A (Wajib)', nama: 'Bahasa Indonesia', kktp: 75, tingkat: 'X, XI, XII' },
  { no: '#0', kelompok: 'A (Wajib)', nama: 'Bahasa Inggris', kktp: 75, tingkat: 'X, XI, XII' },
  { no: '#0', kelompok: 'A (Wajib)', nama: 'Matematika', kktp: 75, tingkat: 'X, XI, XII' },
  { no: '#0', kelompok: 'A (Wajib)', nama: 'Pendidikan Agama dan Budi Pekerti', kktp: 75, tingkat: 'X, XI, XII' },
  { no: '#0', kelompok: 'A (Wajib)', nama: 'Pendidikan Jasmani, Olahraga, dan Kesehatan', kktp: 75, tingkat: 'X, XI, XII' },
  { no: '#0', kelompok: 'A (Wajib)', nama: 'Pendidikan Pancasila', kktp: 75, tingkat: 'X, XI, XII' },
  { no: '#0', kelompok: 'A (Wajib)', nama: 'Sejarah Indonesia', kktp: 75, tingkat: 'X, XI, XII' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Administrasi Infrastruktur Jaringan', kktp: 78, tingkat: 'XI, XII' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Administrasi Sistem Jaringan', kktp: 78, tingkat: 'XI, XII' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Akuntansi Keuangan & Perpajakan', kktp: 78, tingkat: 'XI, XII' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Basis Data & SQL', kktp: 78, tingkat: 'XI, XII' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Dasar Pengembangan Perangkat Lunak', kktp: 78, tingkat: 'X, XI' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Dasar Program Keahlian TKJ', kktp: 78, tingkat: 'X, XI' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Dasar-Dasar Akuntansi & Keuangan Lembaga', kktp: 78, tingkat: 'X, XI' },
  { no: '#0', kelompok: 'B (Mulok)', nama: 'Dasar-Dasar Otomotif', kktp: 78, tingkat: 'X, XI' },
];

export const initialTujuanPembelajaran = [
  { no: 1, tingkat: 'X', fase: 'E', semester: 1, tp: 'Menemukan, mengidentifikasi, dan mengevaluasi informasi penting dalam teks laporan hasil observasi dan editorial' },
  { no: 2, tingkat: 'X', fase: 'E', semester: 1, tp: 'Menulis teks eksposisi dan argumentasi dengan struktur logis serta kaidah bahasa baku' },
  { no: 3, tingkat: 'X', fase: 'E', semester: 2, tp: 'Menganalisis unsur intrinsik dan ekstrinsik pada karya sastra puisi, cerpen, maupun naskah drama' },
  { no: 4, tingkat: 'X', fase: 'E', semester: 2, tp: 'Menyampaikan gagasan, sanggahan, dan simpulan secara santun, terstruktur, dan persuasif dalam forum diskusi' },
  { no: 5, tingkat: 'XI', fase: 'F', semester: 1, tp: 'Menemukan, mengidentifikasi, dan mengevaluasi informasi penting dalam teks laporan hasil observasi dan editorial' },
  { no: 6, tingkat: 'XI', fase: 'F', semester: 1, tp: 'Menulis teks eksposisi dan argumentasi dengan struktur logis serta kaidah bahasa baku' },
  { no: 7, tingkat: 'XI', fase: 'F', semester: 2, tp: 'Menganalisis unsur intrinsik dan ekstrinsik pada karya sastra puisi, cerpen, maupun naskah drama' },
  { no: 8, tingkat: 'XI', fase: 'F', semester: 2, tp: 'Menyampaikan gagasan, sanggahan, dan simpulan secara santun, terstruktur, dan persuasif dalam forum diskusi' },
  { no: 9, tingkat: 'XII', fase: 'F', semester: 1, tp: 'Menemukan, mengidentifikasi, dan mengevaluasi informasi penting dalam teks laporan hasil observasi dan editorial' },
];
