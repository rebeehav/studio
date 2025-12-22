import type { User } from '@/types';

// MOCK AUTH FUNCTIONS
// In a real app, you would import from 'firebase/auth' and use the auth object
// from '@/lib/firebase/config'

const mockUser: User = {
  uid: 'mock-user-id',
  email: 'user@example.com',
  displayName: 'Mock User',
};

export const signUp = async (email: string, password?: string): Promise<User> => {
  console.log('Mock signUp with:', email, password);
  await new Promise(resolve => setTimeout(resolve, 1000));
  if (email === 'error@example.com') {
    throw new Error('This email is already in use.');
  }
  return mockUser;
};

export const signIn = async (email: string, password?: string): Promise<User> => {
  console.log('Mock signIn with:', email, password);
  await new Promise(resolve => setTimeout(resolve, 1000));
  if (email === 'user@example.com' && password === 'password') {
    return mockUser;
  }
  throw new Error('Invalid credentials.');
};

export const signOut = async (): Promise<void> => {
  console.log('Mock signOut');
  await new Promise(resolve => setTimeout(resolve, 500));
};

export const sendPasswordReset = async (email: string): Promise<void> => {
  console.log('Mock sendPasswordReset for:', email);
  await new Promise(resolve => setTimeout(resolve, 1000));
  if (email === 'notfound@example.com') {
    throw new Error('User not found.');
  }
};

// This is a mock of onAuthStateChanged
export const onAuthStateChanged = (callback: (user: User | null) => void): (() => void) => {
  console.log('Mock onAuthStateChanged listener attached.');
  
  // To simulate being logged in for development, you can change this.
  const isLoggedIn = true; 
  
  if (isLoggedIn) {
    callback(mockUser);
  } else {
    callback(null);
  }

  // Return an empty unsubscribe function
  return () => {
    console.log('Mock onAuthStateChanged listener detached.');
  };
};
