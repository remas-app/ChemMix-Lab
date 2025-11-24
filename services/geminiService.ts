
import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { Chemical, ReactionResult, ChemicalWithQuantity } from '../types';

const MODEL_NAME_TEXT = 'gemini-3-pro-preview'; // Using a more capable model for reasoning

async function callGemini(prompt: string): Promise<GenerateContentResponse> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  try {
    const response = await ai.models.generateContent({
      model: MODEL_NAME_TEXT,
      contents: [{ text: prompt }], // Corrected: contents should be an array of Part objects
      config: { // Corrected: config should be a separate peer property
        temperature: 0.5,
        maxOutputTokens: 1024,
        topK: 40,
        topP: 0.95,
        // Using Google Search grounding for potentially more up-to-date info
        tools: [{ googleSearch: {} }],
      },
    });
    return response;
  } catch (error) {
    console.error("Error calling Gemini API:", error);
    throw new Error("Failed to get response from AI. Please try again later.");
  }
}

// Helper to construct parts of the chemical details prompt to ensure consistency
const buildChemicalDetailsPrompt = (chemicalName: string) => `
  Provide detailed information for the chemical "${chemicalName}".
  Structure the response clearly with the following headings (no markdown bolding or special formatting for headings) and use paragraphs (separated by blank lines) and bullet points (using '*' or '-') where appropriate to improve readability, similar to textbook explanations:
  - Common Name: (If different from input)
  - Chemical Formula:
  - Description: A brief general description.
  - Properties: Key physical and chemical properties.
  - Common Uses: Practical applications and uses.
`;

export async function getChemicalDetails(chemicalName: string): Promise<Chemical> {
  const prompt = buildChemicalDetailsPrompt(chemicalName);

  const response = await callGemini(prompt);
  const text = response.text || '';

  // Improved parsing using regex to be more robust
  const formulaMatch = text.match(/Chemical Formula:\s*([^\n]+)/i);
  const descriptionMatch = text.match(/Description:\s*([\s\S]+?)(?=\n(?:Common Uses|Properties):|$)/i);
  const propertiesMatch = text.match(/Properties:\s*([\s\S]+?)(?=\nCommon Uses:|$)/i);
  const commonUsesMatch = text.match(/Common Uses:\s*([\s\S]+)/i);

  return {
    name: chemicalName,
    formula: formulaMatch ? formulaMatch[1].trim() : 'N/A',
    description: descriptionMatch ? descriptionMatch[1].trim() : text.substring(0, Math.min(text.length, 200)),
    properties: propertiesMatch ? propertiesMatch[1].trim() : 'N/A',
    commonUses: commonUsesMatch ? commonUsesMatch[1].trim() : 'N/A',
  };
}

export async function getReactionDetails(chemicals: ChemicalWithQuantity[]): Promise<ReactionResult> {
  const chemicalListWithQuantities = chemicals.map(c => {
    let description = c.name;
    if (c.amount && c.unit) {
      description += ` (${c.amount} ${c.unit})`;
    }
    return description;
  }).join(', ');

  const prompt = `
  Provide a comprehensive and detailed description of the potential interactions and reaction outcomes when mixing the following chemicals, considering their specified amounts if provided: ${chemicalListWithQuantities}.
  Structure your response like a detailed explanation from a chemistry textbook or safety manual, ensuring it's at least 300 words long. Avoid using markdown bolding or special formatting for section headings; just use plain text headings as provided below.
  Use paragraphs (separated by blank lines) and bullet points (using '*' or '-') where appropriate to improve readability.
  
  Provide the following details:
  1.  What happens: A qualitative and in-depth description of the overall reaction, including visual changes (e.g., color change, gas evolution, precipitate formation, heat generation, light emission) and chemical processes involved. Explain the nature of the reaction (e.g., acid-base, redox, decomposition, synthesis). Discuss if the amounts provided influence the outcome qualitatively (e.g., 'a small amount' vs. 'larger quantities').
  2.  Mixability Status: Clearly state a summary status for the mixture (e.g., "Generally safe to mix", "Potentially hazardous mixture", "Extremely dangerous, avoid mixing"). This should be a concise summary.
  3.  Reaction Products: What key chemical(s) are typically formed, if any, when these are mixed, including their general names and potential states (solid, liquid, gas).
  4.  Safety Considerations: Crucial safety precautions, specific hazards (e.g., toxic fumes, exothermic reaction, explosive potential, flammability), or warnings related to mixing this combination of chemicals. Include advice on necessary protective equipment and environmental controls.

  Focus on qualitative, descriptive information suitable for educational understanding rather than precise laboratory measurements or stoichiometry. Emphasize safety and potential dangers thoroughly.
  `;

  const response = await callGemini(prompt);
  const text = response.text || '';

  // Extract grounding URLs
  const groundingUrls: { uri: string; title: string }[] = [];
  if (response.candidates?.[0]?.groundingMetadata?.groundingChunks) {
    for (const chunk of response.candidates[0].groundingMetadata.groundingChunks) {
      if (chunk.web?.uri && chunk.web?.title) {
        groundingUrls.push({ uri: chunk.web.uri, title: chunk.web.title });
      }
    }
  }

  // Simple parsing of the text response without relying on bolding
  const whatHappensMatch = text.match(/What happens:\s*([\s\S]+?)(?=\nMixability Status:|\nReaction Products:|\nSafety Considerations:|$)/i);
  const mixabilityMatch = text.match(/Mixability Status:\s*([^\n]+)/i);
  const productsMatch = text.match(/Reaction Products:\s*([\s\S]+?)(?=\nSafety Considerations:|$)/i);
  const safetyMatch = text.match(/Safety Considerations:\s*([\s\S]+)/i);

  return {
    chemicalNames: chemicals, // Pass the array of objects
    reactionDescription: whatHappensMatch ? whatHappensMatch[1].trim() : text.substring(0, Math.min(text.length, 500)),
    mixabilityStatus: mixabilityMatch ? mixabilityMatch[1].trim() : "Unknown",
    products: productsMatch ? productsMatch[1].trim() : "Not specified.",
    safetyConsiderations: safetyMatch ? safetyMatch[1].trim() : "General safety precautions apply. Always use protective equipment and consult safety data sheets.",
    groundingUrls: groundingUrls.length > 0 ? groundingUrls : undefined,
  };
}