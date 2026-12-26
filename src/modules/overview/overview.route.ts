import { Router } from "express";
import overviewController from "./overview.controller.js";

export const overviewRouter=Router()


overviewRouter.get("/userOverview",overviewController.userOverview)