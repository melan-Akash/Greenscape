/**
 * animations.js
 * All GSAP, AOS, and vanilla JS animation logic for GreenScape LK.
 * Called once after all components have been injected into the DOM.
 *
 * Sections:
 *  1. AOS (Animate On Scroll) initialisation
 *  2. Navbar — scroll-triggered background blur/opacity change
 *  3. Hero — 3D tilt on mouse move (perspective + rotateX/Y)
 *  4. Hero — Image slideshow with Ken Burns zoom-pan + progress bar
 *  5. Service cards — 3D tilt on hover (cursor-following card lift)
 *  6. Why Choose Us — animated count-up counters
 *  7. Testimonials — vanilla JS slider
 *  8. Mobile hamburger menu toggle
 *  9. Quote form + newsletter handlers
 * 10. GSAP ScrollTrigger scroll-reveal (rotateX fade-in)
 */

/* ══════════════════════════════════════════════════════════════════════
   1. AOS — Animate On Scroll
   ══════════════════════════════════════════════════════════════════════ */
function initAOS() {
  if (typeof AOS === 'undefined') return;
  AOS.init({
    duration: 800,
    easing: 'ease-out-cubic',
    once: true,          // animate once — no re-trigger on scroll back up
    offset: 80,          // trigger 80px before element enters viewport
    delay: 0,
  });
}

/* ══════════════════════════════════════════════════════════════════════
   2. Navbar — scroll triggered glass blur + opacity transition
   ══════════════════════════════════════════════════════════════════════ */
