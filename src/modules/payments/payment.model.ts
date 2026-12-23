import type { ObjectId } from "mongodb";
import { db } from "../../config/database.js";
export type TransactionStatus = "pending" | "paid" | "failed" | "refunded";

export interface IPayment {
  _id?: ObjectId;
  orderId: ObjectId;
  transactionId: string;
  amount: number;
  method: "card";
  status: TransactionStatus;

  gatewayResponse: {
    checkoutSessionId: string;
    paymentIntentId: string;
    currency: string | null;
    customerEmail: string | null;
  };

  createdAt: Date;
}

export const paymentCollection = db.collection<IPayment>("payments");
