const express = require("express");
const cors = require("cors");
const errorHandler = require("./middleware/errorHandler");
function createApp({ clientUrl = "http://localhost:5173" } = {}) {
  const app = express();
  app.disable("x-powered-by");
  app.use((req, res, next) => {
    res.set("X-Content-Type-Options", "nosniff");
    res.set("X-Frame-Options", "DENY");
    res.set("Referrer-Policy", "no-referrer");
    next();
  });
  app.use(express.json({ limit: "128kb" }));
  app.use(cors({ origin: clientUrl.split(",").map((s) => s.trim()) }));
  const attempts = new Map();
  app.use("/api/auth", (req, res, next) => {
    if (req.method !== "POST") return next();
    const now = Date.now(),
      key = req.ip,
      windowMs = 60000;
    for (const [ip, v] of attempts)
      if (now - v.start >= windowMs) attempts.delete(ip);
    if (!attempts.has(key) && attempts.size >= 10000)
      return res.status(429).json({ message: "Try again later" });
    const record = attempts.get(key) || { start: now, count: 0 };
    record.count++;
    attempts.set(key, record);
    if (record.count > 15)
      return res
        .status(429)
        .json({ message: "Too many attempts. Try again in a minute." });
    next();
  });
  app.get("/api/health", (req, res) => res.json({ ok: true }));
  for (const name of [
    "auth",
    "categories",
    "products",
    "cart",
    "orders",
    "admin",
  ])
    app.use("/api/" + name, require("./routes/" + name));
  app.use((req, res) => res.status(404).json({ message: "Not found" }));
  app.use(errorHandler);
  return app;
}
module.exports = { createApp };
