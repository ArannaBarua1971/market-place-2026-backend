import type { ObjectId } from "mongodb";
import { db } from "../../config/database.js";

export interface ICategory {
  _id?: ObjectId;
  name: string;
  description?: string;
  image?: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}


export const categoryCollection=db.collection("category")