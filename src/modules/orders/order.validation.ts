import { ObjectId } from "mongodb";
import type { OrderStatus, PaymentStatus } from "./order.model.js";

// Allowed values for ?status= / ?paymentStatus= and the status change bodies.
export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "shipped",
  "delivered",
  "cancelled",
  "refunded",
] as const;

export const ORDER_PAYMENT_STATUSES = [
  "unpaid",
  "paid",
  "failed",
  "refunded",
] as const;

export const ORDER_SORTS = [
  "newest",
  "oldest",
  "amount-desc",
  "amount-asc",
] as const;

export type OrderSort = (typeof ORDER_SORTS)[number];

type ParsedId = { error: string } | { orderId: string };

// Validates an :orderId route param and narrows it to a valid ObjectId string.
export const parseOrderId = (value: unknown): ParsedId => {
  if (typeof value === "string" && value.length > 0 && ObjectId.isValid(value)) {
    return { orderId: value };
  }
  return { error: "invalid order id" };
};
export const parseBuyerId = (value: unknown):{ error: string } | { buyerId: string } => {
  if (typeof value === "string" && value.length > 0 && ObjectId.isValid(value)) {
    return { buyerId: value };
  }
  return { error: "invalid buyer id" };
};

export type CreateOrderInput = {
  buyerId: string;
  sellerId: string;
  listingId: string;
  amount: number;
  shippingAddress: string;
};

type ParsedCreateOrderBody = { error: string } | { order: CreateOrderInput };

// Body of POST /orders/create — the client sends who/what/how much, while
// status, paymentStatus and the timestamps are owned by the server.
export const parseCreateOrderBody = (body: unknown): ParsedCreateOrderBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { buyerId, sellerId, listingId, amount, shippingAddress } =
    body as Record<string, unknown>;

  if (typeof buyerId !== "string" || !ObjectId.isValid(buyerId)) {
    return { error: "invalid buyer id" };
  }
  if (typeof sellerId !== "string" || !ObjectId.isValid(sellerId)) {
    return { error: "invalid seller id" };
  }
  if (typeof listingId !== "string" || !ObjectId.isValid(listingId)) {
    return { error: "invalid listing id" };
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    return { error: "amount must be a positive number" };
  }
  if (typeof shippingAddress !== "string" || shippingAddress.trim() === "") {
    return { error: "shippingAddress must be a non-empty string" };
  }

  return {
    order: {
      buyerId,
      sellerId,
      listingId,
      amount,
      shippingAddress: shippingAddress.trim(),
    },
  };
};

type ParsedStatusBody = { error: string } | { status: OrderStatus };

// Body of PATCH /orders/:orderId/status
export const parseStatusBody = (body: unknown): ParsedStatusBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { status } = body as Record<string, unknown>;
  if (
    typeof status !== "string" ||
    !ORDER_STATUSES.includes(status as OrderStatus)
  ) {
    return {
      error:
        "status must be pending, confirmed, shipped, delivered, cancelled or refunded",
    };
  }
  return { status: status as OrderStatus };
};

type ParsedPaymentBody = { error: string } | { paymentStatus: PaymentStatus };

// Body of PATCH /orders/:orderId/payment
export const parsePaymentBody = (body: unknown): ParsedPaymentBody => {
  if (typeof body !== "object" || body === null) {
    return { error: "invalid body" };
  }
  const { paymentStatus } = body as Record<string, unknown>;
  if (
    typeof paymentStatus !== "string" ||
    !ORDER_PAYMENT_STATUSES.includes(paymentStatus as PaymentStatus)
  ) {
    return { error: "paymentStatus must be unpaid, paid, failed or refunded" };
  }
  return { paymentStatus: paymentStatus as PaymentStatus };
};

export type OrdersQuery = {
  status?: OrderStatus;
  paymentStatus?: PaymentStatus;
  buyerId?: string;
  sellerId?: string;
  listingId?: string;
  sort?: OrderSort;
  search?:string
};

type ParsedOrdersQuery = { error: string } | OrdersQuery;

// GET /orders?status=&paymentStatus=&buyerId=&sellerId=&listingId=&sort=
// Every param is optional; anything malformed is rejected with a message.
export const validateOrdersQuery = (query: unknown): ParsedOrdersQuery => {
  if (typeof query !== "object" || query === null) {
    return { error: "invalid query" };
  }
  const { status, paymentStatus, buyerId, sellerId, listingId, sort,search } =
    query as Record<string, unknown>;

  const parsed: OrdersQuery = {};

  if (status !== undefined) {
    if (
      typeof status !== "string" ||
      !ORDER_STATUSES.includes(status as OrderStatus)
    ) {
      return {
        error:
          "status must be pending, confirmed, shipped, delivered, cancelled or refunded",
      };
    }
    parsed.status = status as OrderStatus;
  }

  if (paymentStatus !== undefined) {
    if (
      typeof paymentStatus !== "string" ||
      !ORDER_PAYMENT_STATUSES.includes(paymentStatus as PaymentStatus)
    ) {
      return { error: "paymentStatus must be unpaid, paid, failed or refunded" };
    }
    parsed.paymentStatus = paymentStatus as PaymentStatus;
  }

  const parseRelatedId = (
    value: unknown,
    field: string,
  ): { error: string } | { id: string } => {
    if (typeof value !== "string" || !ObjectId.isValid(value)) {
      return { error: `invalid ${field}` };
    }
    return { id: value };
  };

  if (buyerId !== undefined) {
    const id = parseRelatedId(buyerId, "buyer id");
    if ("error" in id) return id;
    parsed.buyerId = id.id;
  }

  if (sellerId !== undefined) {
    const id = parseRelatedId(sellerId, "seller id");
    if ("error" in id) return id;
    parsed.sellerId = id.id;
  }

  if (listingId !== undefined) {
    const id = parseRelatedId(listingId, "listing id");
    if ("error" in id) return id;
    parsed.listingId = id.id;
  }

  if (sort !== undefined) {
    if (
      typeof sort !== "string" ||
      !ORDER_SORTS.includes(sort as OrderSort)
    ) {
      return { error: "sort must be newest, oldest, amount-desc or amount-asc" };
    }
    parsed.sort = sort as OrderSort;
  }
  if (search !== undefined) {
    if (
      typeof search !== "string"
    ) {
      return { error: "search must be anything with name,id" };
    }
    parsed.search = search as string;
  }

  return parsed;
};
