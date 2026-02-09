import { Router, Request, Response } from "express";
import Product from "../models/Product";
import { authenticate, optionalAuth } from "../middleware/auth";

const router = Router();

// GET /api/products - List all products
// VULN: No pagination limits, can dump entire database
router.get("/", async (req: Request, res: Response) => {
  try {
    // VULN: NoSQL injection through query parameters
    const filter: any = {};
    if (req.query.category) filter.category = req.query.category;
    if (req.query.name) filter.name = { $regex: req.query.name, $options: "i" };
    if (req.query.minPrice) filter.price = { $gte: Number(req.query.minPrice) };
    if (req.query.maxPrice) {
      filter.price = { ...filter.price, $lte: Number(req.query.maxPrice) };
    }

    // VULN: Accepts arbitrary MongoDB query operators
    if (req.query.filter) {
      try {
        const customFilter = JSON.parse(req.query.filter as string);
        Object.assign(filter, customFilter); // VULN: Merge unsanitized filter
      } catch {}
    }

    const products = await Product.find(filter).populate("sellerId");
    res.json({ count: products.length, products });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// GET /api/products/:id
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const product = await Product.findById(req.params.id).populate("sellerId");
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products - Create product
// VULN: Any authenticated user can create products (should be seller+)
router.post("/", authenticate, async (req: Request, res: Response) => {
  try {
    // VULN: Mass assignment - all fields accepted from body
    const product = new Product({
      ...req.body, // VULN: Spreads all client data
      sellerId: req.body.sellerId || req.user.id, // VULN: Can set any seller ID
    });

    await product.save();

    res.status(201).json({
      message: "Product created",
      product,
    });
  } catch (err: any) {
    res.status(500).json({ error: err.message, stack: err.stack });
  }
});

// PUT /api/products/:id - Update product
// VULN: No ownership check - any authenticated user can update any product
router.put("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    // VULN: No authorization check (seller or admin only)
    // VULN: Mass assignment
    const product = await Product.findByIdAndUpdate(
      req.params.id,
      { $set: req.body },
      { new: true }
    );

    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    res.json({ message: "Product updated", product });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE /api/products/:id
// VULN: Any authenticated user can delete any product
router.delete("/:id", authenticate, async (req: Request, res: Response) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }
    res.json({ message: "Product deleted", product });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

// POST /api/products/:id/review - Add review
// VULN: Stored XSS through review comments
// VULN: No auth required for reviews
router.post("/:id/review", optionalAuth, async (req: Request, res: Response) => {
  try {
    const { comment, rating, username } = req.body;

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ error: "Product not found" });
    }

    // VULN: No sanitization of comment (stored XSS)
    // VULN: No auth required, username accepted from client
    product.reviews.push({
      userId: req.user?.id || "anonymous",
      username: username || req.user?.username || "Anonymous",
      comment, // VULN: Raw HTML/script stored
      rating: rating || 5,
    });

    await product.save();

    res.json({ message: "Review added", product });
  } catch (err: any) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
