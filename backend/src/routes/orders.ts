import { Router, Request, Response } from "express";
import Order from "../models/Order";
import Product from "../models/Product";
import Coupon from "../models/Coupon";
import User from "../models/User";
import { authenticate } from "../middleware/auth";

const router = Router();

// GET /api/orders - Get orders
// VULN: Returns ALL orders regardless of user (IDOR)
router.get("/", authenticate, async (req: Request, res: Response) => {
  try {
    // VULN: If userId query param provided, uses that instead of auth token
    const userId = req.query.userId || req.user.id;

    // VULN: IDOR - can view any user's orders by passing userId
    const orders = await Order.find({ userId }).populate("items.productId");

    res.json({ count: orders.length, orders });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET /api/orders/all - Get ALL orders (no auth check)
// VULN: Sensitive endpoint without authentication
router.get("/all", async (req: Request, res: Response) => {
  try {
    const orders = await Order.find({})
      .populate("userId")
      .populate("items.productId");

    // VULN: Returns all orders with user details and card numbers
    res.json({ count: orders.length, orders });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// GET /api/orders/:id
// VULN: IDOR - no ownership check
router.get("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("userId")
      .populate("items.productId");

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // VULN: No check that order belongs to requesting user
    res.json(order);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders - Create order
// VULN: Client-side price manipulation
router.post("/", authenticate, async (req: Request, res: Response) => {
  try {
    const {
      items,
      totalPrice,
      shippingAddress,
      couponCode,
      paymentMethod,
      cardNumber,
    } = req.body;

    let discount = 0;

    // VULN: Coupon can be applied multiple times
    if (couponCode) {
      const coupon = await Coupon.findOne({ code: couponCode, isActive: true });
      if (coupon) {
        discount = coupon.discountPercent;
        // VULN: Does not check maxUses or increment currentUses properly
        // Race condition: multiple simultaneous requests can abuse this
      }
    }

    // VULN: Trusts client-sent prices instead of looking up products
    // VULN: No stock verification
    // VULN: totalPrice from client, not calculated server-side
    const order = new Order({
      userId: req.body.userId || req.user.id, // VULN: Can place orders as other users
      items, // VULN: Prices from client
      totalPrice: totalPrice || 0, // VULN: Client-controlled price
      shippingAddress,
      couponCode,
      discount,
      paymentMethod,
      cardNumber, // VULN: Stores full card number
    });

    await order.save();

    console.log("Order created:", JSON.stringify(order)); // VULN: Logs order with card data

    res.status(201).json({
      message: "Order placed successfully",
      order,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// PUT /api/orders/:id - Update order
// VULN: Any user can modify any order
router.put("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    // VULN: Mass assignment, no ownership check
    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    res.json({ message: "Order updated", order });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders/:id/cancel - Cancel order
// VULN: Any user can cancel any order
router.post("/:id/cancel", authenticate, async (req: Request, res: Response) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // VULN: No ownership check
    order.status = "cancelled";
    await order.save();

    res.json({ message: "Order cancelled", order });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/orders/:id/refund - Request refund
// VULN: Any user can refund any order, auto-approves
router.post("/:id/refund", authenticate, async (req: Request, res: Response) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ error: "Order not found" });
    }

    // VULN: No ownership check, auto-approves refund
    order.refundRequested = true;
    order.refundApproved = true; // VULN: Auto-approved without admin review
    order.status = "refunded";
    await order.save();

    // VULN: Credits balance back without verification
    const user = await User.findById(order.userId);
    if (user) {
      user.balance += order.totalPrice;
      await user.save();
    }

    res.json({
      message: "Refund approved and processed",
      order,
      newBalance: user?.balance,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
