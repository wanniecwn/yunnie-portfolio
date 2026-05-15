/* ================================================================
   YUNNIE CHANG — Portfolio JavaScript

   What this file does:
   1. Blob cursor tracking  — blobs follow the mouse in hero section
   2. Navigation scroll     — frosted glass effect kicks in on scroll
   3. Scroll fade-in        — sections animate into view as you scroll
   4. Mobile hamburger      — toggles the mobile nav menu
   ================================================================ */


/* ================================================================
   1. BLOB CURSOR TRACKING

   The three coloured blobs behind the hero text follow your mouse.
   Each blob moves at a different speed, creating a sense of depth
   (like objects at different distances from you — a parallax effect).

   We use "lerp" (linear interpolation) for smooth movement.
   Instead of jumping straight to the cursor, blobs ease toward it
   gradually — that's what gives the "floating" feel.
   ================================================================ */

// Grab the three blob elements
const blob1 = document.getElementById('blob1');
const blob2 = document.getElementById('blob2');
const blob3 = document.getElementById('blob3');
const blobs = [blob1, blob2, blob3];

// Track where the mouse is right now
// Start at centre so blobs don't fly in from (0,0) on load
let mouse = {
  x: window.innerWidth / 2,
  y: window.innerHeight / 2,
};

// Each blob has its own current "lerped" position
// These start at the mouse default and drift toward the cursor each frame
let positions = blobs.map(() => ({ x: mouse.x, y: mouse.y }));

// How much each blob offsets from the exact cursor position.
// This spreads the blobs out so they don't all pile on top of each other.
const offsets = [
  { x: -200, y: -150 }, // blob1: upper-left of cursor
  { x: 140,  y: 80   }, // blob2: lower-right of cursor
  { x: -60,  y: 180  }, // blob3: below cursor
];

// How quickly each blob "catches up" to its target position.
// Range: 0 (never moves) to 1 (instant jump).
// Lower = more lag = dreamier, slower float.
const speeds = [0.045, 0.028, 0.018];

// Update mouse position whenever it moves
document.addEventListener('mousemove', (e) => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});

// --- Lerp helper ---
// lerp(start, end, factor) moves "start" a little bit toward "end" each call.
// Called 60 times per second, it creates smooth motion.
function lerp(a, b, t) {
  return a + (b - a) * t;
}

// --- Animation loop ---
// requestAnimationFrame calls this function before each screen repaint (~60fps).
// We nudge each blob closer to its target position every frame.
function animateBlobs() {
  blobs.forEach((blob, i) => {
    // Where we want this blob to end up (cursor + its personal offset)
    const targetX = mouse.x + offsets[i].x;
    const targetY = mouse.y + offsets[i].y;

    // Smoothly move the blob's tracked position toward the target
    positions[i].x = lerp(positions[i].x, targetX, speeds[i]);
    positions[i].y = lerp(positions[i].y, targetY, speeds[i]);

    // Apply the position via CSS transform.
    // translate3d uses the GPU for smooth rendering (better performance).
    // We offset by half the blob's size to centre it on the target point.
    const halfW = blob.offsetWidth  / 2;
    const halfH = blob.offsetHeight / 2;

    blob.style.transform = `translate3d(
      ${positions[i].x - halfW}px,
      ${positions[i].y - halfH}px,
      0
    )`;
  });

  // Schedule the next frame
  requestAnimationFrame(animateBlobs);
}

// Only run blob animation if a pointing device is available (not touch-only)
// On touch devices, blobs stay in their CSS positions and still animate shape
if (window.matchMedia('(pointer: fine)').matches) {
  animateBlobs();
}


/* ================================================================
   2. NAVIGATION SCROLL EFFECT

   When the user scrolls down more than 20px, we add the .scrolled
   class to the nav. The CSS then applies a frosted-glass background.
   We remove the class when they scroll back to the top.
   ================================================================ */

const navbar = document.getElementById('navbar');

