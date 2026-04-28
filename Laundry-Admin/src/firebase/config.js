import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyCPvYIAUkF5VGhD_FERpp_j-PnGoIB4vgE",
  authDomain: "laundryshop-bec6e.firebaseapp.com",
  projectId: "laundryshop-bec6e",
  storageBucket: "laundryshop-bec6e.firebasestorage.app",
  messagingSenderId: "1001161935574",
  appId: "1:1001161935574:web:2a8acffd303ab375b45777"
};

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);