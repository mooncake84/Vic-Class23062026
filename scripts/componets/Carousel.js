/**
 * Carrusel de imágenes: muestra UNA imagen a la vez.
 * No conoce config ni popups: todo llega por constructor (bajo acoplamiento).
 */
export class Carousel {
  constructor(images, { alt, classes, labels, swipeThresholdPx, maxDots }) {
    this._images = images;
    this._alt = alt;
    this._classes = classes;
    this._labels = labels;
    this._swipeThreshold = swipeThresholdPx;
    this._maxDots = maxDots;
    this._index = 0;
    this._touchStartX = null;
  }

  getElement() {
    const c = this._classes;
    this._root = this._el("div", c.root);
    this._root.tabIndex = 0;
    this._root.setAttribute("role", "region");
    this._root.setAttribute("aria-roledescription", "carousel");
    this._root.setAttribute("aria-label", this._alt);

    this._image = this._el("img", c.image);
    this._counter = this._el("span", c.counter);
    this._counter.setAttribute("aria-live", "polite");
    this._root.append(this._image);

    if (this._images.length > 1) {
      this._prev = this._button(c.prev, this._labels.prev, "‹", () =>
        this.go(-1),
      );
      this._next = this._button(c.next, this._labels.next, "›", () =>
        this.go(1),
      );
      this._root.append(this._prev, this._next, this._counter);
      if (this._images.length <= this._maxDots)
        this._root.append(this._buildDots());
      this._root.addEventListener("keydown", (e) => this._onKey(e));
      this._root.addEventListener(
        "touchstart",
        (e) => {
          this._touchStartX = e.touches[0].clientX;
        },
        { passive: true },
      );
      this._root.addEventListener("touchend", (e) => this._onSwipe(e));
    }
    this._show(0);
    return this._root;
  }

  focus() {
    this._root?.focus({ preventScroll: true });
  }

  go(step) {
    const total = this._images.length;
    this._show((this._index + step + total) % total);
  }

  _show(index) {
    this._index = index;
    this._image.src = this._images[index];
    this._image.alt = `${this._alt} (${index + 1}/${this._images.length})`;
    this._counter.textContent = this._labels.counter
      .replace("{current}", index + 1)
      .replace("{total}", this._images.length);
    this._dots?.forEach((dot, i) => {
      dot.classList.toggle(this._classes.dotActive, i === index);
      dot.setAttribute("aria-current", String(i === index));
    });
    if (this._images.length > 1)
      new Image().src = this._images[(index + 1) % this._images.length];
  }

  _buildDots() {
    const wrap = this._el("div", this._classes.dots);
    this._dots = this._images.map((_, i) =>
      this._button(
        this._classes.dot,
        this._labels.goTo.replace("{n}", i + 1),
        "",
        () => this._show(i),
      ),
    );
    wrap.append(...this._dots);
    return wrap;
  }

  _onKey(event) {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      this.go(-1);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      this.go(1);
    }
  }

  _onSwipe(event) {
    if (this._touchStartX === null) return;
    const delta = event.changedTouches[0].clientX - this._touchStartX;
    this._touchStartX = null;
    if (Math.abs(delta) >= this._swipeThreshold) this.go(delta < 0 ? 1 : -1);
  }

  _button(className, label, text, onClick) {
    const button = this._el("button", className);
    button.type = "button";
    button.textContent = text;
    button.setAttribute("aria-label", label);
    button.addEventListener("click", onClick);
    return button;
  }

  _el(tag, className) {
    const element = document.createElement(tag);
    element.className = className;
    return element;
  }
}
