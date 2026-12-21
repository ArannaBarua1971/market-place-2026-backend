import { ObjectId } from "mongodb";

type ParsedId = { error: string } | { userId: string };

// Validates a :userId route param and narrows it to a non-empty string.
export const parseUserId = (value: unknown): ParsedId => {
  if (typeof value !== "string" || value.length === 0) {
    return { error: "invalid user id" };
  }
  if (!ObjectId.isValid(value)) {
    return { error: "invalid user id" };
  }
  return { userId: value };
};

// search, name and email are optional search strings; anything else is rejected.
export const validateSearchQuery = (query: unknown): string | null => {
  if (typeof query !== "object" || query === null) {
    return "invalid query";
  }
  const { search, name, email } = query as Record<string, unknown>;
  if (search !== undefined && typeof search !== "string") {
    return "search must be a string";
  }
  if (name !== undefined && typeof name !== "string") {
    return "name must be a string";
  }
  if (email !== undefined && typeof email !== "string") {
    return "email must be a string";
  }
  return null;
};

type ParsedBanBody = { error: string } | { isBanned: boolean };

// Body of PATCH /users/:userId/ban — explicit so ban and unban are idempotent.
export const parseBanBody = (body: unknown): ParsedBanBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { isBanned } = body as Record<string, unknown>;
  if (typeof isBanned !== "boolean") {
    return { error: "isBanned must be a boolean" };
  }
  return { isBanned };
};
