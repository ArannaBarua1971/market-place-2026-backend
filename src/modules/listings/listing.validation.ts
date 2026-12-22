import { ObjectId } from "mongodb";

// Allowed values for the ?status=, ?condition= and ?sort= query params —
// mirrors the ListingStatus / ListingCondition types in the frontend's
// lib/type.ts and the sort options the admin listings page offers.
export const LISTING_STATUSES = [
  "pending",
  "approved",
  "rejected",
  "sold",
  "active",
] as const;

export type ListingStatusFilter = (typeof LISTING_STATUSES)[number];

export const LISTING_CONDITIONS = [
  "new",
  "like-new",
  "used",
  "refurbished",
] as const;

export type ListingConditionFilter = (typeof LISTING_CONDITIONS)[number];

export const LISTING_SORTS = [
  "newest",
  "oldest",
  "price-desc",
  "price-asc",
  "views",
] as const;

export type ListingSort = (typeof LISTING_SORTS)[number];

type ParsedId = { error: string } | { listingId: string };

// Validates a :listingId route param and narrows it to a valid ObjectId string.
export const parseListingId = (value: unknown): ParsedId => {
  if (typeof value === "string" && value.length > 0 && ObjectId.isValid(value)) {
    return { listingId: value };
  }
  return { error: "invalid listing id" };
};

type ParsedSellerId = { error: string } | { sellerId: string };

// Validates a :sellerId route param (GET /products/:sellerId).
export const parseSellerId = (value: unknown): ParsedSellerId => {
  if (typeof value === "string" && value.length > 0 && ObjectId.isValid(value)) {
    return { sellerId: value };
  }
  return { error: "invalid seller id" };
};

export type ListingsQuery = {
  search?: string;
  location?: string;
  condition?: ListingConditionFilter;
  status?: ListingStatusFilter;
  minPrice?: string;
  maxPrice?: string;
  sort?: ListingSort;
};

type ParsedListingsQuery = { error: string } | ListingsQuery;

const isNumeric = (value: string) =>
  value.trim() !== "" && !Number.isNaN(Number(value));

// GET /products?search=&location=&condition=&status=&minPrice=&maxPrice=&sort=
// Every param is optional; anything malformed is rejected with a message.
export const validateListingsQuery = (query: unknown): ParsedListingsQuery => {
  if (typeof query !== "object" || query === null) {
    return { error: "invalid query" };
  }
  const { search, location, condition, status, minPrice, maxPrice, sort } =
    query as Record<string, unknown>;

  const parsed: ListingsQuery = {};

  if (search !== undefined) {
    if (typeof search !== "string") {
      return { error: "search must be a string" };
    }
    if (search.trim() !== "") parsed.search = search.trim();
  }

  if (location !== undefined) {
    if (typeof location !== "string") {
      return { error: "location must be a string" };
    }
    if (location.trim() !== "") parsed.location = location.trim();
  }

  if (condition !== undefined) {
    if (
      typeof condition !== "string" ||
      !LISTING_CONDITIONS.includes(condition as ListingConditionFilter)
    ) {
      return {
        error: "condition must be new, like-new, used or refurbished",
      };
    }
    parsed.condition = condition as ListingConditionFilter;
  }

  if (status !== undefined) {
    if (
      typeof status !== "string" ||
      !LISTING_STATUSES.includes(status as ListingStatusFilter)
    ) {
      return {
        error: "status must be pending, approved, rejected, sold or active",
      };
    }
    parsed.status = status as ListingStatusFilter;
  }

  if (minPrice !== undefined) {
    if (typeof minPrice !== "string" || !isNumeric(minPrice)) {
      return { error: "minPrice must be a number" };
    }
    parsed.minPrice = minPrice;
  }

  if (maxPrice !== undefined) {
    if (typeof maxPrice !== "string" || !isNumeric(maxPrice)) {
      return { error: "maxPrice must be a number" };
    }
    parsed.maxPrice = maxPrice;
  }

  if (sort !== undefined) {
    if (
      typeof sort !== "string" ||
      !LISTING_SORTS.includes(sort as ListingSort)
    ) {
      return {
        error: "sort must be newest, oldest, price-desc, price-asc or views",
      };
    }
    parsed.sort = sort as ListingSort;
  }

  return parsed;
};

type ParsedReviewBody = { error: string } | { action: "approve" | "reject" };

// Body of PATCH /products/:listingId/review
export const parseReviewBody = (body: unknown): ParsedReviewBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { action } = body as Record<string, unknown>;
  if (action !== "approve" && action !== "reject") {
    return { error: "action must be approve or reject" };
  }
  return { action };
};

// The content fields a seller may edit — server-owned fields (status,
// isFeatured, views, sellerId, timestamps) are never accepted here.
export type EditableListingFields = {
  title?: string;
  description?: string;
  images?: string[];
  price?: number;
  categoryId?: string;
  condition?: ListingConditionFilter;
  location?: string;
};

type ParsedEditBody = { error: string } | { fields: EditableListingFields };

// Body of PATCH /products/:listingId — every field is optional (partial
// update), but at least one editable field must be present.
export const parseEditBody = (body: unknown): ParsedEditBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { title, description, images, price, categoryId, condition, location } =
    body as Record<string, unknown>;

  const fields: EditableListingFields = {};

  if (title !== undefined) {
    if (typeof title !== "string" || title.trim() === "") {
      return { error: "title must be a non-empty string" };
    }
    fields.title = title.trim();
  }

  if (description !== undefined) {
    if (typeof description !== "string" || description.trim() === "") {
      return { error: "description must be a non-empty string" };
    }
    fields.description = description.trim();
  }

  if (images !== undefined) {
    if (
      !Array.isArray(images) ||
      images.length === 0 ||
      !images.every((img) => typeof img === "string" && img !== "")
    ) {
      return { error: "images must be a non-empty array of strings" };
    }
    fields.images = images as string[];
  }

  if (price !== undefined) {
    if (typeof price !== "number" || !Number.isFinite(price) || price < 0) {
      return { error: "price must be a non-negative number" };
    }
    fields.price = price;
  }

  if (categoryId !== undefined) {
    if (typeof categoryId !== "string" || categoryId.trim() === "") {
      return { error: "categoryId must be a non-empty string" };
    }
    fields.categoryId = categoryId.trim();
  }

  if (condition !== undefined) {
    if (
      typeof condition !== "string" ||
      !LISTING_CONDITIONS.includes(condition as ListingConditionFilter)
    ) {
      return {
        error: "condition must be new, like-new, used or refurbished",
      };
    }
    fields.condition = condition as ListingConditionFilter;
  }

  if (location !== undefined) {
    if (typeof location !== "string" || location.trim() === "") {
      return { error: "location must be a non-empty string" };
    }
    fields.location = location.trim();
  }

  if (Object.keys(fields).length === 0) {
    return { error: "no editable fields provided" };
  }

  return { fields };
};

type ParsedFeatureBody = { error: string } | { isFeatured: boolean };

// Body of PATCH /products/:listingId/feature — explicit boolean so retries
// are idempotent instead of flipping state.
export const parseFeatureBody = (body: unknown): ParsedFeatureBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { isFeatured } = body as Record<string, unknown>;
  if (typeof isFeatured !== "boolean") {
    return { error: "isFeatured must be a boolean" };
  }
  return { isFeatured };
};
