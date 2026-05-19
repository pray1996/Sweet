import { createServer } from "node:http";
import { readFile } from "node:fs/promises";
import { extname, join, normalize, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 4173);

const types = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".ttf": "font/ttf",
};

function resolvePath(urlPath) {
  const cleanPath = decodeURIComponent(urlPath.split("?")[0]);
  const requested = cleanPath === "/" ? "/index.html" : cleanPath;
  const fullPath = normalize(join(root, requested));

  if (!fullPath.startsWith(normalize(root + sep))) {
    return null;
  }

  return fullPath;
}

createServer(async (req, res) => {
  const fullPath = resolvePath(req.url || "/");

  if (!fullPath) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  try {
    const body = await readFile(fullPath);
    res.writeHead(200, {
      "Content-Type": types[extname(fullPath)] || "application/octet-stream",
      "Cache-Control": "no-store",
    });
    res.end(body);
  } catch {
    try {
      const fallback = await readFile(join(root, "index.html"));
      res.writeHead(200, {
        "Content-Type": types[".html"],
        "Cache-Control": "no-store",
      });
      res.end(fallback);
    } catch {
      res.writeHead(404);
      res.end("Not found");
    }
  }
}).listen(port, () => {
  console.log(`karot local clone running at http://localhost:${port}`);
});
