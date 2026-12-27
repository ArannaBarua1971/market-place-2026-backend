import { productCollection } from "../listings/listing.model.js";


export const searchProducts = async (
  keyword: string,
  maxPrice?: number
) => {
  const filter: any = {
    title: { $regex: keyword, $options: "i" },
    status: "approved",
  };

  if (maxPrice) {
    filter.price = { $lte: maxPrice };
  }

  const products = await productCollection
    .find(filter)
    .limit(5)
    .toArray();

  return products.map((product) => ({
    id: product._id.toString(),
    name: product.title,
    price: product.price,
    description: product.description,
  }));
};