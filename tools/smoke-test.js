// Prueba de humo sin navegador: servidor local que imita MockAPI + capas de datos y controlador con dobles.
import http from "node:http";
import assert from "node:assert/strict";
import { HttpClient } from "../scripts/api/HttpClient.js";
import { PostRepository } from "../scripts/repositories/PostRepository.js";
new PostRepository(client, "noexiste").findAll();
import { PostService } from "../scripts/services/PostService.js";
import { PostsController } from "../scripts/controllers/PostsController.js";
import { ValidationError } from "../scripts/errors/ValidationError.js";
import { ApiError } from "../scripts/errors/ApiError.js";

const db = { posts: [], stories: [] };
let nextId = 1;
const server = http.createServer((req, res) => {
  const url = new URL(req.url, "http://x");
  const [, , , resource, id] = url.pathname.split("/");
  let raw = "";
  req.on("data", (c) => (raw += c));
  req.on("end", () => {
    const send = (code, data) => {
      res.writeHead(code, { "Content-Type": "application/json" });
      res.end(JSON.stringify(data));
    };
    if (resource === "slow") return; // nunca responde (prueba de timeout)
    const list = db[resource];
    if (!list) return send(404, "Not found");
    if (req.method === "GET" && !id) {
      const { sortBy, order } = Object.fromEntries(url.searchParams);
      const out = [...list];
      if (sortBy)
        out.sort(
          (a, b) =>
            String(a[sortBy]).localeCompare(String(b[sortBy])) *
            (order === "desc" ? -1 : 1),
        );
      return send(200, out);
    }
    const item = list.find((x) => x.id === id);
    if (req.method === "POST") {
      const o = { id: String(nextId++), ...JSON.parse(raw) };
      list.push(o);
      return send(201, o);
    }
    if (!item) return send(404, "Not found");
    if (req.method === "PUT") {
      Object.assign(item, JSON.parse(raw));
      return send(200, item);
    }
    if (req.method === "DELETE") {
      list.splice(list.indexOf(item), 1);
      return send(200, item);
    }
    send(200, item);
  });
});
await new Promise((r) => server.listen(0, r));
const baseUrl = `http://127.0.0.1:${server.address().port}/api/v1`;

const calls = [];
const client = new HttpClient({ baseUrl, timeoutMs: 300 }).use({
  request: (ctx) => {
    calls.push(ctx.url);
    ctx.options.headers["X-Test"] = "1";
    return ctx;
  },
});

// Repositorios + servicio
const postRepo = new PostRepository(client, "posts");
const service = new PostService({
  repository: postRepo,
  imageValidator: { isLoadable: async (u) => !u.includes("rota") },
  query: { sortBy: "createdAt", order: "desc" },
  defaultCaption: "Sin descripción",
  invalidImageMessage: "img inválida",
});

assert.deepEqual(await service.getAll(), [], "colección vacía devuelve []");
const a = await service.add({ imageUrl: " a.jpg ", caption: "" });
assert.equal(a.caption, "Sin descripción");
assert.equal(
  "comments" in a,
  false,
  "el modelo es el del original: sin comments/shares",
);
assert.equal(typeof a.id, "string");
await new Promise((r) => setTimeout(r, 5));
const b = await service.add({ imageUrl: "b.jpg", caption: "hola" });
assert.deepEqual(
  (await service.getAll()).map((p) => p.id),
  [b.id, a.id],
  "orden más reciente primero",
);
await assert.rejects(
  service.add({ imageUrl: "rota.jpg", caption: "" }),
  ValidationError,
);

const liked = await service.save(a.toggleLike());
assert.equal(liked.liked, true);
assert.equal(liked.likes, 1);
await service.remove(a.id);
assert.equal((await service.getAll()).length, 1);
assert.ok(
  calls.every((u) => u.startsWith(baseUrl)),
  "interceptor de request activo",
);

// Errores normalizados
await assert.rejects(
  new StoryRepository(client, "noexiste").findAll(),
  (e) => e instanceof ApiError && e.status === 404,
);
await assert.rejects(
  client.get("slow"),
  (e) => e instanceof ApiError && /espera/.test(e.message),
);
await assert.rejects(
  new HttpClient({ baseUrl: "http://127.0.0.1:1", timeoutMs: 300 }).get("x"),
  ApiError,
);

// Controlador con dobles (sin DOM)
const log = [];
const fakeCard = (post) => {
  let current = post;
  return {
    get post() {
      return current;
    },
    update: (n) => {
      current = n;
      log.push(`upd:${n.likes}`);
    },
    remove: () => log.push("rm"),
    getElement: () => ({}),
  };
};
const status = {
  showLoading: () => log.push("loading"),
  clear: () => log.push("clear"),
  showEmpty: () => log.push("empty"),
  showError: () => log.push("error"),
};
const section = {
  renderItems: (items) => {
    items.forEach((i) => ctl.renderPost(i));
    log.push(`items:${items.length}`);
  },
  addItem: (i) => {
    ctl.renderPost(i);
    log.push("prepend");
  },
};
const notes = [];
const notifier = {
  show: (t) => notes.push(t),
  clear: () => notes.push("clear"),
};
let answer = false;
const messages = {
  missingImage: "falta",
  verifyingImage: "verificando",
  postAdded: "ok",
  postAddError: "e",
  postLikeError: "l",
  postDeleteError: "d",
  deleteConfirm: "¿?",
};
const ctl = new PostsController({
  postService: service,
  section,
  status,
  notifier,
  confirm: () => answer,
  createCard: fakeCard,
  messages,
});

await ctl.load();
assert.deepEqual(
  log.slice(0, 3),
  ["loading", "items:1", "clear"],
  "spinner -> render -> oculta",
);
log.length = 0;
await ctl.toggleLike(b.id);
assert.deepEqual(
  log,
  ["upd:1", "upd:1"],
  "like optimista + confirmación del servidor",
);

assert.equal(await ctl.add({ imageUrl: "  ", caption: "" }), false);
assert.ok(notes.includes("falta"), "URL vacía avisa y no llama a la API");
assert.equal((await service.getAll()).length, 1);
assert.equal(await ctl.add({ imageUrl: "rota.jpg", caption: "" }), false);
assert.ok(
  notes.includes("img inválida"),
  "imagen inválida avisa con el mensaje de la regla",
);
assert.equal(await ctl.add({ imageUrl: "nueva.jpg", caption: "x" }), true);
assert.equal((await service.getAll()).length, 2);

await ctl.remove(b.id);
assert.equal((await service.getAll()).length, 2, "confirm = false no elimina");
answer = true;
const newId = (await service.getAll()).find((p) => p.id !== b.id).id;
await ctl.remove(b.id);
await ctl.remove(newId);
assert.ok(
  log.includes("rm") && log.includes("empty"),
  "al borrar todo se muestra el estado vacío",
);

// Error de carga -> estado de error
const failing = new PostsController({
  postService: { getAll: () => Promise.reject(new Error("x")) },
  section,
  status,
  notifier,
  confirm: () => true,
  createCard: fakeCard,
  messages,
});
log.length = 0;
console.error = () => {};
await failing.load();
assert.deepEqual(log, ["loading", "error"]);

server.close();
console.log("Todas las pruebas de humo pasaron");
