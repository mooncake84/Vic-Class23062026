/**
 * Avisa en la consola cada vez que se agrega una imagen (publicación o destacada).
 * El destino (`sink`) y los textos llegan por constructor.
 */
export class ActivityLogger {
  constructor({ sink, templates }) {
    this._sink = sink;
    this._templates = templates;
  }

  /** kind = clave de plantilla (postAdded, highlightAdded). */
  imageAdded(kind, name, url) {
    this._sink.info(
      this._templates[kind].replace("{name}", name).replace("{url}", url),
    );
  }
}
