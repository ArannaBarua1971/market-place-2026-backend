import { ObjectId, type Filter, type Sort } from "mongodb";
import {
  productCollection,
  type IListing,
  type ListingCondition,
  type ListingStatus,
} from "./listing.model.js";
import type {
  EditableListingFields,
  ListingSort,
} from "./listing.validation.js";
import { userCollection } from "../users/user.model.js";

interface ProductFilters {
  search?: string;
  location?: string;
  condition?: ListingCondition;
  status?: ListingStatus;
  sellerId?: string;
  minPrice?: string;
  maxPrice?: string;
  sort?: ListingSort;
}

// Conditions a specific endpoint always applies on top of the query —
// they win over any (already validated) ?status= filter.
type FixedConditions = {
  status?: ListingStatus;
  isFeatured?: boolean;
};

const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// The ?sort= values the admin page offers, mapped to a mongo sort spec.
// Anything unknown falls back to newest first.
const SORTS: Record<ListingSort, Sort> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  "price-desc": { price: -1 },
  "price-asc": { price: 1 },
  views: { views: -1 },
};

const createProduct = async (data: IListing) => {
  try {
    const now = new Date();
    // Server-owned fields are never taken from the client: a new listing
    // always starts pending and unfeatured (only admin review/feature
    // changes that), starts at 0 views and is timestamped here.
    const listing: IListing = {
      title: data.title,
      description: data.description,
      images: data.images,
      price: data.price,
      categoryId: data.categoryId,
      condition: data.condition ?? "used",
      location: data.location,
      sellerId: data.sellerId,
      status: "pending",
      isFeatured: false,
      views: 0,
      createdAt: now,
      updatedAt: now,
    };
    const create = await productCollection.insertOne(listing);

    return {
      ok: true,
      message: "successfully product created",
      data: { _id: create.insertedId },
    };
  } catch (error) {
    return {
      ok: false,
      message: "server error",
    };
  }
};

export type GetProductsResult =
  | { ok: true; data: IListing[] }
  | { ok: false; message: string };

// Shared query for every listing-list endpoint: builds the filter from the
// (already validated) query params, applies the endpoint's fixed conditions
// and orders with the admin page's sort options.
const findProducts = async (
  filters: ProductFilters,
  fixed: FixedConditions = {},
): Promise<GetProductsResult> => {
  try {
    const filter: Filter<IListing> = {};

    if (filters.search?.trim()) {
      const regex = {
        $regex: escapeRegex(filters.search.trim()),
        $options: "i",
      };
      filter.$or = [{ title: regex }, { description: regex }];
    }

    if (filters.location?.trim()) {
      filter.location = {
        $regex: escapeRegex(filters.location.trim()),
        $options: "i",
      };
    }

    if (filters.condition) {
      filter.condition = filters.condition;
    }

    if (filters.status) {
      filter.status = filters.status;
    }

    if (filters.sellerId) {
      filter.sellerId = filters.sellerId;
    }

    const min = filters.minPrice !== undefined ? Number(filters.minPrice) : NaN;
    const max = filters.maxPrice !== undefined ? Number(filters.maxPrice) : NaN;

    if (!Number.isNaN(min) || !Number.isNaN(max)) {
      const price: { $gte?: number; $lte?: number } = {};
      if (!Number.isNaN(min)) price.$gte = min;
      if (!Number.isNaN(max)) price.$lte = max;
      filter.price = price;
    }

    // Fixed endpoint conditions always win over the query params.
    if (fixed.status !== undefined) filter.status = fixed.status;
    if (fixed.isFeatured !== undefined) filter.isFeatured = fixed.isFeatured;

    const sortKey: ListingSort =
      filters.sort !== undefined && filters.sort in SORTS
        ? filters.sort
        : "newest";

    const res = await productCollection
      .find(filter)
      .sort(SORTS[sortKey])
      .toArray();

    return {
      ok: true,
      data: res,
    };
  } catch (error) {
    return {
      ok: false,
      message: "server error",
    };
  }
};

