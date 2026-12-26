import { ObjectId } from "mongodb";
import { userCollection } from "../users/user.model.js";

const userOverview = async (userId: string) => {
  try {
    const id = new ObjectId(userId);

    const userFound = await userCollection.findOne({
      _id: id,
    });

    if (!userFound) {
      return {
        ok: false,
        message: "User not found",
      };
    }

    const pipeline = [
      {
        $match: {
          _id: id,
        },
      },
      {
        $lookup: {
          from: "orders",
          let: { buyerId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$buyerId", "$$buyerId"] },
              },
            },
            {
              $group: {
                _id: null,
                totalOrders: { $sum: 1 },
                totalPrice: { $sum: "$amount" },
              },
            },
          ],
          as: "orderStats",
        },
      },
      {
        $lookup: {
          from: "orders",
          let: { buyerId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$buyerId", "$$buyerId"] },
              },
            },
            {
              $sort: { createdAt: -1 },
            },
            {
              $limit: 5,
            },
          ],
          as: "recentOrders",
        },
      },
      {
        $lookup: {
          from: "reviews",
          let: { reviewerId: "$_id" },
          pipeline: [
            {
              $match: {
                $expr: { $eq: ["$reviewerId", "$$reviewerId"] },
              },
            },
            {
              $sort: { createdAt: -1 },
            },
            {
              $limit: 3,
            },
          ],
          as: "recentReviews",
        },
      },
    ];

    const result = await userCollection.aggregate(pipeline).toArray();
    const data = result[0] ?? null;

    return {
      ok: true,
      message: "User overview fetched",
      data,
    };
  } catch (error) {
    return {
      ok: false,
      message: "Server error",
    };
  }
};

export default{
    userOverview
}
