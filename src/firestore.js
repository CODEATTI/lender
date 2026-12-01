import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";
import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { auth, db } from "../firebase.js";

const publicCollections = new Set(["products", "reviews"]);

function subscribeToQueries(collectionName, queries, onChange) {
  const snapshots = queries.map(() => new Map());

  const unsubscribe = queries.map((queryRef, index) =>
    onSnapshot(
      queryRef,
      (snapshot) => {
        snapshots[index] = new Map(
          snapshot.docs.map((item) => [item.id, { id: item.id, ...item.data() }]),
        );

        const merged = new Map();
        snapshots.forEach((items) => {
          items.forEach((item, id) => merged.set(id, item));
        });
        onChange(Array.from(merged.values()));
      },
      (error) => {
        console.error(`Firestore ${collectionName} listener failed:`, error);
      },
    ),
  );

  return () => unsubscribe.forEach((stop) => stop());
}

function subscribeToUserDocument(userId, onChange) {
  return onSnapshot(
    doc(db, "users", userId),
    (snapshot) => {
      onChange(
        snapshot.exists()
          ? [{ id: snapshot.id, ...snapshot.data() }]
          : [],
      );
    },
    (error) => {
      console.error("Firestore user listener failed:", error);
    },
  );
}

export function subscribeToCollection(collectionName, onChange) {
  if (publicCollections.has(collectionName)) {
    return subscribeToQueries(
      collectionName,
      [collection(db, collectionName)],
      onChange,
    );
  }

  if (!["users", "rentals", "messages", "notifications"].includes(collectionName)) {
    throw new Error(`Unsupported Firestore collection: ${collectionName}`);
  }

  let unsubscribeData = () => {};
  const unsubscribeAuth = onAuthStateChanged(
    auth,
    (user) => {
      unsubscribeData();
      onChange([]);

      if (!user) return;

      if (collectionName === "users") {
        unsubscribeData = subscribeToUserDocument(user.uid, onChange);
        return;
      }

      const collectionRef = collection(db, collectionName);
      let queries;

      if (collectionName === "rentals") {
        queries = [
          query(collectionRef, where("borrowerId", "==", user.uid)),
          query(collectionRef, where("ownerId", "==", user.uid)),
        ];
      } else if (collectionName === "messages") {
        queries = [
          query(collectionRef, where("senderId", "==", user.uid)),
          query(collectionRef, where("receiverId", "==", user.uid)),
        ];
      } else {
        queries = [query(collectionRef, where("userId", "==", user.uid))];
      }

      unsubscribeData = subscribeToQueries(collectionName, queries, onChange);
    },
    (error) => {
      console.error("Firebase auth state listener failed:", error);
      onChange([]);
    },
  );

  return () => {
    unsubscribeAuth();
    unsubscribeData();
  };
}

export async function setDocument(collectionName, documentId, data) {
  await setDoc(doc(db, collectionName, documentId), data, { merge: true });
}

export async function commitDocumentWrites(writes) {
  const batch = writeBatch(db);
  for (const { collectionName, documentId, data, operation } of writes) {
    const reference = doc(db, collectionName, documentId);
    if (operation === "update") {
      batch.update(reference, data);
    } else {
      batch.set(reference, data, { merge: true });
    }
  }
  await batch.commit();
}

export async function updateDocument(collectionName, documentId, data) {
  await updateDoc(doc(db, collectionName, documentId), data);
}

export async function syncLogin(email, password) {
  await signInWithEmailAndPassword(auth, email, password);
}

export async function syncLogout() {
  await signOut(auth);
}
