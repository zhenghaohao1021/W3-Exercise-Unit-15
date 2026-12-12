// firebase-mock/firestore.js — the same function names as 'firebase/firestore' (the common subset), kept in your browser.
// To use the real thing later, change the import in src/firebase.js back to 'firebase/firestore'.
/* global setTimeout */
import { FirebaseError, load, save, sleep } from './store.js';

const watchers = new Set();

export const getFirestore = () => ({ mock: true });
export const serverTimestamp = () => ({ __serverTimestamp: true });
export const collection = (_db, name) => ({ type: 'collection', name });
export const doc = (_db, name, id) => ({ type: 'doc', name, id });
export const where = (field, op, value) => ({ kind: 'where', field, op, value });
export const orderBy = (field, direction = 'asc') => ({ kind: 'orderBy', field, direction });
export const limit = (count) => ({ kind: 'limit', count });
export const query = (ref, ...constraints) => ({ ...ref, constraints });

const stamp = (data) =>
  Object.fromEntries(Object.entries(data).map(([key, value]) => [key, value && value.__serverTimestamp ? Date.now() : value]));

const OPS = {
  '==': (a, b) => a === b,
  '!=': (a, b) => a !== b,
  '<': (a, b) => a < b,
  '<=': (a, b) => a <= b,
  '>': (a, b) => a > b,
  '>=': (a, b) => a >= b,
};

function run(ref, state) {
  let rows = Object.entries(state.docs[ref.name] || {}).map(([id, data]) => ({ id, data: () => ({ ...data }), exists: () => true }));
  for (const c of ref.constraints || []) {
    if (c.kind === 'where') rows = rows.filter((row) => (OPS[c.op] || OPS['=='])(row.data()[c.field], c.value));
    if (c.kind === 'orderBy') rows = [...rows].sort((a, b) => (a.data()[c.field] > b.data()[c.field] ? 1 : -1) * (c.direction === 'desc' ? -1 : 1));
  }
  const cap = (ref.constraints || []).find((c) => c.kind === 'limit');
  if (cap) rows = rows.slice(0, cap.count);
  return { docs: rows, size: rows.length, empty: rows.length === 0, forEach: (fn) => rows.forEach(fn) };
}

const changed = () => watchers.forEach((tick) => tick());

export async function addDoc(ref, data) {
  await sleep();
  const state = load();
  const id = `mock-doc-${state.nextId++}`;
  (state.docs[ref.name] ||= {})[id] = stamp(data);
  save(state);
  changed();
  return { id };
}

export async function setDoc(ref, data) {
  await sleep();
  const state = load();
  (state.docs[ref.name] ||= {})[ref.id] = stamp(data);
  save(state);
  changed();
}

export async function getDocs(ref) {
  await sleep();
  return run(ref, load());
}

export async function getDoc(ref) {
  await sleep();
  const data = (load().docs[ref.name] || {})[ref.id];
  return { id: ref.id, exists: () => data !== undefined, data: () => (data ? { ...data } : undefined) };
}

export async function updateDoc(ref, data) {
  await sleep();
  const state = load();
  if (!(state.docs[ref.name] || {})[ref.id]) throw new FirebaseError('not-found', 'No document to update.');
  Object.assign(state.docs[ref.name][ref.id], stamp(data));
  save(state);
  changed();
}

export async function deleteDoc(ref) {
  await sleep();
  const state = load();
  if (state.docs[ref.name]) delete state.docs[ref.name][ref.id];
  save(state);
  changed();
}

export function onSnapshot(ref, callback) {
  const tick = () => callback(run(ref, load()));
  watchers.add(tick);
  setTimeout(tick, 0);
  return () => watchers.delete(tick);
}