function initNavbar() {
  const navbar   = document.getElementById('main-navbar');
  const navbarWrap = document.getElementById('navbar-container');
  if (!navbar) return;

  let lastScroll = 0;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;

    if (scrollY > 60) {
      // Apply the .scrolled class that CSS uses to trigger the backdrop-filter
      navbarWrap && navbarWrap.classList.add('scrolled');
      navbar.style.background = 'rgba(31, 61, 43, 0.97)';
      navbar.style.backdropFilter = 'blur(20px)';
      navbar.style.boxShadow = '0 4px 32px rgba(0,0,0,0.2)';
    } else {
      navbarWrap && navbarWrap.classList.remove('scrolled');
      navbar.style.background = 'rgba(31, 61, 43, 0.15)';
      navbar.style.backdropFilter = 'blur(8px)';
      navbar.style.boxShadow = 'none';
    }
    lastScroll = scrollY;
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════════════════
   3. Hero — 3D tilt effect on mouse move
      Uses CSS perspective + rotateX/Y to create a depth illusion
      as the user moves the cursor over the hero section.
   ══════════════════════════════════════════════════════════════════════ */
function initHeroTilt() {
  const hero      = document.getElementById('hero');
  const tiltWrap  = document.getElementById('hero-tilt-wrap');
  if (!hero || !tiltWrap) return;

  const MAX_TILT = 6; // maximum degrees of rotation

  hero.addEventListener('mousemove', (e) => {
    // Get cursor position relative to hero center, normalised to [-1, 1]
    const rect   = hero.getBoundingClientRect();
    const xRel   = (e.clientX - rect.left - rect.width  / 2) / (rect.width  / 2);
    const yRel   = (e.clientY - rect.top  - rect.height / 2) / (rect.height / 2);

    // Invert Y so moving up tilts top toward viewer
    const rotX   = -yRel * MAX_TILT;
    const rotY   =  xRel * MAX_TILT;

    tiltWrap.style.transform =
      `perspective(1200px) rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  }, { passive: true });

  // Reset tilt when cursor leaves hero
  hero.addEventListener('mouseleave', () => {
    tiltWrap.style.transition = 'transform 0.6s ease-out';
    tiltWrap.style.transform  = 'perspective(1200px) rotateX(0deg) rotateY(0deg)';
    setTimeout(() => { tiltWrap.style.transition = ''; }, 600);
  });
}

/* ══════════════════════════════════════════════════════════════════════
   4. Hero — parallax background pan on scroll
   ══════════════════════════════════════════════════════════════════════ */
function initHeroParallax() {
  const heroBg = document.getElementById('hero-bg');
  if (!heroBg) return;

  window.addEventListener('scroll', () => {
    const scrollY = window.scrollY;
    // Move background at 40% of scroll speed for parallax depth
    heroBg.style.transform = `translateY(${scrollY * 0.4}px)`;
  }, { passive: true });
}

/* ══════════════════════════════════════════════════════════════════════
   5. Service cards — 3D tilt on hover (cursor-following card lift)
      Each .card-3d element tilts to follow the mouse cursor within
      its parent .card-3d-wrap perspective container.
   ══════════════════════════════════════════════════════════════════════ */
function initCardTilt() {
  const cards = document.querySelectorAll('.card-3d-wrap');
  if (!cards.length) return;

  const MAX = 12; // max tilt degrees

  cards.forEach(wrap => {
    const card = wrap.querySelector('.card-3d');
    if (!card) return;

    wrap.addEventListener('mousemove', (e) => {
      const rect  = wrap.getBoundingClientRect();
      const xRel  = (e.clientX - rect.left  - rect.width  / 2) / (rect.width  / 2);
      const yRel  = (e.clientY - rect.top   - rect.height / 2) / (rect.height / 2);

      const rotX  = -yRel * MAX;
      const rotY  =  xRel * MAX;
      const scale = 1.03; // slight scale-up on hover

      card.style.transform =
        `perspective(800px) rotateX(${rotX}deg) rotateY(${rotY}deg) scale(${scale})`;
    }, { passive: true });

    wrap.addEventListener('mouseleave', () => {
      card.style.transition = 'transform 0.5s ease-out';
      card.style.transform  = 'perspective(800px) rotateX(0deg) rotateY(0deg) scale(1)';
      setTimeout(() => { card.style.transition = ''; }, 500);
    });
  });
}

/* ══════════════════════════════════════════════════════════════════════
   6. Counter — animated count-up on scroll into view
      Uses requestAnimationFrame for smooth easing.
      Triggered once per element when it first enters the viewport.
   ══════════════════════════════════════════════════════════════════════ */
function initCounters() {
  const counters = document.querySelectorAll('.counter');
  if (!counters.length) return;

  /**
   * Eased count-up animation.
   * @param {HTMLElement} el
   * @param {number} target
   * @param {string} suffix   e.g. '+' or '%' or ' Cities'
   * @param {number} duration ms
   */
  function animateCounter(el, target, suffix, duration = 1800) {
    const start     = performance.now();
    const isDecimal = !Number.isInteger(target);

    function step(now) {
      const elapsed  = now - start;
      const progress = Math.min(elapsed / duration, 1);
      // Ease-out cubic
      const eased    = 1 - Math.pow(1 - progress, 3);
      const current  = Math.round(eased * target);

      el.textContent = current + suffix;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        el.textContent = target + suffix; // ensure exact final value
      }
    }
    requestAnimationFrame(step);
  }

  // Use IntersectionObserver to trigger only once when visible
  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting && !entry.target.dataset.counted) {
        entry.target.dataset.counted = 'true';
        const target = parseFloat(entry.target.dataset.target);
        const suffix = entry.target.dataset.suffix || '';
        animateCounter(entry.target, target, suffix);
      }
    });
  }, { threshold: 0.5 });

  counters.forEach(el => observer.observe(el));
}

/* ══════════════════════════════════════════════════════════════════════
   7. Testimonial slider — vanilla JS
      Simple transform-based slide with dot indicators.
      Auto-advances every 6 seconds, pauses on hover.
   ══════════════════════════════════════════════════════════════════════ */
function initTestimonials() {
  const track    = document.getElementById('testimonial-track');
  const viewport = document.getElementById('testimonial-viewport');
  const prevBtn  = document.getElementById('testimonial-prev');
  const nextBtn  = document.getElementById('testimonial-next');
  const dots     = document.querySelectorAll('.testimonial-dot');

  if (!track || !prevBtn || !nextBtn) return;

  const slides   = track.querySelectorAll('.testimonial-slide');
  const total    = slides.length;
  let current    = 0;
  let autoTimer  = null;

  /** Move slider to slide index `idx` */
  function goTo(idx) {
    current = (idx + total) % total; // wrap around
    track.style.transform = `translateX(-${current * 100}%)`;

    // Update dots
    dots.forEach((dot, i) => {
      if (i === current) {
        dot.classList.remove('bg-moss/30', 'w-2', 'h-2', 'mt-0.5');
        dot.classList.add('bg-moss', 'w-3', 'h-3');
      } else {
        dot.classList.remove('bg-moss', 'w-3', 'h-3');
        dot.classList.add('bg-moss/30', 'w-2', 'h-2', 'mt-0.5');
      }
    });
  }

  // Button handlers
  prevBtn.addEventListener('click', () => { clearAutoPlay(); goTo(current - 1); startAutoPlay(); });
  nextBtn.addEventListener('click', () => { clearAutoPlay(); goTo(current + 1); startAutoPlay(); });

  // Dot click handlers
  dots.forEach(dot => {
    dot.addEventListener('click', () => {
      clearAutoPlay();
      goTo(parseInt(dot.dataset.index));
      startAutoPlay();
    });
  });

  // Touch/swipe support for mobile
  let touchStartX = 0;
  viewport.addEventListener('touchstart', e => { touchStartX = e.touches[0].clientX; }, { passive: true });
  viewport.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - touchStartX;
    if (Math.abs(dx) > 40) {
      clearAutoPlay();
      goTo(dx < 0 ? current + 1 : current - 1);
      startAutoPlay();
    }
  }, { passive: true });

  // Auto-play
  function startAutoPlay() {
    autoTimer = setInterval(() => goTo(current + 1), 6000);
  }
  function clearAutoPlay() {
    clearInterval(autoTimer);
  }

  // Pause on hover
  viewport.addEventListener('mouseenter', clearAutoPlay);
  viewport.addEventListener('mouseleave', startAutoPlay);

  // Initial state
  goTo(0);
  startAutoPlay();
}

/* ══════════════════════════════════════════════════════════════════════
   8. Mobile hamburger menu toggle
   ══════════════════════════════════════════════════════════════════════ */
function initHamburger() {
  const btn     = document.getElementById('hamburger-btn');
  const menu    = document.getElementById('mobile-menu');
  const line1   = document.getElementById('ham-line1');
  const line2   = document.getElementById('ham-line2');
  const line3   = document.getElementById('ham-line3');

  if (!btn || !menu) return;

  let open = false;

  btn.addEventListener('click', () => {
    open = !open;
    menu.classList.toggle('open', open);
    btn.setAttribute('aria-expanded', open.toString());

    // Animate hamburger → X
    if (open) {
      line1.style.transform  = 'translateY(8px) rotate(45deg)';
      line2.style.opacity    = '0';
      line3.style.transform  = 'translateY(-8px) rotate(-45deg)';
      line3.style.width      = '100%';
    } else {
      line1.style.transform  = '';
      line2.style.opacity    = '1';
      line3.style.transform  = '';
      line3.style.width      = '75%';
    }
  });

  // Close menu when any mobile nav link is clicked
  menu.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      open = false;
      menu.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      line1.style.transform = line3.style.transform = '';
      line2.style.opacity   = '1';
      line3.style.width     = '75%';
    });
  });
}

/* ══════════════════════════════════════════════════════════════════════
   9. Form handlers — Quote form + Newsletter (UI only)
   ══════════════════════════════════════════════════════════════════════ */

/** Quote form submit — shows success state */
window.handleQuoteForm = function(e) {
  e.preventDefault();
  const btn = document.getElementById('quote-submit');
  const form = document.getElementById('quote-form');
  if (!btn) return;

  // Animate button to success state
  btn.textContent = '✓ Request Sent! We\'ll call you within 24 hours.';
  btn.classList.remove('bg-gold', 'hover:bg-yellow-500', 'text-forest');
  btn.classList.add('bg-moss', 'text-cream');
  btn.disabled = true;

  // Reset after 4 seconds
  setTimeout(() => {
    form.reset();
    btn.textContent = 'Request My Free Quote';
    btn.classList.add('bg-gold', 'hover:bg-yellow-500', 'text-forest');
    btn.classList.remove('bg-moss', 'text-cream');
    btn.disabled = false;
    btn.innerHTML = `<svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z"/></svg> Request My Free Quote`;
  }, 4000);
};

/** Newsletter form submit */
window.handleNewsletter = function(e) {
  e.preventDefault();
  const form  = document.getElementById('newsletter-form');
  const input = document.getElementById('newsletter-email');
  if (!form || !input) return;

  const btn = form.querySelector('button');
  btn.textContent = '✓ Joined!';
  btn.classList.replace('bg-sage', 'bg-moss');
  btn.disabled = true;

  setTimeout(() => {
    form.reset();
    btn.textContent = 'Join';
    btn.classList.replace('bg-moss', 'bg-sage');
    btn.disabled = false;
  }, 3000);
};

/* ══════════════════════════════════════════════════════════════════════
   10. GSAP ScrollTrigger — 3D scroll-reveal
       Sections rotate from rotateX(15deg) opacity(0) → natural state.
       Falls back gracefully if GSAP is not yet loaded.
   ══════════════════════════════════════════════════════════════════════ */
function initGSAPScrollReveal() {
  // GSAP may be deferred — wait for it to be available
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    // Retry after a short delay
    setTimeout(initGSAPScrollReveal, 300);
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  // Animate section headings with a 3D entrance
  const headings = document.querySelectorAll('section h2');
  headings.forEach(h => {
    gsap.fromTo(h,
      { opacity: 0, rotateX: 15, y: 40, transformOrigin: 'top center' },
      {
        opacity: 1, rotateX: 0, y: 0,
        duration: 0.9,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: h,
          start: 'top 88%',
          toggleActions: 'play none none none',
        }
      }
    );
  });

  // Stagger-animate gallery items with a slight 3D pop
  const galleryItems = document.querySelectorAll('.masonry-item');
  if (galleryItems.length) {
    gsap.fromTo(galleryItems,
      { opacity: 0, scale: 0.9, rotateY: 8 },
      {
        opacity: 1, scale: 1, rotateY: 0,
        duration: 0.7,
        ease: 'back.out(1.4)',
        stagger: 0.08,
        scrollTrigger: {
          trigger: '#gallery',
          start: 'top 75%',
          toggleActions: 'play none none none',
        }
      }
    );
  }

  // Hero CTA buttons — gentle float-in
  const heroCTAs = document.querySelectorAll('#hero-cta-primary, #hero-cta-secondary');
  heroCTAs.forEach((btn, i) => {
    gsap.fromTo(btn,
      { opacity: 0, y: 30 },
      { opacity: 1, y: 0, duration: 0.7, delay: 0.5 + i * 0.15, ease: 'power2.out' }
    );
  });
}

