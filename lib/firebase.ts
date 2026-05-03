import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth, GoogleAuthProvider } from "firebase/auth";

const firebaseConfig = {
  apiKey: "AIzaSyBk1E5l8uIZNDUXNkMl-4CyRmgrtcJ2KzY",
  authDomain: "neuroriskxai.firebaseapp.com",
  projectId: "neuroriskxai",
  storageBucket: "neuroriskxai.firebasestorage.app",
  messagingSenderId: "324088569854",
  appId: "1:324088569854:web:c94e1f12fcefc9a2c26aaf",
  measurementId: "G-M6ZX5S7VZP"
};

export const hasFirebaseConfig = Object.values(firebaseConfig).every(Boolean);

const app = hasFirebaseConfig
  ? getApps().length
    ? getApp()
    : initializeApp(firebaseConfig)
  : null;

export const auth = app ? getAuth(app) : null;
export const googleProvider = app ? new GoogleAuthProvider() : null;

if (googleProvider) {
  googleProvider.setCustomParameters({ prompt: "select_account" });
}
