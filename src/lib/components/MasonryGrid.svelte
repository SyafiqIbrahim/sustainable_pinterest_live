<script>
  // ======================================================
  // IMPORTS
  // ======================================================

  // Pin component is reused for every item
  // Reusability reduces duplicated markup & logic (green practice)

  import Pin from './Pin.svelte';

  // ======================================================
  
  // ======================================================
  // PROPS
  // ======================================================

  // pins: full dataset (parent controls data growth)
  // onPinClick: callback passed from parent (no global listeners)

  export let pins = [];
  export let onPinClick = () => {};

  // ======================================================

  // ======================================================
  // VIRTUALIZATION STATE
  // ======================================================

  // These values are bound reactively to the window/grid
  // Avoids polling or manual DOM queries (energy-efficient)

  let innerWidth = 0;
  let innerHeight = 0;
  let scrollY = 0;

  // Used to calculate accurate column width once grid is mounted
  let gridClientWidth = 0;

  // ======================================================

  // ======================================================
  // CONFIGURATION CONSTANTS
  // ======================================================

  // Constants prevent magic numbers and unnecessary recalculation

  const GAP = 24;             // Matches CSS gap (1.5rem)
  const TEXT_OFFSET = 110;    // Estimated height of title + description
  const OVERSCAN = 600;       // Buffer zone for smoother scrolling

  // ======================================================

  // ======================================================
  // RESPONSIVE COLUMN CALCULATION
  // ======================================================

  // Green Practice:
  // - Pure calculation based on viewport width
  // - No ResizeObserver or expensive listeners

  let numColumns = 3;
  $: if (innerWidth < 600) {
    numColumns = 1;
  } else if (innerWidth < 900) {
    numColumns = 2;
  } else if (innerWidth < 1200) {
    numColumns = 3;
  } else if (innerWidth < 1500) {
    numColumns = 4;
  } else {
    numColumns = 5;
  }

  // ======================================================

  // ======================================================
  // LAYOUT COMPUTATION + VIRTUALIZATION
  // ======================================================

  // Green Practice:
  // - Only items within (or near) viewport are rendered
  // - Dramatically reduces DOM nodes, memory usage and CPU work

  let virtualColumns = [];

  $: {

    // --------------------------------------------------
    // A. COLUMN WIDTH CALCULATION
    // --------------------------------------------------

    // Use grid width if available, fallback to window width
    // → Prevents layout thrashing during initial mount

    const availableWidth = gridClientWidth || innerWidth; 

    // (Container width - total gaps) / number of columns
    const colWidth = (availableWidth - ((numColumns - 1) * GAP)) / numColumns;

    // --------------------------------------------------
    // B. DISTRIBUTE PINS INTO COLUMNS
    // --------------------------------------------------

    const cols = Array.from({ length: numColumns }, () => ({
      items: [],
      totalHeight: 0
    }));

    pins.forEach((pin, i) => {

        // GREEN OPTIMIZATION:
        // Use pre-known image dimensions to avoid:
        // - Image decoding before layout
        // - Layout shifts (CLS)

        const imgW = pin.width || 300; 
        const imgH = pin.height || 300;

        // Calculate rendered height based on aspect ratio
        const aspectRatio = imgH / imgW;
        const renderImgHeight = colWidth * aspectRatio;

        // Full card height (image + text)
        const cardHeight = renderImgHeight + TEXT_OFFSET;

        // Assign pin to a column (balanced distribution)
        const colIndex = i % numColumns;
        const currentTop = cols[colIndex].totalHeight;

        cols[colIndex].items.push({
            pin,
            top: currentTop,
            height: cardHeight
        });

        // Increment column height accumulator
        cols[colIndex].totalHeight += cardHeight + GAP;
    });

    // --------------------------------------------------
    // C. VIRTUALIZATION (VIEWPORT SLICING)
    // --------------------------------------------------

    // Only render pins intersecting the viewport + overscan buffer

    virtualColumns = cols.map(col => {
        const viewTop = scrollY - OVERSCAN;
        const viewBottom = scrollY + innerHeight + OVERSCAN;

        // Filter items: only keep those overlapping the view window
        const visibleItems = col.items.filter(item => {
            const itemBottom = item.top + item.height;
            return itemBottom > viewTop && item.top < viewBottom;
        });

        // ------------------------------------------------
        // SPACER CALCULATION
        // ------------------------------------------------
        
        // Padding simulates the space taken by non-rendered items
        // → Maintains scroll height without DOM cost

        let paddingTop = 0;
        let paddingBottom = 0;

        if (visibleItems.length > 0) {
            const first = visibleItems[0];
            const last = visibleItems[visibleItems.length - 1];
            paddingTop = first.top;

            // Remaining height at bottom
            paddingBottom = col.totalHeight - (last.top + last.height);

        } else {

            // Edge cases: viewport completely above or below items
            if (col.items.length > 0 && col.items[0].top > viewBottom) {
                 paddingTop = 0; // We are above them
                 paddingBottom = col.totalHeight; 

            } else {
                 paddingTop = col.totalHeight; // We are below them
            }
        }

        return {
            visibleItems,
            paddingTop,
            paddingBottom
        };
    });
  }

  // ======================================================

</script>

<!-- 
======================================================
WINDOW BINDINGS
======================================================
Green Practice:
- Uses Svelte reactive bindings instead of event listeners
- No manual add/removeEventListener overhead
-->

<svelte:window bind:innerWidth bind:innerHeight bind:scrollY />

<!-- 
======================================================
MASONRY GRID
======================================================
Only visible items are rendered into the DOM
-->

<section class="masonry-grid" bind:clientWidth={gridClientWidth}>
  {#each virtualColumns as column}
    <div 
      class="masonry-column" 
      style="padding-top: {column.paddingTop}px; padding-bottom: {column.paddingBottom}px;"
    >
      {#each column.visibleItems as item (item.pin.id)}
        <Pin pin={item.pin} onClick={() => onPinClick(item.pin)} />
      {/each}
    </div>
  {/each}
</section>

<style>

/* 
======================================================
GRID STYLES
====================================================== 
*/

  .masonry-grid {
    display: flex;
    gap: 1.5rem;
    padding-bottom: 2rem;
    width: 100%; 
  }

  .masonry-column {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
    flex: 1;
    min-width: 0;
    box-sizing: border-box; 
  }
</style>