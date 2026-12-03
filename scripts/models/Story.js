/** Entidad inmutable de historia. `images` es un arreglo de rutas/URLs. */
export class Story {
  constructor({
    id = null,
    type = "",
    label = "",
    icon = "",
    images = [],
  } = {}) {
    this.id = id === null ? null : String(id);
    this.type = type;
    this.label = label;
    this.icon = icon;
    this.images = Array.isArray(images) ? [...images] : [];
    Object.freeze(this);
  }

  static fromApi(raw) {
    return new Story(raw);
  }

  withImages(images) {
    return new Story({ ...this, images });
  }
}
