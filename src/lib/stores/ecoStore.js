import { writable } from 'svelte/store';
import { browser } from '$app/environment';

// Determine the initial state
let initialValue = false;

if (browser) {
  // Check Local Storage first
  const stored = localStorage.getItem('eco-mode');
  
  if (stored !== null) {
    // If user has manually chosen before, respect that
    initialValue = stored === 'true';
  }
}

export const ecoMode = writable(initialValue);

// Subscribe and Save
// Whenever the value changes, save it to localStorage automatically
if (browser) {
  ecoMode.subscribe((value) => {
    localStorage.setItem('eco-mode', String(value));
  });
}