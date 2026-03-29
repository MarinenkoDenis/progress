'use strict';

function clamp(n, min, max, fallback) {
  n = Number(n);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

var rootEl = document.getElementById('progress-root');
var valueInput = document.getElementById('value-input');
var animateBtn = document.getElementById('animate-toggle');
var hideBtn = document.getElementById('hide-toggle');

if (rootEl && valueInput && animateBtn && hideBtn) {
  var progress = new ProgressBlock(rootEl, {
    min: 0,
    max: 100,
    value: clamp(parseInt(valueInput.value, 10), 0, 100, 0),
    animated: animateBtn.getAttribute('aria-checked') === 'true',
    hidden: hideBtn.getAttribute('aria-checked') === 'true'
  });

  function syncInput() {
    var raw = valueInput.value.trim();
    if (raw === '') {
      valueInput.value = '0';
      progress.setValue(0);
      return;
    }
    var v = clamp(
      parseInt(raw, 10),
      progress.getMin(),
      progress.getMax(),
      progress.getValue()
    );
    valueInput.value = String(v);
    progress.setValue(v);
  }

  valueInput.addEventListener('input', syncInput);
  valueInput.addEventListener('change', syncInput);

  animateBtn.addEventListener('click', function () {
    var on = animateBtn.getAttribute('aria-checked') !== 'true';
    animateBtn.setAttribute('aria-checked', on ? 'true' : 'false');
    animateBtn.classList.toggle('sw--on', on);
    progress.setAnimated(on);
  });

  hideBtn.addEventListener('click', function () {
    var on = hideBtn.getAttribute('aria-checked') !== 'true';
    hideBtn.setAttribute('aria-checked', on ? 'true' : 'false');
    hideBtn.classList.toggle('sw--on', on);
    progress.setHidden(on);
  });

  syncInput();

  function sealRingSlot() {
    var ring = document.getElementById('progress-root');
    if (!ring) return;
    ring.style.minHeight = '';
    void ring.offsetHeight;
    var h = ring.getBoundingClientRect().height;
    if (h > 0) {
      ring.style.minHeight = Math.ceil(h) + 'px';
    }
  }

  requestAnimationFrame(function () {
    requestAnimationFrame(sealRingSlot);
  });
  window.addEventListener('load', sealRingSlot);

  var resizeTimer;
  window.addEventListener(
    'resize',
    function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(sealRingSlot, 100);
    },
    { passive: true }
  );

  window.addEventListener('orientationchange', function () {
    setTimeout(sealRingSlot, 250);
  });
}
