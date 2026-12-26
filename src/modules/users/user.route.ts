import { Router } from "express";
import userController from "./user.controller.js";
import authorize from "../../middleware/authorize.js";

export const UserRouter = Router()

// view all user and add query for name and email for search
UserRouter.get("/",authorize("admin"), userController.getUsers)

// view user details and thier orders
UserRouter.get("/:userId",authorize(), userController.getUserById)

// ban and unban user
UserRouter.patch("/:userId/ban", authorize("admin"), userController.setBanned)

//promote a user to seller
UserRouter.patch("/:userId/promote", authorize("admin"), userController.promoteToSeller)
