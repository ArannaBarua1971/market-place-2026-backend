import type { Request, Response } from "express";
import paymentService from "./payment.service.js";
import { Stripe } from "../../app.js";
import { paymentCollection, type IPayment } from "./payment.model.js";
import { ObjectId } from "mongodb";
import { productCollection } from "../listings/listing.model.js";
import { orderCollection } from "../orders/order.model.js";

const paymentSuccess = async (req: Request, res: Response) => {
  const { session_id } = req.body;

  if (!session_id) {
    return res.status(400).json({
      ok: false,
      message: "Session ID is required",
    });
  }

  try {
    // 1. Retrieve Stripe checkout session
    const session =
      await Stripe.checkout.sessions.retrieve(session_id);

    const {
      status,
      payment_status,
      metadata,
      payment_intent,
    } = session;

    // 2. Verify payment status
    if (
      status !== "complete" ||
      payment_status !== "paid" ||
      !payment_intent
    ) {
      return res.status(400).json({
        ok: false,
        message: "Payment is not completed",
      });
    }

    // 3. Check required metadata
    if (!metadata?.orderId || !metadata?.productId) {
      return res.status(400).json({
        ok: false,
        message: "Invalid payment metadata",
      });
    }

    if (
      !ObjectId.isValid(metadata.orderId) ||
      !ObjectId.isValid(metadata.productId)
    ) {
      return res.status(400).json({
        ok: false,
        message: "Invalid order or product ID",
      });
    }

    // 4. Check duplicate transaction
    const existingPayment = await paymentCollection.findOne({
      transactionId: payment_intent as string,
    });

    if (existingPayment) {
      return res.status(200).json({
        ok: true,
        message: "Payment already verified",
        data: existingPayment,
      });
    }

    // 5. Find order
    const orderData = await orderCollection.findOne({
      _id: new ObjectId(metadata.orderId),
    });

    if (!orderData) {
      return res.status(404).json({
        ok: false,
        message: "Order not found",
      });
    }

    if (orderData.paymentStatus === "paid") {
      return res.status(409).json({
        ok: false,
        message: "Order has already been paid",
      });
    }

    // 6. Verify product
    const product = await productCollection.findOne({
      _id: new ObjectId(metadata.productId),
      status: "approved",
    });

    if (!product) {
      return res.status(400).json({
        ok: false,
        message: "Product is not approved",
      });
    }

    // 7. Verify amount
    const stripeAmount = session.amount_total;

    if (
      stripeAmount === null ||
      stripeAmount !== Math.round(orderData.amount * 100)
    ) {
      return res.status(400).json({
        ok: false,
        message: "Payment amount does not match the order",
      });
    }

    // 8. Create payment record
    const payment = {
      orderId: new ObjectId(metadata.orderId),
      transactionId: payment_intent as string,
      amount: orderData.amount,
      method: "card",
      status: "paid" as const,
      gatewayResponse: {
        paymentIntentId: payment_intent,
        currency: session.currency,
        customerEmail: session.customer_details?.email,
      },
      createdAt: new Date(),
    };

    const data = await paymentService.paymentSuccess(payment as IPayment);

    return res.status(data.ok ? 201 : 500).json(data);

  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      ok: false,
      message: "Something went wrong while verifying payment",
    });
  }
};

export default {
  paymentSuccess,
};