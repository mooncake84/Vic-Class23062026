/**
 * Dibuja elementos en un contenedor del DOM sin saber qué dibuja:
 * el `renderer` recibe un dato y devuelve el elemento.
 *  - renderItems(items): muchos elementos al iniciar la aplicación.
 *  - addItem(item): un solo elemento nuevo (al inicio) cada vez que se crea uno con la API.
 */
export default class Section {
  constructor({ renderer }, containerSelector) {
    this._renderer = renderer;
    this._container = document.querySelector(containerSelector);
  }

  renderItems(items) {
    this._container.replaceChildren(...items.map((item) => this._renderer(item)));
  }

  addItem(item) {
    this._container.prepend(this._renderer(item));
  }
}
