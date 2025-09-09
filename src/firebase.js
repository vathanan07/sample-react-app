// src/firebase.js
import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyDLIMBGC09tMWC_6uLt1GEbHIa5ATJKdP8",
  authDomain: "sample-react-app-cfb62.firebaseapp.com",
  projectId: "sample-react-app-cfb62",
  storageBucket: "sample-react-app-cfb62.firebasestorage.app",
  messagingSenderId: "204216965615",
  appId: "1:204216965615:web:417074cf590a07047f7e1a"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
const db = getFirestore(app);

export { db };  // ✅ this makes `db` available as a named export
