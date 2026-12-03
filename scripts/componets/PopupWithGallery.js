import { Popup } from "./Popup.js";

/** Popup de historias: muestra las imágenes en un carrusel (inyectado). */
export class PopupWithGallery extends Popup {
  constructor(
    popupSelector,
    options,
    { galleryContainerSelector, emptyMessage, createCarousel },
  ) {
    super(popupSelector, options);
    this._container = this._popup.querySelector(galleryContainerSelector);
    this._emptyMessage = emptyMessage;
    this._createCarousel = createCarousel;
    this._carousel = null;
  }

  open(story) {
    this._carousel = null;
    if (story.images.length === 0) {
      const empty = document.createElement("p");
      empty.textContent = this._emptyMessage;
      this._container.replaceChildren(empty);
    } else {
      this._carousel = this._createCarousel(story);
      this._container.replaceChildren(this._carousel.getElement());
    }
    super.open();
    this._carousel?.focus();
  }
}
