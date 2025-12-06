import { GoogleGenAI } from "@google/genai";

const apiKey = process.env.API_KEY || '';

// We use a singleton pattern or just export function since we recreate client if key changes
const getAIClient = () => {
    return new GoogleGenAI({ apiKey });
};

export const getStrategyAdvice = async (wave: number, money: number, currentTowers: string[]) => {
  if (!apiKey) return "API Key missing. Cannot fetch strategy.";
  
  const ai = getAIClient();
  const prompt = `
    You are a strategy guide for a Tower Defense game mixing Roblox, Pokemon, and SpongeBob.
    Current Wave: ${wave}
    Current Money: ${money}
    Placed Towers: ${currentTowers.join(', ') || 'None'}
    
    Give a short, punchy tip (max 2 sentences) on what to do next. Be in character as a wise "Builder-mon".
  `;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });
    return response.text;
  } catch (error) {
    console.error("AI Error:", error);
    return "The oracle is silent right now. Check your connection.";
  }
};

export const generateRandomLore = async () => {
    if (!apiKey) return "Lore unavailable.";
    
    const ai = getAIClient();
    try {
        const response = await ai.models.generateContent({
            model: 'gemini-2.5-flash',
            contents: "Generate a funny, 1-sentence lore fact about a crossover universe between Roblox, Spongebob, and Pokemon.",
        });
        return response.text;
    } catch (e) {
        return "Legends say this game was coded in a single prompt...";
    }
}
