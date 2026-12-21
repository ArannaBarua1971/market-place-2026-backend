import { Router } from "express";
import sellerApplicationController from "./seller-application.controller.js";

export const SellerApplicationRouter = Router();

// apply to become a seller (business name, business description, nid)
SellerApplicationRouter.post("/", sellerApplicationController.createApplication);

// admin: list seller accounts, optional ?status=pending|approved|rejected
SellerApplicationRouter.get("/", sellerApplicationController.listSellers);

// admin: one application
SellerApplicationRouter.get(
  "/:userId",
  sellerApplicationController.getApplication,
);

// admin: approve or reject a pending application
SellerApplicationRouter.patch(
  "/:userId/review",
  sellerApplicationController.reviewApplication,
);

// admin: suspend / resume an approved seller
SellerApplicationRouter.patch(
  "/:userId/suspend",
  sellerApplicationController.suspendSeller,
);

// admin: ban / unban an approved seller
SellerApplicationRouter.patch(
  "/:userId/ban",
  sellerApplicationController.banSeller,
);