/* ══════════════════════════════════════════════════════════════════════
   11. Hero Image Slideshow — Ken Burns + Interactive Project Card + Tabs
       Cycles through 6 slides. Each slide:
         • Fades in over 1.2s
         • Ken Burns zoom-pan plays for the slide duration
         • Progress bar fills from 0→100% over the hold time
         • Region tabs & Dot indicators update
         • Project Card & Caption fade to new project details
   ══════════════════════════════════════════════════════════════════════ */
function initHeroSlideshow() {
  const slides          = document.querySelectorAll('.hero-slide');
  const dots            = document.querySelectorAll('.hero-dot');
  const regionTabs      = document.querySelectorAll('.hero-region-tab');
  const prevBtn         = document.getElementById('hero-prev-btn');
  const nextBtn         = document.getElementById('hero-next-btn');
  const progressBar     = document.getElementById('hero-progress');
  const caption         = document.getElementById('hero-caption');
  const projectLocation = document.getElementById('hero-project-location');
  const projectTitle    = document.getElementById('hero-project-title');
  const projectHighlight= document.getElementById('hero-project-highlight');
  const projectCard     = document.getElementById('hero-project-card');

  if (!slides.length) return;

  // Rich metadata per slide
  const SLIDE_DATA = [
    {
      location: 'Colombo 07 • Western Province',
      title: 'Luxury Tropical Villa Garden Sanctuary',
      highlight: 'King Coconuts & Water Wall',
      caption: 'From tropical paradise gardens in Colombo to misty hill-country retreats in Nuwara Eliya — GreenScape LK designs Sri Lanka’s most breathtaking outdoor spaces.'
    },
    {
      location: 'Kandy Hills • Central Province',
      title: 'Heritage Tea Estate Stone & Floral Landscape',
      highlight: 'Kaduwela Granite Pathways',
      caption: 'Hand-laid granite pathways, sculpted hedges, and heritage stone features — transforming Kandy’s hillside estates into living works of art.'
    },
    {
      location: 'Negombo Coastal Zone • North Western',
      title: 'Exotic Heliconia & Royal Palm Oasis',
      highlight: 'Native Orchid & Fern Canopy',
      caption: 'Heliconias, Royal Palms, Bird of Paradise, and native fronds — curated tropical planting rooted in Sri Lanka’s extraordinary biodiversity.'
    },
    {
      location: 'Nuwara Eliya • 1,800m Hill Country',
      title: 'Misty Cloud-Forest & English Rose Retreat',
      highlight: 'Highland Perennials & Terrace',
      caption: 'Cloud-forest gardens, English rose borders, and cool-weather perennials flourishing at 1,800m elevation in the misty highlands of Nuwara Eliya.'
    },
    {
      location: 'Battaramulla • Capital Region',
      title: 'Zen Minimalist Courtyard & Koi Water Garden',
      highlight: 'Smart Water Filtration & Lighting',
      caption: 'Perfectly striped lawns, koi ponds, and minimalist courtyards — precision garden care for Colombo’s most discerning residents.'
    },
    {
      location: 'Galle Fort • Southern Province Coast',
      title: 'Colonial Courtyard & Coastal Frangipani Garden',
      highlight: 'Monsoon-Hardy Native Flora',
      caption: 'Coastal garden sanctuaries in Galle Fort — where frangipani, bougainvillea, and sea breezes come together in total harmony.'
    }
  ];

  const SLIDE_DURATION = 6000;  // ms each slide is visible
  let current       = 0;
  let progressStart = null;
  let rafId         = null;
  let slideTimer    = null;

  /** Restart Ken Burns CSS animation on target slide */
  function restartKenBurns(slide) {
    const inner = slide.querySelector('.hero-slide-inner');
    if (!inner) return;
    const clone = inner.cloneNode(true);
    inner.parentNode.replaceChild(clone, inner);
  }

  /** Update active state for region tabs and dots */
  function updateNavIndicators(idx) {
    dots.forEach((dot, i) => {
      dot.classList.toggle('active-dot', i === idx);
    });

    regionTabs.forEach((tab, i) => {
      if (i === idx) {
        tab.className = 'hero-region-tab font-heading text-xs px-4 py-2 rounded-xl transition-all duration-300 bg-moss text-cream font-600 shadow-md border border-sage/40 scale-105';
      } else {
        tab.className = 'hero-region-tab font-heading text-xs px-4 py-2 rounded-xl transition-all duration-300 text-cream/70 hover:text-cream hover:bg-white/10';
      }
    });
  }

  /** Animate top progress bar */
  function startProgress() {
    if (rafId) cancelAnimationFrame(rafId);
    progressStart = null;
    if (progressBar) progressBar.style.width = '0%';

    function tick(now) {
      if (!progressStart) progressStart = now;
      const elapsed  = now - progressStart;
      const pct      = Math.min((elapsed / SLIDE_DURATION) * 100, 100);
      if (progressBar) progressBar.style.width = pct + '%';
      if (elapsed < SLIDE_DURATION) {
        rafId = requestAnimationFrame(tick);
      }
    }
    rafId = requestAnimationFrame(tick);
  }

  /** Update Project Card and Caption with smooth fade */
  function updateProjectInfo(idx) {
    const data = SLIDE_DATA[idx];
    if (!data) return;

    if (caption) {
      caption.classList.add('caption-fade');
    }
    if (projectCard) {
      projectCard.style.opacity = '0.4';
      projectCard.style.transform = 'translateY(4px)';
    }

    setTimeout(() => {
      if (caption) {
        caption.textContent = data.caption;
        caption.classList.remove('caption-fade');
      }
      if (projectLocation) projectLocation.textContent = data.location;
      if (projectTitle)    projectTitle.textContent = data.title;
      if (projectHighlight) projectHighlight.textContent = data.highlight;

      if (projectCard) {
        projectCard.style.opacity = '1';
        projectCard.style.transform = 'translateY(0)';
      }
    }, 300);
  }

  /** Switch to slide index */
  function goToSlide(idx) {
    slides[current].classList.remove('active');
    current = (idx + slides.length) % slides.length;

    restartKenBurns(slides[current]);
    slides[current].classList.add('active');

    updateNavIndicators(current);
    updateProjectInfo(current);
    startProgress();
  }

  function startAutoPlay() {
    slideTimer = setInterval(() => goToSlide(current + 1), SLIDE_DURATION);
  }
  function stopAutoPlay() {
    clearInterval(slideTimer);
    if (rafId) cancelAnimationFrame(rafId);
  }

  // Prev / Next button listeners
  if (prevBtn) {
    prevBtn.addEventListener('click', () => {
      stopAutoPlay();
      goToSlide(current - 1);
      startAutoPlay();
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      stopAutoPlay();
      goToSlide(current + 1);
      startAutoPlay();
    });
  }

  // Region tabs click handlers
  regionTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const targetIdx = parseInt(tab.dataset.slideTarget, 10);
      if (!isNaN(targetIdx)) {
        stopAutoPlay();
        goToSlide(targetIdx);
        startAutoPlay();
      }
    });
  });

  // Dot click handlers
  dots.forEach((dot, i) => {
    dot.addEventListener('click', () => {
      stopAutoPlay();
      goToSlide(i);
      startAutoPlay();
    });
  });

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft')  { stopAutoPlay(); goToSlide(current - 1); startAutoPlay(); }
    if (e.key === 'ArrowRight') { stopAutoPlay(); goToSlide(current + 1); startAutoPlay(); }
  });

  // Touch swipe
  let touchX = 0;
  const heroEl = document.getElementById('hero');
  if (heroEl) {
    heroEl.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
    heroEl.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - touchX;
      if (Math.abs(dx) > 50) {
        stopAutoPlay();
        goToSlide(dx < 0 ? current + 1 : current - 1);
        startAutoPlay();
      }
    }, { passive: true });
  }

  // Initial load
  goToSlide(0);
  startAutoPlay();
  console.log('[GreenScape] Luxury Hero slideshow initialised with', slides.length, 'interactive slides.');
}

