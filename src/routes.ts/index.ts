import { Router } from "express";
import { product } from "../modules/listings/listing.route.js";
import { CategoryRouter } from "../modules/categories/category.route.js";
import { UserRouter } from "../modules/users/user.route.js";
import { SellerApplicationRouter } from "../modules/seller-applications/seller-application.route.js";
import { OrderRouter } from "../modules/orders/order.route.js";
import { PaymentRouter } from "../modules/payments/payment.route.js";
import { ReviewRouter } from "../modules/reviews/review.route.js";
import { overviewRouter } from "../modules/overview/overview.route.js";
import { chatBotRouter } from "../modules/ai/ai.route.js";
export const apiRouter=Router()

apiRouter.use("/products",product);
apiRouter.use("/category",CategoryRouter);
apiRouter.use("/users",UserRouter);
apiRouter.use("/seller-applications",SellerApplicationRouter);
apiRouter.use("/orders",OrderRouter);
apiRouter.use("/payment",PaymentRouter);
apiRouter.use("/reviews",ReviewRouter)
apiRouter.use("/overview",overviewRouter)
apiRouter.use("/ai",chatBotRouter)