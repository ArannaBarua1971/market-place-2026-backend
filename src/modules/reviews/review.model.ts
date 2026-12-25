import { ObjectId } from "mongodb";
import { db } from "../../config/database.js";

export type Review = {
  _id?: ObjectId;
  orderId: ObjectId;
  sellerId: ObjectId;
  listingId: ObjectId;
  reviewerId: ObjectId;
  rating: 1 | 2 | 3 | 4 | 5;
  comment?: string;
  createdAt: Date;
  updatedAt: Date;
};

export const reviewCollection = db.collection<Review>("reviews");