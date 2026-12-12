<script>
  // Pre-built: leave this file as it is. The banner tells you the Firebase on this page is a stand-in.
  import { reset } from '$lib/firebase-mock/store.js';

  function resetMock() {
    reset();
    window.location.reload();
  }
</script>

<div class="mock-banner" role="note">
  <span>Simulated Firebase: everything runs in your browser and nothing is sent to Google. Your data is saved in this note on this device.</span>
  <button type="button" onclick={resetMock}>Reset mock data</button>
</div>

<style>
  .mock-banner {
    display: flex;
    gap: 0.75rem;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    margin: 0 0 1rem;
    padding: 0.6rem 0.9rem;
    background: #fff8e1;
    border: 1px solid #ffd54f;
    border-radius: 8px;
    color: #5d4037;
    font: 0.875rem/1.4 system-ui, sans-serif;
  }

  button {
    padding: 0.3rem 0.7rem;
    border: 1px solid #8d6e63;
    border-radius: 6px;
    background: white;
    color: #5d4037;
    font: inherit;
    cursor: pointer;
  }
</style>
