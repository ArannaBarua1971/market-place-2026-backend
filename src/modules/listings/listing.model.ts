
import { ObjectId } from "mongodb";
import { db } from "../../config/database.js";

export type ListingCondition =
  | "new"
  | "like-new"
  | "used"
  | "refurbished";

export type ListingStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "sold"
  | "active";



export interface IListing {
  _id?: ObjectId;
  title: string;
  description: string;
  images: string[];
  price: number;
  // ids arrive from the frontend as strings (see frontend/src/lib/type.ts)
  categoryId: string;
  condition: ListingCondition;
  location: string;
  sellerId: string;
  status: ListingStatus;
  isFeatured: boolean;
  views: number;
  createdAt: Date;
  updatedAt: Date;
}

export const productCollection = db.collection<IListing>("products")