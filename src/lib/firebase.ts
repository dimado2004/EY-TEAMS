import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import { getStorage } from 'firebase/storage';

const firebaseConfig = {
  apiKey: "AIzaSyAnycnHvsEFSrs-HjeoWQbXwrdrPZrO6wI",
  authDomain: "products-72b3d.firebaseapp.com",
  projectId: "products-72b3d",
  storageBucket: "products-72b3d.firebasestorage.app",
  messagingSenderId: "109088123640",
  appId: "1:109088123640:web:e836cd9a65091c0595290d",
  measurementId: "G-NHLD2B5G5J"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);

export { app, auth, db, storage };