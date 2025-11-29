import { GoogleGenAI, Type } from "@google/genai";

const getAI = () => new GoogleGenAI({ apiKey: process.env.API_KEY });

export const suggestTags = async (content: string): Promise<string[]> => {
  if (!content.trim()) return [];
  
  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Analyze the following note content and suggest up to 5 relevant tags (keywords). Return ONLY a JSON array of strings. Content: "${content}"`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.STRING
          }
        }
      }
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating tags:", error);
    throw error;
  }
};

export const polishContent = async (content: string): Promise<string> => {
  if (!content.trim()) return "";

  const ai = getAI();
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Please rewrite the following text to be more concise, professional, and clear. Maintain the original meaning but improve flow and grammar. Keep the language consistent with the input (Chinese/English). Text: \n\n${content}`,
    });
    return response.text || content;
  } catch (error) {
    console.error("Error polishing content:", error);
    throw error;
  }
};

export const summarizeContent = async (content: string): Promise<string> => {
  if (!content.trim()) return "";
  
  const ai = getAI();
  try {
     const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `Summarize the following text in one short paragraph. Text: \n\n${content}`,
    });
    return response.text || "";
  } catch (error) {
    console.error("Error summarizing content:", error);
    throw error;
  }
}
