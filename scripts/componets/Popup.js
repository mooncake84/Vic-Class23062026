/** Popup base: abrir, cerrar y cerrar con botón, clic en el fondo o Escape. */
export class Popup {
  constructor(
    popupSelector,
    { hiddenClass, contentSelector, closeSelector, lockedClass },
  ) {
    this._popup = document.querySelector(popupSelector);
    this._popupContent = this._popup.querySelector(contentSelector);
    this._popupClose = this._popup.querySelector(closeSelector);
    this._hiddenClass = hiddenClass;
    this._lockedClass = lockedClass;
    this._locked = false;
    this._handleEscClose = this._handleEscClose.bind(this);
  }

  open() {
    this._popup.classList.remove(this._hiddenClass);
    document.addEventListener("keydown", this._handleEscClose);
  }

  /** Mientras esté bloqueado no se puede cerrar (botón, fondo ni Escape). */
  lock() {
    this._locked = true;
    this._popup.classList.add(this._lockedClass);
  }

  unlock() {
    this._locked = false;
    this._popup.classList.remove(this._lockedClass);
  }

  close() {
    if (this._locked) return;
    this._popup.classList.add(this._hiddenClass);
    document.removeEventListener("keydown", this._handleEscClose);
  }

  setEventListeners() {
    this._popupClose.addEventListener("click", () => this.close());
    this._popup.addEventListener("click", (e) => {
      if (e.target === this._popup) this.close();
    });
  }

  _handleEscClose(e) {
    if (e.key === "Escape") this.close();
  }
}
