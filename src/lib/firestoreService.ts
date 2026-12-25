import {
  collection,
  doc,
  addDoc,
  deleteDoc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, auth, BOOTSTRAPPED_ADMIN_EMAIL, handleFirestoreError, OperationType } from '../firebase';
import { isValidId, sanitizePayload, sanitizeString, VALIDATION } from './validation';
import type {
  AccountStatus,
  InquiryStatus,
  PackageType,
  PlanRequest,
  PlanTier,
  RequestStatus,
  SavedDocument,
  ToolActivity,
  ToolCategory,
  UserPrivateInfo,
  UserProfile,
  UserRole,
  WebsiteInquiry,
} from '../types';

export function isUserAdminEmail(email?: string | null, emailVerified?: boolean): boolean {
  return Boolean(emailVerified && email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase());
}

export async function ensureUserDocuments(
  uid: string,
  displayName: string,
  email: string,
  photoURL: string,
  emailVerified: boolean
): Promise<{ profile: UserProfile; privateInfo: UserPrivateInfo }> {
  const userRef = doc(db, 'users', uid);
  const privateRef = doc(db, 'users', uid, 'private', 'info');

  try {
    const snap = await getDoc(userRef);
    const isAdminUser = isUserAdminEmail(email, emailVerified);

    if (!snap.exists()) {
      const safeName = sanitizeString(displayName || email.split('@')[0] || 'ToolMitra User', VALIDATION.displayNameMaxLength);
      const safePhoto = photoURL ? sanitizeString(photoURL, VALIDATION.photoURLMaxLength) : '';
      const newProfile = {
        uid,
        displayName: safeName,
        ...(safePhoto ? { photoURL: safePhoto } : {}),
        role: (isAdminUser ? 'admin' : 'user') as UserRole,
        plan: (isAdminUser ? 'pro' : 'free') as PlanTier,
        status: 'active' as AccountStatus,
        shopName: '',
        credits: isAdminUser ? 10000 : 50,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      await setDoc(userRef, newProfile);
    }

    const privSnap = await getDoc(privateRef);
    if (!privSnap.exists()) {
      await setDoc(privateRef, {
        uid,
        email: sanitizeString(email, VALIDATION.emailMaxLength),
        phone: '',
        address: '',
        gstin: '',
        updatedAt: serverTimestamp(),
      });
    }

    const [freshProfileSnap, freshPrivateSnap] = await Promise.all([getDoc(userRef), getDoc(privateRef)]);
    return {
      profile: freshProfileSnap.data() as UserProfile,
      privateInfo: freshPrivateSnap.data() as UserPrivateInfo,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${uid}`);
  }
}

export async function updateOwnProfile(
  uid: string,
  updates: {
    displayName: string;
    shopName: string;
    phone: string;
    address: string;
    gstin: string;
    email: string;
  }
): Promise<void> {
  if (!isValidId(uid)) throw new Error('Invalid user id');
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'users', uid), {
      displayName: sanitizeString(updates.displayName || 'User', VALIDATION.displayNameMaxLength),
      shopName: sanitizeString(updates.shopName, VALIDATION.shopNameMaxLength),
      updatedAt: serverTimestamp(),
    });
    batch.update(doc(db, 'users', uid, 'private', 'info'), {
      email: sanitizeString(updates.email, VALIDATION.emailMaxLength),
      phone: sanitizeString(updates.phone, VALIDATION.phoneMaxLength),
      address: sanitizeString(updates.address, VALIDATION.addressMaxLength),
      gstin: sanitizeString(updates.gstin, VALIDATION.gstinMaxLength),
      updatedAt: serverTimestamp(),
    });
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${uid}`);
  }
}

export async function logToolActivity(params: {
  toolId: string;
  toolName: string;
  category: ToolCategory;
  summary: string;
}): Promise<void> {
  const user = auth.currentUser;
  if (!user || !user.emailVerified) return;
  try {
    await addDoc(collection(db, 'toolActivity'), {
      ownerId: user.uid,
      userName: sanitizeString(user.displayName || user.email || 'User', VALIDATION.displayNameMaxLength),
      toolId: sanitizeString(params.toolId, VALIDATION.toolIdMaxLength),
      toolName: sanitizeString(params.toolName, VALIDATION.displayNameMaxLength),
      category: params.category,
      summary: sanitizeString(params.summary, VALIDATION.summaryMaxLength),
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    console.warn('Activity log skipped:', error);
  }
}

export async function saveToolDocument(params: {
  existingDocId?: string;
  toolId: string;
  title: string;
  category: ToolCategory;
  payload: Record<string, unknown>;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in to save documents.');
  try {
    const cleanTitle = sanitizeString(params.title || 'Untitled Draft', VALIDATION.titleMaxLength);
    const cleanPayload = sanitizePayload(params.payload);

    if (params.existingDocId && isValidId(params.existingDocId)) {
      const ref = doc(db, 'savedDocuments', params.existingDocId);
      await updateDoc(ref, {
        title: cleanTitle,
        payload: cleanPayload,
        updatedAt: serverTimestamp(),
      });
      return params.existingDocId;
    }

    const ref = await addDoc(collection(db, 'savedDocuments'), {
      ownerId: user.uid,
      toolId: sanitizeString(params.toolId, VALIDATION.toolIdMaxLength),
      title: cleanTitle,
      category: params.category,
      payload: cleanPayload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'savedDocuments');
  }
}

export async function deleteSavedDocument(docId: string): Promise<void> {
  if (!isValidId(docId)) return;
  try {
    await deleteDoc(doc(db, 'savedDocuments', docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `savedDocuments/${docId}`);
  }
}

export async function listOwnDocuments(uid: string): Promise<SavedDocument[]> {
  try {
    const q = query(
      collection(db, 'savedDocuments'),
      where('ownerId', '==', uid),
      limit(50)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<SavedDocument, 'id'>) }))
      .sort((a, b) => (b.updatedAt?.toMillis?.() ?? 0) - (a.updatedAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'savedDocuments');
  }
}

export async function listOwnActivity(uid: string): Promise<ToolActivity[]> {
  try {
    const q = query(
      collection(db, 'toolActivity'),
      where('ownerId', '==', uid),
      limit(40)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<ToolActivity, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'toolActivity');
  }
}

export async function submitPlanRequest(params: {
  currentPlan: PlanTier;
  requestedPlan: 'basic' | 'pro';
  note: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in first.');
  try {
    const ref = await addDoc(collection(db, 'planRequests'), {
      ownerId: user.uid,
      userName: sanitizeString(user.displayName || user.email || 'User', VALIDATION.displayNameMaxLength),
      currentPlan: params.currentPlan,
      requestedPlan: params.requestedPlan,
      note: sanitizeString(params.note, VALIDATION.noteMaxLength),
      status: 'pending' as RequestStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'planRequests');
  }
}

export async function listOwnPlanRequests(uid: string): Promise<PlanRequest[]> {
  try {
    const q = query(
      collection(db, 'planRequests'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<PlanRequest, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'planRequests');
  }
}

export async function submitWebsiteInquiry(params: {
  name: string;
  shopName: string;
  phone: string;
  city: string;
  packageType: PackageType;
  message: string;
}): Promise<string> {
  const user = auth.currentUser;
  if (!user) throw new Error('Please sign in with Google to submit an inquiry.');
  try {
    const ref = await addDoc(collection(db, 'websiteInquiries'), {
      ownerId: user.uid,
      name: sanitizeString(params.name, VALIDATION.displayNameMaxLength),
      shopName: sanitizeString(params.shopName, VALIDATION.shopNameMaxLength),
      phone: sanitizeString(params.phone, VALIDATION.phoneMaxLength),
      city: sanitizeString(params.city, VALIDATION.cityMaxLength),
      packageType: params.packageType,
      message: sanitizeString(params.message, VALIDATION.messageMaxLength),
      status: 'new' as InquiryStatus,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    return ref.id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, 'websiteInquiries');
  }
}

export async function listOwnInquiries(uid: string): Promise<WebsiteInquiry[]> {
  try {
    const q = query(
      collection(db, 'websiteInquiries'),
      where('ownerId', '==', uid),
      limit(20)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<WebsiteInquiry, 'id'>) }))
      .sort((a, b) => (b.createdAt?.toMillis?.() ?? 0) - (a.createdAt?.toMillis?.() ?? 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'websiteInquiries');
  }
}

// --- Admin Queries & Mutations ---
export async function adminListUsers(): Promise<Array<UserProfile & { email?: string; phone?: string }>> {
  try {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'), limit(100));
    const snap = await getDocs(q);
    const profiles = snap.docs.map((d) => d.data() as UserProfile);
    // Fetch private info for up to 25 users neatly to avoid excess reads
    const enriched = await Promise.all(
      profiles.slice(0, 25).map(async (p) => {
        try {
          const privSnap = await getDoc(doc(db, 'users', p.uid, 'private', 'info'));
          if (privSnap.exists()) {
            const priv = privSnap.data() as UserPrivateInfo;
            return { ...p, email: priv.email, phone: priv.phone };
          }
        } catch {
          // ignore individual failure
        }
        return p;
      })
    );
    return [...enriched, ...profiles.slice(25)];
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'users');
  }
}

export async function adminUpdateUser(
  targetUid: string,
  updates: Partial<Pick<UserProfile, 'role' | 'plan' | 'status' | 'credits'>>
): Promise<void> {
  if (!isValidId(targetUid)) throw new Error('Invalid target user id');
  try {
    const safeUpdates: Record<string, unknown> = { updatedAt: serverTimestamp() };
    if (updates.role) safeUpdates.role = updates.role;
    if (updates.plan) safeUpdates.plan = updates.plan;
    if (updates.status) safeUpdates.status = updates.status;
    if (typeof updates.credits === 'number') {
      safeUpdates.credits = Math.max(0, Math.min(VALIDATION.maxCredits, Math.round(updates.credits)));
    }
    await updateDoc(doc(db, 'users', targetUid), safeUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `users/${targetUid}`);
  }
}

export async function adminListPlanRequests(): Promise<PlanRequest[]> {
  try {
    const q = query(collection(db, 'planRequests'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<PlanRequest, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'planRequests');
  }
}

export async function adminResolvePlanRequest(
  req: PlanRequest,
  decision: 'approved' | 'rejected'
): Promise<void> {
  try {
    const batch = writeBatch(db);
    batch.update(doc(db, 'planRequests', req.id), {
      status: decision,
      updatedAt: serverTimestamp(),
    });
    if (decision === 'approved') {
      const bonusCredits = req.requestedPlan === 'pro' ? 9999 : 500;
      batch.update(doc(db, 'users', req.ownerId), {
        plan: req.requestedPlan,
        credits: bonusCredits,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `planRequests/${req.id}`);
  }
}

export async function adminListInquiries(): Promise<WebsiteInquiry[]> {
  try {
    const q = query(collection(db, 'websiteInquiries'), orderBy('createdAt', 'desc'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<WebsiteInquiry, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'websiteInquiries');
  }
}

export async function adminUpdateInquiryStatus(inquiryId: string, status: InquiryStatus): Promise<void> {
  try {
    await updateDoc(doc(db, 'websiteInquiries', inquiryId), {
      status,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, `websiteInquiries/${inquiryId}`);
  }
}

export async function adminListActivity(): Promise<ToolActivity[]> {
  try {
    const q = query(collection(db, 'toolActivity'), orderBy('createdAt', 'desc'), limit(60));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<ToolActivity, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'toolActivity');
  }
}
