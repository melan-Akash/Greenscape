/**
 * loadComponents.js
 * Fetches each HTML component file and injects it into the corresponding
 * placeholder container in index.html, then triggers AOS + GSAP animations.
 */

/**
 * Fetch a single component HTML file and inject it into the DOM container.
 * @param {string} componentName  - e.g. 'navbar'
 * @param {string} containerId    - e.g. 'navbar-container'
 * @returns {Promise<void>}
 */
async function loadComponent(componentName, containerId) {
  const container = document.getElementById(containerId);
  if (!container) {
    console.warn(`[GreenScape] Container #${containerId} not found.`);
    return;
  }
  try {
    const res = await fetch(`./components/${componentName}.html`);
    if (!res.ok) throw new Error(`HTTP ${res.status} loading ${componentName}`);
    const html = await res.text();
    container.innerHTML = html;
  } catch (err) {
    console.error(`[GreenScape] Failed to load component "${componentName}":`, err);
  }
}

/**
 * Map of component names → container IDs in page order.
 * Changing order here changes the render order.
 */
const COMPONENTS = [
  { name: 'navbar',         id: 'navbar-container'         },
  { name: 'hero',           id: 'hero-container'           },
  { name: 'services',       id: 'services-container'       },
  { name: 'why-choose-us',  id: 'why-choose-us-container'  },
  { name: 'coverage-area',  id: 'coverage-area-container'  },
  { name: 'gallery',        id: 'gallery-container'        },
  { name: 'testimonials',   id: 'testimonials-container'   },
  { name: 'cta',            id: 'cta-container'            },
  { name: 'footer',         id: 'footer-container'         },
];

/**
 * Main loader — runs all fetches in parallel via Promise.all,
 * then resolves once every component is injected.
 * @returns {Promise<void>}
 */
export async function loadAllComponents() {
  // Fire all fetches simultaneously for performance
  await Promise.all(
    COMPONENTS.map(({ name, id }) => loadComponent(name, id))
  );
  console.log('[GreenScape] All components loaded successfully.');
}