function handleNavScroll() {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

// Listen to scroll events
window.addEventListener('scroll', handleNavScroll, { passive: true });

// Run once on load in case the page is already scrolled (e.g. browser restore)
handleNavScroll();


/* ================================================================
   3. SCROLL FADE-IN ANIMATIONS

   Elements with class .fade-in start invisible (opacity: 0, shifted
   down). This IntersectionObserver watches each one; when it enters
   the viewport, it adds .visible — the CSS transition does the rest.

   IntersectionObserver is more efficient than listening to scroll
   events and checking element positions on every frame.
   ================================================================ */

// All elements that should animate in on scroll
const fadeEls = document.querySelectorAll('.fade-in');

const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        // Element is in view — trigger the animation
        entry.target.classList.add('visible');
        // Stop watching this element (animation only happens once)
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  {
    // Start animating when 12% of the element is visible
    threshold: 0.12,
    // Start triggering slightly before the element reaches the viewport edge
    rootMargin: '0px 0px -40px 0px',
  }
);

// Attach the observer to every .fade-in element on the page
fadeEls.forEach((el) => fadeObserver.observe(el));


/* ================================================================
   4. MOBILE HAMBURGER MENU

   Clicking the hamburger button toggles the mobile nav menu open
   and closed. We also:
   - Animate the hamburger icon into an X (done in CSS via .open class)
   - Close the menu when a nav link is clicked (good UX)
   - Close the menu when clicking outside of it
   ================================================================ */

const hamburger    = document.getElementById('hamburger');
const mobileMenu   = document.getElementById('mobile-menu');
const mobileLinks  = document.querySelectorAll('.mobile-link');

// Toggle menu open/closed
hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);

  // Accessibility: tell screen readers whether menu is expanded
  hamburger.setAttribute('aria-expanded', isOpen);
});

// Close the menu when any mobile link is clicked
// (Otherwise the menu stays open after navigating to a section)
mobileLinks.forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

// Close the menu when clicking anywhere outside the nav
document.addEventListener('click', (e) => {
  const clickedInsideNav = navbar.contains(e.target);
  if (!clickedInsideNav && mobileMenu.classList.contains('open')) {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
});


/* ================================================================
   5. PROJECTS SECTION PARALLAX

   The entire #projects section (background + content) rises up
   faster than the hero as the user scrolls toward it.

   Three numbers control the feel:
   RISE  — how far below natural position the section starts (px).
           Creates the "rise up to meet you" entrance.
   SPEED — how much faster than normal scroll the section travels.
           0.18 = 18% faster, clearly noticeable depth effect.
   EASE  — lerp smoothing factor. Lower = more momentum/drift after
           you stop scrolling. 0.055 ≈ half-second trailing coast.
   ================================================================ */

(function () {
  const section = document.getElementById('projects');
  const bg      = section && section.querySelector('.projects-bg');
  if (!section || !bg) return;

  // Skip on mobile and for users who prefer reduced motion
  const noMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = window.matchMedia('(max-width: 768px)').matches;
  if (noMotion || isMobile) return;

  const SPEED = 0.18;   // background travels 18% faster than scroll
  const EASE  = 0.055;  // lerp factor — low = long momentum coast after stopping
  const RISE  = 80;     // px — bg starts this far below natural, rises up on scroll

  let targetY  = RISE;
  let currentY = RISE;

  // Set the initial pushed-down position on the background layer only
  bg.style.transform = `translateY(${RISE}px)`;

  function calcTarget() {
    const rect  = section.getBoundingClientRect();
    const viewH = window.innerHeight;

    // Hold at RISE while section is fully below viewport (ready to launch)
    // Once entering view, rise faster than scroll using the SPEED factor
    targetY = rect.top >= viewH
      ? RISE
      : (rect.top - viewH) * SPEED + RISE;
  }

  function smoothLoop() {
    const diff = targetY - currentY;
    if (Math.abs(diff) > 0.05) {
      currentY += diff * EASE;
      // Only the background layer moves — content stays at normal scroll speed
      bg.style.transform = `translateY(${currentY}px)`;
    }
    requestAnimationFrame(smoothLoop);
  }

  window.addEventListener('scroll', calcTarget, { passive: true });
  calcTarget();
  smoothLoop();
}());


/* ================================================================
   6. HERO ZOOM-OUT + FADE

   The sticky hero scales down and fades to opacity 0 as the
   projects section slides up over it.

   Progress is driven by how far the projects section has
   travelled across the viewport:
     0 = projects bottom just touching viewport bottom (hero fully visible)
     1 = projects top at viewport top (hero completely covered)

   An ease-in curve (progress²) keeps the hero vivid for the
   first half of the overlap, then accelerates the fade/shrink
   so it feels like the projects section is decisively claiming
   the screen.
   ================================================================ */

(function () {
  const hero     = document.getElementById('hero');
  const projects = document.getElementById('projects');
  if (!hero || !projects) return;

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  // GPU-composite both properties together for tear-free animation
  hero.style.willChange = 'transform, opacity';

  let rafPending = false;

  function update() {
    const rect  = projects.getBoundingClientRect();
    const viewH = window.innerHeight;

    // How far the projects section has scrolled across the viewport (0 → 1)
    const progress = Math.max(0, Math.min(1, 1 - rect.top / viewH));

    // Ease-in: slow start so hero stays full-size/opaque for longer,
    // then accelerates — making the disappearance feel intentional
    const eased = progress * progress;

    const scale   = 1 - eased * 0.12;  // 100% → 88%  (noticeable but not jarring)
    const opacity = 1 - eased;          // 100% → 0%

    hero.style.transform = `scale(${scale.toFixed(4)})`;
    hero.style.opacity   = opacity.toFixed(4);

    rafPending = false;
  }

  window.addEventListener('scroll', () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(update);
    }
  }, { passive: true });

  update(); // set correct initial state on load
}());


