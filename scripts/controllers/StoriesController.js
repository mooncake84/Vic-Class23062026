import { ValidationError } from "../errors/ValidationError.js";
import { Story } from "../models/Story.js";

/**
 * Historias destacadas: las dibuja, abre su galería y permite agregar (por URL)
 * o quitar imágenes. Los cambios se guardan en MockAPI con `repository`.
 */
export class StoriesController {
  constructor({
    stories,
    section,
    popup,
    createCard,
    repository,
    imageValidator,
    logger,
    messages,
  }) {
    this._stories = [...stories];
    this._section = section;
    this._popup = popup;
    this._createCard = createCard;
    this._repository = repository;
    this._imageValidator = imageValidator;
    this._logger = logger;
    this._messages = messages;
    this._queue = Promise.resolve(); // guarda los cambios de uno en uno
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

  /** Pide a MockAPI las imágenes guardadas. Si falla, quedan las de config.js. */
  async load() {
    try {
      const saved = await this._repository.findAll();
      this._stories = this._stories.map((story) => {
        const record = saved.find(({ type }) => type === story.type);
        return record
          ? new Story({ ...story, id: record.id, images: record.images })
          : story;
      });
      this.render();
    } catch (error) {
      console.error(error);
    }
  }

  async addImage(type, url) {
    const story = this._find(type);
    if (story.images.includes(url)) {
      throw new ValidationError(this._messages.duplicateImage);
    }
    if (!(await this._imageValidator.isLoadable(url))) {
      throw new ValidationError(this._messages.invalidImage);
    }
    await this._change(type, (current) => [...current.images, url]);
    this._logger.imageAdded("highlightAdded", story.label, url);
  }

  async removeImage(type, index) {
    await this._change(type, (current) =>
      current.images.filter((_, i) => i !== index),
    );
  }

  _find(type) {
    return this._stories.find((story) => story.type === type);
  }

  /** Guarda en la API (POST la primera vez, PUT después) y solo entonces actualiza la pantalla. */
  _change(type, buildImages) {
    const run = async () => {
      const current = this._find(type);
      const payload = { type, images: buildImages(current) };
      const saved = current.id
        ? await this._repository.update(current.id, payload)
        : await this._repository.create(payload);
      this._stories = this._stories.map((story) =>
        story.type === type
          ? new Story({ ...story, id: saved.id, images: saved.images })
          : story,
      );
      this.render();
    };
    const result = this._queue.then(run);
    this._queue = result.catch(() => {});
    return result;
  }
}
