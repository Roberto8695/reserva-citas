// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
// For Firebase JS SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: "AIzaSyAps7WRRxe5T5Gy-b3DptysbmlFpiCKb1Y",
  authDomain: "reservacitas-4df53.firebaseapp.com",
  projectId: "reservacitas-4df53",
  storageBucket: "reservacitas-4df53.firebasestorage.app",
  messagingSenderId: "524493420659",
  appId: "1:524493420659:web:48d10c7adcd26e9f211206",
  measurementId: "G-FHZJJSRJHK"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Auth
export const auth = getAuth(app);

// Initialize Firestore
export const db = getFirestore(app);

export default app;