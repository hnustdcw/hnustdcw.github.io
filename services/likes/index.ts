import { DurableObject } from "cloudflare:workers";
import pages from "./pages.generated.json";

interface Env {
  LIKES: DurableObjectNamespace<PageLikes>;
  WRITES: RateLimit;
}

// One SQLite database per published page. Triggers keep reads constant-time.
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
      CREATE TRIGGER IF NOT EXISTS on_unlike AFTER DELETE ON votes BEGIN
        UPDATE totals SET n = n - 1 WHERE id = 1;
      END;
    `);
  }

  async vote(voter: string, method: string) {
    const sql = this.ctx.storage.sql;
    if (method === "PUT") sql.exec("INSERT OR IGNORE INTO votes VALUES (?)", voter);
    if (method === "DELETE") sql.exec("DELETE FROM votes WHERE voter = ?", voter);
    const result = sql.exec("SELECT n, EXISTS(SELECT 1 FROM votes WHERE voter = ?) AS liked FROM totals WHERE id=1", voter).one();
    return { count: Number(result.n), liked: Boolean(result.liked) };
  }
}

const allowed = new Set(pages);
const local = /^http:\/\/(localhost|127\.0\.0\.1):(3000|4173|4174)$/;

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
      "Access-Control-Allow-Methods": "GET, PUT, DELETE, OPTIONS",
      "Access-Control-Allow-Headers": "X-Like-Client",
      "Access-Control-Max-Age": "600",
      "Cache-Control": "no-store",
      Vary: "Origin",
    };
    const reject = (status: number) => new Response(null, { status, headers });
    const page = url.searchParams.get("page");
    if (url.pathname !== "/api/like" || !page || !allowed.has(page)) return reject(404);
    if (request.method === "OPTIONS") return reject(204);
    if (!["GET", "PUT", "DELETE"].includes(request.method)) return reject(405);
    const client = request.headers.get("X-Like-Client") ?? "";
    if (!/^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/.test(client)) return reject(400);
    if (request.method !== "GET") {
      const key = request.headers.get("CF-Connecting-IP") ?? "local";
      if (!(await env.WRITES.limit({ key })).success) return reject(429);
    }
    const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(page + ":" + client));
    const voter = [...new Uint8Array(digest)].map(n => n.toString(16).padStart(2, "0")).join("");
    const result = await env.LIKES.getByName(page).vote(voter, request.method);
    return Response.json(result, { headers });
  }
} satisfies ExportedHandler<Env>;
