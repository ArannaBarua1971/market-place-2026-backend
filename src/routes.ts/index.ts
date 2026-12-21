import { Router } from "express";
import { product } from "../modules/listings/listing.route.js";
import { CategoryRouter } from "../modules/categories/category.route.js";
export const apiRouter=Router()

apiRouter.use("/products",product);
apiRouter.use("/category",CategoryRouter);