// firebase-mock/auth.js — the same function names as 'firebase/auth', answered inside your browser.
// To use the real thing later, change the import in src/firebase.js back to 'firebase/auth'.
/* global crypto, TextEncoder, setTimeout */
import { FirebaseError, load, save, sleep } from './store.js';

const listeners = new Set();

function publicUser(record) {
  return record
    ? { uid: record.uid, email: record.email, displayName: record.displayName ?? null, emailVerified: record.emailVerified === true, photoURL: null }
    : null;
}

function currentUser() {
  const state = load();
  return state.session ? publicUser(state.users[state.session]) : null;
}

const auth = {
  get currentUser() {
    return currentUser();
  },
};

function notify() {
  const user = currentUser();
  listeners.forEach((callback) => callback(user));
}

// A DEMO hash, NOT real security. A real server uses a slow, salted password hash: bcrypt or argon2 (scrypt is acceptable).
// Your browser may use real SHA-256 here; either way, real servers hash passwords with bcrypt or argon2, never in the browser.
// This feature-detects `crypto.subtle`: SHA-256 + a random salt where the page has it, a tiny made-up hash where it is missing.
// Either way it only shows WHY we never store a plain password.
async function hashPassword(password, salt) {
  const text = `${salt}:${password}`;
  if (typeof crypto === 'undefined' || !crypto.subtle) {
    // A page without the Web Crypto digest (`crypto.subtle` missing): a tiny FNV-1a hash keeps the mock working. NOT real hashing.
    let hash = 0x811c9dc5;
    for (let i = 0; i < text.length; i += 1) hash = Math.imul(hash ^ text.charCodeAt(i), 0x01000193) >>> 0;
    return `fnv-${hash.toString(16)}`;
  }
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, '0')).join('');
}

function randomSalt() {
  const values = new Uint8Array(8);
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') crypto.getRandomValues(values);
  else for (let i = 0; i < values.length; i += 1) values[i] = Math.floor(Math.random() * 256);   // last resort: fine for a demo salt
  return Array.from(values, (byte) => byte.toString(16).padStart(2, '0')).join('');
}

export function getAuth() {
  return auth;
}

export function onAuthStateChanged(_auth, callback) {
  listeners.add(callback);
  setTimeout(() => callback(currentUser()), 0); // Firebase answers once as soon as it knows who you are
  return () => listeners.delete(callback);
}

export async function createUserWithEmailAndPassword(_auth, email, password) {
  await sleep();
  if (!/^\S+@\S+\.\S+$/.test(String(email))) throw new FirebaseError('auth/invalid-email');
  if (String(password).length < 6) throw new FirebaseError('auth/weak-password', 'Firebase: Password should be at least 6 characters (auth/weak-password).');
  const state = load();
  if (Object.values(state.users).some((user) => user.email.toLowerCase() === String(email).toLowerCase())) {
    throw new FirebaseError('auth/email-already-in-use');
  }
  const uid = `mock-uid-${state.nextId++}`;
  const salt = randomSalt();
  state.users[uid] = { uid, email: String(email), salt, passwordHash: await hashPassword(password, salt) };
  state.session = uid;
  save(state);
  notify();
  return { user: publicUser(state.users[uid]) };
}

export async function signInWithEmailAndPassword(_auth, email, password) {
  await sleep();
  const state = load();
  const record = Object.values(state.users).find((user) => user.email.toLowerCase() === String(email).toLowerCase());
  // One message for "no such user" and "wrong password", like the real service: never tell a stranger which one it was.
  if (!record || record.passwordHash !== (await hashPassword(password, record.salt))) throw new FirebaseError('auth/invalid-credential');
  state.session = record.uid;
  save(state);
  notify();
  return { user: publicUser(record) };
}

export async function signOut() {
  await sleep(100);
  const state = load();
  state.session = null;
  save(state);
  notify();
}

/** A pretend Google account: no popup opens (the preview blocks popups), the "Google" user is always the same one. */
export class GoogleAuthProvider {}

export async function signInWithPopup() {
  await sleep();
  const state = load();
  let record = Object.values(state.users).find((user) => user.provider === 'google');
  if (!record) {
    const uid = `mock-uid-${state.nextId++}`;
    record = { uid, email: 'mock.google.user@example.com', displayName: 'Mock Google User', provider: 'google', emailVerified: true };
    state.users[uid] = record;
  }
  state.session = record.uid;
  save(state);
  notify();
  return { user: publicUser(record) };
}

function signedInRecord(state) {
  if (!state.session) throw new FirebaseError('auth/requires-recent-login', 'Sign in first.');
  return state.users[state.session];
}

export async function updatePassword(_user, newPassword) {
  await sleep();
  if (String(newPassword).length < 6) throw new FirebaseError('auth/weak-password');
  const state = load();
  const record = signedInRecord(state);
  record.salt = randomSalt();
  record.passwordHash = await hashPassword(newPassword, record.salt);
  save(state);
}

export async function updateEmail(_user, email) {
  await sleep();
  if (!/^\S+@\S+\.\S+$/.test(String(email))) throw new FirebaseError('auth/invalid-email');
  const state = load();
  signedInRecord(state).email = String(email);
  save(state);
  notify();
}

export async function sendEmailVerification() {
  await sleep();
  console.log('[mock] a verification email would be sent to', signedInRecord(load()).email);
}
