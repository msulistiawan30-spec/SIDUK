import React from 'react';
import { Student } from '../types';
import { getOfficialNomorUrut } from '../data/nomorUrutRegisterData';
import { resolveStudentBiodata } from '../utils/studentBiodata';

interface BiodataRegisterPrintPagesProps {
  student: Student;
  index: number;
  includeRaporPage?: boolean;
  schoolName?: string;
  showSection?: 'all' | 'biodata' | 'page1' | 'page2' | 'rapor';
  onClickFotoMasuk?: () => void;
  onClickFotoTamat?: () => void;
}

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];

function formatIndoDate(raw?: string): string {
  if (!raw || !raw.trim() || raw.trim() === '-') return '-';
  const s = raw.trim();
  const isoMatch = s.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, y, m, d] = isoMatch;
    const monthName = MONTHS_ID[Number(m) - 1];
    if (monthName) return `${Number(d)} ${monthName} ${y}`;
  }
  const dmyMatch = s.match(/^(\d{2})-(\d{2})-(\d{4})$/);
  if (dmyMatch) {
    const [, d, m, y] = dmyMatch;
    const monthName = MONTHS_ID[Number(m) - 1];
    if (monthName) return `${Number(d)} ${monthName} ${y}`;
  }
  return s;
}

function val(v?: string | number | null, fallback = '-'): string {
  if (v === undefined || v === null) return fallback;
  const str = String(v).trim();
  return str === '' ? fallback : str;
}

const RegisterRow: React.FC<{
  no?: string;
  label: string;
  value?: string;
  boldValue?: boolean;
  showColon?: boolean;
  noLine?: boolean;
}> = ({ no, label, value = '-', boldValue = false, showColon = true, noLine = false }) => (
  <div className="flex items-baseline text-[10.5px] leading-[15.5px] text-black">
    <span className="w-6 shrink-0">{no || ''}</span>
    <span className="w-[158px] shrink-0">{label}</span>
    <span className="w-3 shrink-0 text-center">{showColon ? ':' : ''}</span>
    <span
      className={`flex-1 min-h-[15px] ${
        noLine ? '' : 'border-b border-slate-300'
      } ${boldValue ? 'font-bold' : 'font-normal'}`}
    >
      {value}
    </span>
  </div>
);

const AddressSubBlock: React.FC<{
  no?: string;
  label?: string;
  street?: string;
  rtRw?: string;
  village?: string;
  subdistrict?: string;
  city?: string;
  province?: string;
  postalCode?: string;
}> = ({
  no,
  label = 'Alamat',
  street,
  rtRw,
  village,
  subdistrict,
  city,
  province,
  postalCode,
}) => {
  const addressRows = [
    { k: 'Jalan', v: val(street) },
    { k: 'RT/RW', v: val(rtRw) },
    { k: 'Desa', v: val(village) },
    { k: 'Kecamatan', v: val(subdistrict) },
    { k: 'Kabupaten', v: val(city) },
    { k: 'Provinsi', v: val(province) },
    { k: 'Kode Pos', v: val(postalCode) },
  ];

  return (
    <div className="flex items-start text-[10.5px] leading-[15.5px] text-black">
      <span className="w-6 shrink-0">{no || ''}</span>
      <span className="w-[158px] shrink-0">{label}</span>
      <span className="w-3 shrink-0 text-center">:</span>
      <div className="flex-1">
        {addressRows.map((item) => (
          <div key={item.k} className="flex items-baseline">
            <span className="w-[74px] shrink-0">{item.k}</span>
            <span className="w-3 shrink-0 text-center">:</span>
            <span className="flex-1 min-h-[15px] border-b border-slate-300">{item.v}</span>
          </div>
        ))}
      </div>
    </div>
  );
};

