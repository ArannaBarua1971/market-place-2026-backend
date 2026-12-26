import { Router } from "express";
import reviewController from "./review.controller.js";
import authorize from "../../middleware/authorize.js";

const ReviewRouter = Router();

// POST /reviews/submit — submit a review for a delivered order
ReviewRouter.post("/submit", authorize(), reviewController.submitReview);

// GET /reviews/:reviewerId/reviewer — all reviews written by a reviewer
ReviewRouter.get("/:reviewerId/reviewer", reviewController.getReviewsByReviewer);

// GET /reviews/:orderId — get review for a specific order
ReviewRouter.get("/:orderId", reviewController.getReviewByOrder);


export { ReviewRouter };