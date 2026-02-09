import mongoose, { Schema, Document } from "mongoose";

export interface IProduct extends Document {
  name: string;
  description: string;
  price: number;
  category: string;
  stock: number;
  sellerId: mongoose.Types.ObjectId;
  imageUrl: string;
  isActive: boolean;
  reviews: Array<{
    userId: mongoose.Types.ObjectId;
    username: string;
    comment: string; // VULN: Stored XSS - no sanitization
    rating: number;
  }>;
  createdAt: Date;
}

const ProductSchema = new Schema<IProduct>({
  name: { type: String, required: true },
  description: { type: String, default: "" }, // VULN: No sanitization - stored XSS
  price: { type: Number, required: true },
  category: { type: String, default: "general" },
  stock: { type: Number, default: 100 },
  sellerId: { type: Schema.Types.ObjectId, ref: "User" },
  imageUrl: { type: String, default: "" },
  isActive: { type: Boolean, default: true },
  reviews: [
    {
      userId: { type: Schema.Types.ObjectId, ref: "User" },
      username: { type: String },
      comment: { type: String }, // VULN: Stored XSS
      rating: { type: Number },
    },
  ],
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IProduct>("Product", ProductSchema);