export const BiodataRegisterPrintPages: React.FC<BiodataRegisterPrintPagesProps> = ({
  student,
  index,
  includeRaporPage = false,
  schoolName = 'SMKN DANDER',
  showSection = 'all',
  onClickFotoMasuk,
  onClickFotoTamat,
}) => {
  const showPage1 = showSection === 'all' || showSection === 'biodata' || showSection === 'page1';
  const showPage2 = showSection === 'all' || showSection === 'biodata' || showSection === 'page2';
  const showRapor = showSection === 'rapor' || (showSection === 'all' && includeRaporPage);
  const ext = student as Student & Record<string, any>;
  const bio = resolveStudentBiodata(student);
  const noUrut = getOfficialNomorUrut(student, index + 1);
  const nicknameValue = val(bio.nickname);

  const citizenshipLabel =
    !student.citizenship || student.citizenship.toLowerCase() === 'indonesia'
      ? 'WNI'
      : student.citizenship;

  const fatherOccupation = val(ext.fatherJob || student.parentJob);
  const villageFormatted = bio.village
    ? bio.village.toLowerCase().startsWith('desa') || bio.village.toLowerCase().startsWith('kel')
      ? bio.village
      : `Desa/Kel. ${bio.village}`
    : '-';
  const subdistrictFormatted = bio.subdistrict
    ? `Kec. ${bio.subdistrict.replace(/^Kec\.?\s*/i, '')}`
    : '-';

  return (
    <>
      {/* =====================================================================
          HALAMAN 1: IV. LEMBAR BUKU INDUK REGISTER (BAGIAN A s/d D AYAH KANDUNG)
          ===================================================================== */}
      {showPage1 && (
      <div className="page-sheet bg-white text-black border border-slate-300 px-10 py-8 shadow-xl font-sans print:border-none print:shadow-none">
        {/* Top Title + No. Urut Box */}
        <div className="relative flex items-start justify-center mb-2">
          <h2 className="text-[12.5px] font-bold tracking-wide uppercase text-black text-center pt-1">
            IV. LEMBAR BUKU INDUK REGISTER
          </h2>
          <div className="absolute right-0 top-0 w-[86px] border border-black text-center bg-white">
            <div className="border-b border-black py-0.5 text-[9px] font-bold leading-tight">
              No. Urut
            </div>
            <div className="py-1 text-[15px] font-extrabold leading-tight tracking-wide">
              {noUrut}
            </div>
          </div>
        </div>

        {/* Centered NIS / NISN Row */}
        <div className="text-center text-[10.5px] text-black mt-7 mb-2">
          <span>NIS : {val(student.nipd)}</span>
          <span className="inline-block w-8" />
          <span>NISN : {val(student.nisn)}</span>
        </div>

        {/* A. KETERANGAN PESERTA DIDIK + Pas Foto 3x4 Box */}
        <div className="mb-2.5">
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            A. KETERANGAN PESERTA DIDIK
          </h3>

          <div className="relative">
            {/* Pas Foto 3 x 4 Box (Top Right inside Section A) */}
            <div
              onClick={onClickFotoMasuk}
              title={onClickFotoMasuk ? 'Klik untuk upload atau ganti Foto Awal Masuk' : undefined}
              className={`absolute right-0 top-0.5 w-[90px] h-[112px] border border-black bg-white flex items-center justify-center overflow-hidden text-center ${
                onClickFotoMasuk ? 'cursor-pointer group hover:border-cyan-600 transition print:cursor-default' : ''
              }`}
            >
              {student.photoUrl ? (
                <img
                  src={student.photoUrl}
                  alt={student.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-[9.5px] leading-tight text-black">
                  <div>pas foto</div>
                  <div>3 x 4</div>
                </div>
              )}
              {onClickFotoMasuk && (
                <div className="no-print absolute inset-x-0 bottom-0 bg-cyan-700/85 text-white text-[8px] font-bold py-0.5 opacity-0 group-hover:opacity-100 transition">
                  Upload Foto
                </div>
              )}
            </div>

            <div className="pr-[104px]">
              <RegisterRow no="1" label="a. Nama Lengkap" value={val(student.fullName)} boldValue />
              <RegisterRow label="b. Nama Panggilan" value={nicknameValue} />
              <RegisterRow
                no="2"
                label="Jenis Kelamin"
                value={student.gender === 'P' ? 'Perempuan' : 'Laki laki'}
              />
              <RegisterRow no="3" label="a. Tempat Lahir" value={val(student.birthPlace)} />
              <RegisterRow label="b. Tanggal Lahir" value={formatIndoDate(student.birthDate)} />
              <RegisterRow no="4" label="Agama" value={val(student.religion, 'Islam')} />
              <RegisterRow no="5" label="Kewarganegaraan" value={citizenshipLabel} />
              <RegisterRow no="6" label="Anak ke" value={val(bio.childNumber)} />
            </div>

            <div>
              <RegisterRow no="7" label="Jumlah Saudara Kandung" value={val(bio.siblingCount)} />
              <RegisterRow no="8" label="Jumlah Saudara Tiri" value={val(bio.stepSiblingCount)} />
              <RegisterRow no="9" label="Jumlah Saudara Angkat" value={val(bio.adoptedSiblingCount)} />
              <RegisterRow
                no="10"
                label="Status Anak"
                value={val(bio.childStatus, 'Anak Kandung')}
              />
              <RegisterRow no="11" label="Bahasa sehari-hari" value={val(bio.dailyLanguage)} />
            </div>
          </div>
        </div>

        {/* B. KETERANGAN TEMPAT TINGGAL */}
        <div className="mb-2.5">
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            B. KETERANGAN TEMPAT TINGGAL
          </h3>
          <AddressSubBlock
            no="12"
            label="Alamat"
            street={bio.streetAddress || student.address}
            rtRw={bio.rtRw}
            village={villageFormatted}
            subdistrict={subdistrictFormatted}
            city={bio.city}
            province={bio.province}
            postalCode={bio.postalCode}
          />
          <RegisterRow label="Nomor Telepon/HP" value={val(student.phone)} />
          <RegisterRow no="13" label="Tinggal bersama" value={val(student.livingWith, 'Bersama orang tua')} />
          <RegisterRow no="14" label="Jarak ke sekolah" value={val(bio.distanceToSchool)} />
        </div>

        {/* C. KETERANGAN KESEHATAN */}
        <div className="mb-2.5">
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            C. KETERANGAN KESEHATAN
          </h3>
          <RegisterRow no="15" label="Golongan Darah" value={val(bio.bloodType)} />
          <RegisterRow no="16" label="Penyakit yang pernah diderita" value={val(bio.diseaseHistory)} />
          <RegisterRow no="17" label="Kelainan jasmani" value={val(bio.physicalCondition)} />
          <RegisterRow
            no="18"
            label="a. Tinggi Badan"
            value={bio.height ? `${bio.height} cm.` : '-'}
          />
          <RegisterRow
            label="b. Berat Badan"
            value={bio.weight ? `${bio.weight} kg.` : '-'}
          />
        </div>

        {/* D. KETERANGAN PENDIDIKAN */}
        <div className="mb-2.5">
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            D. KETERANGAN PENDIDIKAN
          </h3>
          <RegisterRow no="19" label="Pendidikan sebelumnya" value="" noLine />
          <RegisterRow label="a. Sekolah Asal" value={val(student.prevSchool)} />
          <RegisterRow
            label="b. Tanggal dan Nomor Ijazah"
            value={`${val(formatIndoDate(bio.ijazahSmpDate))}      dan ${val(bio.ijazahSmpNumber)}`}
          />
          <RegisterRow label="c. Lama Belajar" value={val(bio.prevStudyDuration, '3 tahun')} />
          <RegisterRow no="20" label="Pindahan" value="" noLine />
          <RegisterRow label="a. Dari Sekolah" value={val(bio.transferFromSchool)} />
          <RegisterRow label="b. Alasan" value={val(bio.transferReason)} />
          <RegisterRow no="21" label="Diterima di sekolah ini" value="" noLine />
          <RegisterRow
            label="a. Di kelas"
            value={val(student.admissionClass || student.currentClass)}
          />
          <RegisterRow label="b. Kelompok" value={val(bio.programGroup)} />
          <RegisterRow label="c. Jurusan" value={val(student.programKeahlian)} boldValue />
          <RegisterRow label="d. Tanggal" value={formatIndoDate(student.admissionDate)} />
        </div>

        {/* D. KETERANGAN ORANG TUA KANDUNG */}
        <div>
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            D. KETERANGAN ORANG TUA KANDUNG
          </h3>
          <RegisterRow no="22" label="Ayah Kandung" value="" noLine />
          <RegisterRow label="a. Nama" value={val(student.fatherName)} />
          <RegisterRow label="b. Agama" value={val(bio.fatherReligion, 'Islam')} />
          <RegisterRow label="c. Kewarganegaraan" value={val(bio.fatherCitizenship, 'WNI')} />
          <RegisterRow label="d. Pendidikan Terakhir" value={val(bio.fatherEducation)} />
          <RegisterRow label="e. Pekerjaan" value={fatherOccupation} />
          <RegisterRow label="f. Penghasilan per bulan" value={val(bio.fatherIncome)} />
          <AddressSubBlock
            label="g. Alamat"
            street={ext.fatherAddress || student.parentAddress}
            rtRw={ext.fatherRtRw || bio.rtRw}
            village={ext.fatherVillage || villageFormatted}
            subdistrict={
              ext.fatherSubdistrict
                ? `Kec. ${String(ext.fatherSubdistrict).replace(/^Kec\.?\s*/i, '')}`
                : subdistrictFormatted
            }
            city={ext.fatherCity || bio.city}
            province={ext.fatherProvince || bio.province}
            postalCode={ext.fatherPostalCode || bio.postalCode}
          />
        </div>
      </div>
      )}

      {/* =====================================================================
          HALAMAN 2: LANJUTAN AYAH (h, i), IBU (23), WALI (F), PERKEMBANGAN (G), SELESAI (H)
          ===================================================================== */}
      {showPage2 && (
      <div className="page-sheet bg-white text-black border border-slate-300 px-10 py-8 shadow-xl font-sans print:border-none print:shadow-none">
        {/* Continuation of 22 Ayah Kandung & 23 Ibu Kandung */}
        <div className="mb-3">
          <RegisterRow label="h. Nomor Telepon/HP" value={val(bio.fatherPhone || student.parentPhone)} />
          <RegisterRow label="i. Keadaan" value={val(bio.fatherStatus)} />

          <RegisterRow no="23" label="Ibu Kandung" value="" noLine />
          <RegisterRow label="a. Nama" value={val(student.motherName)} />
          <RegisterRow label="b. Agama" value={val(bio.motherReligion, 'Islam')} />
          <RegisterRow label="c. Kewarganegaraan" value={val(bio.motherCitizenship, 'WNI')} />
          <RegisterRow label="d. Pendidikan Terakhir" value={val(bio.motherEducation)} />
          <RegisterRow label="e. Pekerjaan" value={val(bio.motherJob)} />
          <RegisterRow label="f. Penghasilan per bulan" value={val(bio.motherIncome)} />
          <AddressSubBlock
            label="g. Alamat"
            street={bio.motherAddress || student.parentAddress}
            rtRw={ext.motherRtRw || bio.rtRw}
            village={ext.motherVillage || villageFormatted}
            subdistrict={
              ext.motherSubdistrict
                ? `Kec. ${String(ext.motherSubdistrict).replace(/^Kec\.?\s*/i, '')}`
                : subdistrictFormatted
            }
            city={ext.motherCity || bio.city}
            province={ext.motherProvince || bio.province}
            postalCode={ext.motherPostalCode || bio.postalCode}
          />
          <RegisterRow label="h. Nomor Telepon/HP" value={val(bio.motherPhone)} />
          <RegisterRow label="i. Keadaan" value={val(bio.motherStatus)} />
        </div>

        {/* F. KETERANGAN TENTANG WALI */}
        <div className="mb-3">
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            F. KETERANGAN TENTANG WALI
          </h3>
          <RegisterRow no="24" label="Wali" value="" noLine />
          <RegisterRow label="a. Nama" value={val(bio.guardianName)} />
          <RegisterRow label="b. Agama" value={val(bio.guardianReligion)} />
          <RegisterRow label="c. Kewarganegaraan" value={val(bio.guardianCitizenship)} />
          <RegisterRow label="d. Pendidikan Terakhir" value={val(bio.guardianEducation)} />
          <RegisterRow label="e. Pekerjaan" value={val(bio.guardianJob)} />
          <RegisterRow label="f. Penghasilan per bulan" value={val(bio.guardianIncome)} />
          <AddressSubBlock
            label="g. Alamat"
            street={bio.guardianAddress}
            rtRw={ext.guardianRtRw}
            village={ext.guardianVillage}
            subdistrict={ext.guardianSubdistrict}
            city={ext.guardianCity}
            province={ext.guardianProvince}
            postalCode={ext.guardianPostalCode}
          />
          <RegisterRow label="h. Nomor Telepon/HP" value={val(bio.guardianPhone)} />
        </div>

        {/* G. KETERANGAN PERKEMBANGAN PESERTA DIDIK + Pas Foto 3x4 Box */}
        <div className="mb-3">
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            G. KETERANGAN PERKEMBANGAN PESERTA DIDIK
          </h3>

          <div className="relative">
            {/* Pas Foto 3x4 (Akhir Pendidikan / Tamat) */}
            <div
              onClick={onClickFotoTamat}
              title={onClickFotoTamat ? 'Klik untuk upload atau ganti Foto Tamat Belajar' : undefined}
              className={`absolute right-0 top-0.5 w-[90px] h-[112px] border border-black bg-white flex items-center justify-center overflow-hidden text-center ${
                onClickFotoTamat ? 'cursor-pointer group hover:border-teal-600 transition print:cursor-default' : ''
              }`}
            >
              {student.photoUrlTamat ? (
                <img
                  src={student.photoUrlTamat}
                  alt={student.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="text-[9.5px] leading-tight text-black">
                  <div>pas foto</div>
                  <div>3 x 4</div>
                </div>
              )}
              {onClickFotoTamat && (
                <div className="no-print absolute inset-x-0 bottom-0 bg-teal-700/85 text-white text-[8px] font-bold py-0.5 opacity-0 group-hover:opacity-100 transition">
                  Upload Foto
                </div>
              )}
            </div>

            <div className="pr-[104px]">
              <RegisterRow no="25" label="Menerima Beasiswa" value="" noLine />
              {[1, 2, 3].map((rowIdx) => (
                <div key={rowIdx} className="flex items-baseline text-[10.5px] leading-[15.5px] text-black">
                  <span className="w-6 shrink-0" />
                  <span className="w-[158px] shrink-0" />
                  <span className="w-3 shrink-0 text-center">:</span>
                  <span className="flex-1 min-h-[15px] border-b border-slate-300 flex items-baseline gap-6">
                    <span>Tahun {val(ext[`scholarship${rowIdx}Year`])}</span>
                    <span>/TK {val(ext[`scholarship${rowIdx}Level`])}</span>
                    <span>dari {val(ext[`scholarship${rowIdx}Source`])}</span>
                  </span>
                </div>
              ))}

              <RegisterRow no="26" label="Meninggalkan Sekolah" value="" noLine />
              <RegisterRow label="a. Tanggal" value={val(formatIndoDate(bio.leaveDate))} />
              <RegisterRow
                label="b. Alasan"
                value={val(
                  bio.leaveReason ||
                    (student.status === 'Mutasi Keluar'
                      ? student.catatanKhusus || 'Mutasi Keluar'
                      : '-')
                )}
              />

              <RegisterRow no="27" label="Akhir Pendidikan" value="" noLine />
              <RegisterRow label="a. Tanggal" value={val(formatIndoDate(bio.graduationDate))} />
              <RegisterRow label="b. Nomor Ijazah" value={val(bio.certificateNumber)} />
            </div>
          </div>
        </div>

        {/* H. KETERANGAN SETELAH SELESAI PENDIDIKAN */}
        <div>
          <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
            H. KETERANGAN SETELAH SELESAI PENDIDIKAN
          </h3>
          <RegisterRow no="28" label="Melanjutkan ke" value={val(bio.continueTo)} />
          <RegisterRow no="29" label="Bekerja" value="" noLine />
          <RegisterRow label="a. Tanggal Mulai bekerja" value={val(formatIndoDate(bio.workStartDate))} />
          <RegisterRow label="b. Nama Perusahaan" value={val(bio.companyName)} />
          <RegisterRow label="c. Penghasilan" value={val(bio.workIncome)} />
          {(bio.hobbyArtSport || bio.hobbyOrgOther) && (
            <div className="mt-2">
              <h3 className="text-[10.5px] font-bold uppercase text-black mb-0.5">
                I. KEGEMARAN / HOBI
              </h3>
              <RegisterRow no="30" label="a. Kesenian / Olahraga" value={val(bio.hobbyArtSport)} />
              <RegisterRow label="b. Organisasi / Lain-lain" value={val(bio.hobbyOrgOther)} />
            </div>
          )}
        </div>
      </div>
      )}

      {/* =====================================================================
          HALAMAN 3 (OPSIONAL): RAPOR NILAI SAAT PILIH "BUKU INDUK LENGKAP (+ RAPOR)"
          ===================================================================== */}
      {showRapor && (
        <div className="page-sheet bg-white text-black border border-slate-300 px-10 py-8 shadow-xl font-sans flex flex-col justify-between print:border-none print:shadow-none">
          <div>
            <div className="text-center border-b-2 border-black pb-2 mb-4">
              <h2 className="text-xs font-bold uppercase">
                REKAPITULASI NILAI HASIL BELAJAR (LAMPIRAN BUKU INDUK)
              </h2>
              <p className="text-[11px] font-bold uppercase">{schoolName}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 text-[10.5px] mb-4 border border-slate-300 p-2.5">
              <div>
                <div>Nama Lengkap : <strong>{student.fullName}</strong></div>
                <div>NIS / NISN : {student.nipd} / {student.nisn}</div>
              </div>
              <div>
                <div>Kelas : <strong>{student.currentClass}</strong></div>
                <div>Jurusan : {student.programKeahlian}</div>
              </div>
            </div>

            <table className="w-full border-collapse border border-black text-[10px]">
              <thead>
                <tr className="bg-slate-100 font-bold text-center">
                  <th className="border border-black p-1.5 w-8">NO</th>
                  <th className="border border-black p-1.5 text-left">MATA PELAJARAN</th>
                  <th className="border border-black p-1.5 w-14">SMT 1</th>
                  <th className="border border-black p-1.5 w-14">SMT 2</th>
                  <th className="border border-black p-1.5 w-14">SMT 3</th>
                  <th className="border border-black p-1.5 w-14">SMT 4</th>
                  <th className="border border-black p-1.5 w-14">SMT 5</th>
                  <th className="border border-black p-1.5 w-14">SMT 6</th>
                </tr>
              </thead>
              <tbody>
                {[
                  'Pendidikan Agama dan Budi Pekerti',
                  'Pendidikan Pancasila',
                  'Bahasa Indonesia',
                  'Matematika',
                  'Sejarah Indonesia',
                  'Bahasa Inggris',
                  `Konsentrasi Keahlian (${student.programKeahlian})`,
                  'Muatan Lokal (Bahasa Jawa)',
                ].map((mapel, mIdx) => (
                  <tr key={mapel}>
                    <td className="border border-black p-1.5 text-center">{mIdx + 1}</td>
                    <td className="border border-black p-1.5">{mapel}</td>
                    <td className="border border-black p-1.5 text-center">-</td>
                    <td className="border border-black p-1.5 text-center">-</td>
                    <td className="border border-black p-1.5 text-center">-</td>
                    <td className="border border-black p-1.5 text-center">-</td>
                    <td className="border border-black p-1.5 text-center">-</td>
                    <td className="border border-black p-1.5 text-center">-</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="text-[10px] text-right pt-6">
            <span>No. Urut Buku Induk: <strong>{noUrut}</strong></span>
          </div>
        </div>
      )}
    </>
  );
};
