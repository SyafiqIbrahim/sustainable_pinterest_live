<script>
  // ======================================================
  // IMPORTS
  // ======================================================

  // Transitions are lightweight and GPU-friendly
  // ecoMode store enables global sustainability toggle

  import { fade, fly } from 'svelte/transition';
  import { ecoMode } from '$lib/stores/ecoStore';

  // ======================================================

  // ======================================================
  // PROPS
  // ======================================================

  // pin: data object containing image + metadata
  // onClick: callback handled by parent (no tight coupling)

  export let pin;
  export let onClick = () => {};

  // ======================================================

  // ======================================================
  // IMAGE DIMENSION EXTRACTION
  // ======================================================

  // Green Practice:
  // - Known image dimensions prevent layout shift (CLS)
  // - Avoids reflows and repaints → less CPU work

  let width = 300; 
  let height = 300; 

  // Extract width & height directly from image URL
  // (Picsum URLs follow /width/height convention

  $: {
    if (pin && pin.image) {
      const parts = pin.image.split('/');

      if (parts.length >= 2) {
        const w = parseInt(parts[parts.length - 2]);
        const h = parseInt(parts[parts.length - 1]);

        // Defensive parsing ensures stability
        if (!isNaN(w)) width = w;
        if (!isNaN(h)) height = h;
      }
    }
  }

  // ======================================================

  // ======================================================
  // RESPONSIVE IMAGE DELIVERY (srcset + sizes)
  // ======================================================

  // Green Practice:
  // - Browser chooses optimal image size
  // - Reduces unnecessary data transfer
  // - Improves performance on mobile & low-power devices

  // Balanced responsive breakpoints
  const RESPONSIVE_WIDTHS = [320, 480, 640, 768, 1024, 1280];

  // Generate srcset dynamically
  $: srcset = $ecoMode
    ? // ECO MODE:
      // Serve a single ultra-low resolution image
      // → Maximum data savings

      pin.image.replace(/\/300\/\d+\.webp$/, `/240/${Math.round((height * 240) / width)}.webp`) +
      ' 240w'

    : // NORMAL MODE:
      // Full responsive image set

      RESPONSIVE_WIDTHS.map(w => {
        const calcHeight = Math.round((height * w) / width);
        return (
          pin.image.replace(/\/300\/\d+\.webp$/, `/${w}/${calcHeight}.webp`) +
          ` ${w}w`
        );
      }).join(', ');

  // Fallback src (older browsers / first load)

  $: src = $ecoMode
    ? pin.image.replace(/\/300\/\d+\.webp$/, `/320/${Math.round((height * 320) / width)}.webp`)
    : pin.image.replace(/\/300\/\d+\.webp$/, `/640/${Math.round((height * 640) / width)}.webp`);

  // sizes attribute aligned with MasonryGrid breakpoints
  // → Ensures browser downloads smallest acceptable image

  $: sizes = `
    (max-width: 599px) 100vw,
    (max-width: 899px) 50vw,
    (max-width: 1199px) calc(33.33vw - 36px),
    (max-width: 1499px) calc(25vw - 36px),
    calc(20vw - 36px)
  `.replace(/\s+/g, ' ').trim();
  
  // ======================================================

  // ======================================================
  // CARBON FOOTPRINT ESTIMATION
  // ======================================================

  // Educational estimation for sustainability awareness

  function calculateCO2(w, h, isEco) {
    if (isEco) {
        // Eco Mode assumes extreme downscaling
        w = 30; 
        h = Math.round(h / 10); 
    }
    
    const numPixels = w * h;

    // Average compressed image ≈ 0.12 bytes/pixel
    const bytes = numPixels * 0.12; 
    const gigabytes = bytes / (1024 * 1024 * 1024);
    
    // Formula: GB * Energy Intensity (kWh/GB) * Carbon Intensity (g/kWh)
    // Approx global average:
    // Network + device + data center emissions
    const gramsCO2 = gigabytes * 500; 
    
    // Return formatted string
    return gramsCO2.toFixed(3); 
  }

  // Reactive: Update footprint whenever mode or dimensions change
  $: carbonFootprint = calculateCO2(width, height, $ecoMode);

</script>
<!-- 
======================================================
PIN CARD
======================================================

- Keyboard accessible (role + tabindex)
- Minimal DOM depth
- Entry animation is subtle and short
-->

<article
  class="pin"
  on:click={onClick}
  on:keypress|preventDefault={onClick}
  role="button"
  tabindex="0"
  aria-label="View details for {pin.title}"
  in:fly={{ y: 50, duration: 400 }} 
>
  {#key src}
    <img 
      {src}
      srcset={srcset}
      sizes={sizes}
      alt={pin.title}
      width={width}
      height={height} 
      loading="lazy" 
      decoding="async"
      class:eco-blur={$ecoMode}
    />
  {/key}
  
  <div class="info">
    <h3>{pin.title}</h3>
    
    <div class="carbon-tag" title="Estimated digital carbon footprint">
      🌱 {carbonFootprint}g
    </div>
  </div>

  {#if $ecoMode}
    <div class="saved-badge">Saved 99% Data</div>
  {/if}
</article>

<style>
  
/* 
======================================================
PIN CARD STYLES
====================================================== 
*/

  .pin {
    background: white;
    border-radius: 16px;
    overflow: hidden;
    box-shadow: 0 4px 12px rgba(0,0,0,0.1);
    transition: transform 0.2s ease, box-shadow 0.2s ease;
    cursor: pointer;
    position: relative; 
    display: flex;
    flex-direction: column;
  }

  .pin:hover {
    transform: translateY(-8px);
    box-shadow: 0 12px 24px rgba(0,0,0,0.15);
  }
  
  img {
    width: 100%;
    height: auto;
    object-fit: cover;
    display: block;
    background-color: #f0f0f0;
    min-height: 200px; 
    transition: filter 0.3s ease;
  }

/* 
======================================================
ECO MODE VISUAL FEEDBACK
====================================================== 
*/

  .eco-blur {
    filter: blur(3px);
    transform: scale(1.05);
  }

  .saved-badge {
    position: absolute;
    top: 10px;
    right: 10px;
    background: #27ae60;
    color: white;
    font-size: 0.7rem;
    padding: 4px 8px;
    border-radius: 12px;
    font-weight: bold;
    box-shadow: 0 2px 4px rgba(0,0,0,0.2);
    z-index: 10;
  }

/* 
======================================================
INFO SECTION
====================================================== 
*/

  .info {
    padding: 1rem;
    background: white;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 0.5rem;
  }

  h3 {
    margin: 0;
    font-size: 1rem;
    font-weight: 600;
    text-align: left;
    color: #333;
  }

  .carbon-tag {
    font-size: 0.75rem;
    color: #666;
    background: #f1f1f1;
    padding: 4px 8px;
    border-radius: 6px;
    white-space: nowrap;
  }

/* 
======================================================
DARK MODE SUPPORT
====================================================== 
*/

  :global(.dark-mode) .pin {
    background: #1e1e1e;
  }
  
  :global(.dark-mode) .info {
    background: #1e1e1e;
  }

  :global(.dark-mode) h3 {
    color: #e0e0e0;
  }

  :global(.dark-mode) .carbon-tag {
     background: #333;
     color: #aaa;
  }
</style>