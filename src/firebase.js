// This module is imported only when a separate Firebase test project is enabled.
import { initializeApp } from 'firebase/app'
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signOut, signInWithPopup, GoogleAuthProvider, updateProfile
} from 'firebase/auth'
import { getFirestore, doc, onSnapshot, runTransaction } from 'firebase/firestore'
import { applyChange, readLibrary } from './utils/library'

const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
}
if (!Object.values(config).every(Boolean)) throw new Error('Incomplete Firebase setup')
const app = initializeApp(config)
const auth = getAuth(app)
const db = getFirestore(app)

// Auth never writes a library. Existing users keep their data when returning.
export const observe = (setUser, fail) => onAuthStateChanged(auth, setUser, fail)
export const signUp = (email, password) => createUserWithEmailAndPassword(auth, email, password)
export const logIn = (email, password) => signInWithEmailAndPassword(auth, email, password)
export const googleSignIn = () => signInWithPopup(auth, new GoogleAuthProvider())
export const logOut = () => signOut(auth)
export async function rename(displayName, photoURL) {
  const user = auth.currentUser
  await updateProfile(user, { displayName, photoURL })
  return { ...user, uid: user.uid, email: user.email, displayName, photoURL }
}

function reference({ uid, profile, live }) {
  const base = doc(db, 'users', uid)
  if (live && profile === 'main') return base
  return doc(base, 'profiles', (live ? 'live-' : 'demo-') + profile)
}

export function subscribe(scope, show, fail) {
  return onSnapshot(reference(scope), snap => show(readLibrary(snap.data())), fail)
}

export function change(scope, item, action) {
  const ref = reference(scope)
  return runTransaction(db, async transaction => {
    const current = await transaction.get(ref)
    const next = applyChange(current.data(), item, action)
    transaction.set(ref, next, { mergeFields: ['savedShows', 'watchHistory', 'ratings'] })
  })
}
