import path from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import analyzePhotoHandler from "./api/analyze-photo.js";
import generateBackdropHandler from "./api/generate-backdrop.js";
import imagekitAuthHandler from "./api/imagekit-auth.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = Number(process.env.PORT) || 3000;
const HOST = "0.0.0.0";
const isProd = process.env.NODE_ENV === "production";

function wrapHandler(handler) {
  return async (req, res, next) => {
    try {
      await handler(req, res);
    } catch (err) {
      if (!res.headersSent) {
        res.status(500).json({ error: err?.message || "Unexpected server error" });
      } else {
        next(err);
      }
    }
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "10mb" }));

  // Mount imported serverless API routes
  app.all("/api/analyze-photo", wrapHandler(analyzePhotoHandler));
  app.all("/api/generate-backdrop", wrapHandler(generateBackdropHandler));
  app.all("/api/imagekit-auth", wrapHandler(imagekitAuthHandler));

  // Ensure unknown API routes return JSON 404 instead of SPA HTML
  app.use("/api", (_req, res) => {
    res.status(404).json({ error: "API route not found" });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, "dist");
    app.use(express.static(distDir));
    app.use((_req, res) => {
      res.sendFile(path.join(distDir, "index.html"));
    });
  }

  app.listen(PORT, HOST, () => {
    console.log(`Server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
