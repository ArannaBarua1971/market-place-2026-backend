import { Router } from "express";
import categoryController from "./category.controller.js";
export const CategoryRouter=Router()

CategoryRouter.get("/",categoryController.getCategory)
CategoryRouter.post("/create",categoryController.createCategory)
CategoryRouter.patch("/:id/edit",categoryController.editCategory)