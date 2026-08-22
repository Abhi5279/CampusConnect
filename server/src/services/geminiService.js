const { getGeminiClient } = require('../config/gemini');

/**
 * Fallback heuristic extractor when Gemini API key is unconfigured
 */
const fallbackExtractData = (text) => {
  const lower = text.toLowerCase();

  // Category & Type heuristics
  let itemCategory = 'general';
  let itemType = 'item';
  if (lower.includes('laptop') || lower.includes('phone') || lower.includes('charger') || lower.includes('calculator') || lower.includes('headphones')) {
    itemCategory = 'electronics';
    if (lower.includes('laptop')) itemType = 'laptop';
    else if (lower.includes('phone')) itemType = 'phone';
    else if (lower.includes('charger')) itemType = 'charger';
    else if (lower.includes('calculator')) itemType = 'calculator';
    else itemType = 'gadget';
  } else if (lower.includes('book') || lower.includes('notes') || lower.includes('file') || lower.includes('assignment') || lower.includes('pen')) {
    itemCategory = 'academics';
    if (lower.includes('book')) itemType = 'book';
    else if (lower.includes('notes')) itemType = 'notes';
    else if (lower.includes('file')) itemType = 'project file';
    else itemType = 'documents';
  } else if (lower.includes('bottle') || lower.includes('bag') || lower.includes('umbrella') || lower.includes('key')) {
    itemCategory = 'personal_belongings';
    if (lower.includes('bottle')) itemType = 'water bottle';
    else if (lower.includes('bag')) itemType = 'backpack';
    else if (lower.includes('key')) itemType = 'keys';
    else itemType = 'belonging';
  }

  // Reward extraction e.g. ₹50 or Rs 50 or 50 rupees or 50 reward
  let reward = null;
  const rewardMatch = text.match(/(?:₹|rs\.?|inr)\s*(\d+)|(\d+)\s*(?:rupees|rs|inr|reward)/i);
  if (rewardMatch) {
    reward = parseInt(rewardMatch[1] || rewardMatch[2], 10);
  }

  // Urgency
  let urgency = 'medium';
  if (lower.includes('urgent') || lower.includes('asap') || lower.includes('immediately') || lower.includes('quick')) {
    urgency = 'high';
  } else if (lower.includes('whenever') || lower.includes('no rush') || lower.includes('later')) {
    urgency = 'low';
  }

  // Location heuristics
  let pickupZone = null;
  let exactPickupLocation = null;
  let destination = null;

  // Simple location patterns
  const hostelMatch = text.match(/(Hostel\s+[A-Za-z0-9]+|Hall\s+[0-9]+|Block\s+[A-Za-z0-9]+)/i);
  if (hostelMatch) pickupZone = hostelMatch[1];

  const roomMatch = text.match(/(Room\s*\#?\s*\d+|R\d+)/i);
  if (roomMatch) exactPickupLocation = roomMatch[1];

  const destMatch = text.match(/(?:to|near|at)\s+the\s+([A-Za-z0-9\s]+?)(?:,|\.|$|reward|urgent)/i);
  if (destMatch) destination = destMatch[1].trim();

  return {
    itemCategory,
    itemType,
    pickupZone: pickupZone || (exactPickupLocation ? 'Hostel Area' : 'Campus Main'),
    exactPickupLocation: exactPickupLocation || (pickupZone ? `Near ${pickupZone}` : 'Specified Location'),
    destination: destination || 'Campus Library',
    reward: reward !== null ? reward : 20,
    urgency,
    riskLevel: null,
    shortDescription: text.slice(0, 80).trim(),
  };
};

/**
 * Analyzes free-text request using Gemini AI
 * Pure extraction, side-effect-free, never writes to DB
 */
const analyzeRequestText = async (text) => {
  const ai = getGeminiClient();

  if (!ai) {
    console.log('[Gemini Service]: API key not set or placeholder used. Utilizing local heuristic parsing fallback.');
    return fallbackExtractData(text);
  }

  try {
    const prompt = `You are a campus assistance request parser. Extract structured request details from the following student request text.
    Return ONLY valid JSON matching this exact structure with no extra text or markdown codeblocks:
    {
      "itemCategory": string or null,
      "itemType": string or null,
      "pickupZone": string or null,
      "exactPickupLocation": string or null,
      "destination": string or null,
      "reward": number or null,
      "urgency": "low" | "medium" | "high" or null,
      "riskLevel": "LOW" | "MEDIUM" | "HIGH" or null,
      "shortDescription": string (brief summary under 80 chars)
    }

    Rules:
    - Use null for anything not explicitly stated in the text.
    - Extract reward only if numeric currency/reward is mentioned.
    - Do NOT invent or guess values that are not in the text.

    Request Text: "${text}"`;

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
    });

    const responseText = response.text || '';
    const cleanJson = responseText.replace(/```json/gi, '').replace(/```/g, '').trim();
    const parsed = JSON.parse(cleanJson);
    return parsed;
  } catch (err) {
    console.error('[Gemini Service Error]:', err.message);
    return fallbackExtractData(text);
  }
};

module.exports = { analyzeRequestText };
