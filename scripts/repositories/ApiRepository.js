/**
 * Contrato CRUD genérico sobre un recurso REST.
 * Depende de una abstracción (cualquier objeto con get/post/put/delete), no de fetch.
 */
export class ApiRepository {
  constructor(httpClient, resource, mapper) {
    this._http = httpClient;
    this._resource = resource;
    this._mapper = mapper;
  }

  async findAll(params) {
    const data = await this._http.get(this._resource, params);
    return Array.isArray(data) ? data.map(this._mapper) : [];
  }

  async create(payload) {
    return this._mapper(await this._http.post(this._resource, payload));
  }

  async update(id, payload) {
    return this._mapper(await this._http.put(this._path(id), payload));
  }

  async remove(id) {
    await this._http.delete(this._path(id));
  }

  _path(id) { return `${this._resource}/${encodeURIComponent(id)}`; }
}
