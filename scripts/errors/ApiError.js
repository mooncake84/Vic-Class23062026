/** Error normalizado de cualquier fallo de comunicación con la API. */
export class ApiError extends Error {
  constructor(message, { status = 0, url = "", cause } = {}) {
    super(message, { cause });
    this.name = "ApiError";
    this.status = status;
    this.url = url;
  }
}
