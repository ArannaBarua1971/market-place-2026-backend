import { categoryCollection, type ICategory } from "./category.model.js";

const createCategory = async (data: ICategory) => {
  try {
    const res = await categoryCollection.insertOne(data);
    return {
      ok: true,
      message: "category created successfully",
    };
  } catch {
    return {
      ok: false,
      message: "category can not created successfully",
    };
  }
};
const getCategory = async () => {
  try {
    const res = await categoryCollection.find({}).toArray();
    return {
      ok: true,
      data:res
    };
  } catch {
    return {
      ok: false,
      data:[]
    };
  }
};

export default {
    createCategory,getCategory
}