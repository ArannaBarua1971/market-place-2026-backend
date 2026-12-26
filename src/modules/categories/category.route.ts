import { Router } from "express";
import categoryController from "./category.controller.js";
import authorize from "../../middleware/authorize.js";
export const CategoryRouter=Router()

CategoryRouter.get("/",categoryController.getCategory)
CategoryRouter.post("/create",authorize("admin"),categoryController.createCategory)
CategoryRouter.patch("/:id/edit",authorize("admin"),categoryController.editCategory)