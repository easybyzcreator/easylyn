import { initializeApp } from "firebase/app";
import { getAnalytics } from "firebase/analytics";
import { getFirestore } from "firebase/firestore";

const firebaseConfig = {
  apiKey: "AIzaSyAYUoodtmmzGClzkigjO6hn6oW5lxKLH70",
  authDomain: "app-easylyn.firebaseapp.com",
  projectId: "app-easylyn",
  storageBucket: "app-easylyn.firebasestorage.app",
  messagingSenderId: "433870619333",
  appId: "1:433870619333:web:c471eff18bf78ad580e6ac",
  measurementId: "G-CSV3N1YG2T"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Analytics gracefully (will not crash if blocked in iframe)
let analytics = null;
try {
  analytics = getAnalytics(app);
} catch (err) {
  console.warn("Firebase Analytics could not be initialized (likely running inside an iframe):", err);
}

// Initialize Firestore
export const db = getFirestore(app);

export { app, analytics };
