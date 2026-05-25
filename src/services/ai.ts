import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ 
  apiKey: (process.env.GEMINI_API_KEY as string) 
});

export interface GeneratedWebsiteDraft {
  headline: string;
  subheadline: string;
  cta: string;
  url: string;
  sections: string[];
  themeColor: string;
}

export const generateWebsiteDraft = async (businessName: string, category: string, description: string): Promise<GeneratedWebsiteDraft> => {
  const prompt = `Generate a modern landing page draft for a business.
  Business Name: ${businessName}
  Category: ${category}
  Description: ${description}
  
  Return a professional and creative plan.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          headline: { type: Type.STRING },
          subheadline: { type: Type.STRING },
          cta: { type: Type.STRING },
          url: { type: Type.STRING },
          sections: { 
            type: Type.ARRAY,
            items: { type: Type.STRING }
          },
          themeColor: { type: Type.STRING, description: "hex color code" }
        },
        required: ["headline", "subheadline", "cta", "url", "sections", "themeColor"]
      }
    }
  });

  const result = JSON.parse(response.text);
  return result;
};

export interface EditorCopyResult {
  reply: string;
  suggestedData?: {
    headline: string;
    subheadline: string;
    cta: string;
  };
}

export const generateEditorCopy = async (
  command: string, 
  currentData: { headline: string; subheadline: string; cta: string }
): Promise<EditorCopyResult> => {
  const prompt = `You are an AI Copilot for a landing page CMS. The user has a landing page with the following content:
  Headline: "${currentData.headline}"
  Subheadline: "${currentData.subheadline}"
  CTA Button: "${currentData.cta}"

  The user gives the command/instruction: "${command}"

  You must process this instruction. If the user wants to write or rewrite copy, generate the new Headline, Subheadline, and CTA button.
  Also provide a friendly, helpful reply explaining what you changed or how you helped them. Keep the reply in Indonesian if the command is in Indonesian.

  Return a JSON object matching this schema:
  {
    "reply": "Your friendly reply explaining the changes",
    "suggestedData": {
      "headline": "the new headline",
      "subheadline": "the new subheadline",
      "cta": "the new cta"
    }
  }
  Note: suggestedData is optional, only include it if you are updating the content.`;

  const response = await ai.models.generateContent({
    model: "gemini-2.5-flash",
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          reply: { type: Type.STRING },
          suggestedData: {
            type: Type.OBJECT,
            properties: {
              headline: { type: Type.STRING },
              subheadline: { type: Type.STRING },
              cta: { type: Type.STRING }
            },
            required: ["headline", "subheadline", "cta"]
          }
        },
        required: ["reply"]
      }
    }
  });

  const result = JSON.parse(response.text);
  return result;
};

