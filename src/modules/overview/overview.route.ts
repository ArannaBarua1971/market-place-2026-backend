import { Router } from "express";
import overviewController from "./overview.controller.js";
import authorize from "../../middleware/authorize.js";

export const overviewRouter=Router()


overviewRouter.get("/userOverview",authorize("user"),overviewController.userOverview)