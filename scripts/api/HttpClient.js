import { ApiError } from "../errors/ApiError.js";

/**
 * Cliente HTTP único del front.
 * Punto de extensión para el middleware: registra interceptores con `use()`
 * sin tocar repositorios, servicios ni UI.
 *   request:  (ctx) => ctx            ctx = { url, options }
 *   response: (response) => response
 *   error:    (apiError, ctx) => apiError
 */
export class HttpClient {
  constructor({ baseUrl, timeoutMs, fetchFn = (...args) => fetch(...args) }) {
    this._baseUrl = baseUrl.replace(/\/+$/, "");
    this._timeoutMs = timeoutMs;
    this._fetch = fetchFn;
    this._interceptors = { request: [], response: [], error: [] };
  }

  use({ request, response, error } = {}) {
    if (request) this._interceptors.request.push(request);
    if (response) this._interceptors.response.push(response);
    if (error) this._interceptors.error.push(error);
    return this;
  }

  get(path, params) { return this._send("GET", path, { params }); }
  post(path, body) { return this._send("POST", path, { body }); }
  put(path, body) { return this._send("PUT", path, { body }); }
  delete(path) { return this._send("DELETE", path); }

  async _send(method, path, { params, body } = {}) {
    const headers = { Accept: "application/json" };
    const options = { method, headers };
    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }
    let context = { url: this._buildUrl(path, params), options };

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this._timeoutMs);

    try {
      context = await this._pipe(this._interceptors.request, context);
      let response = await this._fetch(context.url, {
        ...context.options,
        signal: controller.signal,
      });
      response = await this._pipe(this._interceptors.response, response);
      if (!response.ok) {
        throw new ApiError(`HTTP ${response.status} en ${method} ${path}`, {
          status: response.status,
          url: context.url,
        });
      }
      return await this._parse(response);
    } catch (raw) {
      let error = this._normalize(raw, context.url);
      for (const fn of this._interceptors.error) {
        error = (await fn(error, context)) ?? error;
      }
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }

  _buildUrl(path, params) {
    const url = `${this._baseUrl}/${String(path).replace(/^\/+/, "")}`;
    const query = params ? new URLSearchParams(params).toString() : "";
    return query ? `${url}?${query}` : url;
  }

  async _pipe(interceptors, value) {
    let current = value;
    for (const fn of interceptors) current = (await fn(current)) ?? current;
    return current;
  }

  async _parse(response) {
    const text = await response.text();
    if (!text) return null;
    try {
      return JSON.parse(text);
    } catch {
      return text;
    }
  }

  _normalize(error, url) {
    if (error instanceof ApiError) return error;
    if (error?.name === "AbortError") {
      return new ApiError("Tiempo de espera agotado", { url, cause: error });
    }
    return new ApiError("Error de red", { url, cause: error });
  }
}
