import type { Request, Response } from "express";
import orderService from "./order.service.js";
import type { OrderStatus } from "./order.model.js";
import {
  parseBuyerId,
  parseCreateOrderBody,
  parseOrderId,
  parsePaymentBody,
  parseStatusBody,
  validateOrdersQuery,
} from "./order.validation.js";
import { parseSellerId } from "../listings/listing.validation.js";

// POST /orders/create
const createOrder = async (req: Request, res: Response) => {
  const body = parseCreateOrderBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const data = await orderService.createOrder(body.order);
  if (!data.ok) {
    return res.status(500).json({ ok: false, message: data.message });
  }
  return res.status(201).json(data);
};

// GET /orders — all orders, with optional search / filter / sort query params.
const getOrders = async (req: Request, res: Response) => {
  const parsed = validateOrdersQuery(req.query);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }
  

  const data = await orderService.getOrders(parsed);
  if (!data.ok) {
    return res.status(500).json({ ok: false, message: data.message });
  }
  return res.status(200).json({ ok: true, data: data.data });
};

// GET /orders/:orderId — one order by its id.
const getOrderById = async (req: Request, res: Response) => {
  const id = parseOrderId(req.params.orderId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const result = await orderService.getOrderById(id.orderId);
  if (!result.ok) {
    return res.status(500).json({ ok: false, message: result.message });
  }
  if (!result.order) {
    return res.status(404).json({ ok: false, message: "order not found" });
  }
  return res.status(200).json({ ok: true, data: result.order });
};
const getBuyerOrder = async (req: Request, res: Response) => {
  const id = parseBuyerId(req.params.buyerId);
  console.log(id)
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const result = await orderService.getBuyerOrder(id.buyerId);
  if (!result.ok) {
    return res.status(500).json({ ok: false, message: result.message });
  }
  if (!result.order) {
    return res.status(404).json({ ok: false, message: "order not found" });
  }
  return res.status(200).json({ ok: true, data: result.order });
};
const getSellerOrder = async (req: Request, res: Response) => {
  const id = parseSellerId(req.params.sellerId);
  console.log(id)
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const result = await orderService.getSellerOrder(id.sellerId);
  if (!result.ok) {
    return res.status(500).json({ ok: false, message: result.message });
  }
  if (!result.order) {
    return res.status(404).json({ ok: false, message: "order not found" });
  }
  return res.status(200).json({ ok: true, data: result.order });
};

// PATCH /orders/:orderId/orderStatus — update order status
// Accepts any valid order status: pending, confirmed, shipped, delivered, cancelled, refunded
const updateOrderStatus = async (req: Request, res: Response) => {
  const id = parseOrderId(req.params.orderId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const { status } = req.body;
  const VALID_ORDER_STATUSES = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
    "refunded",
  ] as const;
  if (
    !status ||
    !VALID_ORDER_STATUSES.includes(status as (typeof VALID_ORDER_STATUSES)[number])
  ) {
    return res.status(400).json({
      ok: false,
      message: `status must be one of: ${VALID_ORDER_STATUSES.join(", ")}`,
    });
  }

  const result = await orderService.updateOrderStatus(id.orderId, status as OrderStatus);
  if (!result.ok) {
    return res.status(500).json({ ok: false, message: result.message });
  }
  if (!result.order) {
    return res.status(404).json({ ok: false, message: "order not found" });
  }
  return res.status(200).json({ ok: true, data: result.order });
};



export default {
  createOrder,
  getOrders,
  getOrderById,
  getSellerOrder,
  getBuyerOrder,
  updateOrderStatus,
};