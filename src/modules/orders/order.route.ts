import { Router } from "express";
import orderController from "./order.controller.js";
import authorize from "../../middleware/authorize.js";

export const OrderRouter = Router();

// Create an order (stored as pending + unpaid until reviewed/paid)
OrderRouter.post("/create", authorize(), orderController.createOrder);

// All orders — optional filters:
// ?status=&paymentStatus=&buyerId=&sellerId=&listingId=&sort=
OrderRouter.get("/",authorize(), orderController.getOrders);

// One order by its id
OrderRouter.get("/:orderId",authorize(), orderController.getOrderById);



OrderRouter.get("/:buyerId/buyer",authorize("user"),orderController.getBuyerOrder)
OrderRouter.get("/:sellerId/seller",authorize("seller"),orderController.getSellerOrder)
// Update order status to shipped (PATCH /orders/:orderId/shipped)
OrderRouter.patch("/:orderId/orderStatus", authorize("seller"), orderController.updateOrderStatus);

