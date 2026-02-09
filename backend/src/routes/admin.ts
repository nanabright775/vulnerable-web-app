import { Router, Request, Response } from "express";
import User from "../models/User";
import Product from "../models/Product";
import Order from "../models/Order";
import Coupon from "../models/Coupon";
import { authenticate, requireRole } from "../middleware/auth";
import { config } from "../config";
import { exec } from "child_process";

const router = Router();

// GET /api/admin/dashboard
// VULN: Weak authorization - only checks JWT claim
router.get("/dashboard", authenticate, requireRole("admin", "superadmin"), async (req: Request, res: Response) => {
  try {
    const userCount = await User.countDocuments();
    const productCount = await Product.countDocuments();
    const orderCount = await Order.countDocuments();
    const totalRevenue = await Order.aggregate([
      { $match: { status: { $ne: "cancelled" } } },
      { $group: { _id: null, total: { $sum: "$totalPrice" } } },
    ]);

    res.json({
      users: userCount,
      products: productCount,
      orders: orderCount,
      revenue: totalRevenue[0]?.total || 0,
      serverInfo: {
        nodeVersion: process.version,
        platform: process.platform,
        memoryUsage: process.memoryUsage(), // VULN: Server info disclosed
        uptime: process.uptime(),
        env: process.env, // VULN: All environment variables exposed
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET /api/admin/users - List all users with full details
// VULN: Authorization only via JWT claims
router.get("/users", authenticate, requireRole("admin", "superadmin"), async (req: Request, res: Response) => {
  try {
    const users = await User.find({});
    // VULN: Returns all user data including passwords, SSNs, cards
    res.json({ users });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/users/:id/role - Change user role
// VULN: Only checks JWT role claim
router.post("/users/:id/role", authenticate, requireRole("admin", "superadmin"), async (req: Request, res: Response) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json({ message: "Role updated", user });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/admin/exec - Execute system commands
// VULN: Command injection - executes arbitrary system commands
router.post("/exec", authenticate, requireRole("superadmin"), async (req: Request, res: Response) => {
  try {
    const { command } = req.body;

    console.log("Executing command:", command); // VULN: Logs commands

    // VULN: Direct command injection
    exec(command, (error, stdout, stderr) => {
      res.json({
        command,
        stdout,
        stderr,
        error: error?.message,
      });
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/admin/config - Expose application configuration
// VULN: Exposes all secrets and config
router.get("/config", authenticate, requireRole("admin", "superadmin"), async (req: Request, res: Response) => {
  res.json({
    config, // VULN: All config including JWT secret, passwords, etc.
    environment: process.env,
  });
});

// POST /api/admin/query - Run arbitrary MongoDB queries
// VULN: NoSQL injection / arbitrary database operations
router.post("/query", authenticate, requireRole("admin", "superadmin"), async (req: Request, res: Response) => {
  try {
    const { collection, operation, query, update } = req.body;

    let result;
    const models: any = { User, Product, Order, Coupon };
    const model = models[collection];

    if (!model) {
      return res.status(400).json({ error: "Invalid collection" });
    }

    // VULN: Executes arbitrary MongoDB operations
    switch (operation) {
      case "find":
        result = await model.find(query);
        break;
      case "updateMany":
        result = await model.updateMany(query, update);
        break;
      case "deleteMany":
        result = await model.deleteMany(query);
        break;
      case "aggregate":
        result = await model.aggregate(query);
        break;
      default:
        return res.status(400).json({ error: "Invalid operation" });
    }

    res.json({ result });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET /api/admin/logs - View application logs
// VULN: Exposes internal logs
router.get("/logs", async (req: Request, res: Response) => {
  // VULN: No authentication required for logs!
  res.json({
    message: "Application logs",
    jwtSecret: config.jwtSecret, // VULN: Secret in logs
    dbUri: config.mongoURI,
    adminKey: config.adminApiKey,
  });
});

// POST /api/admin/backup
// VULN: Could be used for data exfiltration
router.post("/backup", authenticate, requireRole("admin", "superadmin"), async (req: Request, res: Response) => {
  try {
    const users = await User.find({});
    const products = await Product.find({});
    const orders = await Order.find({});
    const coupons = await Coupon.find({});

    // VULN: Full database dump including sensitive data
    res.json({
      backup: {
        users,
        products,
        orders,
        coupons,
        exportedAt: new Date(),
        exportedBy: req.user,
      },
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
