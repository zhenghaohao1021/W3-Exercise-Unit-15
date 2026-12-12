import "clsx";
function initializeApp(config, name = "[DEFAULT]") {
  const app = { name, options: { ...config, mock: true } };
  return app;
}
initializeApp({ apiKey: "mock", projectId: "mock-project" });
function MockBanner($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="mock-banner svelte-eaua2n" role="note"><span>Simulated Firebase: everything runs in your browser and nothing is sent to Google. Your data is saved in this note on this device.</span> <button type="button" class="svelte-eaua2n">Reset mock data</button></div>`);
  });
}
function _page($$renderer, $$props) {
  $$renderer.component(($$renderer2) => {
    $$renderer2.push(`<div class="page svelte-1uha8ag"><div class="container svelte-1uha8ag">`);
    MockBanner($$renderer2);
    $$renderer2.push(`<!----> <header class="svelte-1uha8ag"><h1 class="svelte-1uha8ag">Firebase Profile Saver</h1> <p>Share your favourite things with the community!</p></header> `);
    {
      $$renderer2.push(`<!--[-1--><div class="card auth-card svelte-1uha8ag" id="signed-out"><h2>Welcome!</h2> <p class="muted svelte-1uha8ag">Sign in to create and view profiles. The preview shows a pretend Google account: no popup opens.</p> <button id="sign-in-btn" class="btn primary svelte-1uha8ag">Sign in with Google</button></div>`);
    }
    $$renderer2.push(`<!--]--> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--> `);
    {
      $$renderer2.push("<!--[-1-->");
    }
    $$renderer2.push(`<!--]--></div></div>`);
  });
}
export {
  _page as default
};
