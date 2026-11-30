import { readFileSync, statSync, writeFileSync, existsSync } from "fs";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const HERE = dirname(fileURLToPath(import.meta.url));
const FILE = join(HERE, "index.html");
const PORT = 8790;

if (!existsSync(FILE)) {
  console.error("index.html not found — run: bun build_html.mjs");
  process.exit(1);
}

const clients = new Set();
let last = statSync(FILE).mtimeMs;

setInterval(() => {
  try {
    const m = statSync(FILE).mtimeMs;
    if (m !== last) {
      last = m;
      for (const c of clients) {
        try {
          c.enqueue("data: reload\n\n");
        } catch {}
      }
      console.log("rebuilt -> pushed reload to", clients.size, "client(s)");
    }
  } catch {}
}, 300);

const server = Bun.serve({
  hostname: "127.0.0.1",
  port: PORT,
  fetch(req) {
    const path = new URL(req.url).pathname;

    if (path === "/events") {
      let ctrl;
      const stream = new ReadableStream({
        start(c) {
          ctrl = c;
          clients.add(c);
          c.enqueue(": connected\n\n");
        },
        cancel() {
          clients.delete(ctrl);
        },
      });
      return new Response(stream, {
        headers: {
          "Content-Type": "text/event-stream",
          "Cache-Control": "no-store",
          Connection: "keep-alive",
        },
      });
    }

    if (path === "/version") {
      let v = "0";
      try {
        v = String(Math.round(statSync(FILE).mtimeMs));
      } catch {}
      return new Response(v, {
        headers: { "Content-Type": "text/plain", "Cache-Control": "no-store" },
      });
    }

    if (path === "/" || path === "/index.html" || path === "/monthly-report.html") {
      return new Response(readFileSync(FILE), {
        headers: {
          "Content-Type": "text/html; charset=utf-8",
          "Cache-Control": "no-store, no-cache, must-revalidate",
        },
      });
    }

    return new Response("Not found", { status: 404 });
  },
});

writeFileSync(join(HERE, "server.pid"), String(process.pid));
console.log("preview server:", server.url.href, "pid:", process.pid);