/* ══════════════════════════════════════════════════════════════════════
   12. Portfolio Filtering & Lightbox Modal Logic
   ══════════════════════════════════════════════════════════════════════ */
const PORTFOLIO_DATA = [
  {
    title: "The Cinnamon Gardens Tropical Modernist Estate",
    category: "Tropical Villa",
    location: "Colombo 07 • Western Province",
    img: "https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=1000&q=85&auto=format&fit=crop",
    description: "A flagship 14,000 sq.ft private estate transformation in Cinnamon Gardens combining Geoffrey Bawa-inspired open-air courtyards, custom granite water cascade walls, mature King Coconuts, and native orchid borders.",
    scope: "14,000 sq.ft Complete Landscape",
    flora: "King Coconut, Ehela, Heliconia",
    time: "6 Weeks",
    system: "IoT Monsoon Rain-Sensing Drip"
  },
  {
    title: "Kaduwela Granite Heritage Pathway & Terraces",
    category: "Hardscaping & Stone",
    location: "Kandy Estate • Central Province",
    img: "https://images.unsplash.com/photo-1585320806297-9794b3e4aaae?w=1000&q=85&auto=format&fit=crop",
    description: "Architectural stone landscaping incorporating locally hand-carved Kaduwela granite pavers, terraced retainers, and aromatic jasmine groundcover built along a steep Kandy hillside slope.",
    scope: "8,500 sq.ft Terracing & Stone",
    flora: "Jasminum flexile, Temple Trees",
    time: "4 Weeks",
    system: "Sub-surface Drainage Channels"
  },
  {
    title: "Exotic Heliconia & Royal Palm Canopy Sanctuary",
    category: "Tropical Planting",
    location: "Negombo Coastal Villa Zone",
    img: "https://images.unsplash.com/photo-1416879595882-3373a0480b5b?w=1000&q=85&auto=format&fit=crop",
    description: "A vibrant multi-tiered tropical frond forest designed for salt-mist coastal tolerance in Negombo. Includes towering Royal Palms, dwarf coconuts, and exotic giant red heliconias.",
    scope: "6,000 sq.ft Garden Canopy",
    flora: "Royal Palms, Red Heliconia, Ferns",
    time: "3 Weeks",
    system: "Automated Sprinkler Grid"
  },
  {
    title: "Cloud Country Rose & Terrace Hill Garden",
    category: "Hill Country",
    location: "Nuwara Eliya Hill Bungalow (1,800m)",
    img: "https://images.unsplash.com/photo-1501854140801-50d01698950b?w=1000&q=85&auto=format&fit=crop",
    description: "Elevated highland garden engineering crafted for Nuwara Eliya's cool climate. Features English heirloom roses, cypress borders, stone fire-pit seating, and cloud-forest tree ferns.",
    scope: "10,000 sq.ft Hillside Grounds",
    flora: "English Roses, Cypress, Tree Ferns",
    time: "5 Weeks",
    system: "Frost-Protected Drip System"
  },
  {
    title: "Architectural Koi Pond & Water Wall Cascade",
    category: "Water Feature",
    location: "Battaramulla Capital Residence",
    img: "https://images.unsplash.com/photo-1521334884684-d80222895322?w=1000&q=85&auto=format&fit=crop",
    description: "A serene eco-balanced water garden featuring a 5,000-liter filtration koi pond, natural basalt water fall cascade, floating lily pads, and submerged LED highlight illumination.",
    scope: "Aqua Garden & Pond Installation",
    flora: "Nymphaea Water Lilies, Papyrus",
    time: "3.5 Weeks",
    system: "Biological UV Bio-Filter System"
  },
  {
    title: "Bentota Beachfront Resort Grounds & Palm Lawn",
    category: "Boutique Resort",
    location: "Bentota Southern Coastal Belt",
    img: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=1000&q=85&auto=format&fit=crop",
    description: "Sprawling commercial resort landscape engineering designed to handle high foot traffic, tropical monsoon downpours, and ocean salt breeze while remaining impeccably lush year-round.",
    scope: "25,000 sq.ft Resort Grounds",
    flora: "Bermuda Grass, Frangipani, Palms",
    time: "8 Weeks",
    system: "Commercial High-Volume Sprinklers"
  },
  {
    title: "Minimalist Zen Courtyard & Bamboo Sanctuary",
    category: "Zen Courtyard",
    location: "Cinnamon Gardens • Colombo 07",
    img: "https://images.unsplash.com/photo-1466692476868-aef1dfb1e735?w=1000&q=85&auto=format&fit=crop",
    description: "An indoor-outdoor urban courtyard for meditation and quiet luxury. Combines fine gravel raking zones, golden bamboo privacy screens, smoothed black river pebbles, and minimalist lighting.",
    scope: "3,200 sq.ft Courtyard Space",
    flora: "Golden Bamboo, Moss, Bonsai Ficus",
    time: "2.5 Weeks",
    system: "Micro-Drip & Mist Irrigation"
  },
  {
    title: "Galle Fort Colonial Courtyard & Alfresco Dining",
    category: "Outdoor Living",
    location: "Galle Fort Historic Zone",
    img: "https://images.unsplash.com/photo-1600585154526-990dced4db0d?w=1000&q=85&auto=format&fit=crop",
    description: "Historic courtyard restoration within Galle Fort walls. Features coral-stone boundary garden beds, frangipani shade trees, timber pergola, and custom stone outdoor dining space.",
    scope: "4,500 sq.ft Historic Courtyard",
    flora: "Plumeria (Temple Tree), Bougainvillea",
    time: "4 Weeks",
    system: "Deep Soil Root Drip Lines"
  }
];

