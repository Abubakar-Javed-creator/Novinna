// Firebase Configuration & Initialization
// Detects whether valid Firebase environment variables are configured.
// Provides real Firebase SDK instances when configured, or transparent local development bridge.

export const firebaseEnvConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  databaseURL: import.meta.env.VITE_FIREBASE_DATABASE_URL,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

// Check if credentials are present and non-empty (and not placeholder text)
export const isFirebaseConfigured = () => {
  return Boolean(
    firebaseEnvConfig.apiKey &&
    firebaseEnvConfig.apiKey !== 'your_firebase_api_key_here' &&
    firebaseEnvConfig.projectId &&
    firebaseEnvConfig.projectId !== 'your_project_id' &&
    firebaseEnvConfig.databaseURL &&
    firebaseEnvConfig.databaseURL !== 'https://your_project_id-default-rtdb.firebaseio.com'
  );
};
