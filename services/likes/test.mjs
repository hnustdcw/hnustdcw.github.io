// Run against an isolated local Wrangler instance. Never point these writes at production.
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";

const local = "http://127.0.0.1:8791/api/like?page=";
const origin = "http://127.0.0.1:4173";
function send(method = "GET", ids = [], page = "home", headers = {}) {
  return fetch(local + page, {
    method,
    headers: { Origin: origin, ...(ids.length && { "X-Like-Ids": ids.join(",") }), ...headers },
  });
}

async function count(...args) {
  const result = await send(...args);
  assert.equal(result.status, 200);
  return (await result.json()).count;
}

test("each click adds one, including parallel and retried batches", async () => {
  const start = await count();
  const about = await count("GET", [], "about");
  const a = randomUUID(), b = randomUUID(), c = randomUUID(), d = randomUUID();
  assert.equal(await count("POST", [a]), start + 1);
  assert.equal(await count("POST", [a]), start + 1);
  await Promise.all([count("POST", [b, c]), count("POST", [b, d]), count("POST", [d, d])]);
  assert.equal(await count(), start + 4);
  assert.equal(await count("GET", [], "about"), about);
  assert.equal(await count("POST", [a], "about"), about + 1);
  assert.equal(await count(), start + 4);
});

test("previous votes remain and cannot be subtracted", async () => {
  const start = await count();
  const old = { "X-Like-Client": randomUUID() };
  await count("PUT", [], "home", old);
  assert.equal(await count("PUT", [], "home", old), start + 1);
  assert.equal(await count("POST", [randomUUID()]), start + 2);
  assert.equal((await send("DELETE", [], "home", old)).status, 405);
  assert.equal(await count(), start + 2);
});

test("invalid requests do not modify counts", async () => {
  const before = await count();
  assert.equal((await send("POST")).status, 400);
  assert.equal((await send("POST", [randomUUID(), "invalid"])).status, 400);
  assert.equal((await send("POST", Array.from({ length: 13 }, () => randomUUID()))).status, 400);
  assert.equal((await send("GET", [], "unknown")).status, 404);
  assert.equal((await send("POST", [randomUUID()], "home", { Origin: "https://example.org" })).status, 403);
  assert.equal(await count(), before);
});
