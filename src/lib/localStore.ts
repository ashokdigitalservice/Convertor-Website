import type { ToolCategory } from '../types';

export interface LocalDraft {
  id: string;
  toolId: string;
  title: string;
  category: ToolCategory;
  payload: Record<string, unknown>;
  updatedAt: string;
}

export interface LocalShopProfile {
  shopName: string;
  phone: string;
  address: string;
  gstin: string;
}

export interface LocalActivityItem {
  id: string;
  toolId: string;
  toolName: string;
  category: ToolCategory;
  summary: string;
  createdAt: string;
}

export interface LocalInquiry {
  id: string;
  name: string;
  shopName: string;
  phone: string;
  city: string;
  packageType: string;
  message: string;
  createdAt: string;
}

const DRAFTS_KEY = 'justmitra_drafts_v1';
const SHOP_KEY = 'justmitra_shop_v1';
const ACTIVITY_KEY = 'justmitra_activity_v1';
const INQUIRIES_KEY = 'justmitra_inquiries_v1';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key: string, val: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(val));
  } catch {
    // ignore storage quota errors
  }
}

export function getLocalDrafts(): LocalDraft[] {
  return readJson<LocalDraft[]>(DRAFTS_KEY, []);
}

export function saveLocalDraft(params: {
  existingDocId?: string;
  toolId: string;
  title: string;
  category: ToolCategory;
  payload: Record<string, unknown>;
}): string {
  const list = getLocalDrafts();
  const now = new Date().toISOString();
  if (params.existingDocId) {
    const updated = list.map((d) =>
      d.id === params.existingDocId
        ? { ...d, title: params.title, payload: params.payload, updatedAt: now }
        : d
    );
    writeJson(DRAFTS_KEY, updated);
    return params.existingDocId;
  }
  const id = `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
  writeJson(DRAFTS_KEY, [
    { id, toolId: params.toolId, title: params.title, category: params.category, payload: params.payload, updatedAt: now },
    ...list,
  ].slice(0, 50));
  return id;
}

export function deleteLocalDraft(id: string): void {
  writeJson(DRAFTS_KEY, getLocalDrafts().filter((d) => d.id !== id));
}

export function getLocalShopProfile(): LocalShopProfile {
  return readJson<LocalShopProfile>(SHOP_KEY, {
    shopName: '',
    phone: '',
    address: '',
    gstin: '',
  });
}

export function saveLocalShopProfile(profile: LocalShopProfile): void {
  writeJson(SHOP_KEY, profile);
}

export function getLocalActivity(): LocalActivityItem[] {
  return readJson<LocalActivityItem[]>(ACTIVITY_KEY, []);
}

export function addLocalActivity(item: Omit<LocalActivityItem, 'id' | 'createdAt'>): void {
  const list = getLocalActivity();
  writeJson(
    ACTIVITY_KEY,
    [{ ...item, id: `act-${Date.now()}`, createdAt: new Date().toISOString() }, ...list].slice(0, 40)
  );
}

export function getLocalInquiries(): LocalInquiry[] {
  return readJson<LocalInquiry[]>(INQUIRIES_KEY, []);
}

export function saveLocalInquiry(inq: Omit<LocalInquiry, 'id' | 'createdAt'>): LocalInquiry {
  const list = getLocalInquiries();
  const item: LocalInquiry = { ...inq, id: `inq-${Date.now()}`, createdAt: new Date().toISOString() };
  writeJson(INQUIRIES_KEY, [item, ...list].slice(0, 20));
  return item;
}

export function clearLocalWorkspace(): void {
  try {
    localStorage.removeItem(DRAFTS_KEY);
    localStorage.removeItem(SHOP_KEY);
    localStorage.removeItem(ACTIVITY_KEY);
    localStorage.removeItem(INQUIRIES_KEY);
  } catch {
    // ignore storage errors
  }
}

