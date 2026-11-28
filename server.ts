import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

dotenv.config();

const app = express();
app.use(express.json());

const PORT = 3000;

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", service: "BarnesVentures Portfolio API", version: "2.4.0" });
});

// 2. API: Get founder ventures
app.get("/api/portfolio/ventures", (req, res) => {
  try {
    const venturesPath = path.join(process.cwd(), "src", "data", "founder_ventures.json");
    if (fs.existsSync(venturesPath)) {
      const data = fs.readFileSync(venturesPath, "utf-8");
      res.json(JSON.parse(data));
    } else {
      res.status(404).json({ error: "Founder ventures file not found" });
    }
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// Vite Middleware & Routing
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