/* ================================================================
   7. PROJECT CARD — DYNAMIC FOLDER TAB

   Each project card's glass panel gets a custom folder-tab silhouette
   whose shape is calculated from the actual rendered title width.

   Geometry (all values in px, measured after fonts load):

     TAB_PAD  = 16   gap: tab-top → title, and right-edge → tags
     DIAG_W   = 24   horizontal span of the diagonal drop

     tabW     = min(titleWidth + 16×2,  cardWidth × 0.80)
     stepDown = TAB_PAD + titleHeight
                 ↑ vertical distance from tab top to flat right edge

   The folder path (read left → right across the top edge):
     M 0,0                         ← tab top-left
     L tabW,0                      ← tab top-right
     L tabW+DIAG_W, stepDown       ← end of diagonal (flat-right level)
     L panelW, stepDown            ← top-right of right section
     L panelW, panelH              ← bottom-right
     L 0, panelH                   ← bottom-left
     Z

   Applied two ways with the same path string:
     • clip-path: path('...') on .proj-glass  → clips the backdrop-filter
       and background fill to the folder silhouette
     • SVG <path d="..."> inside .proj-glass  → strokes the folder outline

   Redrawn on every window resize (debounced 150 ms).
   ================================================================ */

(function () {
  const TAB_PAD = 16;   // gap above title (tab top) and above tags (right edge)
  const DIAG_W  = 24;   // horizontal width of the diagonal angled drop

  function drawFolderTabs() {
    document.querySelectorAll('.proj-card').forEach(function (card) {
      var glass   = card.querySelector('.proj-glass');
      var svgEl   = card.querySelector('.proj-glass-svg');
      var pathEl  = card.querySelector('.proj-glass-path');
      var titleEl = card.querySelector('.proj-title');
      if (!glass || !svgEl || !pathEl || !titleEl) return;

      // ── Reset previous JS overrides so measurements are clean ──
      glass.style.clipPath       = '';
      glass.style.marginTop      = '';
      titleEl.style.overflow     = '';
      titleEl.style.textOverflow = '';
      titleEl.style.whiteSpace   = '';
      titleEl.style.maxWidth     = '';
      // width is set statically in CSS (calc(100% + 32px)), no JS override to clear

      // ── Measure ──
      var cardW = card.getBoundingClientRect().width;

      // h3 is a block element — it always fills its container width.
      // Temporarily switch to inline-block so getBoundingClientRect()
      // returns the actual rendered TEXT width, not the container width.
      titleEl.style.display = 'inline-block';
      var titleR = titleEl.getBoundingClientRect();
      var titleW = titleR.width;
      var titleH = titleR.height;
      titleEl.style.display = ''; // restore block layout

      // Tab width: title + 16px padding each side, capped at 80% of card
      var tabW = titleW + TAB_PAD * 2;
      if (tabW > cardW * 0.8) {
        tabW = Math.floor(cardW * 0.8);
        // Title too wide — truncate with ellipsis so it fits
        titleEl.style.overflow     = 'hidden';
        titleEl.style.textOverflow = 'ellipsis';
        titleEl.style.whiteSpace   = 'nowrap';
        titleEl.style.maxWidth     = (tabW - TAB_PAD * 2) + 'px';
      }

      // stepDown: distance from tab top (y=0) to the flat right-panel edge.
      // = 16px gap (tab top → title) + title height.
      // The right edge sits exactly 16px above the tag chips because the
      // content div has margin-top: 16px on .proj-tags.
      var stepDown = TAB_PAD + titleH;

      // Pull the panel upward so the tab overlaps the gradient above
      glass.style.marginTop = '-' + stepDown + 'px';

      // Measure panel dimensions after repositioning (forces reflow).
      // Use glass.getBoundingClientRect() for width — the panel now breaks out
      // of the card's 24px side padding with negative margins, so its rendered
      // width equals the card's full width (not the padded content area).
      var glassRect = glass.getBoundingClientRect();
      var panelH    = glassRect.height;
      var panelW    = glassRect.width;

      // ── Build path ──
      var d = [
        'M 0,0',
        'L ' + tabW + ',0',
        'L ' + (tabW + DIAG_W) + ',' + stepDown,
        'L ' + panelW + ',' + stepDown,
        'L ' + panelW + ',' + panelH,
        'L 0,' + panelH,
        'Z'
      ].join(' ');

      // Clip backdrop-filter + background to the folder shape
      glass.style.clipPath = "path('" + d + "')";

      // Stroke the folder outline via SVG
      svgEl.setAttribute('viewBox', '0 0 ' + panelW + ' ' + panelH);
      svgEl.setAttribute('width',   panelW);
      svgEl.setAttribute('height',  panelH);
      pathEl.setAttribute('d', d);
    });
  }

  // Wait for fonts to load — Syne affects title width measurement
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      // Double rAF: first rAF = paint, second = after layout is stable
      requestAnimationFrame(function () {
        requestAnimationFrame(drawFolderTabs);
      });
    });
  } else {
    window.addEventListener('load', drawFolderTabs);
  }

  // Redraw on resize (debounced — avoids thrashing during drag)
  var resizeTimer;
  window.addEventListener('resize', function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(drawFolderTabs, 150);
  }, { passive: true });
}());


/* ================================================================
   8. SKILL CHIP ROTATION

   Applies a slight random tilt to each skill chip in the bento
   About section so they feel like scattered sticky notes.
   Uses a CSS custom property (--chip-rot) so the hover transform
   in CSS can read it and preserve the tilt while lifting the chip.

   Skipped entirely on touch/mobile (≤ 600 px) — chips lay flat
   for a clean stacked layout. The CSS also strips rotation via
   !important at that breakpoint as a safety net.
   ================================================================ */

(function () {
  if (window.matchMedia('(max-width: 600px)').matches) return;

  var chips = document.querySelectorAll('.bento-skills .skill-pill');
  chips.forEach(function (chip) {
    /* Random float between -3.0 and +3.0 degrees */
    var deg = (Math.random() * 6 - 3).toFixed(2);
    chip.style.setProperty('--chip-rot', deg + 'deg');
  });
}());
