import { Type, type Tool } from "@google/genai";

export const aiTools: Tool[] = [
  {
    functionDeclarations: [
      {
        name: "searchProducts",
        description: "Search products in the marketplace",

        parameters: {
          type: Type.OBJECT,
          properties: {
            keyword: {
              type: Type.STRING,
              description: "Product name or keyword",
            },

            maxPrice: {
              type: Type.NUMBER,
              description: "Maximum product price",
            },
          },
          required: ["keyword"],
        },
      },
    ],
  },
];