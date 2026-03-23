import "dotenv/config";
import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import cors from "cors";
import { v4 as uuidv4 } from "uuid";

const app = express();
const httpServer = createServer(app);

// ─── CORS ─────────────────────────────────────────────────────────────────────
const rawOrigins = process.env.ALLOWED_ORIGINS || "http://localhost:5173";
const allowedOrigins = rawOrigins.split(",").map((o) => o.trim()).filter(Boolean);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin) return callback(null, true); // curl / Postman / same-origin
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS blocked: ${origin}`));
  },
  methods: ["GET", "POST", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization", "x-admin-password"],
  credentials: true,
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions)); // handle preflight for all routes

// ─── Socket.io ────────────────────────────────────────────────────────────────
// Vercel serverless does not support persistent WebSockets.
// Force HTTP long-polling so this works on Vercel.
// On Railway/Render/VPS you can add "websocket" to transports array.
const io = new Server(httpServer, {
  cors: { origin: allowedOrigins, methods: ["GET", "POST"], credentials: true },
  transports: ["polling"],
  allowEIO3: true,
});

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(express.json({ limit: "1mb" }));

// ─── In-memory store ──────────────────────────────────────────────────────────
let logs = [];

// ─── Helpers ──────────────────────────────────────────────────────────────────
function extractIP(req) {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.headers["x-real-ip"] ||
    req.socket?.remoteAddress ||
    "unknown"
  );
}

function checkPassword(req, res) {
  const pw = req.query.password || req.headers["x-admin-password"];
  const valid = process.env.ADMIN_PASSWORD || "admin123";
  if (pw !== valid) {
    res.status(401).json({ error: "Unauthorized" });
    return false;
  }
  return true;
}

// ─── Routes ───────────────────────────────────────────────────────────────────

app.get("/api/health", (_req, res) => {
  res.json({ status: "ok", logs: logs.length, ts: new Date().toISOString() });
});

app.post("/api/capture", (req, res) => {
  const entry = {
    id: uuidv4(),
    timestamp: new Date().toISOString(),
    serverIP: extractIP(req),
    userAgent: req.headers["user-agent"] || "unknown",
    ...req.body,
  };
  logs.unshift(entry);
  io.emit("new_log", entry);
  res.status(201).json({ success: true, id: entry.id });
});

app.get("/api/logs", (req, res) => {
  if (!checkPassword(req, res)) return;
  res.json(logs);
});

app.delete("/api/logs", (req, res) => {
  if (!checkPassword(req, res)) return;
  logs = [];
  io.emit("logs_cleared");
  res.json({ success: true });
});

app.use((_req, res) => res.status(404).json({ error: "Not found" }));

// ─── Socket.io events ─────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log("Admin connected:", socket.id);
  socket.on("disconnect", () => console.log("Admin disconnected:", socket.id));
});

// ─── Start ────────────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
httpServer.listen(PORT, () => {
  console.log(`\n🚀  http://localhost:${PORT}`);
  console.log(`🌐  Allowed origins: ${allowedOrigins.join(", ")}\n`);
});

export default app;
