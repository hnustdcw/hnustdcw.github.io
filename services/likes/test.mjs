// Run against an isolated local Wrangler instance. Never point these writes at production.
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import test from "node:test";

const local = "http://127.0.0.1:8787/api/like?page=";
function send(client, method = "GET", page = "home", origin = "http://127.0.0.1:4173") {
  return fetch(local + page, { method, headers: { Origin: origin, "X-Like-Client": client } });
}

test("votes are independent by browser and page, and retries are idempotent", async t => {
  const a = randomUUID(), b = randomUUID();
  const read = async (...args) => {
    const result = await send(...args);
    assert.equal(result.status, 200);
    return result.json();
  };
  const { count } = await read(a);
  t.after(() => Promise.all([send(a, "DELETE"), send(b, "DELETE")]));
  await Promise.all([read(a, "PUT"), read(a, "PUT"), read(b, "PUT")]);
  assert.deepEqual(await read(a), { count: count + 2, liked: true });
  assert.equal((await read(a, "GET", "about")).liked, false);
  await Promise.all([read(a, "DELETE"), read(a, "DELETE")]);
  assert.deepEqual(await read(b), { count: count + 1, liked: true });
  assert.deepEqual(await read(b, "DELETE"), { count, liked: false });
  assert.equal((await send("invalid")).status, 400);
  assert.equal((await send(a, "GET", "unknown")).status, 404);
  assert.equal((await send(a, "PUT", "home", "https://example.org")).status, 403);
});
