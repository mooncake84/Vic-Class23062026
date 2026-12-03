// Carga datos iniciales en MockAPI. Uso:  npm run seed   (o: node tools/seed.js --force)
// Requiere Node 18+ (fetch nativo). No duplica datos si el recurso ya tiene registros.
import { readFile } from "node:fs/promises";
import { CONFIG } from "../scripts/config/config.js";

const { baseUrl, resources } = CONFIG.api;
const force = process.argv.includes("--force");
const load = async (name) =>
  JSON.parse(
    await readFile(new URL(`../seed/${name}.json`, import.meta.url), "utf8"),
  );

async function seed(resource, items) {
  const current = await (await fetch(`${baseUrl}/${resource}`)).json();
  if (Array.isArray(current) && current.length > 0 && !force) {
    console.log(
      `- ${resource}: ya tiene ${current.length} registros (usa --force para agregar de todos modos)`,
    );
    return;
  }
  for (const [i, item] of items.entries()) {
    // Posts: fechas escalonadas para que el orden por createdAt sea estable.
    const body =
      resource === resources.posts
        ? {
            ...item,
            createdAt: new Date(Date.now() - i * 60_000).toISOString(),
          }
        : item;
    const res = await fetch(`${baseUrl}/${resource}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error(`POST /${resource} -> HTTP ${res.status}`);
  }
  console.log(`- ${resource}: ${items.length} registros creados`);
}

await seed(resources.posts, await load("posts"));
