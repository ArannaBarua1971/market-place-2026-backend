import { ObjectId } from "mongodb";
import { categoryCollection, type ICategory } from "./category.model.js";
import type { CategoryUpdateInput } from "./category.validation.js";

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

export type EditCategoryResult =
  | { ok: true; message: string }
  | { ok: false; message: string; status: number };

// PATCH /category/:id/edit — only the provided fields are written.
const editCategory = async (
  id: string,
  data: CategoryUpdateInput,
): Promise<EditCategoryResult> => {
  try {
    const updates: Partial<ICategory> = {};
    if (data.name !== undefined) updates.name = data.name;
    if (data.description !== undefined) updates.description = data.description;
    if (data.image !== undefined) updates.image = data.image;
    if (data.isActive !== undefined) updates.isActive = data.isActive;

    const result = await categoryCollection.updateOne(
      { _id: new ObjectId(id) },
      { $set: { ...updates, updatedAt: new Date() } },
    );

    if (result.matchedCount === 0) {
      return { ok: false, message: "category not found", status: 404 };
    }

    return { ok: true, message: "category updated successfully" };
  } catch {
    return { ok: false, message: "server error", status: 500 };
  }
};

export default {
    createCategory,getCategory,editCategory
}