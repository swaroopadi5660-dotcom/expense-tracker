
import { GoogleGenAI, Type } from "@google/genai";
import { Expense, ImageSize } from "./types";

// Note: process.env.API_KEY is available globally in the environment.
const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const parseExpenseString = async (input: string): Promise<Partial<Expense> | null> => {
  const ai = getAI();
  const today = new Date().toISOString().split('T')[0];
  const prompt = `Parse the following expense string into a JSON object.
  The input format is "Date, Category, Sub-Category, Amount, Comments (optional)".
  Example input: "28th Jan, Food, office, 30"
  
  MANDATORY FIELDS:
  1. Category: String
  2. Amount: Number
  
  OPTIONAL FIELDS:
  1. Date: If missing or unclear, omit it (the app will handle the default). If provided, format as YYYY-MM-DD. Current year is ${new Date().getFullYear()}.
  2. Sub-Category: If missing, default to "General".
  3. Comments: If missing, omit it.
  
  If the input does not contain a clear Category and Amount, return null or an empty object.
  Input: "${input}"`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            date: { type: Type.STRING },
            category: { type: Type.STRING },
            subCategory: { type: Type.STRING },
            amount: { type: Type.NUMBER },
            comments: { type: Type.STRING },
          }
        }
      }
    });

    const text = response.text;
    if (!text) return null;
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Error parsing expense:", error);
    return null;
  }
};

export const generateImage = async (prompt: string, size: ImageSize): Promise<string | null> => {
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-pro-image-preview',
      contents: { parts: [{ text: prompt }] },
      config: {
        imageConfig: {
          aspectRatio: "1:1",
          imageSize: size
        }
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error generating image:", error);
    throw error;
  }
};

export const editImage = async (base64Image: string, editPrompt: string): Promise<string | null> => {
  const ai = getAI();
  const mimeType = base64Image.split(';')[0].split(':')[1];
  const data = base64Image.split(',')[1];

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash-image',
      contents: {
        parts: [
          { inlineData: { data, mimeType } },
          { text: editPrompt }
        ]
      }
    });

    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:image/png;base64,${part.inlineData.data}`;
      }
    }
    return null;
  } catch (error) {
    console.error("Error editing image:", error);
    return null;
  }
};
