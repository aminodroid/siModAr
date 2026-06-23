import { db, collection, doc, setDoc, getDoc, getDocs, updateDoc, deleteDoc, query, where, orderBy, limit, handleFirestoreError, OperationType } from './firebase';
import { DrafPerangkat, AlokasiWaktuPendidikan, SchoolIdentity } from '../types';

function logCloudSyncError(context: string, err: any) {
  const errMsg = err?.message || String(err);
  const isOffline = errMsg.toLowerCase().includes('offline') || 
                    errMsg.toLowerCase().includes('failed-precondition') || 
                    (typeof navigator !== 'undefined' && !navigator.onLine);
  if (isOffline) {
    console.warn(`[Offline Mode] ${context}: ${errMsg}`);
  } else {
    console.error(`${context}:`, err);
  }
}

// Calculate intelligent progress of document compilation
export function calculateDraftProgress(draf: DrafPerangkat) {
  let score = 0;
  const steps: string[] = [];

  // 1. Identitas Guru
  if (draf.identitas.namaGuru && draf.identitas.namaGuru.trim().length > 0) {
    score += 15;
    steps.push('Sampul (Identitas)');
  }
  // 2. CP Elemen
  if (draf.elemenCP && draf.elemenCP.length > 0) {
    score += 15;
    steps.push('Kompetensi Dasar CP');
  }
  // 3. TP/ATP
  if (draf.tujuanPembelajaran && draf.tujuanPembelajaran.length > 0) {
    score += 15;
    steps.push('Analisis TP & ATP');
  }
  // 4. Alokasi Waktu
  if (draf.alokasiWaktu && draf.alokasiWaktu.jamPerMinggu > 0) {
    score += 15;
    steps.push('Alokasi Waktu Kerja');
  }
  // 5. Prota
  if (draf.protaList && draf.protaList.length > 0) {
    score += 10;
    steps.push('Program Tahunan');
  }
  // 6. Promes
  if (draf.promesList && draf.promesList.length > 0) {
    score += 10;
    steps.push('Program Semester');
  }
  // 7. KKTP
  if (draf.kktpList && draf.kktpList.length > 0) {
    score += 10;
    steps.push('KKTP Rubrik SOLO');
  }
  // 8. Modul Ajar
  if (draf.modulAjarList && draf.modulAjarList.length > 0) {
    score += 10;
    steps.push('Modul Ajar Deep Learning');
  }

  return { pct: score, steps };
}

/**
 * Syncs the local draft to Firestore Cloud and updates teacher active session.
 */
export async function syncDraftToCloud(draf: DrafPerangkat, userEmail?: string, userName?: string): Promise<void> {
  if (!draf || !draf.id) return;

  try {
    // 1. Save draft to shared drafts database
    const draftRef = doc(db, 'shared_drafts', draf.id);
    const draftPayload = {
      ...draf,
      lastUpdated: new Date().toISOString(),
      updatedBy: userEmail || 'offline-user',
      createdBy: draf.identitas.namaGuru || userName || 'Guru SMAN 1 Amonggedo'
    };
    try {
      await setDoc(draftRef, draftPayload, { merge: true });
    } catch (err: any) {
      handleFirestoreError(err, OperationType.WRITE, `shared_drafts/${draf.id}`);
    }

    // 2. Log/Update teacher progress session in real-time
    if (userEmail) {
      const sessionPath = `teacher_sessions/${userEmail.replace(/\./g, '_')}`;
      const sessionRef = doc(db, 'teacher_sessions', userEmail.replace(/\./g, '_'));
      const { pct, steps } = calculateDraftProgress(draf);
      
      try {
        await setDoc(sessionRef, {
          email: userEmail,
          namaGuru: draf.identitas.namaGuru || userName || 'Guru SMAN 1 Amonggedo',
          nip: draf.identitas.nip || 'Belum diisi',
          lastActive: new Date().toISOString(),
          mataPelajaran: draf.identitas.mataPelajaran || 'Belum diset',
          fase: draf.identitas.fase || 'E',
          kelas: draf.identitas.kelas || 'X',
          progressPct: pct,
          stepsCompleted: steps,
          activeDraftId: draf.id,
          online: true
        }, { merge: true });
      } catch (err: any) {
        handleFirestoreError(err, OperationType.WRITE, sessionPath);
      }
    }
  } catch (err) {
    logCloudSyncError('Failed to sync draft data to Cloud', err);
  }
}

/**
 * Logs a teacher login event in Firestore.
 */
