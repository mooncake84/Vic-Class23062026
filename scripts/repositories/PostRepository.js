import { ApiRepository } from "./ApiRepository.js";
import { Post } from "../models/Post.js";

export class PostRepository extends ApiRepository {
  constructor(httpClient, resource) {
    super(httpClient, resource, (raw) => Post.fromApi(raw));
  }
}
