<script>
  import { onMount } from 'svelte';
  import { auth, db } from '../firebase.js';
  import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from '$lib/firebase-mock/auth.js';
  import { collection, doc, getDocs, setDoc } from '$lib/firebase-mock/firestore.js';
  import MockBanner from '$lib/MockBanner.svelte';
  import ProfileCard from '$lib/ProfileCard.svelte';

  const AVATAR = "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 50 50'%3E%3Crect width='50' height='50' rx='25' fill='%23cbd5e1'/%3E%3Ccircle cx='25' cy='20' r='9' fill='white'/%3E%3Cellipse cx='25' cy='42' rx='15' ry='11' fill='white'/%3E%3C/svg%3E";

  let user = $state(null);         
  let profiles = $state([]);        
  let loading = $state(false);
  let showGoogleSignInConfirmation = $state(false);
  let showSignOutConfirmation = $state(false);
  let toast = $state({ text: '', kind: 'info' });
  let name = $state('');
  let hobby = $state('');
  let food = $state('');
  let color = $state('#3b82f6');

  onMount(() =>
    onAuthStateChanged(auth, (signedIn) => {
      user = signedIn;
      if (signedIn) displayProfiles();
      else profiles = [];
    })
  );

  function showToast(text, kind = 'info') {
    toast = { text, kind };
    setTimeout(() => (toast = { text: '', kind: 'info' }), 3000);
  }

  function signInWithGoogle() {
    showGoogleSignInConfirmation = true;
  }

  async function confirmGoogleSignIn() {
    showGoogleSignInConfirmation = false;
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      showToast(`Welcome, ${result.user.displayName || 'Anonymous'}!`, 'success');
    } 
    
    catch (error) {
      console.error('Sign-in error:', error.message);
      showToast(`Sign-in failed: ${error.message}`, 'error');
    }
  }

  async function saveProfile(event) {
    event.preventDefault();
    if (!user) {
      showToast('Please sign in first!', 'error');
      return;
    }
    loading = true;
    try {
      const profileRef = doc(db, "profiles", user.uid);

      await setDoc(profileRef, {
        userId: user.uid,
        name,
        hobby,
        food, 
        color
      });

      showToast('Profile saved successfully!', 'success');
      name = hobby = food = '';
      color = '#3b82f6';
      await displayProfiles();
    } 
    
    catch (error) {
      console.error('Error saving profile:', error);
      showToast(`Failed to save: ${error.message}`, 'error');
    } 
    
    finally {
      loading = false;
    }
  }

  async function displayProfiles() {
    loading = true;
    try {
      const profilesSnapshot = await getDocs(collection(db, "profiles"));

      profiles = profilesSnapshot.docs.map((profileDoc) => ({
        ...profileDoc.data(),
        userId: profileDoc.id
      }));
    } 
    
    catch (error) {
      console.error('Error loading profiles:', error);
      showToast('Failed to load profiles', 'error');
    } 
    
    finally {
      loading = false;
    }
  }

  function signOutUser() {
    showSignOutConfirmation = true;
  }

  async function confirmSignOutUser() {
    showSignOutConfirmation = false;
    try {
      await signOut(auth);
      showToast('Signed out successfully', 'success');
    } catch (error) {
      showToast('Sign-out failed', 'error');
    }
  }
</script>

