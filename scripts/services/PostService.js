import { Post } from "../models/Post.js";
import { ValidationError } from "../errors/ValidationError.js";

/** Reglas de negocio de publicaciones. Todas sus dependencias llegan por constructor. */
export class PostService {
  constructor({ repository, imageValidator, query, defaultCaption, invalidImageMessage }) {
    this._repository = repository;
    this._imageValidator = imageValidator;
    this._query = query;
    this._defaultCaption = defaultCaption;
    this._invalidImageMessage = invalidImageMessage;
  }

  getAll() { return this._repository.findAll(this._query); }

  async add({ imageUrl, caption }) {
    const image = imageUrl.trim();
    if (!(await this._imageValidator.isLoadable(image))) {
      throw new ValidationError(this._invalidImageMessage);
    }
    const draft = new Post({
      image,
      caption: caption.trim() || this._defaultCaption,
      createdAt: new Date().toISOString(),
    });
    return this._repository.create(draft.toPayload());
  }

  save(post) { return this._repository.update(post.id, post.toPayload()); }

  remove(id) { return this._repository.remove(id); }
}
