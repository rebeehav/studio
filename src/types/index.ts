import type { FieldValue } from 'firebase/firestore';

export type User = {
  uid: string;
  email: string | null;
  displayName: string | null;
};

export type UserProfile = {
  id: string;
  email: string;
  createdAt: FieldValue;
  displayName?: string;
  photoURL?: string;
};
