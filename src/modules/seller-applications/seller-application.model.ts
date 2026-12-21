import type { ObjectId } from "mongodb";

export type SellerStatus = "pending" | "approved" | "rejected";

// A seller application is NOT stored in its own collection — it lives on the
// user document in better-auth's `user` collection as businessName,
// businessDescription, nid and sellerStatus. This type is the shape the API
// returns for an application.
export interface ISellerApplication {
  userId: ObjectId;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
  status: SellerStatus;
  createdAt: Date;
}
