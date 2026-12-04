import { ApiRepository } from "./ApiRepository.js";
import { Story } from "../models/Story.js";

/** Destacadas en MockAPI: un registro por destacada { id, type, images: [...] }. */
export class StoryRepository extends ApiRepository {
  constructor(httpClient, resource) {
    super(httpClient, resource, (raw) => Story.fromApi(raw));
  }
}
