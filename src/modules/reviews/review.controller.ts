import type { Request, Response } from "express";
import reviewService from "./review.service.js";
import { ObjectId } from "mongodb";
type ParsedId = { error: string } | { orderId: string };
export const parseOrderId = (value: unknown): ParsedId => {
  if (
    typeof value === "string" &&
    value.length > 0 &&
    ObjectId.isValid(value)
  ) {
    return { orderId: value };
  }
  return { error: "invalid order id" };
};

export const submitReview = async (req: Request, res: Response) => {
  try {
    const { comment, orderId, reviewerId, rating } = req.body;

    const review = await reviewService.createReview({
      orderId,
      reviewerId,
      rating,
      comment,
    });

    return res.status(201).json({
      ok: true,
      message: "Review submitted successfully",
      data: review,
    });
  } catch (error: any) {
    console.error("Review submission error:", error);
    return res.status(400).json({
      ok: false,
      message: error.message,
    });
  }
};

const getReviewByOrder = async (req: Request, res: Response) => {
  try {
    const id = parseOrderId(req.params.orderId);
    if ("error" in id) {
      return res.status(400).json({ ok: false, message: id.error });
    }
    const review = await reviewService.getReviewByOrderId(id.orderId);

    if (!review) {
      return res.status(404).json({
        ok: false,
        message: "Review not found for this order",
      });
    }

    return res.status(200).json({
      ok: true,
      data: review,
    });
  } catch (error: any) {
    console.error("Get review error:", error);
    return res.status(500).json({
      ok: false,
      message: "Server error",
    });
  }
};

export default {
  submitReview,
  getReviewByOrder,
};
