import { Popup } from "./Popup.js";

/**
 * Popup con formulario. Qué hacer al enviar lo decide el callback (bajo acoplamiento):
 * si devuelve un texto, es un error que se muestra y el popup sigue abierto.
 */
export class PopupWithForm extends Popup {
  constructor(popupSelector, options, handleSubmit) {
    super(popupSelector, options);
    this._handleSubmit = handleSubmit;
    this._form = this._popup.querySelector("form");
    this._inputs = [...this._form.querySelectorAll("input, textarea")];
    this._error = this._form.querySelector(options.errorSelector);
  }

  /** Valores indexados por el id de cada campo: { name, bio }. */
  getInputValues() {
    return Object.fromEntries(this._inputs.map(({ id, value }) => [id, value]));
  }

  open() {
    this._showError();
    super.open();
    this._inputs[0]?.focus();
  }

  setEventListeners() {
    super.setEventListeners();
    this._inputs.forEach((input) =>
      input.addEventListener("input", () => this._showError()),
    );
    this._form.addEventListener("submit", (e) => {
      e.preventDefault();
      const error = this._handleSubmit(this.getInputValues());
      this._showError(error);
      if (!error) this.close();
    });
  }

  _showError(message = "") {
    if (this._error) this._error.textContent = message;
  }
}
