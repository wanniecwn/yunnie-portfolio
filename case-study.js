/* ================================================================
   CASE STUDY — JavaScript
   Handles nav scroll, mobile menu, and scroll fade-ins.
   (No blob cursor tracking — the hero blobs are static/CSS-animated
   on case study pages for a calmer, editorial feel.)
   ================================================================ */


/* --- Nav frosted glass on scroll --- */
const navbar = document.getElementById('navbar');

function handleNavScroll() {
  if (window.scrollY > 20) {
    navbar.classList.add('scrolled');
  } else {
    navbar.classList.remove('scrolled');
  }
}

window.addEventListener('scroll', handleNavScroll, { passive: true });
handleNavScroll();


/* --- Mobile hamburger menu --- */
const hamburger   = document.getElementById('hamburger');
const mobileMenu  = document.getElementById('mobile-menu');
const mobileLinks = document.querySelectorAll('.mobile-link');

hamburger.addEventListener('click', () => {
  const isOpen = mobileMenu.classList.toggle('open');
  hamburger.classList.toggle('open', isOpen);
  hamburger.setAttribute('aria-expanded', isOpen);
});

mobileLinks.forEach((link) => {
  link.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  });
});

document.addEventListener('click', (e) => {
  if (!navbar.contains(e.target) && mobileMenu.classList.contains('open')) {
    mobileMenu.classList.remove('open');
    hamburger.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
  }
});


/* --- Scroll fade-in via IntersectionObserver --- */
const fadeEls = document.querySelectorAll('.fade-in');

const fadeObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('visible');
        fadeObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.1, rootMargin: '0px 0px -40px 0px' }
);

fadeEls.forEach((el) => fadeObserver.observe(el));


/* ================================================================
   COUNT-UP NUMBER ANIMATION

   When the stats section scrolls into view each number counts up
   from 0 to its final value using a cubic ease-out curve —
   starts quick, decelerates smoothly, and snaps with a small
   spring pop when it lands.
   ================================================================ */

const statNumbers  = document.querySelectorAll('.cs-stat-number[data-target]');
const statsSection = document.querySelector('.cs-stats-section');

// Show "0" with suffix as the resting state before animation fires
statNumbers.forEach((el) => {
  el.textContent = '0' + (el.dataset.suffix || '');
});

/**
 * Cubic ease-out: fast start, smooth deceleration into the final value.
 * t = 0 → 0,  t = 1 → 1
 */
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3);
}

/**
 * Counts a single stat element from 0 up to its data-target value.
 * @param {HTMLElement} el    - the .cs-stat-number span
 * @param {number}      delay - stagger delay in ms before starting
 */
function countUp(el, delay) {
  const target   = parseInt(el.dataset.target, 10);
  const suffix   = el.dataset.suffix || '';
  const duration = 2400; // 2000 ms × 1.2 = 20% slower

  setTimeout(() => {
    let startTime = null;

    function frame(timestamp) {
      if (!startTime) startTime = timestamp;

      const elapsed  = Math.min(timestamp - startTime, duration);
      const progress = elapsed / duration;
      const eased    = easeOutCubic(progress);

      // Always round down so we never accidentally overshoot the target
      el.textContent = Math.floor(eased * target) + suffix;

      if (elapsed < duration) {
        requestAnimationFrame(frame);
      } else {
        // Pin to exact final value and fire the settle pop
        el.textContent = target + suffix;
        el.classList.remove('settled');
        void el.offsetWidth;          // force reflow so the animation restarts cleanly
        el.classList.add('settled');
      }
    }

    requestAnimationFrame(frame);
  }, delay);
}

// Trigger once when the stats section enters the viewport
let statsAnimated = false;

const statsObserver = new IntersectionObserver(
  (entries) => {
    if (entries[0].isIntersecting && !statsAnimated) {
      statsAnimated = true;
      // Each stat starts 180 ms after the previous so they land at different times
      statNumbers.forEach((el, i) => countUp(el, i * 180));
      statsObserver.disconnect();
    }
  },
  { threshold: 0.45 }
);

if (statsSection) statsObserver.observe(statsSection);