function initPortfolioFilters() {
  const filterBtns = document.querySelectorAll('.portfolio-filter-btn');
  const items      = document.querySelectorAll('#portfolio-grid .masonry-item');

  if (!filterBtns.length || !items.length) return;

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      // Update active button styles
      filterBtns.forEach(b => {
        b.className = 'portfolio-filter-btn px-5 py-2.5 rounded-2xl font-heading text-xs font-600 transition-all duration-300 bg-white/10 text-cream/80 hover:text-cream hover:bg-white/20 border border-white/10';
      });
      btn.className = 'portfolio-filter-btn px-5 py-2.5 rounded-2xl font-heading text-xs font-600 transition-all duration-300 bg-moss text-cream shadow-md border border-sage/40 scale-105';

      // Filter portfolio items
      items.forEach(item => {
        const cat = item.dataset.category;
        if (filter === 'all' || cat === filter) {
          item.style.display = 'block';
          item.style.opacity = '1';
          item.style.transform = 'scale(1)';
        } else {
          item.style.opacity = '0';
          item.style.transform = 'scale(0.95)';
          setTimeout(() => {
            if (item.dataset.category !== filter && filter !== 'all') {
              item.style.display = 'none';
            }
          }, 300);
        }
      });
    });
  });
}

// Global modal functions window binding
window.openPortfolioModal = function(idx) {
  const modal = document.getElementById('portfolio-modal');
  const data  = PORTFOLIO_DATA[idx];
  if (!modal || !data) return;

  document.getElementById('modal-img').src = data.img;
  document.getElementById('modal-category').textContent = data.category;
  document.getElementById('modal-title').textContent = data.title;
  document.getElementById('modal-location').textContent = data.location;
  document.getElementById('modal-description').textContent = data.description;
  document.getElementById('modal-scope').textContent = data.scope;
  document.getElementById('modal-flora').textContent = data.flora;
  document.getElementById('modal-time').textContent = data.time;
  document.getElementById('modal-system').textContent = data.system;

  modal.classList.remove('opacity-0', 'pointer-events-none');
  modal.classList.add('opacity-100');
  document.body.style.overflow = 'hidden';
};

window.closePortfolioModal = function() {
  const modal = document.getElementById('portfolio-modal');
  if (!modal) return;
  modal.classList.remove('opacity-100');
  modal.classList.add('opacity-0', 'pointer-events-none');
  document.body.style.overflow = '';
};

/* ══════════════════════════════════════════════════════════════════════
   MAIN EXPORT — called by main.js after all components load
   ══════════════════════════════════════════════════════════════════════ */
export function initAnimations() {
  initAOS();
  initNavbar();
  initHeroTilt();
  initHeroSlideshow();
  initCardTilt();
  initCounters();
  initTestimonials();
  initHamburger();
  initPortfolioFilters();
  initGSAPScrollReveal();
  console.log('[GreenScape] All animations & interactive portfolio initialised.');
}

