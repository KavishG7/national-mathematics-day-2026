/* ==========================================================================
   National Mathematics Day 2026 · Shared Worked-Example Stepper
   Handles Previous / Next / Auto-play across any array of step objects.
   ========================================================================== */

(function (global) {
  'use strict';

  function createStepper(options) {
    var opts = options || {};
    var counterEl = document.getElementById(opts.counterId);
    var visualEl = document.getElementById(opts.visualId);
    var textEl = document.getElementById(opts.textId);
    var prevBtn = document.getElementById(opts.prevId);
    var nextBtn = document.getElementById(opts.nextId);
    var autoBtn = document.getElementById(opts.autoId);

    var steps = opts.steps || [];
    var index = 0;
    var timer = null;

    function stop() {
      if (timer) {
        clearInterval(timer);
        timer = null;
      }
      if (autoBtn) autoBtn.textContent = 'Auto-play';
    }

    function render() {
      if (!steps.length) return;
      var step = steps[index];
      if (counterEl) counterEl.textContent = 'Step ' + (index + 1) + ' of ' + steps.length;
      if (prevBtn) prevBtn.disabled = index === 0;
      if (nextBtn) nextBtn.disabled = index === steps.length - 1;
      if (visualEl) visualEl.innerHTML = typeof step.visual === 'function' ? step.visual() : (step.visual || '');
      if (textEl) textEl.innerHTML = step.text || '';
      if (global.MathsDayAnimate && visualEl) {
        global.MathsDayAnimate.popIn(visualEl);
      }
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', function () {
        stop();
        if (index > 0) {
          index--;
          render();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', function () {
        stop();
        if (index < steps.length - 1) {
          index++;
          render();
        }
      });
    }

    if (autoBtn) {
      autoBtn.addEventListener('click', function () {
        if (timer) {
          stop();
          return;
        }
        index = 0;
        render();
        autoBtn.textContent = 'Pause';
        timer = setInterval(function () {
          if (index < steps.length - 1) {
            index++;
            render();
          } else {
            stop();
          }
        }, 1800);
      });
    }

    render();

    return {
      setSteps: function (newSteps) {
        stop();
        steps = newSteps || [];
        index = 0;
        render();
      },
      reset: function () {
        stop();
        index = 0;
        render();
      },
      stop: stop
    };
  }

  global.MathsDayStepper = {
    create: createStepper
  };
})(typeof window !== 'undefined' ? window : globalThis);
