import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  sendPasswordResetEmail,
  onAuthStateChanged as firebaseOnAuthStateChanged,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '@/lib/firebase/config';
import type { User, UserProfile } from '@/types';

function mapFirebaseUserToAppUser(firebaseUser: FirebaseUser): User {
  const { uid, email, displayName } = firebaseUser;
  return { uid, email, displayName };
}

export const signUp = async (email: string, password?: string): Promise<User> => {
  if (!password) {
    throw new Error("Password is required for sign up.");
  }
  const userCredential = await createUserWithEmailAndPassword(auth, email, password);
  const firebaseUser = userCredential.user;

  // Create a user profile in Firestore
  const userProfile: UserProfile = {
    email: firebaseUser.email!,
    createdAt: serverTimestamp(),
  };
  await setDoc(doc(db, 'users', firebaseUser.uid), userProfile);

  return mapFirebaseUserToAppUser(firebaseUser);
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
  return firebaseOnAuthStateChanged(auth, (user) => {
    callback(user ? mapFirebaseUserToAppUser(user) : null);
  });
};
