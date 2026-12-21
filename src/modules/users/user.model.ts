import type { ObjectId } from "mongodb";
import { db } from "../../config/database.js";

export type UserRole = "admin" | "user" | "seller";

export type SellerStatus = "pending" | "approved" | "rejected";

export interface IUser {
  _id?: ObjectId;
  name: string;
  email: string;
  password: string; // Hashed password
  profileImage?: string;
  phone?: string;
  address?: string;
  role: UserRole;
  sellerStatus?: SellerStatus;
  businessName?: string;
  businessDescription?: string;
  nid?: string;
  isBanned: boolean;
  suspended?: boolean;
  wishlist: ObjectId[]; // Listing IDs
  createdAt: Date;
  updatedAt: Date;
}

export const userCollection = db.collection<IUser>("user")
