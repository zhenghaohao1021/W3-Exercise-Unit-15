// Firebase wiring for this page. Pre-built: leave this file as it is.
//
// This note uses a SIMULATED Firebase (src/lib/firebase-mock/): the same function names as the real
// firebase/app, firebase/auth and firebase/firestore, answered inside your browser. This is the only file that says
// where those functions come from, and there is no real key in it.
import { initializeApp } from '$lib/firebase-mock/app.js';
import { getAuth } from '$lib/firebase-mock/auth.js';
import { getFirestore } from '$lib/firebase-mock/firestore.js';

export const app = initializeApp({ apiKey: 'mock', projectId: 'mock-project' });
export const auth = getAuth(app);
export const db = getFirestore(app);
