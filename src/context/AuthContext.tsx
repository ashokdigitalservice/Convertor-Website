import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db, googleProvider } from '../firebase';
import { ensureUserDocuments, isUserAdminEmail } from '../lib/firestoreService';
import type { UserPrivateInfo, UserProfile } from '../types';

interface AuthContextValue {
  firebaseUser: User | null;
  profile: UserProfile | null;
  privateInfo: UserPrivateInfo | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  error: string | null;
  signIn: () => Promise<void>;
  logOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [privateInfo, setPrivateInfo] = useState<UserPrivateInfo | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProfileData = useCallback(async (user: User) => {
    try {
      const { profile: prof, privateInfo: priv } = await ensureUserDocuments(
        user.uid,
        user.displayName || '',
        user.email || '',
        user.photoURL || '',
        user.emailVerified
      );
      setProfile(prof);
      setPrivateInfo(priv);

      let adminFlag = isUserAdminEmail(user.email, user.emailVerified);
      if (!adminFlag && user.emailVerified) {
        try {
          const adminDoc = await getDoc(doc(db, 'admins', user.uid));
          adminFlag = adminDoc.exists();
        } catch {
          adminFlag = false;
        }
      }
      setIsAdmin(adminFlag);
    } catch (err) {
      console.error('Failed to load user profile:', err);
      setError('Could not sync account profile. Please try again.');
    }
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        await loadProfileData(user);
      } else {
        setProfile(null);
        setPrivateInfo(null);
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, [loadProfileData]);

  const signIn = useCallback(async () => {
    setSigningIn(true);
    setError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      const code = typeof err === 'object' && err && 'code' in err ? String((err as { code: unknown }).code) : '';
      if (code === 'auth/popup-closed-by-user') {
        // Silent cancel
      } else if (code === 'auth/unauthorized-domain') {
        setError('This domain is not yet authorized for Google Sign-In in Firebase Console.');
      } else {
        setError('Google Sign-In failed. Please allow popups and try again.');
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const logOut = useCallback(async () => {
    setError(null);
    await signOut(auth);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (firebaseUser) {
      await loadProfileData(firebaseUser);
    }
  }, [firebaseUser, loadProfileData]);

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        privateInfo,
        authReady,
        isAdmin,
        signingIn,
        error,
        signIn,
        logOut,
        refreshProfile,
        clearError: () => setError(null),
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
