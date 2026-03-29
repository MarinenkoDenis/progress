'use strict';

function clamp(n, min, max, fallback) {
  n = Number(n);
  if (Number.isNaN(n)) return fallback;
  return Math.min(max, Math.max(min, n));
}

var DEFAULTS = {
  radius: 50,
  viewBoxSize: 120,
  strokeWidth: 5,
  min: 0,
  max: 100,
  value: 0,
  animated: false,
  hidden: false,
  animationDuration: '3s'
};

class ProgressBlock {
  constructor(container, options) {
    if (!container) throw new Error('Нужен контейнер');

    var o = Object.assign({}, DEFAULTS, options || {});
    this.container = container;

    this._radius = o.radius;
    this._viewBoxSize = o.viewBoxSize;
    this._strokeWidth = o.strokeWidth;
    this.min = o.min;
    this.max = o.max;

    this.ringLength = 2 * Math.PI * this._radius;

    this.value = clamp(o.value, this.min, this.max, this.min);
    this.animated = !!o.animated;
    this.hidden = !!o.hidden;

    var cx = o.centerX != null ? o.centerX : this._viewBoxSize / 2;
    var cy = o.centerY != null ? o.centerY : this._viewBoxSize / 2;
    var r = this._radius;
    var sw = this._strokeWidth;
    var vb = this._viewBoxSize;

    container.innerHTML = `
      <div
        class="progress-block"
        role="progressbar"
        aria-valuemin="${this.min}"
        aria-valuemax="${this.max}"
        aria-valuenow="${this.value}"
        aria-hidden="${this.hidden}"
      >
        <div
          class="progress-block__spin"
          style="--progress-spin-duration: ${o.animationDuration}"
        >
          <svg class="progress-block__svg" viewBox="0 0 ${vb} ${vb}" aria-hidden="true">
            <circle
              class="progress-block__track"
              cx="${cx}"
              cy="${cy}"
              r="${r}"
              fill="none"
              stroke-width="${sw}"
            />
            <circle
              class="progress-block__arc"
              cx="${cx}"
              cy="${cy}"
              r="${r}"
              fill="none"
              stroke-width="${sw}"
              stroke-linecap="butt"
              transform="rotate(-90 ${cx} ${cy})"
            />
          </svg>
        </div>
      </div>
    `.trim();

    this.root = container.querySelector('.progress-block');
    this.arc = container.querySelector('.progress-block__arc');
    this.spin = container.querySelector('.progress-block__spin');

    this.arc.style.strokeDasharray = String(this.ringLength);
    this.syncArc();
    if (this.animated) this.spin.classList.add('progress-block__spin--on');
    if (this.hidden) this.root.classList.add('progress-block--hidden');
  }

  valueRatio() {
    if (this.max === this.min) return 0;
    return (this.value - this.min) / (this.max - this.min);
  }

  syncArc() {
    var ratio = this.valueRatio();
    this.arc.style.strokeDashoffset = String(this.ringLength * (1 - ratio));
    this.root.setAttribute('aria-valuenow', String(this.value));
  }

  setValue(v) {
    this.value = clamp(v, this.min, this.max, this.value);
    this.syncArc();
    return this;
  }

  getValue() {
    return this.value;
  }

  getMin() {
    return this.min;
  }

  getMax() {
    return this.max;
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
