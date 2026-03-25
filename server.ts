import express from "express";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import db from "./src/db.ts";
import dotenv from "dotenv";
import { sendEmailOTP, sendSMSOTP } from "./src/services/notificationService.ts";

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET || "secure-voting-secret-key";

async function startServer() {
  const app = express();
  const httpServer = createServer(app);

  const io = new Server(httpServer, {
    cors: { origin: "*" },
  });

  app.use(express.json());

  // ✅ FIX 1: Root route (removes "Cannot GET /")
  app.get("/", (req, res) => {
    res.send("🚀 SecureVote Server is running...");
  });

  // Broadcast results
  const broadcastResults = () => {
    const results = db.prepare(`
      SELECT c.id, c.name, c.party, COUNT(v.id) as votes
      FROM candidates c
      LEFT JOIN votes v ON c.id = v.candidate_id
      GROUP BY c.id
    `).all();
    io.emit("results_update", results);
  };

  // -------- AUTH --------

  app.post("/api/auth/register", async (req, res) => {
    const { name, email, phone, password } = req.body;

    try {
      const hashedPassword = await bcrypt.hash(password, 10);

      db.prepare(
        "INSERT INTO users (name, email, phone, password) VALUES (?, ?, ?, ?)"
      ).run(name, email, phone, hashedPassword);

      res.status(201).json({ message: "User registered successfully" });
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/auth/login", async (req, res) => {
    const { email, password } = req.body;

    const user = db
      .prepare("SELECT * FROM users WHERE email = ?")
      .get(email) as any;

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    res.json({ message: "Credentials verified", email, phone: user.phone });
  });

  // -------- OTP --------

  app.post("/api/auth/request-otp", async (req, res) => {
    const { email, method } = req.body;

    try {
      const user = db
        .prepare("SELECT * FROM users WHERE email = ?")
        .get(email) as any;

      if (!user) return res.status(404).json({ error: "User not found" });

      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      const hashedOtp = await bcrypt.hash(otp, 10);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000).toISOString();

      db.prepare("DELETE FROM otps WHERE email = ?").run(email);

      db.prepare(
        "INSERT INTO otps (email, hashed_otp, expires_at, attempts) VALUES (?, ?, ?, 0)"
      ).run(email, hashedOtp, expiresAt);

      let sent = false;

      if (method === "email") {
        sent = await sendEmailOTP(user.email, otp);
      } else {
        sent = await sendSMSOTP(user.phone, otp);
      }

      res.json({
        message: `OTP sent via ${method}`,
        method,
        target:
          method === "email"
            ? user.email
            : `******${user.phone.slice(-4)}`,
        simulatedOtp: sent ? undefined : otp,
      });
    } catch (error: any) {
      console.error("OTP ERROR:", error);
      res.status(500).json({ error: "Failed to send OTP" });
    }
  });

  // -------- VERIFY OTP --------

  app.post("/api/auth/verify-otp", async (req, res) => {
    const { email, otp } = req.body;

    const record = db
      .prepare("SELECT * FROM otps WHERE email = ?")
      .get(email) as any;

    if (!record) return res.status(401).json({ error: "No OTP requested" });

    if (record.attempts >= 3) {
      db.prepare("DELETE FROM otps WHERE email = ?").run(email);
      return res.status(403).json({ error: "Too many attempts" });
    }

    if (new Date(record.expires_at) < new Date()) {
      db.prepare("DELETE FROM otps WHERE email = ?").run(email);
      return res.status(401).json({ error: "OTP expired" });
    }

    const isValid = await bcrypt.compare(otp, record.hashed_otp);

    if (!isValid) {
      db.prepare(
        "UPDATE otps SET attempts = attempts + 1 WHERE email = ?"
      ).run(email);

      return res.status(401).json({ error: "Invalid OTP" });
    }

    db.prepare("DELETE FROM otps WHERE email = ?").run(email);

    const user = db
      .prepare("SELECT id, name, email FROM users WHERE email = ?")
      .get(email) as any;

    const token = jwt.sign(
      { id: user.id, email: user.email, role: "user" },
      JWT_SECRET
    );

    res.json({ token, user });
  });

  // -------- VITE FRONTEND (IMPORTANT) --------

  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  // -------- SERVER --------

  const PORT = 3000;

  httpServer.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
  });
}

startServer();