import { IslandId } from '../data/islands.ts';

const TEXT_KEY = 'orbi_universe_v2';
const IDB_NAME = 'orbi_universe_photos_db';
const IDB_STORE = 'photos';

export interface WorldItem {
  id: string;
  text: string;
  photoId?: string;
}

export interface FutureMeProfile {
  name: string;
  role: string;
  skill: string;
  goal: string;
  strength: string;
}

export interface QuestItem {
  id: string;
  title: string;
  done: boolean;
}

export interface CapsuleItem {
  id: string;
  letter: string;
  openDate: string;
}

export interface VaultItem {
  id: string;
  text: string;
  date: string;
  photoId?: string;
}

export interface UniverseData {
  worldItems: WorldItem[];
  worldBg: number;
  futureMe: FutureMeProfile | null;
  quests: QuestItem[];
  capsules: CapsuleItem[];
  vault: VaultItem[];
  collectedFacts: string[];
  wardrobe: string; // 'classic' | 'gold-cap' | 'cyber-hoodie'
  trainOrbiDone: boolean;
  quizStreak: number;
  lastQuizDate: string;
}

export function createDefaultData(): UniverseData {
  return {
    worldItems: [],
    worldBg: 0,
    futureMe: null,
    quests: [],
    capsules: [],
    vault: [],
    collectedFacts: [],
    wardrobe: 'classic',
    trainOrbiDone: false,
    quizStreak: 0,
    lastQuizDate: '',
  };
}

export function loadUniverseData(): UniverseData {
  try {
    const raw = localStorage.getItem(TEXT_KEY);
    if (!raw) return createDefaultData();
    return { ...createDefaultData(), ...JSON.parse(raw) };
  } catch {
    return createDefaultData();
  }
}

export function saveUniverseData(data: UniverseData): boolean {
  try {
    localStorage.setItem(TEXT_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

function openPhotoDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB unavailable'));
      return;
    }
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function savePhotoToIDB(id: string, dataUrl: string): Promise<boolean> {
  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(dataUrl, id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return true;
  } catch {
    return false;
  }
}

export async function loadAllPhotosFromIDB(): Promise<Record<string, string>> {
  try {
    const db = await openPhotoDB();
    return await new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const result: Record<string, string> = {};
      const req = store.openCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (cursor) {
          result[String(cursor.key)] = String(cursor.value);
          cursor.continue();
        } else {
          resolve(result);
        }
      };
      req.onerror = () => resolve({});
    });
  } catch {
    return {};
  }
}

export async function deletePhotoFromIDB(id: string): Promise<void> {
  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).delete(id);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

export async function clearAllDeviceData(): Promise<void> {
  try {
    localStorage.removeItem(TEXT_KEY);
  } catch {
    // Ignore
  }
  try {
    const db = await openPhotoDB();
    await new Promise<void>((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).clear();
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {
    // Ignore
  }
}

export function resizePhotoFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      const scale = Math.min(1, 600 / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height);
      URL.revokeObjectURL(url);
      resolve(canvas.toDataURL('image/jpeg', 0.72));
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not read photo'));
    };
    img.src = url;
  });
}

export function todayISO(): string {
  return new Date().toLocaleDateString('en-CA');
}

export function getIslandProgressMap(data: UniverseData): Record<IslandId, boolean> {
  return {
    world: data.worldItems.length > 0,
    future: Boolean(data.futureMe),
    quests: data.quests.some((q) => q.done),
    capsule: data.capsules.length > 0,
    vault: data.vault.length > 0,
    orbi: data.trainOrbiDone,
  };
}
