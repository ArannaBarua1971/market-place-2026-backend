import { paymentCollection, type IPayment } from "./payment.model.js";
import { orderCollection } from "../orders/order.model.js";

const paymentSuccess = async (data: IPayment) => {
  try {
    // 1. Check whether transaction already exists
    const existingPayment = await paymentCollection.findOne({
      transactionId: data.transactionId,
    });

    if (existingPayment) {
      return {
        ok: true,
        message: "Payment already recorded",
        data: existingPayment,
      };
    }

    // 2. Update order payment status
    const orderUpdate = await orderCollection.updateOne(
      {
        _id: data.orderId,
        paymentStatus: "unpaid",
      },
      {
        $set: {
          paymentStatus: "paid",
          status: "confirmed",
          updatedAt: new Date(),
        },
      }
    );

    if (orderUpdate.modifiedCount === 0) {
      return {
        ok: false,
        message: "Order not found or already paid",
      };
    }

    // 3. Insert payment record
    await paymentCollection.insertOne(data);

    return {
      ok: true,
      message: "Payment successful",
    };
  } catch (error) {
    console.error("Payment service error:", error);

    return {
      ok: false,
      message: "Server error",
    };
  }
};

export default { paymentSuccess };