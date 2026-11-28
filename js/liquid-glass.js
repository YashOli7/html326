/**
 * Komorebi Ridge Ryokan - Interactive Liquid Glass Engine
 */
(function () {
  'use strict';

  class LiquidGlassEngine {
    constructor() {
      this.selector = '.liquid-glass-card, .glass-card, .stat-card, .room-card, .staff-card, .turnaround-card, .inspection-card, .issue-card';
      this.bound = new WeakSet();
      this.init();
    }
    // Viva: Initializes the target card selector and a WeakSet to track bound elements without memory leaks.
    // Calls init() immediately to scan the DOM for interactive glass cards.

    init() {
      this.scan();
      new MutationObserver((mutations) => {
        if (mutations.some((m) => m.addedNodes.length > 0)) this.scan();
      }).observe(document.body, { childList: true, subtree: true });
    }
    // Viva: Scans existing cards and sets up a MutationObserver on document.body.
    // Automatically binds new cards rendered dynamically when filters or views change.

    scan() {
      document.querySelectorAll(this.selector).forEach((card) => {
        if (!this.bound.has(card)) {
          this.bind(card);
          this.bound.add(card);
        }
      });
    }
    // Viva: Queries all matching card elements and attaches tilt/sheen listeners once per card.
    // Uses WeakSet membership to prevent duplicate event handlers on re-renders.

    bind(card) {
      card.classList.add('liquid-glass-card');
      if (!card.querySelector('.liquid-sheen-layer')) {
        const sheen = document.createElement('div');
        sheen.className = 'liquid-sheen-layer';
        sheen.setAttribute('aria-hidden', 'true');
        card.appendChild(sheen);
      }

      let rect = null;
      const reset = () => {
        rect = null;
        card.classList.remove('is-sheen-active');
        card.style.setProperty('--tilt-x', '0deg');
        card.style.setProperty('--tilt-y', '0deg');
        card.style.setProperty('--sheen-x', '50%');
        card.style.setProperty('--sheen-y', '50%');
      };

      card.addEventListener('mouseenter', () => { rect = card.getBoundingClientRect(); card.classList.add('is-sheen-active'); }, { passive: true });
      card.addEventListener('mousemove', (e) => {
        rect = rect || card.getBoundingClientRect();
        const x = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
        const y = Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height));
        card.style.setProperty('--sheen-x', `${(x * 100).toFixed(1)}%`);
        card.style.setProperty('--sheen-y', `${(y * 100).toFixed(1)}%`);
        card.style.setProperty('--tilt-x', `${(-(y - 0.5) * 4).toFixed(2)}deg`);
        card.style.setProperty('--tilt-y', `${((x - 0.5) * 4).toFixed(2)}deg`);
      }, { passive: true });
      card.addEventListener('mouseleave', reset, { passive: true });
      window.addEventListener('scroll', () => { if (rect) rect = card.getBoundingClientRect(); }, { passive: true });
    }
    // Viva: Injects a sheen overlay and updates CSS custom properties (--sheen-x/y, --tilt-x/y) on mouse move.
    // Resets tilt and sheen smoothly when the pointer leaves and keeps bounding rects synced on scroll.
  }

  const start = () => { window.liquidGlass = new LiquidGlassEngine(); };
  document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
  // Viva: Self-initializes LiquidGlassEngine once the DOM is ready.
  // Exposes the instance globally on window.liquidGlass for debugging or inspection.
})();
