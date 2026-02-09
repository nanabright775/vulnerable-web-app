import { Router, Request, Response } from "express";
import mongoose from "mongoose";
import { config } from "../config";
import User from "../models/User";
import serialize from "serialize-javascript";

const router = Router();

// VULN: All debug endpoints exposed without authentication

// GET /api/debug/info - System information
router.get("/info", async (req: Request, res: Response) => {
  res.json({
    nodeVersion: process.version,
    platform: process.platform,
    arch: process.arch,
    pid: process.pid,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage(),
    cpuUsage: process.cpuUsage(),
    cwd: process.cwd(),
    env: process.env, // VULN: All environment variables
    config, // VULN: All config including secrets
    mongoState: mongoose.connection.readyState,
  });
});

// GET /api/debug/env - Environment variables
router.get("/env", async (req: Request, res: Response) => {
  res.json(process.env); // VULN: All env vars exposed
});

// GET /api/debug/config - Application config
router.get("/config", async (req: Request, res: Response) => {
  res.json(config); // VULN: Secrets, passwords, keys exposed
});

// POST /api/debug/eval - Evaluate JavaScript
// VULN: Remote code execution via eval
router.post("/eval", async (req: Request, res: Response) => {
  try {
    const { code } = req.body;
    console.log("Evaluating code:", code);

    // VULN: Direct eval of user input - RCE
    const result = eval(code);

    res.json({ result: String(result) });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET /api/debug/users - Dump all users
router.get("/users", async (req: Request, res: Response) => {
  const users = await User.find({});
  res.json({ users }); // VULN: Full user dump without auth
});

// GET /api/debug/db-stats
router.get("/db-stats", async (req: Request, res: Response) => {
  try {
    const db = mongoose.connection.db;
    if (!db) {
      return res.status(500).json({ error: "Database not connected" });
    }
    const stats = await db.stats();
    const collections = await db.listCollections().toArray();

    res.json({
      stats,
      collections,
      connectionString: config.mongoURI, // VULN: Connection string exposed
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/debug/serialize - Test serialization
// VULN: Unsafe deserialization
router.post("/serialize", async (req: Request, res: Response) => {
  try {
    const { data } = req.body;
    const serialized = serialize(data, { isJSON: false, unsafe: true });
    res.json({ serialized });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/debug/headers - Reflect request headers
// VULN: Reflected XSS via headers
router.get("/headers", async (req: Request, res: Response) => {
  // VULN: Reflects all headers back without sanitization
  const html = `
    <html>
    <body>
      <h1>Request Headers</h1>
      <pre>${JSON.stringify(req.headers, null, 2)}</pre>
      <h2>Query Parameters</h2>
      <pre>${JSON.stringify(req.query, null, 2)}</pre>
      <p>User-Agent: ${req.headers["user-agent"]}</p>
      <p>Search: ${req.query.search || "none"}</p>
    </body>
    </html>
  `;
  res.send(html); // VULN: Reflected XSS
});

export default router;
