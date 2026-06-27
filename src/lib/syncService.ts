import { db } from "./firebase";
import { 
  doc, 
  getDoc, 
  setDoc, 
  deleteDoc, 
  collection, 
  getDocs 
} from "firebase/firestore";

// Helper to determine if we should sync to Firebase
const isFirebaseEnabled = () => !!db;

export const syncService = {
  // --- SETTINGS SYNC ---
  async getSettings(): Promise<any> {
    try {
      if (isFirebaseEnabled()) {
        const docRef = doc(db, "settings", "config");
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          return docSnap.data();
        }
      }
    } catch (err) {
      console.warn("Error reading settings from Firestore:", err);
    }

    // Fallback to local server API
    try {
      const res = await fetch("/api/settings");
      if (res.ok) {
        const data = await res.json();
        // Upload to Firestore if enabled
        if (isFirebaseEnabled() && data && data.clinicName) {
          await setDoc(doc(db, "settings", "config"), data);
        }
        return data;
      }
    } catch (err) {
      console.error("Error reading settings from API:", err);
    }
    return null;
  },

  async saveSettings(settings: any): Promise<any> {
    // 1. Save to local server
    try {
      await fetch("/api/settings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
    } catch (err) {
      console.error("Error saving settings to local server:", err);
    }

    // 2. Sync to Firebase
    try {
      if (isFirebaseEnabled()) {
        await setDoc(doc(db, "settings", "config"), settings);
      }
    } catch (err) {
      console.warn("Error saving settings to Firestore:", err);
    }
    return settings;
  },

  // --- PATIENTS SYNC ---
  async getPatients(): Promise<any[]> {
    try {
      if (isFirebaseEnabled()) {
        const querySnapshot = await getDocs(collection(db, "patients"));
        const list: any[] = [];
        querySnapshot.forEach((d) => {
          list.push(d.data());
        });
        if (list.length > 0) {
          return list;
        }
      }
    } catch (err) {
      console.warn("Error reading patients from Firestore:", err);
    }

    // Fallback to local server API
    try {
      const res = await fetch("/api/patients");
      if (res.ok) {
        const data = await res.json();
        // Sync to Firestore if empty there
        if (isFirebaseEnabled() && Array.isArray(data)) {
          for (const item of data) {
            await setDoc(doc(db, "patients", item.id), item);
          }
        }
        return data;
      }
    } catch (err) {
      console.error("Error reading patients from API:", err);
    }
    return [];
  },

  async savePatient(patient: any): Promise<any> {
    try {
      if (isFirebaseEnabled()) {
        await setDoc(doc(db, "patients", patient.id), patient);
      }
    } catch (err) {
      console.warn("Error saving patient to Firestore:", err);
    }
    return patient;
  },

  async deletePatient(id: string): Promise<void> {
    try {
      if (isFirebaseEnabled()) {
        await deleteDoc(doc(db, "patients", id));
      }
    } catch (err) {
      console.warn("Error deleting patient from Firestore:", err);
    }
  },

  // --- SESSIONS SYNC ---
  async getSessions(): Promise<any[]> {
    try {
      if (isFirebaseEnabled()) {
        const querySnapshot = await getDocs(collection(db, "sessions"));
        const list: any[] = [];
        querySnapshot.forEach((d) => {
          list.push(d.data());
        });
        if (list.length > 0) {
          return list;
        }
      }
    } catch (err) {
      console.warn("Error reading sessions from Firestore:", err);
    }

    // Fallback to local server API
    try {
      const res = await fetch("/api/sessions");
      if (res.ok) {
        const data = await res.json();
        if (isFirebaseEnabled() && Array.isArray(data)) {
          for (const item of data) {
            await setDoc(doc(db, "sessions", item.id), item);
          }
        }
        return data;
      }
    } catch (err) {
      console.error("Error reading sessions from API:", err);
    }
    return [];
  },

  async saveSession(session: any): Promise<any> {
    try {
      if (isFirebaseEnabled()) {
        await setDoc(doc(db, "sessions", session.id), session);
      }
    } catch (err) {
      console.warn("Error saving session to Firestore:", err);
    }
    return session;
  },

  async deleteSession(id: string): Promise<void> {
    try {
      if (isFirebaseEnabled()) {
        await deleteDoc(doc(db, "sessions", id));
      }
    } catch (err) {
      console.warn("Error deleting session from Firestore:", err);
    }
  },

  // --- CONSULTATIONS SYNC ---
  async getConsultations(): Promise<any[]> {
    try {
      if (isFirebaseEnabled()) {
        const querySnapshot = await getDocs(collection(db, "consultations"));
        const list: any[] = [];
        querySnapshot.forEach((d) => {
          list.push(d.data());
        });
        if (list.length > 0) {
          return list;
        }
      }
    } catch (err) {
      console.warn("Error reading consultations from Firestore:", err);
    }

    // Fallback to local server API
    try {
      const res = await fetch("/api/consultations");
      if (res.ok) {
        const data = await res.json();
        if (isFirebaseEnabled() && Array.isArray(data)) {
          for (const item of data) {
            await setDoc(doc(db, "consultations", item.id), item);
          }
        }
        return data;
      }
    } catch (err) {
      console.error("Error reading consultations from API:", err);
    }
    return [];
  },

  async saveConsultation(consultation: any): Promise<any> {
    try {
      if (isFirebaseEnabled()) {
        await setDoc(doc(db, "consultations", consultation.id), consultation);
      }
    } catch (err) {
      console.warn("Error saving consultation to Firestore:", err);
    }
    return consultation;
  },

  async deleteConsultation(id: string): Promise<void> {
    try {
      if (isFirebaseEnabled()) {
        await deleteDoc(doc(db, "consultations", id));
      }
    } catch (err) {
      console.warn("Error deleting consultation from Firestore:", err);
    }
  },

  // --- BOOKINGS SYNC ---
  async getBookings(): Promise<any[]> {
    try {
      if (isFirebaseEnabled()) {
        const querySnapshot = await getDocs(collection(db, "bookings"));
        const list: any[] = [];
        querySnapshot.forEach((d) => {
          list.push(d.data());
        });
        if (list.length > 0) {
          return list;
        }
      }
    } catch (err) {
      console.warn("Error reading bookings from Firestore:", err);
    }

    // Fallback to local server API
    try {
      const res = await fetch("/api/bookings");
      if (res.ok) {
        const data = await res.json();
        if (isFirebaseEnabled() && Array.isArray(data)) {
          for (const item of data) {
            await setDoc(doc(db, "bookings", item.id), item);
          }
        }
        return data;
      }
    } catch (err) {
      console.error("Error reading bookings from API:", err);
    }
    return [];
  },

  async saveBooking(booking: any): Promise<any> {
    try {
      if (isFirebaseEnabled()) {
        await setDoc(doc(db, "bookings", booking.id), booking);
      }
    } catch (err) {
      console.warn("Error saving booking to Firestore:", err);
    }
    return booking;
  },

  async deleteBooking(id: string): Promise<void> {
    try {
      if (isFirebaseEnabled()) {
        await deleteDoc(doc(db, "bookings", id));
      }
    } catch (err) {
      console.warn("Error deleting booking from Firestore:", err);
    }
  }
};
