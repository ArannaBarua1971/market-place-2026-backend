import { Router } from "express";
import reviewController from "./review.controller.js";

const ReviewRouter = Router();

// POST /reviews/submit — submit a review for a delivered order
ReviewRouter.post("/submit", reviewController.submitReview);

// GET /reviews/:orderId — get review for a specific order
ReviewRouter.get("/:orderId", reviewController.getReviewByOrder);

export { ReviewRouter };