/** Burbuja de historia. Se clona de <template id="story-template">. */
export class StoryCard {
  constructor(story, { templateSelector, onSelect }) {
    this._story = story;
    this._templateSelector = templateSelector;
    this._onSelect = onSelect;
  }

  getElement() {
    const template = document.querySelector(this._templateSelector);
    const element = template.content.cloneNode(true).querySelector(".story");
    const { type, icon, label } = this._story;
    const iconImg = element.querySelector(".story__icon");

    element.dataset.story = type;
    iconImg.src = icon;
    iconImg.alt = label;
    element.querySelector(".story__label").textContent = label;
    element.addEventListener("click", () => this._onSelect(this._story));
    return element;
  }
}
