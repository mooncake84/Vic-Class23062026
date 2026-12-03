/** Tarjeta de publicación. Se clona de <template id="post-template"> y nunca inyecta HTML con datos del usuario. */
export class PostCard {
  constructor(post, { templateSelector, profile, classes, messages, posts, formatDate, randomCount, handlers }) {
    this._post = post;
    this._templateSelector = templateSelector;
    this._profile = profile;
    this._classes = classes;
    this._messages = messages;
    this._truncateAt = posts.truncateAt;
    this._ellipsis = posts.ellipsis;
    this._formatDate = formatDate;
    this._handlers = handlers;
    this._counts = {
      comments: randomCount(posts.counterMax.comments),
      shares: randomCount(posts.counterMax.shares),
    };
    this._isLong = post.caption.length > this._truncateAt;
    this._expanded = false;
  }

  get post() { return this._post; }

  getElement() {
    const template = document.querySelector(this._templateSelector);
    this._element = template.content.querySelector(".post").cloneNode(true);
    this._text = this._element.querySelector(".post__text");
    this._more = this._element.querySelector(".post__text-more");
    this._like = this._element.querySelector(".post__like-btn");

    const { image, id } = this._post;
    this._element.dataset.id = id;
    this._like.dataset.id = id;
    this._element.querySelector(".post__avatar").src = this._profile.avatar;
    this._element.querySelector(".post__username").textContent = this._profile.username;
    this._element.querySelector(".post__date").textContent = this._formatDate(this._post.createdDate);
    this._element.querySelector(".post__image img").src = image;
    this._element.querySelector(".post__comments").textContent = this._counts.comments;
    this._element.querySelector(".post__shares").textContent = this._counts.shares;

    this._renderText();
    if (!this._isLong) this._more.remove();
    this.update(this._post);
    this._setEventListeners();
    return this._element;
  }

  update(post) {
    this._post = post;
    this._like.classList.toggle(this._classes.liked, post.liked);
    this._element.querySelector(".like-count").textContent = post.likes;
  }

  remove() {
    this._element.remove();
    this._element = null;
  }

  _renderText() {
    const { caption } = this._post;
    const collapsed = this._isLong && !this._expanded;
    this._text.textContent = collapsed ? caption.slice(0, this._truncateAt) + this._ellipsis : caption;
    this._text.classList.toggle(this._classes.textTruncated, this._isLong);
    this._text.classList.toggle(this._classes.textExpanded, this._isLong && this._expanded);
    this._more.textContent = this._expanded ? this._messages.showLess : this._messages.showMore;
  }

  _setEventListeners() {
    this._like.addEventListener("click", () => this._handlers.onLike(this._post.id));
    this._element
      .querySelector(".post__delete-btn")
      .addEventListener("click", () => this._handlers.onDelete(this._post.id));
    this._more.addEventListener("click", () => {
      this._expanded = !this._expanded;
      this._renderText();
    });
  }
}
