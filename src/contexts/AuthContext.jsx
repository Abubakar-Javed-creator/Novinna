import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  getStoredHouseholdSession, 
  saveHouseholdSession, 
  loginHouseholdWithFirebase, 
  logoutHouseholdFromFirebase, 
  verifyAdultPin 
} from '../services/firebase/householdService';
import { isFirebaseConfigured } from '../services/firebase/firebaseConfig';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '../services/firebase/firebaseApp';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const initialSession = getStoredHouseholdSession();
  const [isHouseholdAuthenticated, setIsHouseholdAuthenticated] = useState(
    Boolean(initialSession && initialSession.authenticated)
  );
  const [householdId, setHouseholdId] = useState(initialSession?.householdId || 'novinna-family-01');
  const [householdName, setHouseholdName] = useState(initialSession?.householdName || 'The Novinna Family');
  
  // Adult Elevation State (Persisted in sessionStorage for smooth session UX)
  const [isAdultUnlocked, setIsAdultUnlocked] = useState(() => {
    if (typeof window !== 'undefined') {
      return sessionStorage.getItem('novinna_adult_unlocked') === 'true';
    }
    return false;
  });
  const [adultPinError, setAdultPinError] = useState('');
  const [isFirebaseConnected] = useState(isFirebaseConfigured());

  // Listen to Firebase auth changes if cloud is configured
  useEffect(() => {
    if (isFirebaseConnected && auth) {
      const unsubscribe = onAuthStateChanged(auth, (user) => {
        if (user) {
          setIsHouseholdAuthenticated(true);
          setHouseholdId(user.uid);
        } else {
          setIsHouseholdAuthenticated(false);
          setIsAdultUnlocked(false);
          if (typeof window !== 'undefined') {
            sessionStorage.removeItem('novinna_adult_unlocked');
          }
        }
      });
      return () => unsubscribe();
    }
  }, [isFirebaseConnected]);

  const unlockAdult = async (pin) => {
    const isValid = await verifyAdultPin(householdId, pin);
    if (isValid) {
      setIsAdultUnlocked(true);
      setAdultPinError('');
      if (typeof window !== 'undefined') {
        sessionStorage.setItem('novinna_adult_unlocked', 'true');
      }
      return true;
    } else {
      setAdultPinError('Incorrect PIN. Please ask a household adult.');
      return false;
    }
  };

  const lockAdult = () => {
    setIsAdultUnlocked(false);
    if (typeof window !== 'undefined') {
      sessionStorage.removeItem('novinna_adult_unlocked');
    }
  };

  const loginHousehold = async (email, password) => {
    try {
      const session = await loginHouseholdWithFirebase(email, password);
      setIsHouseholdAuthenticated(true);
      setHouseholdId(session.householdId);
      setHouseholdName(session.householdName);
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  const logoutHousehold = async () => {
    await logoutHouseholdFromFirebase();
    setIsHouseholdAuthenticated(false);
    setIsAdultUnlocked(false);
  };

  return (
    <AuthContext.Provider
      value={{
        isHouseholdAuthenticated,
        householdId,
        householdName,
        isAdultUnlocked,
        adultPinError,
        isFirebaseConnected,
        unlockAdult,
        lockAdult,
        loginHousehold,
        logoutHousehold,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
