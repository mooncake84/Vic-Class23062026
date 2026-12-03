/** Mensaje breve de retroalimentación: temporal o fijo hasta el siguiente. */
export class Notifier {
  constructor(selector, durationMs) {
    this._el = document.querySelector(selector);
    this._durationMs = durationMs;
    this._timer = null;
  }

  show(text, { persist = false } = {}) {
    clearTimeout(this._timer);
    this._el.textContent = text;
    if (!persist) this._timer = setTimeout(() => this.clear(), this._durationMs);
  }

  clear() {
    clearTimeout(this._timer);
    this._el.textContent = "";
  }
}
