import {
  collection, doc, setDoc, deleteDoc, getDoc, updateDoc,
  onSnapshot, query, orderBy, limit,
} from 'firebase/firestore';
import { db, firebaseReady } from '../firebase';
import { cloudOnly } from './cloudinary';

const COL = 'toma-tiempos';
const TEMPLATES_COL = 'puesto-templates';

const stripImages = study => ({
  ...study,
  puestos: (study.puestos || []).map(p => ({ ...p, imagen: null, media: cloudOnly(p.media) })),
});

// Returns unsubscribe function, or null if Firebase not available
export function subscribeStudies(onChange, onError) {
  if (!firebaseReady) { onError?.(new Error('firebase-not-configured')); return null; }
  const q = query(collection(db, COL), orderBy('timestamp', 'desc'), limit(50));
  // includeMetadataChanges: avisa si los datos vienen del servidor o solo de la memoria del navegador
  return onSnapshot(q, { includeMetadataChanges: true },
    snap => onChange(snap.docs.map(d => ({ ...d.data(), _docId: d.id, _pendingWrite: d.metadata.hasPendingWrites })), { fromCache: snap.metadata.fromCache }),
    err => { console.warn('Firestore sync error:', err); onError?.(err); }
  );
}

// ── Respaldo local (cuando no hay Firebase) ──
const LS_STUDIES = 'saved-studies';
const LS_TPL = 'puesto-templates';
const readLS = (k, fallback) => { try { return JSON.parse(localStorage.getItem(k)) ?? fallback; } catch { return fallback; } };
const writeLS = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* cuota llena */ } };

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(new Error('timeout')), ms))]);

// Guarda en la nube. Si no hay conexión, queda guardado SOLO en este dispositivo (pending) y se sube solo después.
// Devuelve { pending: true } cuando quedó en el dispositivo.
export async function saveStudy(entry) {
  const toSave = { ...entry, study: stripImages(entry.study) };
  if (!firebaseReady) {
    const list = readLS(LS_STUDIES, []).filter(e => e.id !== entry.id);
    writeLS(LS_STUDIES, [toSave, ...list].slice(0, 50));
    return {};
  }
  try {
    await withTimeout(setDoc(doc(db, COL, String(entry.id)), toSave), 12000);
    return {};
  } catch (e) {
    console.warn('No se pudo guardar en la nube; queda en este dispositivo:', e);
    const list = readLS(LS_STUDIES, []).filter(x => x.id !== entry.id);
    writeLS(LS_STUDIES, [{ ...toSave, pending: true }, ...list].slice(0, 50));
    return { pending: true };
  }
}

export const readPendingStudies = () => readLS(LS_STUDIES, []).filter(e => e.pending);
export function removePendingStudy(id) { writeLS(LS_STUDIES, readLS(LS_STUDIES, []).filter(e => e.id !== id)); }

// Sube a la nube los estudios que quedaron solo en este dispositivo. Devuelve cuántos subió.
export async function flushPendingStudies() {
  if (!firebaseReady) return 0;
  let n = 0;
  for (const e of readPendingStudies()) {
    try {
      const { pending, ...clean } = e; void pending;
      await withTimeout(setDoc(doc(db, COL, String(e.id)), clean), 12000);
      removePendingStudy(e.id); n++;
    } catch { break; } // sigue sin conexión: se reintenta más tarde
  }
  return n;
}

export async function deleteStudy(id) {
  if (!firebaseReady) {
    writeLS(LS_STUDIES, readLS(LS_STUDIES, []).filter(e => e.id !== id));
    return;
  }
  await deleteDoc(doc(db, COL, String(id)));
}

// Plantillas de puestos
export async function savePuestoTemplate(modelo, nombre, puestosRaw) {
  // Sin fotos en base64 (el límite de Firestore es 1 MB por documento); solo links a la nube
  const puestos = (puestosRaw || []).map(p => ({ ...p, imagen: null, media: cloudOnly(p.media) }));
  if (!firebaseReady) {
    const all = readLS(LS_TPL, {});
    all[modelo] = [...(all[modelo] || []).filter(t => t.nombre !== nombre), { nombre, puestos, timestamp: Date.now() }];
    writeLS(LS_TPL, all);
    return;
  }
  const docRef = doc(db, TEMPLATES_COL, modelo);
  const docSnap = await getDoc(docRef);
  const current = docSnap.exists() ? docSnap.data().templates || [] : [];
  const updated = [...current.filter(t => t.nombre !== nombre), { nombre, puestos, timestamp: Date.now() }];
  await setDoc(docRef, { templates: updated }, { merge: true });
}

export async function loadPuestosTemplates(modelo) {
  if (!firebaseReady) return readLS(LS_TPL, {})[modelo] || [];
  const docRef = doc(db, TEMPLATES_COL, modelo);
  const docSnap = await getDoc(docRef);
  return docSnap.exists() ? (docSnap.data().templates || []) : [];
}

export async function deletePuestoTemplate(modelo, nombre) {
  if (!firebaseReady) {
    const all = readLS(LS_TPL, {});
    all[modelo] = (all[modelo] || []).filter(t => t.nombre !== nombre);
    writeLS(LS_TPL, all);
    return;
  }
  const docRef = doc(db, TEMPLATES_COL, modelo);
  const docSnap = await getDoc(docRef);
  if (docSnap.exists()) {
    const updated = (docSnap.data().templates || []).filter(t => t.nombre !== nombre);
    await setDoc(docRef, { templates: updated }, { merge: true });
  }
}
