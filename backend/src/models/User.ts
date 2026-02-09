import mongoose, { Schema, Document } from "mongoose";

export interface IUser extends Document {
  username: string;
  email: string;
  password: string; // VULN: Stored with weak hashing
  role: string;
  balance: number;
  address: string;
  phone: string;
  isActive: boolean;
  resetToken: string;
  creditCard: string; // VULN: Sensitive data stored in plain text
  ssn: string; // VULN: PII stored without encryption
  internalNotes: string;
  createdAt: Date;
}

const UserSchema = new Schema<IUser>({
  username: { type: String, required: true },
  // VULN: No unique constraint on email - allows duplicate accounts
  email: { type: String, required: true },
  password: { type: String, required: true }, // VULN: No minimum length/complexity
  role: {
    type: String,
    enum: ["user", "seller", "admin", "superadmin"],
    default: "user",
  },
  balance: { type: Number, default: 1000 },
  address: { type: String, default: "" },
  phone: { type: String, default: "" },
  isActive: { type: Boolean, default: true },
  resetToken: { type: String, default: "" },
  creditCard: { type: String, default: "" },
  ssn: { type: String, default: "" },
  internalNotes: { type: String, default: "" },
  createdAt: { type: Date, default: Date.now },
});

// VULN: toJSON includes all fields including sensitive data
UserSchema.set("toJSON", {
  transform: (doc: any, ret: any) => {
    return ret; // VULN: Returns everything including password hash, SSN, etc.
  },
});

export default mongoose.model<IUser>("User", UserSchema);
