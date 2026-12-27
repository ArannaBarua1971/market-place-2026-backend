import { Router } from "express";
import aiController from "./ai.controller.js";

export const chatBotRouter=Router()

chatBotRouter.post("/question",aiController.askQuestion)