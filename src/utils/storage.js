const STORAGE_KEY = 'orbi';

const DEFAULT_DATA = {
  world: [],
  bg: 0,
  me: null,
  quests: [],
  capsules: [],
  vault: [],
};

export function loadUniverseData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_DATA };
    return { ...DEFAULT_DATA, ...JSON.parse(raw) };
  } catch {
    return { ...DEFAULT_DATA };
  }
}

export function saveUniverseData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function todayISO() {
  return new Date().toLocaleDateString('en-CA');
}
