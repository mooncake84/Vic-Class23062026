/** Error de regla de negocio (mensaje apto para mostrar al usuario). */
export class ValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "ValidationError";
  }
}
