import type { Request, Response } from "express";
import aiService from "./ai.service.js";

const askQuestion=async(req:Request,res:Response)=>{
    const ans=await aiService.askGemini(req.body.message)

    res.send({
        ok:true,
        data:ans,
    })
}

export default {
    askQuestion
}