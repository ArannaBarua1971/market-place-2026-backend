import { ObjectId, type Filter } from "mongodb";
import { userCollection, type IUser } from "./user.model.js";
import { orderCollection } from "../orders/order.model.js";

export type PromoteResult =
  | { status: "not-found" }
  | { status: "conflict"; message: string }
  | { status: "ok"; user: IUser };

// Never return the password hash.
const safeUser = { projection: { password: 0 } };

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

type SearchFilters = {
  search?: string | undefined;
  name?: string | undefined;
  email?: string | undefined;
};

// GET /users — list all users, optional case-insensitive search.
// `search` matches name OR email (single search box);
// `name` / `email` filter each field individually.
const getUsers = async (filters: SearchFilters) => {
  const filter: Filter<IUser> = {
    role:{$in:["user","seller"]}
  };
  const orFilters: Filter<IUser>[] = [];
  if (filters.search !== undefined && filters.search.trim() !== "") {
    const searchRegex = {
      $regex: escapeRegex(filters.search.trim()),
      $options: "i",
    };
    orFilters.push({ name: searchRegex }, { email: searchRegex });
  }
  if (filters.name !== undefined && filters.name.trim() !== "") {
    filter.name = {
      $regex: escapeRegex(filters.name.trim()),
      $options: "i",
    };
  }
  if (filters.email !== undefined && filters.email.trim() !== "") {
    filter.email = {
      $regex: escapeRegex(filters.email.trim()),
      $options: "i",
    };
  }
  if (orFilters.length > 0) {
    filter.$or = orFilters;
  }
  const data = await userCollection.find(filter, safeUser).toArray();
  return data;
};

// GET /users/:userId — user details plus their orders (newest first).
const getUserById = async (userId: string) => {
  const _id = new ObjectId(userId);
  const user = await userCollection.findOne({ _id }, safeUser);
  if (!user) return null;

  const orders = await orderCollection
    .find({ buyerId: _id })
    .sort({ createdAt: -1 })
    .toArray();

  return { user, orders };
};

// PATCH /users/:userId/ban — ban or unban (idempotent).
const setBanned = async (userId: string, isBanned: boolean) => {
  const _id = new ObjectId(userId);
  const result = await userCollection.updateOne(
    { _id },
    { $set: { isBanned, updatedAt: new Date() } },
  );
  if (result.matchedCount === 0) return null;
  return userCollection.findOne({ _id }, safeUser);
};

// PATCH /users/:userId/promote — only plain user accounts become sellers,
// and they start as pending so an admin still has to approve them.
const promoteToSeller = async (userId: string): Promise<PromoteResult> => {
  const _id = new ObjectId(userId);
  const user = await userCollection.findOne({ _id }, safeUser);
  if (!user) return { status: "not-found" };
  if (user.role !== "user") {
    return {
      status: "conflict",
      message: `only user accounts can be promoted, this account is ${user.role}`,
    };
  }

  await userCollection.updateOne(
    { _id },
    {
      $set: {
        role: "seller",
        sellerStatus: "approved",
        updatedAt: new Date(),
      },
    },
  );

  const updated = await userCollection.findOne({ _id }, safeUser);
  if (!updated) return { status: "not-found" };
  return { status: "ok", user: updated };
};

export default {
  getUsers,
  getUserById,
  setBanned,
  promoteToSeller,
};
