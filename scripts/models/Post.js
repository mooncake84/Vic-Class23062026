const toDate = (value) => {
  if (value === null || value === undefined || value === "") return null;
  const n = Number(value);
  // MockAPI puede entregar createdAt en segundos, milisegundos o ISO.
  const date = Number.isFinite(n) ? new Date(n < 1e12 ? n * 1000 : n) : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
};

/** Publicación inmutable: id, image, caption, likes, liked, createdAt. */
export class Post {
  constructor({ id = null, image = "", caption = "", likes = 0, liked = false, createdAt = null } = {}) {
    this.id = id === null ? null : String(id);
    this.image = image;
    this.caption = caption ?? "";
    this.likes = Number(likes) || 0;
    this.liked = Boolean(liked);
    this.createdAt = createdAt;
    Object.freeze(this);
  }

  static fromApi(raw) { return new Post(raw); }

  get createdDate() { return toDate(this.createdAt); }

  toggleLike() {
    const liked = !this.liked;
    return new Post({ ...this, liked, likes: this.likes + (liked ? 1 : -1) });
  }

  /** Cuerpo que se envía a la API (sin id). */
  toPayload() {
    const { image, caption, likes, liked, createdAt } = this;
    return { image, caption, likes, liked, createdAt };
  }
}
