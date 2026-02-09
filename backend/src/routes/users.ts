import { Router, Request, Response } from "express";
import User from "../models/User";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();

// GET /api/users - List all users
// VULN: No authentication required to list all users
router.get("/", async (req: Request, res: Response) => {
  try {
    // VULN: NoSQL injection via query parameters
    const filter: any = {};
    if (req.query.role) filter.role = req.query.role;
    if (req.query.username) filter.username = req.query.username;
    if (req.query.email) filter.email = req.query.email;

    // VULN: Returns all fields including passwords, SSNs, credit cards
    const users = await User.find(filter);

    res.json({
      count: users.length,
      users,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET /api/users/:id - Get user by ID
// VULN: IDOR - no ownership check, any user can view any profile
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    // VULN: Returns full user object including sensitive data
    res.json(user);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/:id - Update user profile
// VULN: Mass assignment - any field can be updated including role
// VULN: IDOR - no ownership verification
router.put("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    // VULN: No check that req.user.id === req.params.id
    // VULN: Mass assignment - spreads all body fields directly
    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      { $set: req.body }, // VULN: Updates ANY field from request body
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ error: "User not found" });
    }

    console.log("User updated:", updatedUser); // VULN: Logs sensitive data

    res.json({
      message: "User updated successfully",
      user: updatedUser,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// DELETE /api/users/:id - Delete user
// VULN: IDOR - any authenticated user can delete any user
router.delete("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ message: "User deleted", user });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// PUT /api/users/:id/role - Update user role
// VULN: No proper authorization - any authenticated user can change roles
router.put("/:id/role", authenticate, async (req: Request, res: Response) => {
  try {
    const { role } = req.body;

    // VULN: No check for current user's role before allowing role change
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );

    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    res.json({
      message: `Role updated to ${role}`,
      user,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/users/search/:query
// VULN: NoSQL injection through search
router.get("/search/:query", async (req: Request, res: Response) => {
  try {
    // VULN: Regex injection and NoSQL injection
    const query = req.params.query;
    const users = await User.find({
      $or: [
        { username: { $regex: query, $options: "i" } },
        { email: { $regex: query, $options: "i" } },
      ],
    });

    res.json({ results: users });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/users/bulk - Bulk user operations
// VULN: No auth, accepts arbitrary MongoDB operations
router.post("/bulk", async (req: Request, res: Response) => {
  try {
    const { operation, filter, update } = req.body;

    let result;
    // VULN: Arbitrary MongoDB operations
    if (operation === "updateMany") {
      result = await User.updateMany(filter, update);
    } else if (operation === "deleteMany") {
      result = await User.deleteMany(filter);
    } else if (operation === "find") {
      result = await User.find(filter);
    }

    res.json({ result });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
