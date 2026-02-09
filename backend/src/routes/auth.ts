import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/User";
import { config } from "../config";

const router = Router();

// POST /api/auth/register
// VULN: No rate limiting, no CAPTCHA, no email verification
// VULN: Accepts role from client (mass assignment on role)
router.post("/register", async (req: Request, res: Response) => {
  try {
    const { username, email, password, role } = req.body;

    console.log("Registration attempt:", { username, email, password, role }); // VULN: Logs password

    // VULN: Weak password hashing (low salt rounds)
    const hashedPassword = await bcrypt.hash(password, 1); // VULN: Salt rounds = 1

    // VULN: Mass assignment - role accepted from client
    const user = new User({
      username,
      email,
      password: hashedPassword,
      role: role || "user", // VULN: Client can set their own role
    });

    await user.save();

    // VULN: Token contains sensitive data and uses weak secret
    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        isActive: user.isActive,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiry as any }
    );

    res.status(201).json({
      message: "User registered successfully",
      token,
      user: user.toJSON(),
    });
  } catch (err: any) {
    console.error("Registration error:", err);
    res.status(500).json({
      error: "Registration failed",
      details: err.message, // VULN: Error details exposed
      stack: err.stack, // VULN: Stack trace exposed
    });
  }
});

// POST /api/auth/login
// VULN: No rate limiting, no brute-force protection
// VULN: Timing differences reveal valid usernames
router.post("/login", async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;

    console.log("Login attempt:", { email, password }); // VULN: Logs credentials

    // VULN: NoSQL injection - query uses unsanitized input
    const user = await User.findOne({ email: email });

    if (!user) {
      // VULN: Different error message reveals whether email exists
      return res.status(401).json({ error: "User not found with this email" });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      // VULN: Different error reveals the user exists but password is wrong
      return res.status(401).json({ error: "Incorrect password" });
    }

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
      config.jwtSecret,
      { expiresIn: config.jwtExpiry as any }
    );

    res.json({
      message: "Login successful",
      token,
      user: user.toJSON(),
    });
  } catch (err: any) {
    console.error("Login error:", err);
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// POST /api/auth/forgot-password
// VULN: Predictable reset tokens
router.post("/forgot-password", async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: "Email not found" });
    }

    // VULN: Predictable reset token (timestamp-based)
    const resetToken = Buffer.from(`${user.email}-${Date.now()}`).toString("base64");

    user.resetToken = resetToken;
    await user.save();

    // VULN: Token returned in response (should be emailed)
    res.json({
      message: "Password reset token generated",
      resetToken, // VULN: Token exposed in response
      email: user.email,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/auth/reset-password
// VULN: No token expiry check
router.post("/reset-password", async (req: Request, res: Response) => {
  try {
    const { resetToken, newPassword } = req.body;

    const user = await User.findOne({ resetToken });

    if (!user) {
      return res.status(400).json({ error: "Invalid reset token" });
    }

    // VULN: Weak hashing again
    user.password = await bcrypt.hash(newPassword, 1);
    user.resetToken = "";
    await user.save();

    res.json({ message: "Password reset successful", userId: user._id });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
