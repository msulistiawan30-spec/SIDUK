export interface PasswordCredential {
  salt: string;
  hash: string;
}

export interface StoredAuthUser {
  id: number;
  name: string;
  nip: string;
  jabatan: string;
  username: string;
  roleKey: string;
  status: 'Aktif' | 'Nonaktif';
  passwordUpdatedAt?: string;
  updatedAtMs?: number;
  credential?: PasswordCredential;
}

export const RBAC_USERS_STORAGE_KEY = 'buku_induk_rbac_users_v1';

// Salted SHA-256 fallback credential for initial accounts & password resets
export const DEFAULT_RESET_CREDENTIAL: PasswordCredential = {
  salt: 'd526249245361e91a91b426ba90fed91',
  hash: '412752e1e2dae18b985072b043535afa5e83c78796a14d83593262ff2c93c6bb',
};

export const ROLE_LABEL_MAP: Record<string, string> = {
  admin: 'Administrator Sistem',
  operator: 'Operator Sekolah / TU',
  wali_kelas: 'Guru Kelas / Wali Kelas',
  guru: 'Guru Mata Pelajaran',
  kepala_sekolah: 'Kepala Sekolah / Madrasah',
  guru_kejuruan: 'Guru Pembimbing PKL / UKK',
  siswa: 'Peserta Didik / Alumni',
};

export const DEFAULT_AUTH_USERS: StoredAuthUser[] = [
  {
    id: 1,
    name: 'Administrator Sistem',
    nip: '-',
    jabatan: 'Kepala Tata Usaha',
    username: 'admin',
    roleKey: 'admin',
    status: 'Aktif',
    credential: {
      salt: '932fb883a3d4a93f276e2ac2e2bb3bb3',
      hash: '5dbd24224b3774fbcb095660c1ed9b99574c1c07ccca848a476a25f678185293',
    },
  },
  {
    id: 2,
    name: 'M. Eko Haris Sulistiawan,.S.Sos',
    nip: '19790514 200801 1 012',
    jabatan: 'Kepala Urusan Tata Usaha',
    username: 'haris.tu',
    roleKey: 'operator',
    status: 'Aktif',
    credential: {
      salt: 'bfb6544888ad233f34f769df61b49d99',
      hash: '24d472ec0736c12d99fd05b6b377ec4ca9bba767c0d0119a6da23ea9463e6bd4',
    },
  },
  {
    id: 3,
    name: 'Dr. Molyono,.M.Pd',
    nip: '19680312 199412 1 002',
    jabatan: 'Kepala Sekolah',
    username: 'molyono.ks',
    roleKey: 'kepala_sekolah',
    status: 'Aktif',
    credential: {
      salt: '4c5d27214ac63198df1ca8e3a5dedd9f',
      hash: 'afeff1ee77c3ec2172e0f65e45b53ee60e78f01da779cc75896ef22670bd4a2b',
    },
  },
  {
    id: 4,
    name: 'Siti Rohmah, S.Pd',
    nip: '19840215 201001 2 021',
    jabatan: 'Wali Kelas X TKJ 1',
    username: 'siti.walikelas',
    roleKey: 'wali_kelas',
    status: 'Aktif',
    credential: {
      salt: '72ea168091dbf94ec99b86cf35213379',
      hash: '6c9878862195e212f4c2a85a0f7ed1759194b079044da668f64c17895423e143',
    },
  },
  {
    id: 5,
    name: 'Budi Santoso, S.Kom',
    nip: '19900418 201502 1 005',
    jabatan: 'Guru Pemrograman Kejuruan & Pembimbing PKL',
    username: 'budi.kejuruan',
    roleKey: 'guru_kejuruan',
    status: 'Aktif',
    credential: {
      salt: '07a92f84cc99e8d7c9f9fc12f9c67548',
      hash: 'b76193d9482916cc369c9545e8c63039fd0df5ee7dd99bab234aae2b58aa4069',
    },
  },
];

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

function generateSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return bytesToHex(bytes);
}

async function sha256Hex(input: string): Promise<string> {
  const encoded = new TextEncoder().encode(input);
  const digest = await crypto.subtle.digest('SHA-256', encoded);
  return bytesToHex(new Uint8Array(digest));
}

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function createPasswordCredential(password: string): Promise<PasswordCredential> {
  const salt = generateSalt();
  const hash = await sha256Hex(`${salt}:${password}`);
  return { salt, hash };
}

