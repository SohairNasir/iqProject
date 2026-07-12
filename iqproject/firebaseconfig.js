import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-app.js";
import { 
    getFirestore, 
    collection, 
    doc, 
    setDoc, 
    getDoc, 
    addDoc, 
    updateDoc, 
    query, 
    where, 
    getDocs
} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-firestore.js";import { getAnalytics } from "https://www.gstatic.com/firebasejs/10.8.0/firebase-analytics.js";
  import {createUserWithEmailAndPassword , signInWithEmailAndPassword , signOut , getAuth , onAuthStateChanged} from "https://www.gstatic.com/firebasejs/10.8.0/firebase-auth.js"


const firebaseConfig = {
  apiKey: "AIzaSyDjQviY02TQcPvO_q1jc5E1tYsyi3nf4O4",
  authDomain: "iqproject-7f070.firebaseapp.com",
  projectId: "iqproject-7f070",
  storageBucket: "iqproject-7f070.firebasestorage.app",
  messagingSenderId: "995320831114",
  appId: "1:995320831114:web:813b6144bf0021a2f3e173",
  measurementId: "G-B1Z58W9DHJ"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const analytics = getAnalytics(app);
const auth = getAuth(app)
const db = getFirestore(app);

export { 
    db, 
    collection, 
    doc, 
    setDoc, 
    getDoc, 
    addDoc, 
    updateDoc, 
    query, 
    where, 
    getDocs,
    auth ,
    signOut,
    signInWithEmailAndPassword,
    createUserWithEmailAndPassword,
    onAuthStateChanged
};