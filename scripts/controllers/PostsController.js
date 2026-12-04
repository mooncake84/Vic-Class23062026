import { ValidationError } from "../errors/ValidationError.js";

/**
 * Orquesta las publicaciones: carga asíncrona con spinner, alta, like y borrado.
 * Todo llega por constructor: servicio, sección, vista de estado, avisos, confirmación y fábrica de tarjetas.
 */
export class PostsController {
  constructor({
    postService,
    section,
    status,
    notifier,
    confirm,
    createCard,
    logger,
    messages,
  }) {
    this._service = postService;
    this._section = section;
    this._status = status;
    this._notifier = notifier;
    this._confirm = confirm;
    this._createCard = createCard;
    this._messages = messages;
    this._logger = logger;
    this._cards = new Map();
    this._pendingLikes = new Set();
    this._loading = Promise.resolve();
  }

  /** Renderer de Section: crea la tarjeta, la registra y devuelve su elemento. */
  renderPost(post) {
    const card = this._createCard(post, {
      onLike: (id) => this.toggleLike(id),
      onDelete: (id) => this.remove(id),
    });
    this._cards.set(post.id, card);
    return card.getElement();
  }

  load() {
    this._loading = this._load();
    return this._loading;
  }

  async _load() {
    this._status.showLoading();
    try {
      const posts = await this._service.getAll();
      this._cards.clear();
      this._section.renderItems(posts);
      posts.length === 0 ? this._status.showEmpty() : this._status.clear();
    } catch (error) {
      console.error(error);
      this._cards.clear();
      this._status.showError(() => this.load());
    }
  }

  /** Devuelve true si la publicación se agregó (el formulario limpia sus campos). */
  async add({ imageUrl, caption }) {
    await this._loading;
    this._notifier.clear();

    const url = imageUrl.trim();
    if (!url) {
      this._notifier.show(this._messages.missingImage, { persist: true });
      return false;
    }

    this._notifier.show(this._messages.verifyingImage, { persist: true });
    try {
      const post = await this._service.add({ imageUrl: url, caption });
      this._status.clear();
      this._section.addItem(post);
      this._logger.imageAdded("postAdded", post.caption, post.image);
      this._notifier.show(this._messages.postAdded);
      return true;
    } catch (error) {
      const isValidation = error instanceof ValidationError;
      if (!isValidation) console.error(error);
      this._notifier.show(
        isValidation ? error.message : this._messages.postAddError,
        { persist: true },
      );
      return false;
    }
  }

  async toggleLike(id) {
    const card = this._cards.get(id);
    if (!card || this._pendingLikes.has(id)) return;
    const original = card.post;
    this._pendingLikes.add(id);
    card.update(original.toggleLike());
    try {
      card.update(await this._service.save(card.post));
    } catch (error) {
      console.error(error);
      card.update(original);
      this._notifier.show(this._messages.postLikeError);
    } finally {
      this._pendingLikes.delete(id);
    }
  }

  async remove(id) {
    const card = this._cards.get(id);
    if (!card || !(await this._confirm(this._messages.deleteConfirm))) return;
    try {
      await this._service.remove(id);
      card.remove();
      this._cards.delete(id);
      if (this._cards.size === 0) this._status.showEmpty();
    } catch (error) {
      console.error(error);
      this._notifier.show(this._messages.postDeleteError);
    }
  }
}