export async function verifyPasswordCredential(
  password: string,
  credential: PasswordCredential
): Promise<boolean> {
  const candidateHash = await sha256Hex(`${credential.salt}:${password}`);
  return constantTimeEqual(candidateHash, credential.hash);
}

export function loadStoredAuthUsers(): StoredAuthUser[] {
  try {
    const raw = localStorage.getItem(RBAC_USERS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed.map((u: StoredAuthUser) => {
          if (u.credential?.salt && u.credential?.hash) return u;
          const seeded = DEFAULT_AUTH_USERS.find(
            (d) => d.username.toLowerCase() === String(u.username || '').toLowerCase()
          );
          return {
            ...u,
            credential: seeded?.credential || DEFAULT_RESET_CREDENTIAL,
          };
        });
      }
    }
  } catch {
    // Fallback to default users when storage is unavailable or corrupted
  }
  return DEFAULT_AUTH_USERS;
}

export function saveStoredAuthUsers(users: StoredAuthUser[]): boolean {
  try {
    localStorage.setItem(RBAC_USERS_STORAGE_KEY, JSON.stringify(users));
    return true;
  } catch {
    return false;
  }
}

export type AuthResult =
  | {
      ok: true;
      user: StoredAuthUser;
      roleLabel: string;
    }
  | {
      ok: false;
      field: 'username' | 'password' | 'both' | 'role';
      message: string;
    };

export async function authenticateUser(
  identifierInput: string,
  passwordInput: string
): Promise<AuthResult> {
  const identifier = identifierInput.trim();
  const normalizedIdentifier = identifier.toLowerCase();
  const compactIdentifier = normalizedIdentifier.replace(/\s+/g, '');

  if (!identifier || !passwordInput) {
    return {
      ok: false,
      field: 'both',
      message: 'Harap masukkan nama pengguna (username/NIP) dan kata sandi terlebih dahulu.',
    };
  }

  const users = loadStoredAuthUsers();
  const matchedUser = users.find((u) => {
    const uname = String(u.username || '').trim().toLowerCase();
    const nip = String(u.nip || '').trim().toLowerCase();
    const compactNip = nip.replace(/\s+/g, '');
    return (
      uname === normalizedIdentifier ||
      (nip && nip !== '-' && (nip === normalizedIdentifier || compactNip === compactIdentifier))
    );
  });

  if (!matchedUser) {
    return {
      ok: false,
      field: 'username',
      message:
        'Akun tidak ditemukan. Pastikan username atau NIP yang Anda masukkan sudah terdaftar.',
    };
  }

  if (matchedUser.status !== 'Aktif') {
    return {
      ok: false,
      field: 'username',
      message:
        'Akun Anda sedang dinonaktifkan. Silakan hubungi Administrator untuk mengaktifkan akses kembali.',
    };
  }

  const credential = matchedUser.credential;
  if (!credential?.salt || !credential?.hash) {
    return {
      ok: false,
      field: 'password',
      message:
        'Kredensial akun belum valid. Silakan hubungi Administrator untuk reset kata sandi.',
    };
  }

  const isPasswordValid = await verifyPasswordCredential(passwordInput, credential);
  if (!isPasswordValid) {
    return {
      ok: false,
      field: 'password',
      message:
        'Kata sandi yang Anda masukkan salah. Silakan periksa kembali atau hubungi Administrator untuk reset kata sandi.',
    };
  }

  const roleLabel =
    ROLE_LABEL_MAP[matchedUser.roleKey] || matchedUser.jabatan || '';
  if (!roleLabel) {
    return {
      ok: false,
      field: 'role',
      message:
        'Hak akses akun Anda belum dikonfigurasi. Silakan hubungi Administrator sistem.',
    };
  }

  return {
    ok: true,
    user: matchedUser,
    roleLabel,
  };
}

export const SECURITY_CREDENTIAL_STORAGE_KEY = 'siduk_danger_zone_security_credential_v1';

export function loadSecurityCredential(): PasswordCredential | null {
  try {
    const raw = localStorage.getItem(SECURITY_CREDENTIAL_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PasswordCredential>;
    if (typeof parsed.salt === 'string' && typeof parsed.hash === 'string' && parsed.salt && parsed.hash) {
      return { salt: parsed.salt, hash: parsed.hash };
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function saveSecurityCredential(credential: PasswordCredential): void {
  localStorage.setItem(SECURITY_CREDENTIAL_STORAGE_KEY, JSON.stringify(credential));
}

