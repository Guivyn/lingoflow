import { createReadStream } from "node:fs";
import { stat } from "node:fs/promises";
import { createServer } from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(fileURLToPath(new URL("../../build/site", import.meta.url)));
const contentTypes = new Map([
  [".html", "text/html; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".png", "image/png"],
  [".svg", "image/svg+xml"],
  [".gif", "image/gif"],
]);

const server = createServer(async (request, response) => {
  try {
    const requestPath = decodeURIComponent(new URL(request.url || "/", "http://localhost").pathname);
    const candidate = path.resolve(root, `.${requestPath}`);
    const relative = path.relative(root, candidate);
    if (relative.startsWith("..") || path.isAbsolute(relative)) {
      response.writeHead(403).end("Forbidden");
      return;
    }
    const target = (await stat(candidate)).isDirectory()
      ? path.join(candidate, "index.html")
      : candidate;
    response.setHeader(
      "Content-Type",
      contentTypes.get(path.extname(target).toLowerCase()) || "application/octet-stream"
    );
    response.setHeader("X-Content-Type-Options", "nosniff");
    createReadStream(target).pipe(response);
  } catch {
    response.writeHead(404).end("Not found");
  }
});

const port = Number(process.env.LINGOFLOW_SITE_PORT) || 4173;
server.listen(port, "127.0.0.1", () => {
  console.log(`LingoFlow site preview: http://127.0.0.1:${port}`);
});
