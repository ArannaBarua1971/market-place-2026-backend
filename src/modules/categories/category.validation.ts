import { ObjectId } from "mongodb";

// PATCH /category/:id/edit — only the fields that were sent are updated.
export interface CategoryUpdateInput {
  name?: string | undefined;
  description?: string | undefined;
  image?: string | undefined;
  isActive?: boolean | undefined;
}

export const parseCategoryId = (
  id: unknown,
): { id: string } | { error: string } => {
  if (typeof id !== "string" || !ObjectId.isValid(id)) {
    return { error: "invalid category id" };
  }
  return { id };
};

export const parseCategoryUpdateBody = (
  data: unknown,
): { data: CategoryUpdateInput } | { error: string } => {
  if (typeof data !== "object" || data === null) {
    return { error: "invalid category data" };
  }

  const { name, description, image, isActive } = data as Record<string, unknown>;

  if (name !== undefined && typeof name !== "string") {
    return { error: "name must be a string" };
  }
  if (description !== undefined && typeof description !== "string") {
    return { error: "description must be a string" };
  }
  if (image !== undefined && typeof image !== "string") {
    return { error: "image must be a string" };
  }
  if (isActive !== undefined && typeof isActive !== "boolean") {
    return { error: "isActive must be a boolean" };
  }

  return {
    data: {
      name: name as string | undefined,
      description: description as string | undefined,
      image: image as string | undefined,
      isActive: isActive as boolean | undefined,
    },
  };
};
