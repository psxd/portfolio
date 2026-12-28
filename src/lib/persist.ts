import type { Content } from './types';

const DRAFT_KEY = 'orbit-portfolio:draft:v1';
const SETTINGS_KEY = 'orbit-portfolio:publish-settings:v1';

export interface StoredDraft {
  baseHash: string;
  savedAt: number;
  content: Content;
}

export interface PublishSettings {
  target: string;
  path: string;
}

export const DEFAULT_PUBLISH_SETTINGS: PublishSettings = {
  target: '/Users/pradosh/Documents/GitHub/portfolio',
  path: 'src/data/content.json',
};

/** Small deterministic hash for draft/revision comparisons. */
export function hashContent(content: unknown): string {
  const input = JSON.stringify(content);
  let hash = 5381;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 33) ^ input.charCodeAt(i);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

function readJson<T>(storage: Storage, key: string): T | null {
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

export function loadDraft(): StoredDraft | null {
  if (typeof window === 'undefined') return null;
  const draft = readJson<StoredDraft>(window.localStorage, DRAFT_KEY);
  if (!draft || typeof draft !== 'object' || !draft.content) return null;
  return draft;
}

export function saveDraft(draft: StoredDraft): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Storage can be unavailable in private mode. The studio still works in memory.
  }
}

export function clearDraft(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(DRAFT_KEY);
  } catch {
    // ignore
  }
}

export function loadPublishSettings(): PublishSettings {
  if (typeof window === 'undefined') return { ...DEFAULT_PUBLISH_SETTINGS };
  const saved = readJson<Partial<PublishSettings>>(window.localStorage, SETTINGS_KEY);
  return {
    target: saved?.target || DEFAULT_PUBLISH_SETTINGS.target,
    path: saved?.path || DEFAULT_PUBLISH_SETTINGS.path,
  };
}

export function savePublishSettings(settings: PublishSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // ignore
  }
}
