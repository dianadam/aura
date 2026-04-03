import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AuraResult {
  primaryColor: string;
  colorName: string;
  intensity: number; // 1-10
  traits: string[];
  insight: string;
  vibe: string;
}

export async function analyzeAura(base64Image: string): Promise<AuraResult> {
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: [
      {
        parts: [
          {
            text: `Analyze the "aura" of the person in this image. 
            This is a psychological and visual interpretation of their energy, expression, and surroundings.
            Be insightful, deep, and avoid generic "magic" gimmicks. Focus on the 'vibe' they project.
            
            Return a JSON object with:
            - primaryColor: Hex code representing their dominant aura color.
            - colorName: A poetic name for the color (e.g., "Deep Indigo", "Radiant Amber").
            - intensity: A number from 1-10.
            - traits: 3 keywords describing their current energy.
            - insight: A 2-3 sentence deep psychological/spiritual insight.
            - vibe: A short phrase describing their overall presence.`,
          },
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Image.split(",")[1],
            },
          },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          primaryColor: { type: Type.STRING },
          colorName: { type: Type.STRING },
          intensity: { type: Type.NUMBER },
          traits: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          insight: { type: Type.STRING },
          vibe: { type: Type.STRING },
        },
        required: ["primaryColor", "colorName", "intensity", "traits", "insight", "vibe"],
      },
    },
  });

  return JSON.parse(response.text || "{}") as AuraResult;
}
