/** Comprueba que una URL realmente carga como imagen. */
export class ImageValidator {
  constructor({ timeoutMs, imageFactory = () => new Image() }) {
    this._timeoutMs = timeoutMs;
    this._imageFactory = imageFactory;
  }

  isLoadable(url) {
    return new Promise((resolve) => {
      const img = this._imageFactory();
      const finish = (ok) => { clearTimeout(timer); img.onload = img.onerror = null; resolve(ok); };
      const timer = setTimeout(() => finish(false), this._timeoutMs);
      img.onload = () => finish(true);
      img.onerror = () => finish(false);
      img.src = url;
    });
  }
}
