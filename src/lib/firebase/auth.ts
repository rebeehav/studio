'use client';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  type User as FirebaseUser,
  updateProfile,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp, getFirestore } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import type { User, UserProfile } from '@/types';
import { setDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { getAuth } from 'firebase/auth';


const { auth, firestore } = initializeFirebase();

function mapFirebaseUserToAppUser(firebaseUser: FirebaseUser): User {
  const { uid, email, displayName } = firebaseUser;
  return { uid, email, displayName };
}

export const signUp = async (email: string, password?: string, name?: string): Promise<void> => {
  if (!password) {
    throw new Error("Password is required for sign up.");
  }
  if (!name) {
    throw new Error("Name is required for sign up.");
  }
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const firebaseUser = userCredential.user;

  // Update Firebase Auth profile
  await updateProfile(firebaseUser, { displayName: name });

  const userProfile: UserProfile = {
    id: firebaseUser.uid,
    email: firebaseUser.email!,
    displayName: name,
    createdAt: serverTimestamp(),
  };
  
  const userDocRef = doc(firestore, 'users', firebaseUser.uid);
  setDocumentNonBlocking(userDocRef, userProfile, { merge: true });
};

export const signIn = async (email: string, password?: string): Promise<User> => {
  if (!password) {
    throw new Error("Password is required for sign in.");
  }
  const userCredential = await signInWithEmailAndPassword(auth, email, password);
  return mapFirebaseUserToAppUser(userCredential.user);
};

export const signOut = async (): Promise<void> => {
  await firebaseSignOut(auth);
};

export const sendPasswordReset = async (email: string): Promise<void> => {
  await sendPasswordResetEmail(auth, email);
};

export const onAuthStateChanged = (callback: (user: User | null) => void): (() => void) => {
  const auth = getAuth();
  return firebaseOnAuthStateChanged(auth, (user) => {
    callback(user ? mapFirebaseUserToAppUser(user) : null);
  });
};
