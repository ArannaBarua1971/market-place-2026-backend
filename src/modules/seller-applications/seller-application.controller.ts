import type { Request, Response } from "express";
import sellerApplicationService from "./seller-application.service.js";
import {
  parseCreateApplicationBody,
  parseFlagBody,
  parseReviewBody,
  parseUserId,
  validateStatusQuery,
} from "./seller-application.validation.js";

// POST /seller-applications
const createApplication = async (req: Request, res: Response) => {
  const parsed = parseCreateApplicationBody(req.body);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }

  const result = await sellerApplicationService.createApplication(parsed);
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "user not found" });
  }

  return res.status(201).json({
    ok: true,
    message: "seller application submitted",
    data: result.application,
  });
};

// GET /seller-applications?status=pending|approved|rejected
const listSellers = async (req: Request, res: Response) => {
  const parsed = validateStatusQuery(req.query);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }

  const result = await sellerApplicationService.listSellers(parsed.status);
  if (result.status === "bad-status") {
    return res.status(400).json({
      ok: false,
      message: "status must be pending, approved or rejected",
    });
  }

  return res.status(200).json({
    ok: true,
    message: "sellers fetched",
    data: result.sellers,
  });
};

// GET /seller-applications/:userId
const getApplication = async (req: Request, res: Response) => {
  const parsed = parseUserId(req.params.userId);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }

  const result = await sellerApplicationService.getApplication(parsed.userId);
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "application not found" });
  }

  return res.status(200).json({
    ok: true,
    message: "application fetched",
    data: result.application,
  });
};

// PATCH /seller-applications/:userId/review  { action: "approve" | "reject" }
const reviewApplication = async (req: Request, res: Response) => {
  const id = parseUserId(req.params.userId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parseReviewBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const result = await sellerApplicationService.reviewApplication(
    id.userId,
    body.action,
  );
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "application not found" });
  }
  if (result.status === "conflict") {
    return res.status(409).json({ ok: false, message: result.message });
  }

  return res.status(200).json({
    ok: true,
    message: `application ${body.action}d`,
    data: result.application,
  });
};

// PATCH /seller-applications/:userId/suspend  { suspended: boolean }
const suspendSeller = async (req: Request, res: Response) => {
  const id = parseUserId(req.params.userId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parseFlagBody(req.body, "suspended");
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const result = await sellerApplicationService.suspendSeller(
    id.userId,
    body.value,
  );
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "seller not found" });
  }
  if (result.status === "conflict") {
    return res.status(409).json({ ok: false, message: result.message });
  }

  return res.status(200).json({
    ok: true,
    message: body.value ? "seller suspended" : "seller resumed",
    data: result.seller,
  });
};

// PATCH /seller-applications/:userId/ban  { isBanned: boolean }
const banSeller = async (req: Request, res: Response) => {
  const id = parseUserId(req.params.userId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parseFlagBody(req.body, "isBanned");
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const result = await sellerApplicationService.banSeller(
    id.userId,
    body.value,
  );
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "seller not found" });
  }
  if (result.status === "conflict") {
    return res.status(409).json({ ok: false, message: result.message });
  }

  return res.status(200).json({
    ok: true,
    message: body.value ? "seller banned" : "seller unbanned",
    data: result.seller,
  });
};

export default {
  createApplication,
  listSellers,
  getApplication,
  reviewApplication,
  suspendSeller,
  banSeller,
};
