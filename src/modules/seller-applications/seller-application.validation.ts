import { ObjectId } from "mongodb";

// Allowed values for the ?status= filter and review outcomes.
export const SELLER_STATUSES = ["pending", "approved", "rejected"] as const;

export type SellerStatusFilter = (typeof SELLER_STATUSES)[number];

type ParsedId = { error: string } | { userId: string };

// Validates a :userId route param and narrows it to a valid ObjectId string.
export const parseUserId = (value: unknown): ParsedId => {
  if (typeof value !== "string" || value.length === 0) {
    return { error: "invalid user id" };
  }
  if (!ObjectId.isValid(value)) {
    return { error: "invalid user id" };
  }
  return { userId: value };
};

type ParsedStatusQuery = { error: string } | { status?: SellerStatusFilter };

// GET /seller-applications?status=pending|approved|rejected
export const validateStatusQuery = (query: unknown): ParsedStatusQuery => {
  if (typeof query !== "object" || query === null) {
    return { error: "invalid query" };
  }
  const { status } = query as Record<string, unknown>;
  if (status === undefined) return {};
  if (typeof status !== "string") {
    return { error: "status must be a string" };
  }
  if (!SELLER_STATUSES.includes(status as SellerStatusFilter)) {
    return { error: "status must be pending, approved or rejected" };
  }
  return { status: status as SellerStatusFilter };
};

type ParsedBody = { error: string } | { value: boolean };

// Body of PATCH /seller-applications/:userId/suspend and .../ban — explicit
// boolean so retries are idempotent instead of flipping state.
export const parseFlagBody = (body: unknown, field: string): ParsedBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const value = (body as Record<string, unknown>)[field];
  if (typeof value !== "boolean") {
    return { error: `${field} must be a boolean` };
  }
  return { value };
};

type ParsedReviewBody = { error: string } | { action: "approve" | "reject" };

// Body of PATCH /seller-applications/:userId/review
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

const trimRequired = (value: unknown): string | null => {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
};

type ParsedCreateBody =
  | { error: string }
  | {
      userId: string;
      businessName: string;
      businessDescription: string;
      nidOrDocument: string;
    };

// Body of POST /seller-applications — a seller application must carry a real
// user id plus the three fields the dashboard gate asks for.
export const parseCreateApplicationBody = (body: unknown): ParsedCreateBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { userId, businessName, businessDescription, nidOrDocument } =
    body as Record<string, unknown>;

  if (typeof userId !== "string" || !ObjectId.isValid(userId)) {
    return { error: "invalid user id" };
  }

  const name = trimRequired(businessName);
  if (!name) return { error: "businessName is required" };

  const description = trimRequired(businessDescription);
  if (!description) return { error: "businessDescription is required" };

  const nid = trimRequired(nidOrDocument);
  if (!nid) return { error: "nidOrDocument is required" };

  return {
    userId,
    businessName: name,
    businessDescription: description,
    nidOrDocument: nid,
  };
};
