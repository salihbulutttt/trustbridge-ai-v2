import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// NOTE: In a real production app, these values would come from process.env
// For this generated code to "run" without crashing immediately, we provide a placeholder config.
// You MUST replace these with your actual Firebase project configuration.
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "AIzaSyDummyKey",
  authDomain: "trustbridge-demo.firebaseapp.com",
  projectId: "trustbridge-demo",
  storageBucket: "trustbridge-demo.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:dummy"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
export const db = getFirestore(app);