// GET /products — every listing on the platform.
const getProducts = async (
  filters: ProductFilters,
): Promise<GetProductsResult> => findProducts(filters);

const getProductsDetails = async (id: string) => {
  try {
    const res=await productCollection.aggregate([
      {
        $match:{
          _id:new ObjectId(id)
        }
      }
    ]).toArray()
    return {
      ok: true,
      data: res,
    };
  } catch (error) {
    return {
      ok: false,
      message: "server error",
    };
  }
};

// GET /products/approvedProducts — only approved listings (status is fixed,
// which is why the controller rejects a ?status= param).
const getApprovedProducts = async (
  filters: ProductFilters,
): Promise<GetProductsResult> => findProducts(filters, { status: "approved" });

// GET /products/featuredProducts — listings that are both featured AND approved.
const getFeaturedProducts = async (
  filters: ProductFilters,
): Promise<GetProductsResult> =>
  findProducts(filters, { status: "approved", isFeatured: true });

// GET /products/:sellerId — all listings belonging to one seller.
const getUserProducts = async (
  sellerId: string,
  filters: ProductFilters,
): Promise<GetProductsResult> => findProducts({ ...filters, sellerId });

export type ReviewResult =
  | { status: "not-found" }
  | { status: "conflict"; message: string }
  | { status: "ok"; listing: IListing };

// PATCH /products/:listingId/review — only pending listings can be reviewed;
// approving marks it approved, rejecting marks it rejected.
const reviewProduct = async (
  listingId: string,
  action: "approve" | "reject",
): Promise<ReviewResult> => {
  const _id = new ObjectId(listingId);
  const listing = await productCollection.findOne({ _id });
  if (!listing) return { status: "not-found" };
  if (listing.status !== "pending") {
    return {
      status: "conflict",
      message: `only pending listings can be reviewed, this one is ${listing.status}`,
    };
  }

  const status: ListingStatus = action === "approve" ? "approved" : "rejected";
  await productCollection.updateOne(
    { _id },
    { $set: { status, updatedAt: new Date() } },
  );

  const updated = await productCollection.findOne({ _id });
  if (!updated) return { status: "not-found" };
  return { status: "ok", listing: updated };
};

// PATCH /products/:listingId/feature — feature or unfeature a listing
// (explicit boolean, so retries are idempotent).
const setFeatured = async (
  listingId: string,
  isFeatured: boolean,
): Promise<IListing | null> => {
  const _id = new ObjectId(listingId);
  const result = await productCollection.updateOne(
    { _id },
    { $set: { isFeatured, updatedAt: new Date() } },
  );
  if (result.matchedCount === 0) return null;
  return productCollection.findOne({ _id });
};

export type EditResult =
  | { status: "not-found" }
  | { status: "error" }
  | { status: "ok"; listing: IListing };

// PATCH /products/:listingId — seller edits a listing's content fields.
// Only the provided fields are updated; status / isFeatured / views /
// sellerId / createdAt are never touched by an edit.
const updateProduct = async (
  listingId: string,
  fields: EditableListingFields,
): Promise<EditResult> => {
  try {
    const _id = new ObjectId(listingId);
    const result = await productCollection.updateOne(
      { _id },
      { $set: { ...fields, updatedAt: new Date() } },
    );
    if (result.matchedCount === 0) return { status: "not-found" };

    const updated = await productCollection.findOne({ _id });
    if (!updated) return { status: "not-found" };
    return { status: "ok", listing: updated };
  } catch (error) {
    return { status: "error" };
  }
};

// DELETE /products/:listingId — remove an inappropriate listing for good.
const removeProduct = async (listingId: string): Promise<boolean> => {
  const _id = new ObjectId(listingId);
  const result = await productCollection.deleteOne({ _id });
  return result.deletedCount > 0;
};

export default {
  createProduct,
  getProducts,
  getApprovedProducts,
  getFeaturedProducts,
  getUserProducts,
  reviewProduct,
  setFeatured,
  updateProduct,
  removeProduct,
  getProductsDetails,
};
