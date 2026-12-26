import { Router } from "express";
import listingController from "./listing.controller.js";
import authorize from "../../middleware/authorize.js";

export const product = Router();

// View all listings across the platform — optional search, filter and sort:
// ?search=&location=&condition=&status=&minPrice=&maxPrice=&sort=
product.get("/", listingController.getProducts);
product.get("/:listingId/details", listingController.getProductsDetails);

// Approved listings only — same params as "/" except ?status= (fixed):
// ?search=&location=&condition=&minPrice=&maxPrice=&sort=
product.get("/approvedProducts", listingController.getApprovedProducts);

// Featured AND approved listings — same params as /approvedProducts:
// ?search=&location=&condition=&minPrice=&maxPrice=&sort=
product.get("/featuredProducts", listingController.getFeaturedProducts);

// One seller's listings — same optional filters as "/"
product.get("/:sellerId/seller",authorize("seller"), listingController.getUserProducts);

// Create a listing (stored as pending until an admin reviews it)
product.post("/create", authorize("seller"), listingController.createProduct);

// Admin: approve or reject a pending listing
product.patch("/:listingId/review", authorize("admin"), listingController.reviewListing);

// Admin: feature or unfeature a listing
product.patch("/:listingId/feature", authorize("admin"), listingController.setFeatured);

// Seller: edit a listing's content (title, description, images, price, …)
product.patch("/:listingId", authorize("seller"), listingController.editListing);

// Admin: remove an inappropriate listing
product.delete("/:listingId", authorize("seller", "admin"), listingController.removeListing);
