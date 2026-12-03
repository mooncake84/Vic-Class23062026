/** Formulario de nueva publicación. Qué hacer con los datos lo decide el callback `onSubmit`. */
export class AddPostForm {
  constructor({ buttonSelector, imageInputSelector, captionInputSelector }, onSubmit) {
    this._button = document.querySelector(buttonSelector);
    this._imageInput = document.querySelector(imageInputSelector);
    this._captionInput = document.querySelector(captionInputSelector);
    this._onSubmit = onSubmit;
  }

  setEventListeners() {
    this._button.addEventListener("click", () => this._handleSubmit());
  }

  async _handleSubmit() {
    this._button.disabled = true;
    try {
      const added = await this._onSubmit({
        imageUrl: this._imageInput.value,
        caption: this._captionInput.value,
      });
      if (added) {
        this._imageInput.value = "";
        this._captionInput.value = "";
      }
    } finally {
      this._button.disabled = false;
    }
  }
}
