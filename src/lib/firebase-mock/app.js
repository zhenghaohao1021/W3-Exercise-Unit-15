// firebase-mock/app.js — the same function names as 'firebase/app'. There is no server: initializeApp just remembers a name.
// To use the real thing later, change the import in src/firebase.js back to 'firebase/app'.
const apps = [];

export function initializeApp(config, name = '[DEFAULT]') {
  const app = { name, options: { ...config, mock: true } };
  apps.push(app);
  return app;
}

export const getApps = () => [...apps];
export const getApp = (name = '[DEFAULT]') => apps.find((app) => app.name === name) ?? initializeApp({}, name);
