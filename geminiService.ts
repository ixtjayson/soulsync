import { GoogleGenAI, Type, Schema } from "@google/genai";
import { Question, DateIdea, Coordinates, TravelInfo } from "./types";

// Initialize the client.
// Note: In a real production app, you might want to proxy this through a backend,
// but for this artifact, we use the env variable directly as per instructions.
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

const MODEL_NAME = "gemini-2.5-flash";

/**
 * Generates 5 yes/no questions for the couple using JSON schema.
 */
export const generateDailyQuestions = async (
  partnerName: string
): Promise<Question[]> => {
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        id: { type: Type.INTEGER },
        text: { type: Type.STRING },
        category: { type: Type.STRING, enum: ['communication', 'intimacy', 'future', 'fun'] },
      },
      required: ["id", "text", "category"],
    },
  };

  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Generate 5 insightful "Yes or No" questions for a couple to ask each other to deepen their relationship. 
      Focus on their dynamic with ${partnerName}. Make them mix of fun and deep.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
        systemInstruction: "You are a relationship expert helping couples grow.",
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as Question[];
  } catch (error) {
    console.error("Error generating questions:", error);
    return [
      { id: 1, text: "Do you feel heard when we argue?", category: "communication" },
      { id: 2, text: "Is there a dream we haven't talked about lately?", category: "future" },
      { id: 3, text: "Do you like our current routine?", category: "fun" },
    ];
  }
};

/**
 * Analyzes the quiz results and provides a summary.
 */
export const analyzeQuizResults = async (
  results: { questionText: string; answer: boolean }[]
): Promise<string> => {
  try {
    const prompt = `Here are the answers a partner gave to relationship questions:
    ${JSON.stringify(results)}
    
    Provide a short, warm, and constructive 3-sentence summary of what this says about their current mindset and a tip for growth.`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        systemInstruction: "You are a kind and insightful relationship coach.",
      },
    });

    return response.text || "Keep communicating openly to grow stronger together!";
  } catch (error) {
    console.error("Error analyzing results:", error);
    return "Great job taking time to reflect on your relationship!";
  }
};

/**
 * Generates Date Ideas based on location/vibe.
 */
export const generateDateIdeas = async (
  city: string | null
): Promise<DateIdea[]> => {
  const schema: Schema = {
    type: Type.ARRAY,
    items: {
      type: Type.OBJECT,
      properties: {
        title: { type: Type.STRING },
        description: { type: Type.STRING },
        estimatedCost: { type: Type.STRING },
        vibe: { type: Type.STRING },
      },
      required: ["title", "description", "estimatedCost", "vibe"],
    },
  };

  try {
    const locationContext = city ? `in or near ${city}` : "that can be done anywhere";
    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: `Suggest 3 unique and romantic date ideas ${locationContext}.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: schema,
      },
    });

    const text = response.text;
    if (!text) return [];
    return JSON.parse(text) as DateIdea[];
  } catch (error) {
    console.error("Error generating dates:", error);
    return [];
  }
};

/**
 * Uses Google Maps Grounding to calculate travel info between user and partner.
 */
export const getTravelEstimate = async (
  userLoc: Coordinates,
  partnerLoc: Coordinates
): Promise<TravelInfo> => {
  try {
    // We use the tools config to enable Google Maps.
    // NOTE: When using tools, responseMimeType and responseSchema must NOT be used.
    // We must rely on prompt engineering to get JSON output.
    const prompt = `Using Google Maps, calculate the driving route from ${userLoc.latitude},${userLoc.longitude} to ${partnerLoc.latitude},${partnerLoc.longitude}. 
    
    Return ONLY a valid JSON object with no markdown formatting. The object must have these keys:
    {
      "durationText": "string (e.g. 15 mins)",
      "distanceText": "string (e.g. 5.2 km)",
      "mode": "Driving"
    }`;

    const response = await ai.models.generateContent({
      model: MODEL_NAME,
      contents: prompt,
      config: {
        tools: [{ googleMaps: {} }],
        // responseMimeType and responseSchema are omitted as they are incompatible with tools
      },
    });

    let text = response.text;
    
    if (!text) {
        throw new Error("No text response from Gemini");
    }

    // Clean up potential markdown code blocks (Gemini 2.5 often wraps JSON in ```json ... ```)
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    try {
        return JSON.parse(text) as TravelInfo;
    } catch (parseError) {
        console.warn("JSON parse failed, attempting fallback extraction", text);
        // Fallback: If strict JSON fails, try to extract basic info from the text if possible,
        // or just throw to hit the outer catch block which does the haversine calculation.
        throw parseError;
    }

  } catch (error) {
    console.error("Error getting travel estimate:", error);
    // Fallback calculation for demo purposes if API fails or key doesn't support Maps
    const dist = getDistanceFromLatLonInKm(userLoc.latitude, userLoc.longitude, partnerLoc.latitude, partnerLoc.longitude);
    return {
        distanceText: `${dist.toFixed(1)} km`,
        durationText: `${Math.round(dist * 2)} mins`, // Rough estimate
        mode: "Estimated (Fallback)"
    };
  }
};

// Helper for fallback distance (Haversine formula)
function getDistanceFromLatLonInKm(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Radius of the earth in km
  const dLat = deg2rad(lat2 - lat1);
  const dLon = deg2rad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function deg2rad(deg: number) {
  return deg * (Math.PI / 180);
}
