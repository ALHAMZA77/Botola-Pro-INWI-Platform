export interface LocalAccount {
  id: string;
  displayName: string;
  username: string;
  email: string;
  passwordHash: string;
  favoriteClubCode: string;
  createdAt: string;
}

export type PublicAccount = Omit<LocalAccount, 'passwordHash'>;

const ACCOUNTS_KEY = 'botola_local_accounts_v1';
const SESSION_KEY = 'botola_local_session_v1';
export const ACCOUNT_CHANGED_EVENT = 'botola:account-changed';

async function hashPassword(password: string, salt: string): Promise<string> {
  const input = `botola:${salt}:${password}`;
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const encoded = new TextEncoder().encode(input);
    const buffer = await crypto.subtle.digest('SHA-256', encoded);
    return Array.from(new Uint8Array(buffer))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback deterministic hash for non-secure contexts
  let h = 5381;
  for (let i = 0; i < input.length; i++) {
    h = (h * 33) ^ input.charCodeAt(i);
  }
  return (h >>> 0).toString(16);
}

function loadAccounts(): LocalAccount[] {
  try {
    const raw = window.localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as LocalAccount[]) : [];
  } catch {
    return [];
  }
}

function saveAccounts(accounts: LocalAccount[]): void {
  try {
    window.localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(accounts));
  } catch {
    // ignore storage quota errors
  }
}

function notifyAccountChanged(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new Event(ACCOUNT_CHANGED_EVENT));
  }
}

function toPublic(account: LocalAccount): PublicAccount {
  const { passwordHash: _omit, ...rest } = account;
  return rest;
}

export function getCurrentAccount(): PublicAccount | null {
  try {
    const sessionId = window.localStorage.getItem(SESSION_KEY);
    if (!sessionId) return null;
    const found = loadAccounts().find((a) => a.id === sessionId);
    return found ? toPublic(found) : null;
  } catch {
    return null;
  }
}

export async function registerLocalAccount(input: {
  displayName: string;
  username: string;
  email: string;
  password: string;
  favoriteClubCode: string;
}): Promise<{ ok: true; account: PublicAccount } | { ok: false; error: string }> {
  const displayName = input.displayName.trim();
  const username = input.username.trim().toLowerCase().replace(/[^a-z0-9_.-]/g, '');
  const email = input.email.trim().toLowerCase();
  const password = input.password;

  if (displayName.length < 2) {
    return { ok: false, error: 'Please enter a display name (at least 2 characters).' };
  }
  if (username.length < 3) {
    return { ok: false, error: 'Username must be at least 3 letters or numbers.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }

  const accounts = loadAccounts();
  if (accounts.some((a) => a.email === email)) {
    return { ok: false, error: 'An account with this email already exists in this browser.' };
  }
  if (accounts.some((a) => a.username === username)) {
    return { ok: false, error: 'This username is already taken in this browser.' };
  }

  const id = `acc_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const passwordHash = await hashPassword(password, email);

  const created: LocalAccount = {
    id,
    displayName,
    username,
    email,
    passwordHash,
    favoriteClubCode: input.favoriteClubCode || 'WAC',
    createdAt: new Date().toISOString(),
  };

  saveAccounts([...accounts, created]);
  try {
    window.localStorage.setItem(SESSION_KEY, created.id);
  } catch {
    // ignore storage errors
  }
  notifyAccountChanged();
  return { ok: true, account: toPublic(created) };
}

export async function signInLocalAccount(input: {
  identifier: string;
  password: string;
}): Promise<{ ok: true; account: PublicAccount } | { ok: false; error: string }> {
  const idClean = input.identifier.trim().toLowerCase();
  if (!idClean || !input.password) {
    return { ok: false, error: 'Please enter your email/username and password.' };
  }

  const accounts = loadAccounts();
  const found = accounts.find((a) => a.email === idClean || a.username === idClean);
  if (!found) {
    return { ok: false, error: 'No matching account found on this device.' };
  }

  const candidateHash = await hashPassword(input.password, found.email);
  if (candidateHash !== found.passwordHash) {
    return { ok: false, error: 'Incorrect password. Please try again.' };
  }

  try {
    window.localStorage.setItem(SESSION_KEY, found.id);
  } catch {
    // ignore storage errors
  }
  notifyAccountChanged();
  return { ok: true, account: toPublic(found) };
}

export function updateLocalAccountProfile(patch: {
  displayName: string;
  favoriteClubCode: string;
}): PublicAccount | null {
  const current = getCurrentAccount();
  if (!current) return null;

  const accounts = loadAccounts();
  const idx = accounts.findIndex((a) => a.id === current.id);
  if (idx === -1) return null;

  const updated: LocalAccount = {
    ...accounts[idx],
    displayName: patch.displayName.trim() || accounts[idx].displayName,
    favoriteClubCode: patch.favoriteClubCode || accounts[idx].favoriteClubCode,
  };
  accounts[idx] = updated;
  saveAccounts(accounts);
  notifyAccountChanged();
  return toPublic(updated);
}

export function signOutLocalAccount(): void {
  try {
    window.localStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
  notifyAccountChanged();
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'BP';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}
