/* ==========================================================================
   National Mathematics Day 2026 · Shared Animation Helpers
   All animations stay under 600 ms and respect prefers-reduced-motion.
   ========================================================================== */

(function (global) {
  'use strict';

  var MAX_DURATION_MS = 560;

  function prefersReducedMotion() {
    return (
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    );
  }

  function clampDuration(ms) {
    if (prefersReducedMotion()) return 0;
    var num = Number(ms);
    if (!isFinite(num) || num < 0) return 280;
    return Math.min(num, MAX_DURATION_MS);
  }

  /**
   * Animate an element smoothly using Web Animations API with reduced-motion fallback.
   * Always resolves even if WAAPI is unavailable.
   */
  function animateElement(el, keyframes, options) {
    if (!el || typeof el.animate !== 'function' || prefersReducedMotion()) {
      return Promise.resolve();
    }
    var opts = Object.assign(
      {
        duration: 320,
        easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
        fill: 'both'
      },
      options || {}
    );
    opts.duration = clampDuration(opts.duration);
    if (opts.duration === 0) return Promise.resolve();

    try {
      var anim = el.animate(keyframes, opts);
      return anim.finished.catch(function () {});
    } catch (_) {
      return Promise.resolve();
    }
  }

  /**
   * Quick tactile pulse feedback for click confirmations.
   */
  function pulse(el) {
    return animateElement(
      el,
      [
        { transform: 'scale(1)' },
        { transform: 'scale(1.03)' },
        { transform: 'scale(1)' }
      ],
      { duration: 220 }
    );
  }

  /**
   * Subtle entrance for newly revealed cards or panels.
   */
  function popIn(el, delayMs) {
    return animateElement(
      el,
      [
        { opacity: 0, transform: 'translateY(10px) scale(0.97)' },
        { opacity: 1, transform: 'translateY(0) scale(1)' }
      ],
      { duration: 320, delay: clampDuration(delayMs || 0) }
    );
  }

  global.MathsDayAnimate = {
    prefersReducedMotion: prefersReducedMotion,
    clampDuration: clampDuration,
    animateElement: animateElement,
    pulse: pulse,
    popIn: popIn
  };
})(typeof window !== 'undefined' ? window : globalThis);
