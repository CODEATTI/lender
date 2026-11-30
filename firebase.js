import { getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: "AIzaSyAwE2FvI28yp3jKKwcNiLe5c14KoO5eG5k",
  authDomain: "lendloop-79495.firebaseapp.com",
  projectId: "lendloop-79495",
  storageBucket: "lendloop-79495.firebasestorage.app",
  messagingSenderId: "932697675593",
  appId: "1:932697675593:web:b9942e3f8c5c753c216c98"
};

export const app = getApps().length > 0 ? getApps()[0] : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export const storage = getStorage(app);