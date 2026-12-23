import { Router } from "express";
import orderController from "./order.controller.js";

export const OrderRouter = Router();

// Create an order (stored as pending + unpaid until reviewed/paid)
OrderRouter.post("/create", orderController.createOrder);

// All orders — optional filters:
// ?status=&paymentStatus=&buyerId=&sellerId=&listingId=&sort=
OrderRouter.get("/", orderController.getOrders);

// One order by its id
OrderRouter.get("/:orderId", orderController.getOrderById);

// Change an order's status
OrderRouter.patch("/:orderId/status", orderController.updateStatus);

// Change an order's payment status
OrderRouter.patch("/:orderId/payment", orderController.updatePayment);


OrderRouter.get("/:buyerId/buyer",orderController.getBuyerOrder)
