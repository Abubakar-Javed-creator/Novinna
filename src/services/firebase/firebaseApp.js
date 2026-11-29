import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getDatabase } from 'firebase/database';
import { firebaseEnvConfig, isFirebaseConfigured } from './firebaseConfig';

let app = null;
let auth = null;
let database = null;
const isConfigured = isFirebaseConfigured();

if (isConfigured) {
  try {
    app = getApps().length === 0 ? initializeApp(firebaseEnvConfig) : getApp();
    auth = getAuth(app);
    database = getDatabase(app);
    console.log('✅ Firebase initialized successfully with cloud configuration.');
  } catch (err) {
    console.error('❌ Failed to initialize Firebase:', err);
  }
} else {
  console.warn(
    '⚠️ Firebase credentials are missing or set to placeholder values. ' +
    'Novinna is operating in Local Development Mode (Synchronized Local Session).'
  );
}

export { app, auth, database, isConfigured };
