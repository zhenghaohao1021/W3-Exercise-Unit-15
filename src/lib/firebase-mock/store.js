// ═══════════════════════════════════════════════════════════════════════════
// firebase-mock/store.js — a stand-in for Firebase's servers that lives in YOUR browser.
// Pre-built: leave it as it is. Nothing here talks to the internet; the data is kept in
// localStorage (this note keeps it for you), so it is yours only and is wiped by reset().
// ═══════════════════════════════════════════════════════════════════════════
/* global localStorage, setTimeout */
const KEY = 'firebase-mock-v1';

/** Pretend network time, so loading spinners and "await" have something to wait for. */
export const LATENCY_MS = 250;
export const sleep = (ms = LATENCY_MS) => new Promise((resolve) => setTimeout(resolve, ms));

const fresh = () => ({ users: {}, session: null, docs: {}, nextId: 1 });

export function load() {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY));
    return stored && typeof stored === 'object' ? stored : fresh();
  } catch {
    return fresh();
  }
}

export function save(state) {
  localStorage.setItem(KEY, JSON.stringify(state));
}

/** Wipe every mock user, session and document (the "Reset mock data" button calls this). */
export function reset() {
  localStorage.removeItem(KEY);
}

/** Same shape as a real FirebaseError: `code` is what your catch block reads. */
export class FirebaseError extends Error {
  constructor(code, message) {
    super(message || `Firebase: Error (${code}).`);
    this.name = 'FirebaseError';
    this.code = code;
  }
}
