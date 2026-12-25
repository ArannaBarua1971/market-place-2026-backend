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



OrderRouter.get("/:buyerId/buyer",orderController.getBuyerOrder)
OrderRouter.get("/:sellerId/seller",orderController.getSellerOrder)
// Update order status to shipped (PATCH /orders/:orderId/shipped)
OrderRouter.patch("/:orderId/orderStatus", orderController.updateOrderStatus);

