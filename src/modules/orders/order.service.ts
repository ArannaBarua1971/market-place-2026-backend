import { ObjectId, type Filter, type Sort } from "mongodb";
import {
  orderCollection,
  type IOrder,
  type OrderStatus,
  type PaymentStatus,
} from "./order.model.js";
import type {
  CreateOrderInput,
  OrderSort,
  OrdersQuery,
} from "./order.validation.js";
const escapeRegex = (value: string) =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
// The ?sort= values the API offers, mapped to a mongo sort spec.
// Anything unknown falls back to newest first.
const ORDER_SORTS: Record<OrderSort, Sort> = {
  newest: { createdAt: -1 },
  oldest: { createdAt: 1 },
  "amount-desc": { amount: -1 },
  "amount-asc": { amount: 1 },
};

// POST /orders/create — a new order always starts pending and unpaid
// (admin/seller review and payment change that), timestamped here.
const createOrder = async (data: CreateOrderInput) => {
  try {
    const now = new Date();
    const order: IOrder = {
      buyerId: new ObjectId(data.buyerId),
      sellerId: new ObjectId(data.sellerId),
      listingId: new ObjectId(data.listingId),
      amount: data.amount,
      status: "pending",
      paymentStatus: "unpaid",
      shippingAddress: data.shippingAddress,
      createdAt: now,
      updatedAt: now,
    };
    const create = await orderCollection.insertOne(order);

    return {
      ok: true,
      message: "order created",
      data: { _id: create.insertedId },
    };
  } catch (error) {
    return {
      ok: false,
      message: "server error",
    };
  }
};

export type GetOrdersResult =
  | { ok: true; data: IOrder[] }
  | { ok: false; message: string };

// GET /orders — every order on the platform, optional filters and sort.
const getOrders = async (filters: OrdersQuery) => {
  try {
    const filter: Filter<IOrder> = {};

    if (filters.status) filter.status = filters.status;
    if (filters.paymentStatus) filter.paymentStatus = filters.paymentStatus;

    const pipeline: any[] = [
      {
        $lookup: {
          from: "products",
          localField: "listingId",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      {
        $unwind: "$productDetails",
      },
    ];

    if (filters.search) {
      const search = filters.search.trim();

      const searchRegex = {
        $regex: escapeRegex(search),
        $options: "i",
      };

      const searchConditions: any[] = [{ "productDetails.title": searchRegex }];

      if (ObjectId.isValid(search)) {
        searchConditions.push({
          _id: new ObjectId(search),
        });
      }

      filter.$or = searchConditions;
    }

    pipeline.push({
      $match: filter,
    });

    const res = await orderCollection.aggregate(pipeline).toArray();

    return { ok: true, data: res };
  } catch (error) {
    return { ok: false, message: "server error" };
  }
};

export type GetOrderResult =
  | { ok: true; order: IOrder | null }
  | { ok: false; message: string };

// GET /orders/:orderId — one order by its id.
const getOrderById = async (orderId: string) => {
  try {
    const _id = new ObjectId(orderId);
    const pipeline: any[] = [
      {
        $lookup: {
          from: "products",
          localField: "listingId",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $lookup: {
          from: "reviews",
          let: { buyerId: "$buyerId", orderId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$reviewerId", "$$buyerId"] },
                    { $eq: ["$orderId", "$$orderId"] },
                  ],
                },
              },
            },
            {
              $count: "total",
            },
          ],
          as: "reviewCount",
        },
      },

      // 4. Extract count
      {
        $addFields: {
          totalReviews: {
            $ifNull: [{ $arrayElemAt: ["$reviewCount.total", 0] }, 0],
          },
        },
      },

      // 5. Remove temporary field
      {
        $project: {
          reviewCount: 0,
        },
      },
    ];
    pipeline.push({
      $match: { _id: _id },
    });
    const order = await orderCollection.aggregate(pipeline).toArray();
    return { ok: true, order };
  } catch (error) {
    return { ok: false, message: "server error" };
  }
};
const getBuyerOrder = async (buyerId: string) => {
  try {
    const _id = new ObjectId(buyerId);

    const pipeline: any[] = [
      // 1. Filter buyer orders first
      {
        $match: { buyerId: _id },
      },

      // 2. Get product details
      {
        $lookup: {
          from: "products",
          localField: "listingId",
          foreignField: "_id",
          as: "productDetails",
        },
      },

      {
        $unwind: "$productDetails",
      },

      // 3. Count reviews written by this buyer
      {
        $lookup: {
          from: "reviews",
          let: { buyerId: "$buyerId",orderId:"$_id" },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$reviewerId", "$$buyerId"] },
                    { $eq: ["$orderId", "$$orderId"] },
                  ],
                },
              },
            },
            {
              $count: "total",
            },
          ],
          as: "reviewCount",
        },
      },

      // 4. Extract count
      {
        $addFields: {
          totalReviews: {
            $ifNull: [{ $arrayElemAt: ["$reviewCount.total", 0] }, 0],
          },
        },
      },

      // 5. Remove temporary field
      {
        $project: {
          reviewCount: 0,
        },
      },
    ];

    const order = await orderCollection.aggregate(pipeline).toArray();

    return { ok: true, order };
  } catch (error) {
    console.error(error);
    return { ok: false, message: "server error" };
  }
};
const getSellerOrder = async (sellerId: string) => {
  try {
    const _id = new ObjectId(sellerId);

    const pipeline: any[] = [
      {
        $lookup: {
          from: "products",
          localField: "listingId",
          foreignField: "_id",
          as: "productDetails",
        },
      },
      {
        $lookup: {
          from: "user",
          let: { buyerId: "$buyerId" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$_id", "$$buyerId"] },
              },
            },
            {
              $project: {
                _id: 1,
                name: 1,
                email: 1,
              },
            },
          ],
          as: "buyerDetails",
        },
      },
      {
        $unwind: "$productDetails",
      },
      {
        $unwind: "$buyerDetails",
      },
    ];
    pipeline.push({
      $match: { sellerId: _id },
    });

    const order = await orderCollection.aggregate(pipeline).toArray();
    return { ok: true, order };
  } catch (error) {
    return { ok: false, message: "server error" };
  }
};

const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
  try {
    const orderUpdate = await orderCollection.updateOne(
      { _id: new ObjectId(orderId) },
      {
        $set: {
          status,
          updatedAt: new Date(),
        },
      },
    );

    if (orderUpdate.modifiedCount === 0) {
      return {
        ok: false,
        message: "Order not found or status unchanged",
      };
    }

    const updatedOrder = await orderCollection.findOne({
      _id: new ObjectId(orderId),
    });

    return {
      ok: true,
      message: "Order status updated",
      order: updatedOrder,
    };
  } catch (error) {
    return {
      ok: false,
      message: "Server error",
    };
  }
};

export default {
  createOrder,
  getOrders,
  getOrderById,
  getSellerOrder,
  getBuyerOrder,
  updateOrderStatus,
};
