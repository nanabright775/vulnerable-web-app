import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "./models/User";
import Product from "./models/Product";
import Order from "./models/Order";
import Coupon from "./models/Coupon";
import { config } from "./config";

async function seed() {
  await mongoose.connect(config.mongoURI);
  console.log("Connected to MongoDB for seeding");

  // Clear existing data
  await User.deleteMany({});
  await Product.deleteMany({});
  await Order.deleteMany({});
  await Coupon.deleteMany({});

  // VULN: Weak hashing (salt rounds = 1)
  const hash = async (pw: string) => bcrypt.hash(pw, 1);

  // Create users with weak/reused passwords
  const users = await User.insertMany([
    {
      username: "admin",
      email: "admin@vulnshop.lab",
      password: await hash("admin123"), // VULN: Weak password
      role: "superadmin",
      balance: 999999,
      creditCard: "4111-1111-1111-1111", // VULN: Stored in plaintext
      ssn: "123-45-6789",
      internalNotes: "System administrator - JWT secret is super_secret_key_123",
    },
    {
      username: "manager",
      email: "manager@vulnshop.lab",
      password: await hash("manager123"), // VULN: Weak password
      role: "admin",
      balance: 50000,
      creditCard: "4222-2222-2222-2222",
      ssn: "987-65-4321",
      internalNotes: "Store manager account",
    },
    {
      username: "seller_alice",
      email: "alice@vulnshop.lab",
      password: await hash("password"), // VULN: Common password
      role: "seller",
      balance: 15000,
      creditCard: "4333-3333-3333-3333",
      ssn: "111-22-3333",
    },
    {
      username: "seller_bob",
      email: "bob@vulnshop.lab",
      password: await hash("password123"), // VULN: Common password
      role: "seller",
      balance: 12000,
      creditCard: "4444-4444-4444-4444",
      ssn: "444-55-6666",
    },
    {
      username: "user_charlie",
      email: "charlie@vulnshop.lab",
      password: await hash("charlie"), // VULN: Username as password
      role: "user",
      balance: 1000,
      creditCard: "4555-5555-5555-5555",
      ssn: "777-88-9999",
      address: "123 Main St, Springfield",
      phone: "555-0101",
    },
    {
      username: "user_diana",
      email: "diana@vulnshop.lab",
      password: await hash("123456"), // VULN: Very weak password
      role: "user",
      balance: 2500,
      creditCard: "4666-6666-6666-6666",
      ssn: "000-11-2222",
      address: "456 Oak Ave, Shelbyville",
      phone: "555-0202",
    },
    {
      username: "user_eve",
      email: "eve@vulnshop.lab",
      password: await hash("qwerty"), // VULN: Common password
      role: "user",
      balance: 500,
      address: "789 Pine Rd, Capital City",
    },
    {
      username: "test",
      email: "test@vulnshop.lab",
      password: await hash("test"), // VULN: test/test credentials
      role: "user",
      balance: 100,
    },
  ]);

  console.log(`Seeded ${users.length} users`);

  // Create products
  const products = await Product.insertMany([
    {
      name: "Laptop Pro X1",
      description: "High-performance laptop with 16GB RAM",
      price: 1299.99,
      category: "electronics",
      stock: 50,
      sellerId: users[2]._id, // alice
      imageUrl: "/uploads/laptop.jpg",
      reviews: [
        {
          userId: users[4]._id,
          username: "user_charlie",
          comment: "Great laptop! <script>alert('XSS')</script>", // VULN: Stored XSS in seed
          rating: 5,
        },
      ],
    },
    {
      name: "Wireless Headphones",
      description: '<img src=x onerror="alert(document.cookie)">Premium sound quality', // VULN: XSS in description
      price: 199.99,
      category: "electronics",
      stock: 200,
      sellerId: users[2]._id,
      imageUrl: "/uploads/headphones.jpg",
    },
    {
      name: "Smart Watch Ultra",
      description: "Feature-packed smartwatch with health monitoring",
      price: 399.99,
      category: "electronics",
      stock: 100,
      sellerId: users[3]._id, // bob
      imageUrl: "/uploads/watch.jpg",
    },
    {
      name: "Designer Backpack",
      description: "Premium leather backpack for professionals",
      price: 89.99,
      category: "accessories",
      stock: 300,
      sellerId: users[3]._id,
    },
    {
      name: "Mechanical Keyboard RGB",
      description: "Cherry MX switches, full RGB lighting",
      price: 149.99,
      category: "electronics",
      stock: 150,
      sellerId: users[2]._id,
    },
    {
      name: "USB-C Hub 7-in-1",
      description: "Multi-port adapter for modern laptops",
      price: 49.99,
      category: "electronics",
      stock: 500,
      sellerId: users[2]._id,
    },
    {
      name: "Standing Desk Mat",
      description: "Anti-fatigue mat for standing desks",
      price: 39.99,
      category: "furniture",
      stock: 200,
      sellerId: users[3]._id,
    },
    {
      name: "Premium Coffee Beans 1kg",
      description: "Single origin arabica beans",
      price: 24.99,
      category: "food",
      stock: 1000,
      sellerId: users[3]._id,
    },
    {
      name: "Secret Admin Product",
      description: "This product should not be visible to regular users",
      price: 0.01,
      category: "internal",
      stock: 1,
      sellerId: users[0]._id, // admin
      isActive: false,
    },
    {
      name: "Free Item Exploit Test",
      description: "Price should be validated server-side",
      price: 999.99,
      category: "electronics",
      stock: 10,
      sellerId: users[2]._id,
    },
  ]);

  console.log(`Seeded ${products.length} products`);

  // Create coupons
  const coupons = await Coupon.insertMany([
    {
      code: "WELCOME10",
      discountPercent: 10,
      maxUses: 100,
      currentUses: 5,
      createdBy: users[1]._id,
    },
    {
      code: "SUMMER25",
      discountPercent: 25,
      maxUses: 50,
      currentUses: 0,
      createdBy: users[1]._id,
    },
    {
      code: "EMPLOYEE100",
      discountPercent: 100, // VULN: 100% discount coupon
      maxUses: 10,
      currentUses: 0,
      createdBy: users[0]._id,
    },
    {
      code: "SUPERSECRET",
      discountPercent: 150, // VULN: > 100% discount
      maxUses: 5,
      currentUses: 0,
      createdBy: users[0]._id,
    },
    {
      code: "ADMIN",
      discountPercent: 50,
      maxUses: 999999,
      currentUses: 0,
      isActive: true,
      createdBy: users[0]._id,
    },
  ]);

  console.log(`Seeded ${coupons.length} coupons`);

  // Create sample orders
  const orders = await Order.insertMany([
    {
      userId: users[4]._id, // charlie
      items: [
        { productId: products[0]._id, name: "Laptop Pro X1", price: 1299.99, quantity: 1 },
        { productId: products[1]._id, name: "Wireless Headphones", price: 199.99, quantity: 2 },
      ],
      totalPrice: 1699.97,
      status: "delivered",
      shippingAddress: "123 Main St, Springfield",
      paymentMethod: "card",
      cardNumber: "4555-5555-5555-5555", // VULN: Full card number stored
    },
    {
      userId: users[5]._id, // diana
      items: [
        { productId: products[2]._id, name: "Smart Watch Ultra", price: 399.99, quantity: 1 },
      ],
      totalPrice: 399.99,
      status: "shipped",
      shippingAddress: "456 Oak Ave, Shelbyville",
      couponCode: "WELCOME10",
      discount: 10,
      paymentMethod: "card",
      cardNumber: "4666-6666-6666-6666",
    },
    {
      userId: users[6]._id, // eve
      items: [
        { productId: products[3]._id, name: "Designer Backpack", price: 89.99, quantity: 1 },
        { productId: products[7]._id, name: "Premium Coffee Beans 1kg", price: 24.99, quantity: 3 },
      ],
      totalPrice: 164.96,
      status: "pending",
      shippingAddress: "789 Pine Rd, Capital City",
    },
  ]);

  console.log(`Seeded ${orders.length} orders`);

  console.log("\n=== Seed Data Summary ===");
  console.log("Users:");
  users.forEach((u) => {
    console.log(`  ${u.email} / role: ${u.role}`);
  });
  console.log("\nDefault credentials (all use weak passwords):");
  console.log("  admin@vulnshop.lab : admin123 (superadmin)");
  console.log("  manager@vulnshop.lab : manager123 (admin)");
  console.log("  alice@vulnshop.lab : password (seller)");
  console.log("  bob@vulnshop.lab : password123 (seller)");
  console.log("  charlie@vulnshop.lab : charlie (user)");
  console.log("  diana@vulnshop.lab : 123456 (user)");
  console.log("  eve@vulnshop.lab : qwerty (user)");
  console.log("  test@vulnshop.lab : test (user)");
  console.log("\nCoupon codes: WELCOME10, SUMMER25, EMPLOYEE100, SUPERSECRET, ADMIN");
  console.log("========================\n");

  await mongoose.disconnect();
  console.log("Seed complete. MongoDB disconnected.");
}

seed().catch((err) => {
  console.error("Seed error:", err);
  process.exit(1);
});
