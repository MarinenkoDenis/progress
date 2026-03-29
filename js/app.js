'use strict';

function limit(n, min, max, fallback) {
  n = Number(n);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

class ProgressBlock {
  constructor(container, options) {
    if (!container) throw new Error('Нужен контейнер');
    options = options || {};

    this.container = container;
    this.ringLength = 2 * Math.PI * 52;

    this.value = limit(options.value, 0, 100, 0);
    this.animated = !!options.animated;
    this.hidden = !!options.hidden;

    container.innerHTML = `
      <div class="progress-block" role="progressbar" aria-valuemin="0" aria-valuemax="100"
           aria-valuenow="${this.value}" aria-hidden="${this.hidden}">
        <div class="progress-block__spin">
          <svg class="progress-block__svg" viewBox="0 0 120 120" aria-hidden="true">
            <circle class="progress-block__track" cx="60" cy="60" r="52" fill="none" stroke-width="6"/>
            <circle class="progress-block__arc" cx="60" cy="60" r="52" fill="none" stroke-width="6"
                    stroke-linecap="butt" transform="rotate(-90 60 60)"/>
          </svg>
        </div>
      </div>`;

    this.root = container.querySelector('.progress-block');
    this.arc = container.querySelector('.progress-block__arc');
    this.spin = container.querySelector('.progress-block__spin');

    this.arc.style.strokeDasharray = String(this.ringLength);
    this.syncArc();
    if (this.animated) this.spin.classList.add('progress-block__spin--on');
    if (this.hidden) this.root.classList.add('progress-block--hidden');
  }

  syncArc() {
    this.arc.style.strokeDashoffset = String(this.ringLength * (1 - this.value / 100));
    this.root.setAttribute('aria-valuenow', String(this.value));
  }

  setValue(v) {
    this.value = limit(v, 0, 100, this.value);
    this.syncArc();
    return this;
  }

  getValue() {
    return this.value;
  }

  setAnimated(on) {
    this.animated = !!on;
    this.spin.classList.toggle('progress-block__spin--on', this.animated);
    return this;
  }

  isAnimated() {
    return this.animated;
  }

  setHidden(on) {
    this.hidden = !!on;
    this.root.classList.toggle('progress-block--hidden', this.hidden);
    this.root.setAttribute('aria-hidden', this.hidden ? 'true' : 'false');
    return this;
  }

  isHidden() {
    return this.hidden;
  }
}

window.ProgressBlock = ProgressBlock;

var rootEl = document.getElementById('progress-root');
var valueInput = document.getElementById('value-input');
var animateBtn = document.getElementById('animate-toggle');
var hideBtn = document.getElementById('hide-toggle');

if (rootEl && valueInput && animateBtn && hideBtn) {
  var progress = new ProgressBlock(rootEl, {
    value: limit(parseInt(valueInput.value, 10), 0, 100, 0),
    animated: animateBtn.getAttribute('aria-checked') === 'true',
    hidden: hideBtn.getAttribute('aria-checked') === 'true'
  });

  function syncInput() {
    var v = limit(parseInt(valueInput.value, 10), 0, 100, 0);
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
}
