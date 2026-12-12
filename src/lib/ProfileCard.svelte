<script>
  // Provided: draws one saved profile. Svelte writes the text safely, so a name like <b>Ada</b> shows as typed.
  let { profile } = $props();
</script>

<div class="profile-card" style="border-color: {profile.color}">
  <div class="profile-header" style="background: {profile.color}33">
    <span class="swatch" style="background: {profile.color}"></span>
    <h3>{profile.name}</h3>
  </div>
  <div class="profile-body">
    <p><strong>Hobby:</strong> {profile.hobby}</p>
    <p><strong>Food:</strong> {profile.food}</p>
    <p><strong>Colour:</strong> {profile.color}</p>
  </div>
</div>

<style>
  .profile-card {
    border: 2px solid #ddd;
    border-radius: 12px;
    overflow: hidden;
    background: white;
  }

  .profile-header {
    display: flex;
    align-items: center;
    gap: 0.6rem;
    padding: 0.75rem 1rem;
  }

  .profile-header h3 {
    margin: 0;
    font-size: 1.1rem;
  }

  .swatch {
    width: 1.1rem;
    height: 1.1rem;
    border-radius: 50%;
    flex: none;
  }

  .profile-body {
    padding: 0.75rem 1rem;
  }

  .profile-body p {
    margin: 0.25rem 0;
  }
</style>
