import { db } from "./firebase";
import { 
  doc, 
  setDoc, 
  getDoc, 
  serverTimestamp,
  query,
  collection,
  where,
  getDocs,
  deleteDoc,
  orderBy
} from "firebase/firestore";

export async function saveCanvas(canvasId, data, userId) {
  console.log("Saving canvas:", { canvasId, userId, nodes: data.nodes?.length, edges: data.edges?.length });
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
  console.log("Canvas saved successfully");
}

export async function loadCanvas(canvasId) {
  const snap = await getDoc(doc(db, "canvases", canvasId));
  return snap.exists() ? snap.data() : null;
}

/**
 * Get all canvases for a user
 */
export async function getUserCanvases(userId) {
  try {
    console.log("Fetching canvases for userId:", userId);
    
    // First try with orderBy - if it fails, fall back to simple query
    try {
      const q = query(
        collection(db, "canvases"),
        where("owner", "==", userId),
        orderBy("updatedAt", "desc")
      );
      const snapshot = await getDocs(q);
      console.log("Fetched with orderBy:", snapshot.docs.length, "canvases");
      return snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
      }));
    } catch (orderByError) {
      console.log("OrderBy error, falling back to simple query:", orderByError.message);
      
      // Fallback: query without orderBy, sort in code
      const q = query(
        collection(db, "canvases"),
        where("owner", "==", userId)
      );
      const snapshot = await getDocs(q);
      console.log("Fetched without orderBy:", snapshot.docs.length, "canvases");
      
      const canvases = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        createdAt: doc.data().createdAt?.toDate?.() || new Date(),
        updatedAt: doc.data().updatedAt?.toDate?.() || new Date(),
      }));
      
      // Sort by updatedAt descending in code
      return canvases.sort((a, b) => b.updatedAt - a.updatedAt);
    }
  } catch (error) {
    console.error("Error fetching canvases:", error);
    return [];
  }
}

/**
 * Create a new blank canvas
 */
export async function createNewCanvas(userId, title = "New Canvas") {
  const canvasId = Date.now().toString();
  
  await setDoc(
    doc(db, "canvases", canvasId),
    {
      owner: userId,
      title,
      nodes: [],
      edges: [],
      childCount: {},
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }
  );
  
  return canvasId;
}

/**
 * Delete a canvas
 */
export async function deleteCanvas(canvasId, userId) {
  try {
    const canvasRef = doc(db, "canvases", canvasId);
    const canvasSnap = await getDoc(canvasRef);
    
    // Only allow deletion if user is the owner
    if (canvasSnap.exists() && canvasSnap.data().owner === userId) {
      await deleteDoc(canvasRef);
      return true;
    }
    return false;
  } catch (error) {
    console.error("Error deleting canvas:", error);
    return false;
  }
}

/**
 * Update canvas title
 */
export async function updateCanvasTitle(canvasId, userId, title) {
  try {
    const canvasRef = doc(db, "canvases", canvasId);
    await setDoc(
      canvasRef,
      {
        title,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    return true;
  } catch (error) {
    console.error("Error updating canvas title:", error);
    return false;
  }
}