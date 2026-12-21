import { productCollection, type IListing } from "./listing.model.js";

const createProduct=async(data:IListing)=>{

    try{
        const create=await productCollection.insertOne(data)
    
        return {
            ok:true,
            message:"successfully product created"
        }
    }catch(error){
        return{
            ok:false,
            message:"server error"
        }
    }
}


export default{
    createProduct
}