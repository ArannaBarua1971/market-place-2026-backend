import type { Request, Response } from "express";
import listingService from "./listing.service.js";
import {
  parseEditBody,
  parseFeatureBody,
  parseListingId,
  parseReviewBody,
  parseSellerId,
  validateListingsQuery,
} from "./listing.validation.js";

// POST /products/create
const createProduct = async (req: Request, res: Response) => {
  const data = await listingService.createProduct(req.body);
  return res.status(data.ok ? 201 : 500).json(data);
};

// GET /products — view all listings across the platform, with optional
// search / filter / sort query params.
const getProducts = async (req: Request, res: Response) => {
  const parsed = validateListingsQuery(req.query);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }

  const data = await listingService.getProducts(parsed);
  if (!data.ok) {
    return res.status(500).json({ ok: false, message: data.message });
  }
  return res.status(200).json({ ok: true, data: data.data });
};
const getProductsDetails = async (req: Request, res: Response) => {
  const id = parseListingId(req.params.listingId);

  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }
  const data = await listingService.getProductsDetails(id.listingId);
  if (!data.ok) {
    return res.status(500).json({ ok: false, message: data.message });
  }
  return res.status(200).json({ ok: true, data: data.data });
};

// Shared responder for the endpoints whose status is fixed server-side.
const respondFixed = async (
  res: Response,
  data: Awaited<ReturnType<typeof listingService.getApprovedProducts>>,
) => {
  if (!data.ok) {
    return res.status(500).json({ ok: false, message: data.message });
  }
  return res.status(200).json({ ok: true, data: data.data });
};

// GET /products/approvedProducts — approved listings only. Every query param
// works like "/" except ?status= (it is fixed to approved), so passing one
// is rejected instead of silently ignored.
const getApprovedProducts = async (req: Request, res: Response) => {
  const parsed = validateListingsQuery(req.query);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }
  if (parsed.status !== undefined) {
    return res.status(400).json({
      ok: false,
      message:
        "status cannot be filtered on this endpoint, only approved listings are returned",
    });
  }

  return respondFixed(res, await listingService.getApprovedProducts(parsed));
};

// GET /products/featuredProducts — listings that are both featured and
// approved; same query params as /approvedProducts (no ?status=).
const getFeaturedProducts = async (req: Request, res: Response) => {
  const parsed = validateListingsQuery(req.query);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }
  if (parsed.status !== undefined) {
    return res.status(400).json({
      ok: false,
      message:
        "status cannot be filtered on this endpoint, only featured and approved listings are returned",
    });
  }

  return respondFixed(res, await listingService.getFeaturedProducts(parsed));
};

// GET /products/:sellerId — one seller's listings, same optional filters as "/".
const getUserProducts = async (req: Request, res: Response) => {
  const id = parseSellerId(req.params.sellerId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const parsed = validateListingsQuery(req.query);
  if ("error" in parsed) {
    return res.status(400).json({ ok: false, message: parsed.error });
  }

  const data = await listingService.getUserProducts(id.sellerId, parsed);
  if (!data.ok) {
    return res.status(500).json({ ok: false, message: data.message });
  }
  return res.status(200).json({ ok: true, data: data.data });
};

// PATCH /products/:listingId/review  { action: "approve" | "reject" }
const reviewListing = async (req: Request, res: Response) => {
  const id = parseListingId(req.params.listingId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parseReviewBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const result = await listingService.reviewProduct(id.listingId, body.action);
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "listing not found" });
  }
  if (result.status === "conflict") {
    return res.status(409).json({ ok: false, message: result.message });
  }

  return res.status(200).json({
    ok: true,
    message: `listing ${body.action}d`,
    data: result.listing,
  });
};

// PATCH /products/:listingId/feature  { isFeatured: boolean }
const setFeatured = async (req: Request, res: Response) => {
  const id = parseListingId(req.params.listingId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parseFeatureBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const listing = await listingService.setFeatured(
    id.listingId,
    body.isFeatured,
  );
  if (!listing) {
    return res.status(404).json({ ok: false, message: "listing not found" });
  }

  return res.status(200).json({
    ok: true,
    message: body.isFeatured ? "listing featured" : "listing unfeatured",
    data: listing,
  });
};

// PATCH /products/:listingId — seller edits a listing's content fields
const editListing = async (req: Request, res: Response) => {
  const id = parseListingId(req.params.listingId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const body = parseEditBody(req.body);
  if ("error" in body) {
    return res.status(400).json({ ok: false, message: body.error });
  }

  const result = await listingService.updateProduct(id.listingId, body.fields);
  if (result.status === "not-found") {
    return res.status(404).json({ ok: false, message: "listing not found" });
  }
  if (result.status === "error") {
    return res.status(500).json({ ok: false, message: "server error" });
  }

  return res.status(200).json({
    ok: true,
    message: "listing updated",
    data: result.listing,
  });
};

// DELETE /products/:listingId — remove an inappropriate listing
const removeListing = async (req: Request, res: Response) => {
  const id = parseListingId(req.params.listingId);
  if ("error" in id) {
    return res.status(400).json({ ok: false, message: id.error });
  }

  const removed = await listingService.removeProduct(id.listingId);
  if (!removed) {
    return res.status(404).json({ ok: false, message: "listing not found" });
  }

  return res.status(200).json({ ok: true, message: "listing removed" });
};

export default {
  createProduct,
  getProducts,
  getApprovedProducts,
  getFeaturedProducts,
  getUserProducts,
  reviewListing,
  setFeatured,
  editListing,
  removeListing,
  getProductsDetails,
};
