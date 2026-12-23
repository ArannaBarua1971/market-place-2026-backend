import type { Request, Response } from "express";
import orderService from "./order.service.js";
import {
  parseBuyerId,
  parseCreateOrderBody,
  parseOrderId,
  parsePaymentBody,
  parseStatusBody,
  validateOrdersQuery,
} from "./order.validation.js";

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

// PATCH /orders/:orderId/status  { status: "confirmed" | ... }
const updateStatus = async (req: Request, res: Response) => {
  const id = parseOrderId(req.params.orderId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parseStatusBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const order = await orderService.updateOrderStatus(id.orderId, body.status);
  if (!order) {
    return res.status(404).json({ ok: false, message: "order not found" });
  }

  return res.status(200).json({
    ok: true,
    message: `order status set to ${body.status}`,
    data: order,
  });
};

// PATCH /orders/:orderId/payment  { paymentStatus: "paid" | ... }
const updatePayment = async (req: Request, res: Response) => {
  const id = parseOrderId(req.params.orderId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parsePaymentBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const order = await orderService.updatePaymentStatus(
    id.orderId,
    body.paymentStatus,
  );
  if (!order) {
    return res.status(404).json({ ok: false, message: "order not found" });
  }

  return res.status(200).json({
    ok: true,
    message: `payment status set to ${body.paymentStatus}`,
    data: order,
  });
};

export default {
  createOrder,
  getOrders,
  getOrderById,
  updateStatus,
  updatePayment,
  getBuyerOrder
};
