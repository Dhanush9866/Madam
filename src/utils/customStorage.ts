import {
  DEFAULT_LETTER,
  DEFAULT_MEMORIES,
  type LetterConfig,
  type MemoryItem,
  type TypingSpeed,
} from '../config/personalize'

const DB_NAME = 'madam-birthday-personalize-v1'
const STORE_NAME = 'assets'
const LEGACY_TEXT_STORAGE_KEYS = [
  'madam-birthday-custom-text-v4',
  'madam-birthday-custom-text-v3',
  'madam-birthday-custom-text-v2',
  'madam-birthday-custom-text-v1',
]
const TEXT_STORAGE_KEY = 'madam-birthday-custom-text-v5'

export interface StoredMediaEntry {
  blob: Blob
  name: string
}

export interface CustomTextState {
  customMemories: Array<{ label: string; note: string }> | null
  customLetter: LetterConfig | null
  typingSpeed: TypingSpeed
  hideCustomizeUI?: boolean
}

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'))
      return
    }
    const req = indexedDB.open(DB_NAME, 1)
    req.onupgradeneeded = () => {
      const db = req.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = () => resolve(req.result)
    req.onerror = () => reject(req.error ?? new Error('Failed to open IndexedDB'))
  })
}

export async function saveMediaAsset(
  key: string,
  file: Blob,
  name: string,
): Promise<void> {
  const db = await openDB()
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).put({ blob: file, name } satisfies StoredMediaEntry, key)
    tx.oncomplete = () => resolve()
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save asset'))
  })
  db.close()
}

export async function loadMediaAsset(key: string): Promise<StoredMediaEntry | null> {
  try {
    const db = await openDB()
    const entry = await new Promise<StoredMediaEntry | null>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly')
      const req = tx.objectStore(STORE_NAME).get(key)
      req.onsuccess = () => resolve((req.result as StoredMediaEntry | undefined) ?? null)
      req.onerror = () => reject(req.error ?? new Error('Failed to read asset'))
    })
    db.close()
    return entry
  } catch {
    return null
  }
}

export async function deleteMediaAsset(key: string): Promise<void> {
  try {
    const db = await openDB()
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite')
      tx.objectStore(STORE_NAME).delete(key)
      tx.oncomplete = () => resolve()
      tx.onerror = () => reject(tx.error ?? new Error('Failed to delete asset'))
    })
    db.close()
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomTextState(): CustomTextState {
  const fallback: CustomTextState = {
    customMemories: null,
    customLetter: null,
    typingSpeed: 'natural',
    hideCustomizeUI: false,
  }

  try {
    const rawV5 = window.localStorage.getItem(TEXT_STORAGE_KEY)
    if (!rawV5) {
      for (const oldKey of LEGACY_TEXT_STORAGE_KEYS) {
        const rawOld = window.localStorage.getItem(oldKey)
        if (!rawOld) continue
        const parsedOld = JSON.parse(rawOld) as {
          customLetter?: LetterConfig | null
          typingSpeed?: TypingSpeed
          hideCustomizeUI?: boolean
        }
        return {
          customMemories: null,
          customLetter: parsedOld.customLetter ?? null,
          typingSpeed:
            parsedOld.typingSpeed === 'gentle' ||
            parsedOld.typingSpeed === 'natural' ||
            parsedOld.typingSpeed === 'brisk'
              ? parsedOld.typingSpeed
              : 'natural',
          hideCustomizeUI: Boolean(parsedOld.hideCustomizeUI),
        }
      }
      return fallback
    }

    const parsed = JSON.parse(rawV5) as Partial<CustomTextState>

    const customMemories =
      Array.isArray(parsed.customMemories) && parsed.customMemories.length > 0
        ? DEFAULT_MEMORIES.map((def, idx) => ({
            label: parsed.customMemories?.[idx]?.label ?? def.label,
            note: parsed.customMemories?.[idx]?.note ?? def.note,
          }))
        : null

    const customLetter =
      parsed.customLetter &&
      Array.isArray(parsed.customLetter.paragraphs) &&
      parsed.customLetter.paragraphs.length > 0 &&
      typeof parsed.customLetter.signature === 'string'
        ? parsed.customLetter
        : null

    const typingSpeed: TypingSpeed =
      parsed.typingSpeed === 'gentle' ||
      parsed.typingSpeed === 'natural' ||
      parsed.typingSpeed === 'brisk'
        ? parsed.typingSpeed
        : 'natural'

    return {
      customMemories,
      customLetter,
      typingSpeed,
      hideCustomizeUI: Boolean(parsed.hideCustomizeUI),
    }
  } catch {
    return fallback
  }
}

export function saveCustomTextState(state: CustomTextState): void {
  try {
    window.localStorage.setItem(TEXT_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // Ignore storage errors
  }
}

export function buildPersonalizeTsSnippet(
  memories: MemoryItem[],
  letter: LetterConfig,
): string {
  const memExport = memories.map((m, i) => ({
    image: `/assets/memory-${i + 1}.jpg`,
    label: m.label,
    note: m.note,
  }))
  return [
    `export const DEFAULT_MEMORIES = ${JSON.stringify(memExport, null, 2)}`,
    '',
    `export const DEFAULT_LETTER = ${JSON.stringify(letter, null, 2)}`,
  ].join('\n')
}

export { DEFAULT_LETTER }
