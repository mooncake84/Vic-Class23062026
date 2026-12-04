import { Popup } from "./Popup.js";
import { ValidationError } from "../errors/ValidationError.js";

/** Popup "Editar destacadas": agrega (por URL) o quita imágenes de las historias existentes. */
export class PopupEditHighlights extends Popup {
  constructor(
    popupSelector,
    options,
    { selectors, highlights, notifier, messages },
  ) {
    super(popupSelector, options);
    this._highlights = highlights; // { getAll(), addImage(type, url), removeImage(type, index) }
    this._notifier = notifier;
    this._messages = messages;
    this._select = this._popup.querySelector(selectors.select);
    this._list = this._popup.querySelector(selectors.list);
    this._input = this._popup.querySelector(selectors.input);
    this._addButton = this._popup.querySelector(selectors.addButton);
  }

  open() {
    this._notifier.clear();
    this._renderOptions();
    this._renderImages();
    super.open();
  }

  setEventListeners() {
    super.setEventListeners();
    this._select.addEventListener("change", () => {
      this._notifier.clear();
      this._renderImages();
    });
    this._addButton.addEventListener("click", () => this._handleAdd());
  }

  async _handleAdd() {
    const url = this._input.value.trim();
    this._notifier.clear();
    if (!url) {
      this._notifier.show(this._messages.missingImage, { persist: true });
      return;
    }
    this._notifier.show(this._messages.verifyingImage, { persist: true });
    this._addButton.disabled = true;
    try {
      await this._highlights.addImage(this._select.value, url);
      this._input.value = "";
      this._renderImages();
      this._notifier.show(this._messages.highlightImageAdded);
    } catch (error) {
      const isValidation = error instanceof ValidationError;
      if (!isValidation) console.error(error);
      this._notifier.show(
        isValidation ? error.message : this._messages.highlightError,
        { persist: true },
      );
    } finally {
      this._addButton.disabled = false;
    }
  }

  async _handleRemove(index) {
    try {
      await this._highlights.removeImage(this._select.value, index);
      this._renderImages();
      this._notifier.show(this._messages.highlightImageRemoved);
    } catch (error) {
      console.error(error);
      this._notifier.show(this._messages.highlightRemoveError, {
        persist: true,
      });
    }
  }

  _renderOptions() {
    const selected = this._select.value;
    this._select.replaceChildren(
      ...this._highlights.getAll().map(({ type, label }) => {
        const option = document.createElement("option");
        option.value = type;
        option.textContent = label;
        return option;
      }),
    );
    if (selected) this._select.value = selected;
  }

  _renderImages() {
    const story = this._highlights
      .getAll()
      .find(({ type }) => type === this._select.value);
    if (story.images.length === 0) {
      const empty = document.createElement("li");
      empty.className = "highlights__empty";
      empty.textContent = this._messages.noStoryImages;
      this._list.replaceChildren(empty);
      return;
    }
    this._list.replaceChildren(
      ...story.images.map((src, index) =>
        this._buildItem(story.label, src, index),
      ),
    );
  }

  _buildItem(label, src, index) {
    const item = document.createElement("li");
    item.className = "highlights__item";

    const thumb = document.createElement("img");
    thumb.className = "highlights__thumb";
    thumb.src = src;
    thumb.alt = label;

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "highlights__remove";
    remove.setAttribute("aria-label", "Quitar imagen");
    remove.textContent = "×";
    remove.addEventListener("click", () => this._handleRemove(index));

    item.append(thumb, remove);
    return item;
  }
}
