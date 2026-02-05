<script>
  // ======================================================
  // IMPORTS
  // ======================================================

  // onMount: lifecycle hook used sparingly (green practice)
  // MasonryGrid: reusable component → avoids duplication
  // ecoMode: global store → avoids prop drilling & extra re-renders

  import { onMount } from 'svelte';
  import MasonryGrid from '$lib/components/MasonryGrid.svelte';
  import { ecoMode } from '$lib/stores/ecoStore';

  // ======================================================

  // ======================================================
  // HELPER FUNCTION (PURE + REUSABLE)
  // ======================================================

  // Green Practice:
  // - Deterministic layout dimensions prevent excessive reflows
  // - WebP image format reduces bandwidth and energy usage

  function createPin(id) {
    const w = 300;
    const h = Math.floor(Math.random() * (550 - 250 + 1)) + 250;
    return {
      id: id,
      title: `Sustainable Pin ${id}`,
      width: w,
      height: h,
      image: `https://picsum.photos/seed/${id}/${w}/${h}.webp`,
      description: 'Photo description.'
    };
  }

  // ======================================================

  // ======================================================
  // DATA INITIALIZATION
  // ======================================================

  // Green Practice:
  // - Initial batch is limited (30 items) to reduce initial load
  // - Additional content is loaded on demand

  const initialPins = Array.from({ length: 30 }, (_, i) => createPin(i));

  let pins = initialPins;
  let filteredPins = pins;
  let searchQuery = '';
  let isLoading = false;

  // ======================================================

  // ======================================================
  // SEARCH WITH DEBOUNCING
  // ======================================================

  // Green Practice:
  // - Debounce reduces unnecessary computations and DOM updates
  // - Improves performance and lowers CPU usage

  let debounceTimer;

  function handleSearch(event) {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      const query = event.target.value.toLowerCase().trim();
      searchQuery = query;

      if (query === '') {
        filteredPins = pins;
      } else {
        filteredPins = pins.filter(pin =>
          pin.title.toLowerCase().includes(query) ||
          pin.description.toLowerCase().includes(query)
        );
      } 
    }, 300);
  }

  // ======================================================

  // ======================================================
  // LOAD MORE CONTENT
  // ======================================================

  // Green Practice:
  // - Content is loaded incrementally instead of infinite auto-loading
  // - Gives users control and prevents unnecessary network usage

  async function loadMore() {
    if (isLoading) return;
    isLoading = true;

    const nextId = pins.length + 1;
    const newBatch = Array.from({ length: 5 }, (_, i) => {
      const id = nextId + i;
      const pin = createPin(id);
      pin.title = `Random Find ${id}`;
      pin.description = 'New sustainable design added.';
      return pin;
    });

    pins = [...pins, ...newBatch];
    if (searchQuery) {
       filteredPins = pins.filter(pin => 
         pin.title.toLowerCase().includes(searchQuery)
       );
    } else {
       filteredPins = pins;
    }

    isLoading = false;
  }

  // ======================================================

  // ======================================================
  // UI STATE (MODAL + DARK MODE)
  // ======================================================

  let selectedPin = null;
  let darkMode = false;

  // ======================================================

  // ======================================================
  // SYSTEM PREFERENCE DETECTION
  // ======================================================

  // Green Practice:
  // - Respects user OS-level dark mode preference
  // - Reduces user friction and unnecessary UI toggling
  // - Dark mode can save energy on OLED displays

  onMount(() => {
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    if (mediaQuery.matches) {
      darkMode = true;
      document.documentElement.classList.add('dark-mode');
    }

    const handleChange = (e) => {
      darkMode = e.matches;
      document.documentElement.classList.toggle('dark-mode', darkMode);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  });

  function toggleDarkMode() {
    darkMode = !darkMode;
    document.documentElement.classList.toggle('dark-mode', darkMode);
  }

  // ======================================================

</script>

<!-- 
======================================================
PAGE STRUCTURE
======================================================

  - Sidebar: navigation and settings
  - Header: search bar and profile access
  - Main: MasonryGrid component displaying pins
  - Modal: detailed view of selected pin
  - Footer: load more button and green principles note
-->

<svelte:head>
  <title>Sustainable Pinterest</title>
  <link rel="icon" href="/icons/logo.svg" type="image/svg+xml">
</svelte:head>

<div class="app-container" class:dark-mode={darkMode}>
  
  <aside class="sidebar">
    <div class="logo-area" aria-label="Home">
        <img src="/icons/logo.svg" alt="Green Pinterest Logo" class="logo-icon" />
    </div>

    <nav class="nav-links">
      <button class="icon-btn active" aria-label="Home">
        <img src="/icons/home.svg" alt="Home" />
      </button>
      <button class="icon-btn" aria-label="Board" title="Your boards">
        <img src="/icons/board.svg" alt="Board" /> 
      </button>
      <button class="icon-btn" aria-label="Create" title="Create">
        <img src="/icons/add.svg" alt="Create" /> 
      </button>
      <button class="icon-btn" aria-label="Notification" title="Updates">
        <img src="/icons/bell.svg" alt="Notification" /> 
      </button>
      <button class="icon-btn" aria-label="Messages" title="Messages">
        <img src="/icons/message.svg" alt="Messages" /> 
      </button>
    </nav>

    <div class="settings-area">
      <button on:click={toggleDarkMode} class="icon-btn" title="Toggle Dark Mode">
        {darkMode ? '☀️' : '🌙'}
      </button>
      <button on:click={() => $ecoMode = !$ecoMode} class="icon-btn eco-btn" class:eco-active={$ecoMode} title="Toggle Eco Mode">
        {$ecoMode ? '🍃' : '⚪'}
      </button>
      <button class="icon-btn" aria-label="Setting" title="Settings & Support">
        <img src="/icons/setting.svg" alt="Setting" /> 
      </button>
    </div>
  </aside>

  <main>
    <header>
      <div class="search-wrapper">
        <input
          type="text"
          placeholder="Search"
          on:input={handleSearch}
          aria-label="Search pins"
        />
      </div>
      <button class="profile-menu-btn" aria-label="User Profile" title="Your profile">
          <img src="/icons/logo.svg" alt="User Settings" />
      </button>
    </header>

    <MasonryGrid pins={filteredPins} onPinClick={(pin) => selectedPin = pin} />

    {#if selectedPin}
      <div class="modal-backdrop" on:click={() => selectedPin = null}>
        <div class="modal" on:click|stopPropagation>
          <h2>{selectedPin.title}</h2>
          <img src={selectedPin.image} alt={selectedPin.title} />
          <p>{selectedPin.description}</p>
          <button on:click={() => selectedPin = null}>Close</button>
        </div>
      </div>
    {/if}

    <footer>
      <button class="load-more" on:click={loadMore}>Load More</button>
      <p>Green Principles: Minimal JS, Lazy Loading, Reusable Components</p> 
      </footer>
  </main>
</div>

<style>

/* 
======================================================
GLOBAL STYLES
====================================================== 
*/

  :global(body) { 
    margin: 0;
    font-family: system-ui, sans-serif;
    overflow-x: hidden;
  }

/* 
======================================================
APP CONTAINER STYLES
====================================================== 
*/

  .app-container {
    display: flex;
    min-height: 100vh;
    background-color: white;
    transition: background 0.3s ease;
  }

/* 
======================================================
SIDEBAR STYLES
====================================================== 
*/

  .sidebar {
    width: 80px;
    height: 100vh;
    position: sticky;
    top: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 1.5rem 0;
    border-right: 1px solid #ddd;
    background: inherit;
    z-index: 100;
  }

  .logo-area {
    margin-bottom: 2rem;
    cursor: pointer;
  }
  .logo-icon {
    width: 40px;
    height: 40px;
    display: block;
    transition: transform 0.2s ease;
  }

  .logo-area:hover .logo-icon {
    transform: scale(1.1);
  }

  .nav-links {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    flex: 1;
  }

  .settings-area {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    padding-bottom: 3rem;
  }

  .icon-btn {
    width: 48px;
    height: 48px;
    border-radius: 50%;
    border: none;
    background: transparent;
    cursor: pointer;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: background 0.2s;
    border: 2px solid transparent;
    box-sizing: border-box;
  }

  .icon-btn img {
    width: 24px;
    height: 24px;
    display: block;
    transition: transform 0.2s ease;
  }
  
  .icon-btn:hover { background-color: #efefef; }
  .icon-btn.active {
    background-color: transparent;
    border-color: #111;            
  }

  .eco-btn.eco-active {
    background-color: #e8f5e9;
    border: 2px solid #27ae60;
  }

/* 
======================================================
HEADER & MAIN STYLES
====================================================== 
*/

  main { 
    flex: 1; 
    padding: 1.5rem;
  } 

  header {
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 2rem;
    width: 100%; 
    padding: 0 1rem;
    box-sizing: border-box;
    gap: 1rem;
  }
  .profile-menu-btn {
    background: none;
    border: none;
    padding: 0;
    cursor: pointer;
    flex-shrink: 0;
  }

  .profile-menu-btn img {
    width: 40px;
    height: 40px;
    border-radius: 50%;
    object-fit: cover;
    border: 2px solid transparent;
    transition: border-color 0.2s ease, transform 0.2s ease;
    display: block;
  }

  .profile-menu-btn:hover img {
    border-color: #ddd;
    transform: scale(1.05);
  }

  .search-wrapper {
    flex: 1;
    width: 100%;
    max-width: 800px;
  }

  input {
    width: 100%;
    padding: 0.8rem 1.2rem;
    border: none;
    background-color: #e9e9e9;
    border-radius: 24px;
    font-size: 1rem;
    color: #333;
    box-sizing: border-box;
    transition: background-color 0.2s, box-shadow 0.2s;
  }
  input:focus { outline: 2px solid #3498db; background-color: white; }

/* 
======================================================
MODAL & FOOTER STYLES
====================================================== 
*/

  .modal-backdrop {
    position: fixed;
    inset: 0;
    background: rgba(0,0,0,0.85);
    display: grid;
    place-items: center;
    z-index: 1000;
    padding: 1rem; 
  }
  .modal {
    background: white;
    border-radius: 32px;
    max-width: 500px;
    width: 100%;
    padding: 2rem;
    text-align: center; 
  }
  .modal img {
    max-width: 100%;
    height: auto;
    border-radius: 16px;
    margin: 1rem 0;
  }
  .modal button {
    padding: 0.75rem 1.5rem;
    background: #efefef;
    color: #333;
    border: none;
    border-radius: 24px;
    font-weight: bold;
    cursor: pointer;
  }
  .modal button:hover { background: #ddd; }

  .load-more {
    display: block;
    margin: 3rem auto;
    padding: 0.8rem 2rem;
    background: #efefef;
    color: #333;
    border: none;
    border-radius: 24px;
    font-weight: bold;
    cursor: pointer;
  }
  .load-more:hover { background: #e0e0e0; }
  
  footer p { text-align: center; color: #666; font-size: 0.9rem; }

/* 
======================================================
DARK MODE SUPPORT
====================================================== 
*/

  :global(.dark-mode) .app-container { background: #121212; color: #e0e0e0; }
  :global(.dark-mode) .sidebar { border-right-color: #333; }
  :global(.dark-mode) .icon-btn:hover { background-color: #333; }
  :global(.dark-mode) .icon-btn.active { background-color: transparent; border-color: #fff; color: white; }
  :global(.dark-mode) .modal { background: #1e1e1e; }
  :global(.dark-mode) input { background: #333; color: white; }
  :global(.dark-mode) .load-more { background: #333; color: white; }
  :global(.dark-mode) .modal button { background: #333; color: white; }
  :global(.dark-mode) .icon-btn img { filter: invert(1); }
  :global(.dark-mode) .profile-menu-btn:hover img { border-color: #555; }

/* 
======================================================
MOBILE RESPONSIVE STYLES 
====================================================== 
*/

  @media (max-width: 600px) {
    .app-container { flex-direction: column-reverse; }
    
    .sidebar {
      width: 100%;
      height: auto;
      flex-direction: row;
      position: fixed;
      bottom: 0;
      top: auto;
      border-right: none;
      border-top: 1px solid #ddd;
      background: white;
      padding: 0.5rem;
      justify-content: space-around;
    }
    
    .logo-area { display: none; }
    .nav-links { flex-direction: row; gap: 0; justify-content: space-around; }
    .settings-area { flex-direction: row; gap: 0.5rem; padding-bottom: 0; }
    
    main { padding-bottom: 90px; }
    
    :global(.dark-mode) .sidebar { background: #121212; border-top-color: #333; }
  }
</style>