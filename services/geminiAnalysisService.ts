
import { GoogleGenAI } from "@google/genai";
import { CropAnalysisResult, Detection } from "../types";
import { Language } from "../translations";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export const analyzeCropWithGemini = async (
  base64Image: string,
  mimeType: string,
  lang: Language
): Promise<CropAnalysisResult> => {
  const model = "gemini-3-flash-preview";
  
  const prompt = `
    Analyze this agricultural field image. 
    Provide a detailed analysis in ${lang === 'ta' ? 'Tamil' : 'English'}.
    Return the response in JSON format matching the following structure:
    {
      "totalCrops": "string (e.g., '150 units')",
      "healthStatus": "string (e.g., 'Optimal Health' or 'Stress Detected')",
      "issuesObserved": "string (brief description of any issues)",
      "monitoringInsight": "string (a technical insight about the crop health)",
      "edgeAlert": "string (a system status code like 'SYSTEM_NOMINAL' or 'ALERT_ZONE_X')",
      "detections": [
        { "label": "string", "status": "Healthy" | "Stress" | "Deficiency", "confidence": number }
      ]
    }
    Be specific and technical. If no crops are visible, indicate that.
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inlineData: {
                mimeType,
                data: base64Image,
              },
            },
          ],
        },
      ],
      config: {
        responseMimeType: "application/json",
      },
    });

    const result = JSON.parse(response.text || "{}");
    
    // Ensure all required fields exist
    return {
      totalCrops: result.totalCrops || "Unknown",
      healthStatus: result.healthStatus || "Analysis Incomplete",
      issuesObserved: result.issuesObserved || "No data available",
      monitoringInsight: result.monitoringInsight || "Awaiting spectral confirmation",
      edgeAlert: result.edgeAlert || "SYSTEM_STANDBY",
      detections: result.detections || [],
    };
  } catch (error) {
    console.error("Gemini Analysis Error:", error);
    throw error;
  }
};
