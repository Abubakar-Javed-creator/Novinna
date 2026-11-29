// LocalStorage persistence for NEON RUSH: THE LAST LIGHT

const STORAGE_KEY = 'neon_rush_save_v1';

export const DEFAULT_SAVE = {
  highScore: 0,
  bestDistance: 0,
  totalDistance: 0,
  totalOrbs: 0,
  totalCrystals: 0,
  selectedCharacterId: 'volt',
  unlockedCharacterIds: ['volt'],
  selectedEnvironmentId: 'neon-city',
  completedMissionIds: [],
  claimedMissionIds: [],
  settings: {
    soundEnabled: true,
    soundVolume: 0.8,
    musicEnabled: true,
    musicVolume: 0.5,
    onScreenControls: false, // touch controls on screen
  },
};

export const loadGameData = () => {
  if (typeof window === 'undefined') return DEFAULT_SAVE;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_SAVE;
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_SAVE,
      ...parsed,
      settings: {
        ...DEFAULT_SAVE.settings,
        ...(parsed.settings || {}),
      },
    };
  } catch (err) {
    console.warn('Error reading Neon Rush save data:', err);
    return DEFAULT_SAVE;
  }
};

export const saveGameData = (data) => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (err) {
    console.warn('Error saving Neon Rush save data:', err);
  }
};

export const resetGameData = () => {
  if (typeof window === 'undefined') return DEFAULT_SAVE;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (err) {
    console.warn('Error resetting Neon Rush save data:', err);
  }
  return DEFAULT_SAVE;
};
