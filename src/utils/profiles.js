const PROFILES_KEY = 'orbi_universe_profiles_v1';
const ACTIVE_PROFILE_KEY = 'orbi_universe_active_v1';

export function createDefaultProgress() {
  return {
    stars: 0,
    discoveredFacts: [],
    stickers: [],
    aiLabCompleted: false,
    aiLabRound1Score: null,
    aiLabRound2Score: null,
    worldItems: [],
    worldBg: 0,
    futureMe: null,
    quests: [],
    capsules: [],
    vault: [],
  };
}

export function loadProfiles() {
  try {
    const raw = localStorage.getItem(PROFILES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.map((p) => ({
          ...p,
          progress: { ...createDefaultProgress(), ...(p.progress || {}) },
        }))
      : [];
  } catch {
    return [];
  }
}

export function saveProfiles(profiles) {
  try {
    localStorage.setItem(PROFILES_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveProfileId() {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY) || null;
  } catch {
    return null;
  }
}

export function saveActiveProfileId(id) {
  try {
    if (id) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, id);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch {
    // Ignore
  }
}

export function createProfile(name, pin) {
  return {
    id: `student_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name: name.trim(),
    pin: pin.trim(),
    progress: createDefaultProgress(),
  };
}

export function todayISO() {
  return new Date().toLocaleDateString('en-CA');
}
