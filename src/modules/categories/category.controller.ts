import type { Request, Response } from "express";
import categoryService from "./category.service.js";

const createCategory=async (req:Request,res:Response)=>{
    const data=await categoryService.createCategory(req.body)

    res.send(data)
}
const getCategory=async (req:Request,res:Response)=>{
    const data=await categoryService.getCategory()

    res.send(data)
}


export default {
    createCategory,getCategory
}