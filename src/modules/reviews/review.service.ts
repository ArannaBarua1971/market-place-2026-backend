import { ObjectId } from "mongodb";

import { reviewCollection } from "./review.model.js";
import type { Review } from "./review.model.js";
import { orderCollection } from "../orders/order.model.js";


const createReview = async (data:{
      orderId:string,
      reviewerId:string,
      rating: 1 | 2 | 3 | 4 | 5,
      comment:string,
    }) => {


  // 3. Find order
  const order = await orderCollection.findOne({
    _id: new ObjectId(data.orderId),
  });

  if (!order) {
    throw new Error("Order not found");
  }

  // 4. Verify buyer ownership
  if (order.buyerId.toString() !== data.reviewerId) {
    throw new Error("You are not authorized to review this order");
  }

  // 5. Check delivery status
  if (order.status !== "delivered") {
    throw new Error("Order must be delivered to leave a review");
  }

  // 6. Create review
  const review = {
    orderId: order._id,
    sellerId: order.sellerId,
    listingId: order.listingId,
    reviewerId: order.buyerId,
    rating: data.rating,
    comment: data.comment ?? "",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  // 7. Insert review
  try {
    const created = await reviewCollection.insertOne(review);

    return {
      ...review,
      _id: created.insertedId,
    };
  } catch (error: any) {
    // Handle duplicate order review
    if (error.code === 11000) {
      throw new Error("Review already exists for this order");
    }

    throw error;
  }
};

const getReviewByOrderId = async (
  orderId: string
): Promise<Review | null> => {
  if (!ObjectId.isValid(orderId)) {
    return null;
  }

  return reviewCollection.findOne({
    orderId: new ObjectId(orderId),
  });
};

export type GetReviewsByReviewerResult =
  | { ok: true; reviews: Review[] }
  | { ok: false; message: string };

// GET /reviews/:reviewerId/reviewer — every review written by a reviewer,
// newest first. A reviewer leaves at most one review per order.
const getReviewsByReviewerId = async (
  reviewerId: string
): Promise<GetReviewsByReviewerResult> => {
  try {
    const reviews = await reviewCollection
      .find({ reviewerId: new ObjectId(reviewerId) })
      .sort({ createdAt: -1 })
      .toArray();

    return { ok: true, reviews };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "server error" };
  }
};

export default {
  createReview,
  getReviewByOrderId,
  getReviewsByReviewerId,
};