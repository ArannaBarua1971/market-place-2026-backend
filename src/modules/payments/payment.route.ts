import { Router } from "express";
import paymentController from "./payment.controller.js";
import authorize from "../../middleware/authorize.js";

export const PaymentRouter=Router()


PaymentRouter.post("/checkout-verify",authorize(),paymentController.paymentSuccess)