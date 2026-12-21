import { Router } from "express";
import { product } from "../modules/listings/listing.route.js";
import { CategoryRouter } from "../modules/categories/category.route.js";
import { UserRouter } from "../modules/users/user.route.js";
export const apiRouter=Router()

apiRouter.use("/products",product);
apiRouter.use("/category",CategoryRouter);
apiRouter.use("/users",UserRouter);