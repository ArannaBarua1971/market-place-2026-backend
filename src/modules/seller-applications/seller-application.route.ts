import { Router } from "express";
import sellerApplicationController from "./seller-application.controller.js";
import authorize from "../../middleware/authorize.js";

export const SellerApplicationRouter = Router();

// apply to become a seller (business name, business description, nid)
SellerApplicationRouter.post("/", authorize("user"), sellerApplicationController.createApplication);

// admin: list seller accounts, optional ?status=pending|approved|rejected
SellerApplicationRouter.get("/",authorize("admin"), sellerApplicationController.listSellers);

// admin: one application
SellerApplicationRouter.get(
  "/:userId",
  authorize("admin"),
  sellerApplicationController.getApplication,
);

// admin: approve or reject a pending application
SellerApplicationRouter.patch(
  "/:userId/review",
  authorize("admin"),
  sellerApplicationController.reviewApplication,
);

// admin: suspend / resume an approved seller
SellerApplicationRouter.patch(
  "/:userId/suspend",
  authorize("admin"),
  sellerApplicationController.suspendSeller,
);

// admin: ban / unban an approved seller
SellerApplicationRouter.patch(
  "/:userId/ban",
  authorize("admin"),
  sellerApplicationController.banSeller,
);
