# 🌿 GreenScape LK — Premium Landscaping & Garden Design Studio

[![Vercel Deployment](https://img.shields.io/badge/Deployment-Vercel-success?style=for-the-badge&logo=vercel)](https://vercel.com)
[![Sri Lanka](https://img.shields.io/badge/Region-Sri%20Lanka-emerald?style=for-the-badge)](https://greenscapelk.com)
[![License](https://img.shields.io/badge/License-MIT-blue?style=for-the-badge)](LICENSE)

A high-end, responsive single-page web application for **GreenScape LK** — Sri Lanka's premier gardening and landscape architecture studio operating across Colombo, Kandy, Galle, Nuwara Eliya, Negombo, and Batticaloa.

---

## ✨ Features & Visual Motion Highlights

- 🌴 **Ken Burns Background Slideshow**: 6 high-resolution Sri Lankan tropical garden slides with smooth zoom-pan transitions and progress indicator.
- 📍 **Interactive Region Tabs**: Clickable location tabs (`Colombo`, `Kandy`, `Tropical Palms`, `Nuwara Eliya`, `Zen Garden`, `Galle Coast`) with dynamic active project card updates.
- 📐 **3D Perspective Tilt**: Mouse movement tilt effect on hero container using vanilla JS.
- 🖼️ **Interactive Portfolio & Lightbox Modal**: Category filters (`Villas`, `Hardscaping`, `Hill Country`, `Water Features`, `Resorts`), Featured Spotlight Banner, and Lightbox Modal case study viewer.
- 🗺️ **Sri Lanka Location Map (`sl2_clean.png`)**: Clean geographic map representation with animated pulse pin hotspots across key provinces.
- 📊 **Animated Stat Counters**: Eased count-up statistics (`10+ Years`, `500+ Gardens`, `9 Cities`, `98% Satisfaction`) using `requestAnimationFrame` & `IntersectionObserver`.
- 💬 **Testimonial Slider**: Vanilla JS card carousel with autoplay, touch swipe, and dot navigation.
- 📱 **Mobile First & Fully Responsive**: Mobile hamburger navigation with smooth transform transitions.

---

## 🛠️ Tech Stack (No Build Tools Required)

- **HTML5**: Semantic single-entry architecture (`index.html`) with dynamic modular component injection.
- **Tailwind CSS**: CDN integration with inline custom ECO color palette configuration (`forest`, `moss`, `sage`, `leaf`, `cream`, `soil`, `terracotta`, `gold`).
- **Vanilla JavaScript**: ES Modules (`main.js`, `loadComponents.js`, `animations.js`).
- **Motion Libraries**: GSAP & ScrollTrigger (3D scroll reveal), AOS (Animate On Scroll).
- **Vercel Ready**: `vercel.json` and `package.json` for one-click static hosting.

---

## 📁 Project Folder Structure

```
landscape/
├── index.html                        # Base HTML entry point & Tailwind configuration
├── README.md                         # Project documentation
├── vercel.json                       # Vercel deployment configuration
├── package.json                      # Static project descriptor
├── assets/
│   ├── sl2_clean.png                 # Sri Lanka map image asset
│   └── images/
│       └── sl2_clean.png
├── components/
│   ├── navbar.html                   # Sticky header navigation
│   ├── hero.html                     # Slideshow, region tabs, project info card, 3D tilt
│   ├── services.html                 # 6 core service cards with 3D tilt
│   ├── why-choose-us.html            # Animated count-up stats & feature blocks
│   ├── coverage-area.html            # Sri Lanka map image with pulse pins
│   ├── gallery.html                  # Portfolio category filters & Lightbox Modal
│   ├── testimonials.html             # Client quote carousel
│   ├── cta.html                      # Quote request form & shimmer banner
│   └── footer.html                   # 4-column corporate footer
└── js/
    ├── main.js                       # Orchestrator entry script
    └── components/
        ├── loadComponents.js         # Parallel component fetcher
        └── animations.js             # GSAP, AOS, Slideshow, Filters & Modal logic
```

---

## 🚀 Local Setup & Running

No Node build step is required. You can simply run:

```bash
# Option 1: Using npx serve
npx serve . -l 4200

# Option 2: Live Server in VS Code
# Open index.html with Live Server extension
```

Then visit `http://localhost:4200` in your browser.

---

## 🌐 Deploying to Vercel

1. Push this repository to GitHub: `https://github.com/melan-Akash/Greenscape.git`
2. Go to [vercel.com/new](https://vercel.com/new) and import `Greenscape`.
3. Vercel will automatically detect the static project and deploy it instantly!

---

© 2026 **GreenScape LK (Pvt) Ltd**. All Rights Reserved.
