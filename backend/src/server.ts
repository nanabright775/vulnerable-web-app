import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import path from "path";
import { config } from "./config";
import authRoutes from "./routes/auth";
import userRoutes from "./routes/users";
import productRoutes from "./routes/products";
import orderRoutes from "./routes/orders";
import adminRoutes from "./routes/admin";
import couponRoutes from "./routes/coupons";
import uploadRoutes from "./routes/upload";
import debugRoutes from "./routes/debug";

const app = express();

// VULN: Wildcard CORS - allows any origin
app.use(cors({ origin: true, credentials: true }));

// VULN: No request size limits
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ extended: true, limit: "50mb" }));

// VULN: Static files served from uploads directory (path traversal possible)
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// VULN: .git directory exposed - allows source code download via git-dumper
app.use("/.git", express.static(path.join(__dirname, "../../.git"), { dotfiles: "allow" }));

// VULN: Verbose error logging
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  console.log("Headers:", JSON.stringify(req.headers));
  if (req.body && Object.keys(req.body).length > 0) {
    console.log("Body:", JSON.stringify(req.body)); // VULN: Logs sensitive data
  }
  next();
});

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/products", productRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/coupons", couponRoutes);
app.use("/api/upload", uploadRoutes);
app.use("/api/debug", debugRoutes); // VULN: Debug endpoints exposed

// VULN: Stack trace exposure in error handler
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("ERROR:", err);
  res.status(err.status || 500).json({
    error: err.message,
    stack: err.stack, // VULN: Stack trace exposed to client
    internalDetails: {
      mongoURI: config.mongoURI, // VULN: Connection string leaked
      nodeEnv: process.env.NODE_ENV,
      cwd: process.cwd(),
    },
  });
});

// Connect to MongoDB and start server
mongoose
  .connect(config.mongoURI)
  .then(() => {
    console.log("MongoDB connected:", config.mongoURI);
    app.listen(config.port, () => {
      console.log(`Server running on port ${config.port}`);
      console.log(`JWT Secret: ${config.jwtSecret}`); // VULN: Secret logged
      console.log(`Debug mode: ${config.debugMode}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
    process.exit(1);
  });

export default app;
