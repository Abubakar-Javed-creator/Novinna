import { 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged 
} from 'firebase/auth';
import { ref, get, set, update } from 'firebase/database';
import { auth, database, isConfigured } from './firebaseApp';

const LOCAL_HOUSEHOLD_STORAGE_KEY = 'novinna_household_session';
const DEFAULT_HOUSEHOLD = {
  householdId: 'novinna-family-01',
  householdName: 'The Novinna Family',
  adultPin: '1234',
  authenticated: true,
};

export const getStoredHouseholdSession = () => {
  if (typeof window === 'undefined') return DEFAULT_HOUSEHOLD;
  const raw = localStorage.getItem(LOCAL_HOUSEHOLD_STORAGE_KEY);
  if (raw) {
    try {
      return JSON.parse(raw);
    } catch (e) {
      return DEFAULT_HOUSEHOLD;
    }
  }
  return DEFAULT_HOUSEHOLD;
};

export const saveHouseholdSession = (data) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_HOUSEHOLD_STORAGE_KEY, JSON.stringify(data));
  }
};

export const loginHouseholdWithFirebase = async (email, password) => {
  if (isConfigured && auth) {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const uid = userCredential.user.uid;
    // Load household settings from RTDB
    let householdName = 'The Novinna Family';
    let adultPin = '1234';

    if (database) {
      const snap = await get(ref(database, `households/${uid}/settings`));
      if (snap.exists()) {
        const val = snap.val();
        householdName = val.householdName || householdName;
        adultPin = val.adultPin || adultPin;
      }
    }

    const session = {
      householdId: uid,
      householdName,
      adultPin,
      authenticated: true,
      email,
    };
    saveHouseholdSession(session);
    return session;
  } else {
    // Local development mode fallback
    const session = {
      ...DEFAULT_HOUSEHOLD,
      email: email || 'household@novinna.family',
      authenticated: true,
    };
    saveHouseholdSession(session);
    return session;
  }
};

export const logoutHouseholdFromFirebase = async () => {
  if (isConfigured && auth) {
    await signOut(auth);
  }
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LOCAL_HOUSEHOLD_STORAGE_KEY);
    sessionStorage.removeItem('novinna_adult_unlocked');
  }
};

export const verifyAdultPin = async (householdId, inputPin) => {
  // If cloud database is configured, load current adultPin from DB
  if (isConfigured && database && householdId) {
    const snap = await get(ref(database, `households/${householdId}/settings/adultPin`));
    if (snap.exists()) {
      return String(snap.val()) === String(inputPin);
    }
  }
  // Otherwise check local session
  const session = getStoredHouseholdSession();
  return String(session.adultPin || '1234') === String(inputPin);
};

export const syncProfileToDatabase = async (householdId, profile) => {
  if (isConfigured && database && householdId) {
    const profileRef = ref(database, `households/${householdId}/profiles/${profile.id}`);
    await set(profileRef, profile);
  }
};
