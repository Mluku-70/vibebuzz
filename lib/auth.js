import { createHmac, timingSafeEqual } from 'crypto';
import { cookies } from 'next/headers';
import { promises as fs } from 'fs';
import path from 'path';

const SESSION_COOKIE = 'vibebuzz-session';
const SESSION_SECRET = process.env.AUTH_SECRET || 'vibe-buzz-local-demo-secret-change-me';
const DELETED_USERS_FILE = path.join(process.cwd(), 'data', 'deleted-users.json');

export const DEMO_USERS = [
  {
    email: 'reader@vibebuzz.co.ke',
    password: 'VibeBuzz2026!',
    name: 'Vibe Reader',
    role: 'user'
  },
  {
    email: 'admin@vibebuzz.co.ke',
    password: 'AdminBuzz2026!',
    name: 'Vibe Admin',
    role: 'admin'
  }
];

function sign(payload) {
  return createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
}

function encodeSession(session) {
  const payload = Buffer.from(JSON.stringify(session), 'utf8').toString('base64url');
  return payload + '.' + sign(payload);
}

function decodeSession(token) {
  if (!token || typeof token !== 'string') return null;
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;

  const expected = sign(payload);
  const signatureBuffer = Buffer.from(signature);
  const expectedBuffer = Buffer.from(expected);

  if (signatureBuffer.length !== expectedBuffer.length) return null;
  if (!timingSafeEqual(signatureBuffer, expectedBuffer)) return null;

  try {
    return JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
  } catch {
    return null;
  }
}

async function readDeletedUsers() {
  try {
    const raw = await fs.readFile(DELETED_USERS_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function getDeletedUsers() {
  return readDeletedUsers();
}

export async function authenticate(email, password) {
  const normalized = String(email || '').trim().toLowerCase();
  const user = DEMO_USERS.find(candidate => candidate.email === normalized);

  if (!user || user.password !== password) return null;

  const deleted = await readDeletedUsers();
  if (deleted.includes(normalized)) return null;

  return {
    email: user.email,
    name: user.name,
    role: user.role
  };
}

export async function getPublicUsers() {
  const deleted = await readDeletedUsers();
  return DEMO_USERS
    .filter(candidate => !deleted.includes(candidate.email.toLowerCase()))
    .map(({ password, ...user }) => user);
}

export async function deleteUser(email) {
  const normalized = String(email || '').trim().toLowerCase();
  const deleted = await readDeletedUsers();
  if (!deleted.includes(normalized)) {
    deleted.push(normalized);
    const DATA_DIR = path.join(process.cwd(), 'data');
    await fs.mkdir(DATA_DIR, { recursive: true });
    await fs.writeFile(DELETED_USERS_FILE, JSON.stringify(deleted, null, 2), 'utf8');
  }
  return true;
}

export async function getSession() {
  const store = await cookies();
  const session = decodeSession(store.get(SESSION_COOKIE)?.value);
  if (!session) return null;

  const deleted = await readDeletedUsers();
  if (deleted.includes(String(session.email || '').toLowerCase())) return null;

  return session;
}

export async function setSession(session) {
  const store = await cookies();
  store.set(SESSION_COOKIE, encodeSession(session), {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: 60 * 60 * 24 * 30
  });
}

export async function clearSession() {
  const store = await cookies();
  store.set(SESSION_COOKIE, '', {
    httpOnly: true,
    sameSite: 'lax',
    secure: false,
    path: '/',
    maxAge: 0
  });
}
