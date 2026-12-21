import { Router } from "express";
import userController from "./user.controller.js";

export const UserRouter = Router()

// view all user and add query for name and email for search
UserRouter.get("/", userController.getUsers)

// view user details and thier orders
UserRouter.get("/:userId", userController.getUserById)

// ban and unban user
UserRouter.patch("/:userId/ban", userController.setBanned)

//promote a user to seller
UserRouter.patch("/:userId/promote", userController.promoteToSeller)
