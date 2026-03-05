
import { GoogleGenAI, Type } from "@google/genai";
import { CropAnalysisResult } from "../types";
import { Language } from "../translations";

const MODEL_NAME = "gemini-3-flash-preview";

// Use shared Language type for consistency
export const analyzeCropContent = async (base64Data: string, mimeType: string, lang: Language): Promise<CropAnalysisResult> => {
  // Always use process.env.API_KEY directly with named parameter
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `
    You are a Smart Crop Monitoring AI system for agriculture named "Neuromorphic AI System".
    Analyze the given crop field ${mimeType.startsWith('video') ? 'video' : 'image'} captured from a live camera feed.

    Tasks:
    1. Detect and count visible crop plants.
    2. Identify overall crop health condition.
    3. Detect signs of stress, pest impact, or nutrient deficiency.
    4. Simulate object-level crop monitoring as performed by a neuromorphic edge AI model.
    5. Provide a detailed list of specific detections observed.

    IMPORTANT: Return all text fields (totalCrops, healthStatus, issuesObserved, monitoringInsight, edgeAlert, detections.label) in the ${lang === 'ta' ? 'TAMIL' : 'ENGLISH'} language.
    
    Return the analysis in a strictly structured JSON format.
  `;

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: {
        parts: [
          { text: prompt },
          {
            inlineData: {
              mimeType: mimeType,
              data: base64Data,
            },
          },
        ],
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            totalCrops: { type: Type.STRING },
            healthStatus: { type: Type.STRING },
            issuesObserved: { type: Type.STRING },
            monitoringInsight: { type: Type.STRING },
            edgeAlert: { type: Type.STRING },
            detections: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  label: { type: Type.STRING },
                  status: { type: Type.STRING, enum: ['Healthy', 'Stress', 'Pest', 'Deficiency'] },
                  confidence: { type: Type.NUMBER }
                },
                required: ["label", "status", "confidence"]
              }
            }
          },
          required: ["totalCrops", "healthStatus", "issuesObserved", "monitoringInsight", "edgeAlert", "detections"]
        }
      }
    });

    // Access .text property directly as per guidelines (not .text())
    const jsonStr = response.text || "{}";
    return JSON.parse(jsonStr) as CropAnalysisResult;
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw new Error("Failed to analyze crop content.");
  }
};
