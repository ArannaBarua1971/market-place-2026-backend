import { ObjectId, type Filter } from "mongodb";
import {
  SELLER_STATUSES,
  type SellerStatusFilter,
} from "./seller-application.validation.js";
import {
  type ISellerApplication,
  type SellerStatus,
} from "./seller-application.model.js";
import { userCollection, type IUser } from "../users/user.model.js";

export type CreateApplicationResult =
  | { status: "not-found" }
  | { status: "ok"; application: ISellerApplication };

export type ApplicationInput = {
  userId: string;
  businessName: string;
  businessDescription: string;
  nidOrDocument: string;
};

// POST /seller-applications — saves the seller info directly on the user
// document (better-auth's `user` collection). No separate collection is
// created; the dashboard layout reads these same fields to let the seller
// past the "complete the info" gate.
const createApplication = async (
  input: ApplicationInput,
): Promise<CreateApplicationResult> => {
  const _id = new ObjectId(input.userId);
  const user = await userCollection.findOne({ _id }, { projection: { _id: 1 } });
  if (!user) return { status: "not-found" };

  const now = new Date();
  await userCollection.updateOne(
    { _id },
    {
      $set: {
        businessName: input.businessName,
        businessDescription: input.businessDescription,
        nid: input.nidOrDocument,
        sellerStatus: "pending" satisfies SellerStatus,
        updatedAt: now,
      },
    },
  );

  const application: ISellerApplication = {
    userId: _id,
    businessName: input.businessName,
    businessDescription: input.businessDescription,
    nidOrDocument: input.nidOrDocument,
    status: "pending",
    createdAt: now,
  };

  return { status: "ok", application };
};

// Never return the password hash.
const safeUser = { projection: { password: 0 } };

// A "seller account" is either an approved/role seller, or someone who has
// started an application (sellerStatus set) — that is what an admin reviews.
const sellerFilter = (): Filter<IUser> => ({
  $or: [{ role: "seller" }, { sellerStatus: { $in: [...SELLER_STATUSES] } }],
});

export type SellerListResult = { status: "bad-status" } | { status: "ok"; sellers: IUser[] };

// GET /seller-applications?status=pending|approved|rejected — list seller
// accounts, optionally narrowed to one sellerStatus.
const listSellers = async (
  status?: SellerStatusFilter,
): Promise<SellerListResult> => {
  const filter = sellerFilter();
  if (status !== undefined) {
    if (!SELLER_STATUSES.includes(status)) {
      return { status: "bad-status" };
    }
    filter.sellerStatus = status;
  }
  const sellers = await userCollection.find(filter, safeUser).toArray();
  return { status: "ok", sellers };
};

export type ApplicationDetailResult =
  | { status: "not-found" }
  | { status: "ok"; application: ISellerApplication };

// GET /seller-applications/:userId — one application, built from the user doc.
const getApplication = async (
  userId: string,
): Promise<ApplicationDetailResult> => {
  const _id = new ObjectId(userId);
  const user = await userCollection.findOne({ _id }, safeUser);
  if (!user) return { status: "not-found" };

  const application: ISellerApplication = {
    userId: _id,
    businessName: user.businessName ?? "",
    businessDescription: user.businessDescription ?? "",
    nidOrDocument: user.nid ?? "",
    status: user.sellerStatus ?? "pending",
    createdAt: user.createdAt,
  };
  return { status: "ok", application };
};

export type ReviewResult =
  | { status: "not-found" }
  | { status: "conflict"; message: string }
  | { status: "ok"; application: ISellerApplication };

// PATCH /seller-applications/:userId/review — only pending applications can be
// approved or rejected. Approving also promotes the account to the seller role.
const reviewApplication = async (
  userId: string,
  action: "approve" | "reject",
): Promise<ReviewResult> => {
  const _id = new ObjectId(userId);
  const user = await userCollection.findOne({ _id }, safeUser);
  if (!user) return { status: "not-found" };
  if (user.sellerStatus !== "pending") {
    return {
      status: "conflict",
      message: `only pending applications can be reviewed, this one is ${user.sellerStatus ?? "unsubmitted"}`,
    };
  }

  const sellerStatus: SellerStatus = action === "approve" ? "approved" : "rejected";
  await userCollection.updateOne(
    { _id },
    {
      $set: {
        sellerStatus,
        ...(action === "approve" ? { role: "seller" } : {}),
        updatedAt: new Date(),
      },
    },
  );

  const updated = await userCollection.findOne({ _id }, safeUser);
  if (!updated) return { status: "not-found" };

  const application: ISellerApplication = {
    userId: _id,
    businessName: updated.businessName ?? "",
    businessDescription: updated.businessDescription ?? "",
    nidOrDocument: updated.nid ?? "",
    status: updated.sellerStatus ?? sellerStatus,
    createdAt: updated.createdAt,
  };
  return { status: "ok", application };
};

export type SellerFlagResult =
  | { status: "not-found" }
  | { status: "conflict"; message: string }
  | { status: "ok"; seller: IUser };

// Only an approved seller can be suspended or banned through this module.
const findApprovedSeller = async (_id: ObjectId) => {
  const user = await userCollection.findOne({ _id }, safeUser);
  if (!user) return { status: "not-found" as const };
  if (user.role !== "seller" || user.sellerStatus !== "approved") {
    return {
      status: "conflict" as const,
      message: "only approved sellers can be suspended or banned",
    };
  }
  return { status: "ok" as const, user };
};

// PATCH /seller-applications/:userId/suspend — suspend/unsuspend an approved
// seller (explicit boolean, so retries are idempotent).
const suspendSeller = async (
  userId: string,
  suspended: boolean,
): Promise<SellerFlagResult> => {
  const _id = new ObjectId(userId);
  const found = await findApprovedSeller(_id);
  if (found.status !== "ok") return found;

  await userCollection.updateOne(
    { _id },
    { $set: { suspended, updatedAt: new Date() } },
  );
  const seller = await userCollection.findOne({ _id }, safeUser);
  if (!seller) return { status: "not-found" };
  return { status: "ok", seller };
};

// PATCH /seller-applications/:userId/ban — ban/unban an approved seller
// (same flag the login hook checks).
const banSeller = async (
  userId: string,
  isBanned: boolean,
): Promise<SellerFlagResult> => {
  const _id = new ObjectId(userId);
  const found = await findApprovedSeller(_id);
  if (found.status !== "ok") return found;

  await userCollection.updateOne(
    { _id },
    { $set: { isBanned, updatedAt: new Date() } },
  );
  const seller = await userCollection.findOne({ _id }, safeUser);
  if (!seller) return { status: "not-found" };
  return { status: "ok", seller };
};

export default {
  createApplication,
  listSellers,
  getApplication,
  reviewApplication,
  suspendSeller,
  banSeller,
};
