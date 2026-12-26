import type { Request, Response } from "express";
import categoryService from "./category.service.js";
import {
  parseCategoryId,
  parseCategoryUpdateBody,
} from "./category.validation.js";

const createCategory=async (req:Request,res:Response)=>{
    const data=await categoryService.createCategory(req.body)

    res.send(data)
}
const getCategory=async (req:Request,res:Response)=>{
    const data=await categoryService.getCategory()

    res.send(data)
}

const editCategory=async (req:Request,res:Response)=>{
    const id=parseCategoryId(req.params.id)
    if("error" in id){
        return res.status(400).json({ok:false,message:id.error})
    }

    const body=parseCategoryUpdateBody(req.body)
    if("error" in body){
        return res.status(400).json({ok:false,message:body.error})
    }

    const data=await categoryService.editCategory(id.id,body.data)
    if(!data.ok){
        return res.status(data.status).json({ok:false,message:data.message})
    }

    return res.status(200).json(data)
}


export default {
    createCategory,getCategory,editCategory
}