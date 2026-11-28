import { initializeApp } from "firebase/app";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAwE2FvI28yp3jKKwcNiLe5c14KoO5eG5k",
  authDomain: "lendloop-79495.firebaseapp.com",
  projectId: "lendloop-79495",
  storageBucket: "lendloop-79495.firebasestorage.app",
  messagingSenderId: "932697675593",
  appId: "1:932697675593:web:b9942e3f8c5c753c216c98"
};

const app = initializeApp(firebaseConfig);

export const db = getFirestore(app);