import { initializeApp } from "firebase/app";
import { 
  getAuth, 
  signInAnonymously, 
  GoogleAuthProvider,
  signInWithPopup,
  signOut as firebaseSignOut,
  onAuthStateChanged
} from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

const googleProvider = new GoogleAuthProvider();

export async function loginWithGoogle() {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    return result.user;
  } catch (error) {
    console.error("Google login error:", error);
    return null;
  }
}

export async function login() {
  try {
    const user = await signInAnonymously(auth);
    return user.user.uid;
  } catch (error) {
    console.error("Firebase login error:", error);
    return null;
  }
}

export async function logout() {
  try {
    await firebaseSignOut(auth);
    return true;
  } catch (error) {
    console.error("Logout error:", error);
    return false;
  }
}

export function onAuthChange(callback) {
  return onAuthStateChanged(auth, callback);
}
