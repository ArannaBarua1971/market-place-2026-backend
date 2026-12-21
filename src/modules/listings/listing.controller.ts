import type { Request, Response } from "express"
import listingService from "./listing.service.js"

const createProduct=async(req:Request,res:Response)=>{

        const data=await listingService.createProduct(req.body)
        res.send(data);
  
}


export default{
   createProduct
}