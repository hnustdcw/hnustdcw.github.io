import { DurableObject } from "cloudflare:workers";
import pages from "./pages.generated.json";

interface Env {
  LIKES: DurableObjectNamespace<PageLikes>;
  WRITES: RateLimit;
}

// Keep existing votes and totals. The new entries are random event IDs, not browser IDs.
export class PageLikes extends DurableObject<Env> {
  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.storage.sql.exec(`
      CREATE TABLE IF NOT EXISTS votes (voter TEXT PRIMARY KEY);
      CREATE TABLE IF NOT EXISTS totals (id INTEGER PRIMARY KEY, n INTEGER NOT NULL CHECK(n >= 0));
      INSERT OR IGNORE INTO totals VALUES (1, 0);
      CREATE TRIGGER IF NOT EXISTS on_like AFTER INSERT ON votes BEGIN
        UPDATE totals SET n = n + 1 WHERE id = 1;
      END;
    `);
  }

  async record(ids: string[], legacyVoter?: string) {
    const sql = this.ctx.storage.sql;
    // One atomic statement per batch. Only previously unseen IDs fire on_like.
    if (ids.length) {
      sql.exec("INSERT OR IGNORE INTO votes(voter) SELECT value FROM json_each(?)", JSON.stringify(ids));
    }
    const { n } = sql.exec("SELECT n FROM totals WHERE id=1").one();
    if (!legacyVoter) return { count: Number(n) };
    const liked = sql.exec("SELECT 1 FROM votes WHERE voter = ?", legacyVoter).toArray().length > 0;
    return { count: Number(n), liked };
  }
}

const allowed = new Set(pages);
const local = /^http:\/\/(localhost|127\.0\.0\.1):(3000|4173|4174)$/;
const uuid = /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;

export default {
  async fetch(request: Request, env: Env) {
    const url = new URL(request.url);
    const origin = request.headers.get("Origin") ?? "";
    const dev = ["localhost", "127.0.0.1"].includes(url.hostname);
    if (origin !== "https://hnustdcw.github.io" && !(dev && local.test(origin))) {
      return new Response(null, { status: 403 });
    }
    const headers = {
      "Access-Control-Allow-Origin": origin,
      "Access-Control-Allow-Methods": "GET, POST, PUT, OPTIONS",
      "Access-Control-Allow-Headers": "X-Like-Client, X-Like-Ids",
      "Access-Control-Max-Age": "600",
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const reject = (status: number) => new Response(null, { status, headers });
    const page = url.searchParams.get("page");
    if (url.pathname !== "/api/like" || !page || !allowed.has(page)) return reject(404);
    if (request.method === "OPTIONS") return reject(204);
    if (!["GET", "POST", "PUT"].includes(request.method)) return reject(405);
    const client = request.headers.get("X-Like-Client");
    if ((client !== null && !uuid.test(client)) || (request.method === "PUT" && !client)) return reject(400);
    const ids: string[] = [];
    if (request.method === "POST") {
      const events = (request.headers.get("X-Like-Ids") ?? "").split(",");
      if (events.length > 12 || !events.every(id => uuid.test(id))) return reject(400);
      ids.push(...events);
    }
    if (request.method !== "GET") {
      const key = request.headers.get("CF-Connecting-IP") ?? "local";
      if (!(await env.WRITES.limit({ key })).success) return reject(429);
    }
    // Cached v1 pages still send a client ID. Preserve those original votes during rollout.
    let voter: string | undefined;
    if (client && request.method !== "POST") {
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(page + ":" + client));
      voter = [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, "0")).join("");
      if (request.method === "PUT") ids.push(voter);
    }
    const result = await env.LIKES.getByName(page).record(ids, voter);
    return Response.json(result, { headers });
  }
} satisfies ExportedHandler<Env>;
