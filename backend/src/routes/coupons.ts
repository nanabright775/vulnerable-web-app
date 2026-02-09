import { Router, Request, Response } from "express";
import Coupon from "../models/Coupon";
import { authenticate } from "../middleware/auth";

const router = Router();

// GET /api/coupons - List all coupons
// VULN: No auth - anyone can see all coupons
router.get("/", async (req: Request, res: Response) => {
  try {
    const coupons = await Coupon.find({});
    res.json({ coupons });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/coupons - Create coupon
// VULN: Any authenticated user can create coupons
router.post("/", authenticate, async (req: Request, res: Response) => {
  try {
    const { code, discountPercent, maxUses } = req.body;

    // VULN: No validation on discountPercent (can be > 100 or negative)
    const coupon = new Coupon({
      code,
      discountPercent, // VULN: Can be 100% or even higher
      maxUses: maxUses || 9999,
      createdBy: req.user.id,
    });

    await coupon.save();
    res.status(201).json({ message: "Coupon created", coupon });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/coupons/validate - Validate coupon
// VULN: Coupon usage not tracked properly, race condition
router.post("/validate", async (req: Request, res: Response) => {
  try {
    const { code } = req.body;

    // VULN: NoSQL injection
    const coupon = await Coupon.findOne({ code: code, isActive: true });

    if (!coupon) {
      return res.status(404).json({ error: "Invalid coupon" });
    }

    // VULN: Does not actually increment usage count here
    // The check and increment are separate (TOCTOU race condition)
    if (coupon.currentUses >= coupon.maxUses) {
      return res.status(400).json({ error: "Coupon usage limit reached" });
    }

    res.json({
      valid: true,
      discountPercent: coupon.discountPercent,
      code: coupon.code,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/coupons/:id - Delete coupon
// VULN: Any authenticated user can delete any coupon
router.delete("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);
    if (!coupon) {
      return res.status(404).json({ error: "Coupon not found" });
    }
    res.json({ message: "Coupon deleted", coupon });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
