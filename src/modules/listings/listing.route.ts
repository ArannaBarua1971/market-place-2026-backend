import { Router } from "express";
import listingController from "./listing.controller.js";

export const product=Router()


product.post("/create",listingController.createProduct)