import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import type { GreetingStyle } from '../src/shared/greetings.ts';

export interface GuestRecord {
  id: string;
  token: string;
  name: string;
  greetingStyle: GreetingStyle;
  familyName: string;
  customGreeting: string;
  phone: string;
  isDemo: boolean;
  createdAt: string;
  updatedAt: string;
  firstOpenedAt: string | null;
  lastOpenedAt: string | null;
  openCount: number;
}

export interface AdminAuthRecord {
  passwordHash: string | null;
  salt: string | null;
  claimedAt: string | null;
}

interface StoreData {
  guests: GuestRecord[];
  adminAuth: AdminAuthRecord;
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const STORE_PATH = path.resolve(DATA_DIR, 'wedding-store.json');

const DEFAULT_STORE: StoreData = {
  guests: [],
  adminAuth: {
    passwordHash: null,
    salt: null,
    claimedAt: null,
  },
};

let writeQueue: Promise<void> = Promise.resolve();

async function ensureStoreFile(): Promise<StoreData> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoreData>;
    return {
      guests: Array.isArray(parsed.guests) ? parsed.guests : [],
      adminAuth: parsed.adminAuth ?? { ...DEFAULT_STORE.adminAuth },
    };
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === 'ENOENT') {
      await atomicWrite(DEFAULT_STORE);
      return structuredClone(DEFAULT_STORE);
    }
    throw err;
  }
}

async function atomicWrite(data: StoreData): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempPath = `${STORE_PATH}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(data, null, 2), 'utf-8');
  await fs.rename(tempPath, STORE_PATH);
}

export function generateInviteToken(): string {
  return crypto.randomBytes(18).toString('base64url');
}

export async function readStore(): Promise<StoreData> {
  await writeQueue;
  return ensureStoreFile();
}

export async function mutateStore<T>(fn: (data: StoreData) => T | Promise<T>): Promise<T> {
  let result!: T;
  const task = writeQueue.then(async () => {
    const current = await ensureStoreFile();
    result = await fn(current);
    await atomicWrite(current);
  });
  writeQueue = task.catch(() => {});
  await task;
  return result;
}
