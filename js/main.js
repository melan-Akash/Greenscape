/**
 * main.js — GreenScape LK entry point
 *
 * Orchestrates the full page load sequence:
 *   1. Wait for DOMContentLoaded
 *   2. Load all HTML components in parallel
 *   3. Initialise all animations once components are in the DOM
 */

import { loadAllComponents } from './components/loadComponents.js';
import { initAnimations }    from './components/animations.js';

// ── Guard: ensure DOM is ready before injecting components ──────────
document.addEventListener('DOMContentLoaded', async () => {
  console.log('[GreenScape LK] Booting page...');

  try {
    // Step 1: Inject all component HTML into placeholder containers
    await loadAllComponents();

    // Step 2: Initialise AOS, GSAP, hero tilt, counters, slider, etc.
    initAnimations();

    // Step 3: Remove any loading states (none defined, but hook is here for future use)
    document.body.classList.add('page-ready');

    console.log('[GreenScape LK] Page ready. 🌿');
  } catch (err) {
    console.error('[GreenScape LK] Critical load error:', err);
  }
});