export async function logTeacherLogin(email: string, name: string): Promise<void> {
  const sessionPath = `teacher_sessions/${email.replace(/\./g, '_')}`;
  try {
    const sessionRef = doc(db, 'teacher_sessions', email.replace(/\./g, '_'));
    await setDoc(sessionRef, {
      email,
      namaGuru: name,
      lastActive: new Date().toISOString(),
      online: true
    }, { merge: true });
  } catch (err) {
    logCloudSyncError('Failed to log teacher login event', err);
    handleFirestoreError(err, OperationType.WRITE, sessionPath);
  }
}

/**
 * Fetches all teacher login activity and work progress in real-time.
 */
export async function getAllTeacherSessions(): Promise<any[]> {
  try {
    const q = query(collection(db, 'teacher_sessions'), orderBy('lastActive', 'desc'));
    const snap = await getDocs(q);
    const sessions: any[] = [];
    snap.forEach((docSnap) => {
      sessions.push({ id: docSnap.id, ...docSnap.data() });
    });
    return sessions;
  } catch (err) {
    logCloudSyncError('Failed to fetch teacher sessions database', err);
    handleFirestoreError(err, OperationType.LIST, 'teacher_sessions');
    return [];
  }
}

/**
 * Fetches all drafts stores in Cloud for the Admin download.
 */
export async function getAllCloudDrafts(): Promise<DrafPerangkat[]> {
  try {
    const q = query(collection(db, 'shared_drafts'), orderBy('identitas.mataPelajaran', 'asc'));
    const snap = await getDocs(q);
    const drafts: DrafPerangkat[] = [];
    snap.forEach((docSnap) => {
      drafts.push({ id: docSnap.id, ...docSnap.data() } as DrafPerangkat);
    });
    return drafts;
  } catch (err) {
    logCloudSyncError('Failed to query cloud drafts', err);
    handleFirestoreError(err, OperationType.LIST, 'shared_drafts');
    return [];
  }
}

/**
 * Deletes a draft from the Firestore cloud database.
 */
export async function deleteCloudDraft(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, 'shared_drafts', id));
  } catch (err) {
    logCloudSyncError('Failed to delete cloud draft', err);
    handleFirestoreError(err, OperationType.DELETE, `shared_drafts/${id}`);
  }
}

/**
 * Checks if there is a shared template for identical Mata Pelajaran, Fase, and Kelas.
 * Returns the draft data of another teacher to be cloned.
 */
export async function findSharedTemplate(mapel: string, fase: 'E' | 'F', kelas: string, excludeDraftId: string): Promise<DrafPerangkat | null> {
  try {
    const q = query(
      collection(db, 'shared_drafts'),
      where('identitas.mataPelajaran', '==', mapel),
      where('identitas.fase', '==', fase),
      where('identitas.kelas', '==', kelas)
    );
    const snap = await getDocs(q);
    
    let candidate: DrafPerangkat | null = null;
    let highestProgress = 0;

    snap.forEach((docSnap) => {
      const d = docSnap.data() as DrafPerangkat;
      if (d.id !== excludeDraftId) {
        const { pct } = calculateDraftProgress(d);
        // Find the completed or highest progress drafted file by other teachers
        if (pct > highestProgress) {
          highestProgress = pct;
          candidate = d;
        }
      }
    });

    return candidate;
  } catch (err) {
    logCloudSyncError('Error searching shared templates', err);
    handleFirestoreError(err, OperationType.LIST, 'shared_drafts');
    return null;
  }
}

/**
 * Saves SMAN 1 Amonggedo Central Educational Calendar (Kaldik) configuration in Firestore.
 */
export async function saveCentralKaldik(kaldik: AlokasiWaktuPendidikan): Promise<void> {
  try {
    const kaldikRef = doc(db, 'school_settings', 'kaldik');
    await setDoc(kaldikRef, {
      ...kaldik,
      lastUpdated: new Date().toISOString(),
      updatedBy: 'Wakasek Kurikulum Admin'
    });
  } catch (err) {
    logCloudSyncError('Failed to save central Kaldik school settings', err);
    handleFirestoreError(err, OperationType.WRITE, 'school_settings/kaldik');
    throw err;
  }
}

/**
 * Loads the SMAN 1 Amonggedo Central Educational Calendar from Firestore.
 */
export async function loadCentralKaldik(): Promise<AlokasiWaktuPendidikan | null> {
  try {
    const kaldikRef = doc(db, 'school_settings', 'kaldik');
    const snap = await getDoc(kaldikRef);
    if (snap.exists()) {
      return snap.data() as AlokasiWaktuPendidikan;
    }
  } catch (err) {
    logCloudSyncError('Failed to fetch central school Kaldik', err);
    handleFirestoreError(err, OperationType.GET, 'school_settings/kaldik');
  }
  return null;
}
