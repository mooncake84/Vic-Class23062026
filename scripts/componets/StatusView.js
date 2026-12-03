/**
 * Estados de una región que carga datos de forma asíncrona, dibujados dentro de su propio contenedor:
 * cargando (spinner), vacío y error con botón para reintentar.
 */
export class StatusView {
  constructor(containerSelector, { texts, retryText, compact = false }) {
    this._container = document.querySelector(containerSelector);
    this._texts = texts;
    this._retryText = retryText;
    this._compact = compact;
    this._current = null;
  }

  showLoading() {
    const spinner = document.createElement("div");
    spinner.className = this._compact ? "spinner spinner--compact" : "spinner";
    spinner.setAttribute("role", "status");

    const ring = document.createElement("span");
    ring.className = "spinner__ring";
    ring.setAttribute("aria-hidden", "true");

    const label = document.createElement("span");
    label.textContent = this._texts.loading;

    spinner.append(ring, label);
    this._container.setAttribute("aria-busy", "true");
    this._place(spinner);
  }

  showEmpty() {
    if (!this._texts.empty) return this.clear();
    const message = document.createElement("p");
    message.className = "feed-status__message";
    message.textContent = this._texts.empty;
    this._place(message);
  }

  showError(onRetry) {
    const box = document.createElement("div");
    box.className = "feed-status__message";
    box.setAttribute("role", "alert");

    const text = document.createElement("p");
    text.textContent = this._texts.error;

    const retry = document.createElement("button");
    retry.type = "button";
    retry.className = "add-post__btn feed-status__retry";
    retry.textContent = this._retryText;
    retry.addEventListener("click", onRetry);

    box.append(text, retry);
    this._place(box);
  }

  clear() {
    this._current?.remove();
    this._current = null;
    this._container.removeAttribute("aria-busy");
  }

  _place(element) {
    this._container.replaceChildren(element);
    this._current = element;
    if (element.getAttribute("role") !== "status") this._container.removeAttribute("aria-busy");
  }
}
