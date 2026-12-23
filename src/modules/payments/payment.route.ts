import { Router } from "express";
import paymentController from "./payment.controller.js";

export const PaymentRouter=Router()


PaymentRouter.post("/checkout-verify",paymentController.paymentSuccess)