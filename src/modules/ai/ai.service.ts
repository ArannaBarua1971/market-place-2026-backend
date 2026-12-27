import type { Content } from "@google/genai";
import { ai } from "../../config/gemini.js";
import { searchProducts } from "./ai.product.service.js";
import { aiTools } from "./ai.tools.js";

const config = {
  tools: aiTools,
  systemInstruction: [
    "You are a polite online marketplace assistant. Never invent product information.",
    "price in taka only not doller",
  ],
};

const chat = async (model: string, message: string) => {
  const contents: Content[] = [{ role: "user", parts: [{ text: message }] }];
  const first = await ai.models.generateContent({ model, contents, config });
  if (!first.functionCalls?.length) return first.text;

  const parts: any = await Promise.all(
    first.functionCalls.map(async ({ id, name, args }) => {
      const { keyword, maxPrice } = args as {
        keyword: string;
        maxPrice?: number;
      };
      const response =
        name === "searchProducts"
          ? { products: await searchProducts(keyword, maxPrice) }
          : { error: "Unknown function" };
      return { functionResponse: { id, name, response } };
    }),
  );

  contents.push(first.candidates![0]!.content!, { role: "user", parts });
  return (await ai.models.generateContent({ model, contents, config })).text;
};

const askGemini = async (message: string) => {
  try {
    return await chat("gemini-3.5-flash-lite", message);
  } catch (error) {
    const { status } = error as { status?: number };
    if (status !== 429 && status !== 503) throw error;
    return chat("gemini-3.5-flash-lite", message);
  }
};

export default { askGemini };