<div class="page">
  <div class="container">
    <MockBanner />

    <header>
      <h1>Firebase Profile Saver</h1>
      <p>Share your favourite things with the community!</p>
    </header>

    {#if user}
      <div class="card auth-card" id="signed-in">
        <div class="user-info">
          <img src={user.photoURL ?? AVATAR} alt="" class="user-photo" />
          <div>
            <h3 id="user-name">{user.displayName || 'Anonymous'}</h3>
            <p id="user-email" class="muted">{user.email}</p>
          </div>
        </div>
        <button id="sign-out-btn" class="btn secondary" onclick={signOutUser}>Sign out</button>
      </div>

      <div class="card">
        <h2>Create your profile</h2>
        <p class="muted">Tell us about yourself.</p>
        <form id="profile-form" onsubmit={saveProfile}>
          <label for="name">Your name</label>
          <input type="text" id="name" bind:value={name} placeholder="Enter your name" required />
          <label for="hobby">Favourite hobby</label>
          <input type="text" id="hobby" bind:value={hobby} placeholder="What do you love doing?" required />
          <label for="food">Favourite food</label>
          <input type="text" id="food" bind:value={food} placeholder="Your favourite meal or snack" required />
          <label for="color">Favourite colour</label>
          <input type="color" id="color" bind:value={color} required />
          <button type="submit" class="btn primary full" disabled={loading}>Save to database</button>
        </form>
      </div>

      <h2>Community profiles</h2>
      {#if profiles.length > 0}
        <div class="profiles-grid" id="profiles-container">
          {#each profiles as profile (profile.userId)}
            <ProfileCard {profile} />
          {/each}
        </div>
      {:else}
        <p id="no-profiles" class="muted">No profiles yet. Be the first to share yours!</p>
      {/if}
    {:else}
      <div class="card auth-card" id="signed-out">
        <h2>Welcome!</h2>
        <p class="muted">Sign in to create and view profiles. The preview shows a pretend Google account: no popup opens.</p>
        <button id="sign-in-btn" class="btn primary" onclick={signInWithGoogle}>Sign in with Google</button>
      </div>
    {/if}

    {#if loading}
      <p class="loading" id="loading">Loading...</p>
    {/if}
    {#if showGoogleSignInConfirmation}
      <div class="modal-backdrop">
        <dialog
          open
          class="confirmation-modal"
          aria-labelledby="google-sign-in-title"
          aria-describedby="google-sign-in-message"
        >
          <h2 id="google-sign-in-title">Continue with Google?</h2>
          <p id="google-sign-in-message">
            Do you want to continue sign in with Google by using mock.google.user@example.com?
          </p>
          <div class="modal-actions">
            <button class="btn secondary" onclick={() => (showGoogleSignInConfirmation = false)}>
              Cancel
            </button>
            <button class="btn primary" onclick={confirmGoogleSignIn}>Confirm</button>
          </div>
        </dialog>
      </div>
    {/if}
    {#if showSignOutConfirmation}
      <div class="modal-backdrop">
        <dialog
          open
          class="confirmation-modal"
          aria-labelledby="sign-out-title"
          aria-describedby="sign-out-message"
        >
          <h2 id="sign-out-title" class="sign-out-text">Sign out?</h2>
          <p id="sign-out-message" class="sign-out-text">
            Are you sure you want to sign out of your account?
          </p>
          <div class="modal-actions">
            <button class="btn secondary" onclick={() => (showSignOutConfirmation = false)}>
              Cancel
            </button>
            <button class="btn danger" onclick={confirmSignOutUser}>Sign out</button>
          </div>
        </dialog>
      </div>
    {/if}
    {#if toast.text}
      <div id="toast" class="toast {toast.kind}">{toast.text}</div>
    {/if}
  </div>
</div>

<style>
  :global(body) {
    margin: 0;
  }

  .page {
    min-height: 100vh;
    padding: 1.5rem;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
    line-height: 1.5;
    color: #111827;
  }

  .container {
    max-width: 900px;
    margin: 0 auto;
    padding: 2rem;
    background: white;
    border-radius: 16px;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2);
  }

  header {
    text-align: center;
    margin-bottom: 1.5rem;
    padding-bottom: 1rem;
    border-bottom: 2px solid #e5e7eb;
  }

  h1 {
    margin: 0 0 0.25rem;
    font-size: 2rem;
    color: #e65100;
  }

  .muted {
    color: #6b7280;
  }

  .card {
    margin-bottom: 1.5rem;
    padding: 1.5rem;
    background: #f9fafb;
    border: 1px solid #e5e7eb;
    border-radius: 12px;
  }

  .auth-card {
    text-align: center;
  }

  .modal-backdrop {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: grid;
    place-items: center;
    padding: 1rem;
    background: rgba(17, 24, 39, 0.55);
  }

  .confirmation-modal {
    position: relative;
    width: min(100%, 420px);
    margin: 0;
    padding: 1.5rem;
    border: 0;
    border-radius: 12px;
    background: white;
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.25);
  }

  .confirmation-modal h2 {
    margin: 0 0 0.75rem;
  }

  .confirmation-modal p {
    margin: 0;
  }

  .sign-out-text {
    color: #dc2626;
  }

  .modal-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.75rem;
    margin-top: 1.5rem;
  }

  .user-info {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 1rem;
    margin-bottom: 1rem;
  }

  .user-info h3,
  .user-info p {
    margin: 0;
    text-align: left;
  }

  .user-photo {
    width: 50px;
    height: 50px;
    border-radius: 50%;
  }

  form {
    display: grid;
    gap: 0.4rem;
  }

  label {
    margin-top: 0.4rem;
    font-weight: 600;
    font-size: 0.9rem;
  }

  input {
    padding: 0.55rem 0.7rem;
    border: 1px solid #d1d5db;
    border-radius: 8px;
    font: inherit;
  }

  input[type='color'] {
    height: 2.6rem;
    padding: 0.15rem;
  }

  .btn {
    padding: 0.6rem 1.2rem;
    border: none;
    border-radius: 8px;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }

  .btn:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }

  .primary {
    background: #3b82f6;
    color: white;
  }

  .secondary {
    background: #e5e7eb;
    color: #111827;
  }

  .danger {
    background: #dc2626;
    color: white;
  }

  .full {
    margin-top: 0.8rem;
  }

  .profiles-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
    gap: 1rem;
  }

  .loading {
    text-align: center;
    color: #6b7280;
  }

  .toast {
    position: fixed;
    right: 1.5rem;
    bottom: 1.5rem;
    padding: 0.75rem 1.1rem;
    border-radius: 8px;
    color: white;
    background: #374151;
  }

  .toast.success {
    background: #10b981;
  }

  .toast.error {
    background: #ef4444;
  }
</style>
