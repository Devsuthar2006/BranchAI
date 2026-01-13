import { db } from "./firebase";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";

export async function saveCanvas(canvasId, data, userId) {
  await setDoc(
    doc(db, "canvases", canvasId),
    {
      owner: userId,
      ...data,
      updatedAt: serverTimestamp(),
      createdAt: serverTimestamp(),
    },
    { merge: true } // Merge to preserve createdAt on updates
  );
}

export async function loadCanvas(canvasId) {
  const snap = await getDoc(doc(db, "canvases", canvasId));
  return snap.exists() ? snap.data() : null;
}