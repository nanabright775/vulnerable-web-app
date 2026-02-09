import mongoose, { Schema, Document } from "mongoose";

export interface IOrder extends Document {
  userId: mongoose.Types.ObjectId;
  items: Array<{
    productId: mongoose.Types.ObjectId;
    name: string;
    price: number; // VULN: Price stored from client-side, not server-verified
    quantity: number;
  }>;
  totalPrice: number; // VULN: Accepted from client without recalculation
  status: string;
  shippingAddress: string;
  couponCode: string;
  discount: number;
  refundRequested: boolean;
  refundApproved: boolean;
  paymentMethod: string;
  cardNumber: string; // VULN: Full card number stored
  createdAt: Date;
}

const OrderSchema = new Schema<IOrder>({
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  items: [
    {
      productId: { type: Schema.Types.ObjectId, ref: "Product" },
      name: { type: String },
      price: { type: Number },
      quantity: { type: Number },
    },
  ],
  totalPrice: { type: Number, required: true },
  status: {
    type: String,
    enum: ["pending", "processing", "shipped", "delivered", "cancelled", "refunded"],
    default: "pending",
  },
  shippingAddress: { type: String, default: "" },
  couponCode: { type: String, default: "" },
  discount: { type: Number, default: 0 },
  refundRequested: { type: Boolean, default: false },
  refundApproved: { type: Boolean, default: false },
  paymentMethod: { type: String, default: "card" },
  cardNumber: { type: String, default: "" }, // VULN: PCI violation
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IOrder>("Order", OrderSchema);
