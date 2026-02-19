// Import the functions you need from the SDKs you need
import { initializeApp, getApps, getApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAGacGReP4MkmJ9LnW7DcEj7MV9gEgo6bs",
  authDomain: "smartestimate-pro.firebaseapp.com",
  projectId: "smartestimate-pro",
  storageBucket: "smartestimate-pro.appspot.com",
  messagingSenderId: "472451360753",
  appId: "1:472451360753:web:7513b9903743cf8cc84650",
  measurementId: "G-93N9MDW26W"
};

// Initialize Firebase
const app = !getApps().length ? initializeApp(firebaseConfig) : getApp();

const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };
