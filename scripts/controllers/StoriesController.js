import { ValidationError } from "../errors/ValidationError.js";

/**
 * Historias destacadas (estáticas): las dibuja, abre su galería y permite
 * agregar (por URL) o quitar imágenes. Los cambios se guardan con `storage`.
 */
export class StoriesController {
  constructor({
    stories,
    section,
    popup,
    createCard,
    storage,
    imageValidator,
    messages,
  }) {
    this._stories = [...stories];
    this._section = section;
    this._popup = popup;
    this._createCard = createCard;
    this._storage = storage;
    this._imageValidator = imageValidator;
    this._messages = messages;
  }

  getAll() {
    return this._stories;
  }

  /** Renderer de Section: devuelve el elemento de la historia. */
  renderStory(story) {
    return this._createCard(story, (selected) =>
      this._popup.open(selected),
    ).getElement();
  }

  render() {
    this._section.renderItems(this._stories);
  }

  async addImage(type, url) {
    if (this._find(type).images.includes(url)) {
      throw new ValidationError(this._messages.duplicateImage);
    }
    if (!(await this._imageValidator.isLoadable(url))) {
      throw new ValidationError(this._messages.invalidImage);
    }
    const story = this._find(type);
    this._replace(story.withImages([...story.images, url]));
  }

  removeImage(type, index) {
    const story = this._find(type);
    this._replace(story.withImages(story.images.filter((_, i) => i !== index)));
  }

  _find(type) {
    return this._stories.find((story) => story.type === type);
  }

  _replace(updated) {
    this._stories = this._stories.map((story) =>
      story.type === updated.type ? updated : story,
    );
    this._storage.save(
      Object.fromEntries(
        this._stories.map(({ type, images }) => [type, images]),
      ),
    );
    this.render();
  }
}
