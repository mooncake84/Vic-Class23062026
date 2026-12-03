/** Muestra en pantalla el nombre, la descripción y la frase del perfil. */
export class ProfileView {
  constructor({ nameSelector, bioSelector, quoteSelector }) {
    this._name = document.querySelector(nameSelector);
    this._bio = document.querySelector(bioSelector);
    this._quote = document.querySelector(quoteSelector);
  }

  setProfile({ name, bio, quote }) {
    this._name.textContent = name;
    this._bio.textContent = bio;
    this._quote.textContent = quote;
  }
}
