import express from "express";
import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;
const MODEL_NAME = "gemini-3.6-flash";
app.use(express.json({ limit: "15mb" }));

// Allow your local React website to communicate with this server.
app.use((request, response, next) => {
  const allowedOrigins = [
    "http://localhost:5173",
    "http://localhost:5174",
    process.env.FRONTEND_URL,
  ].filter(Boolean);

  const origin = request.headers.origin;
if (origin && allowedOrigins.includes(origin)) {
  response.setHeader("Access-Control-Allow-Origin", origin);
}
  response.setHeader("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
  response.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (request.method === "OPTIONS") {
    return response.sendStatus(204);
  }

  next();
});

if (!process.env.GEMINI_API_KEY) {
  console.error(
    "GEMINI_API_KEY is missing. Add it to the .env file and restart the server."
  );
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

app.get("/", (_request, response) => {
  response.json({
    message: "RecyVision AI server is running.",
  });
});

app.post("/api/analyze", async (request, response) => {
  try {
    const { image, mimeType } = request.body;

    if (!image || typeof image !== "string") {
      return response.status(400).json({
        error: "No image was provided.",
      });
    }

    const base64Image = image.includes(",")
      ? image.split(",")[1]
      : image;

    const safeMimeType =
      typeof mimeType === "string" && mimeType.startsWith("image/")
        ? mimeType
        : "image/jpeg";

    const responseLanguage =
  request.body.language === "mn"
    ? "Mongolian"
    : "English";
       const prompt = `
You are RecyVision, an AI assistant that identifies waste and provides careful recycling guidance.

The requested response language is: ${responseLanguage}.

LANGUAGE RULES:

If the requested language is Mongolian:
- ALL user-visible text values MUST be written naturally in Mongolian.
- Do not return English sentences in user-visible fields.
- itemName must be Mongolian.
- material must be Mongolian.
- recyclabilityNote must be Mongolian.
- every preparationSteps item must be Mongolian.
- disposalGuidance must be Mongolian.
- environmentalImpact.title must be Mongolian.
- environmentalImpact.description must be Mongolian.
- every environmentalImpact.benefits item must be Mongolian.
- every reasoning item must be Mongolian.

If the requested language is English:
- Write all user-visible text values in English.

Keep ONLY these technical values in English because the application uses them internally:

category must be exactly one of:
"Plastic", "Paper", "Cardboard", "Glass", "Metal", "Organic", "Electronic", "Hazardous", "Textile", "Mixed", "Other"

recyclabilityStatus must be exactly one of:
"recyclable"
"partially-recyclable"
"non-recyclable"

Analyze the main waste item visible in the image.

Use "recyclable" when most or all of the item can reasonably be recycled after normal preparation.

Use "partially-recyclable" when some parts can be recycled but other parts are contaminated or non-recyclable.

Use "non-recyclable" when the item cannot reasonably be recycled.

Return ONLY valid JSON using exactly these property names:

{
  "itemName": "translated item name",
  "material": "translated main material",
  "category": "Cardboard",
  "recyclabilityStatus": "partially-recyclable",
  "recyclabilityNote": "translated explanation",
  "preparationSteps": [
    "translated step 1",
    "translated step 2",
    "translated step 3"
  ],
  "disposalGuidance": "translated disposal guidance",
  "confidence": 85,
  "sustainabilityScore": 50,
  "environmentalImpact": {
    "title": "translated title",
    "description": "translated explanation",
    "benefits": [
      "translated benefit 1",
      "translated benefit 2",
      "translated benefit 3"
    ]
  },
  "reasoning": [
    "translated visible clue 1",
    "translated visible clue 2",
    "translated visible clue 3"
  ]
}

RULES:

- Focus on the main visible waste object.
- Never claim certainty when the image is unclear.
- Set confidence from 0 to 100.
- Do not invent a nearby recycling facility.
- Mention when recycling rules depend on local regulations.
- Batteries, chemicals, electronics, and medical waste require cautious special-disposal guidance.
- If the image is unclear, use a low confidence score.
- Output JSON only. Do not use markdown or code fences.
- Environmental impact claims must be practical and scientifically reasonable.
- Do not invent statistics or percentages.
- reasoning must contain 2 to 4 short observable visual clues only.
- Do not reveal hidden chain-of-thought.

Set sustainabilityScore from 0 to 100 based on:
- recyclability
- contamination
- reuse potential
- ease of correct disposal
- material recovery potential
- environmental impact

General scoring guidance:
- Clean aluminum can: 95–100
- Clean plastic bottle: 80–90
- Clean cardboard: 75–90
- Greasy pizza box: 40–60
- Food waste: 20–40
- Hazardous waste: 0–20

For food-soiled paper or cardboard:
- clean sections may be recyclable
- heavily greasy or food-contaminated sections should not be treated as normally recyclable
- use "partially-recyclable" when clean and contaminated sections can realistically be separated

Keep recyclabilityStatus, recyclabilityNote, preparationSteps, disposalGuidance, and sustainabilityScore consistent with each other.

IMPORTANT:
When the requested language is Mongolian, the JSON property names and technical enum values stay in English, but EVERY user-visible sentence and description must be Mongolian.
`;

   const interaction = await ai.interactions.create({
  model: "gemini-3.6-flash",
  store: false,
  input: [
    {
      type: "text",
      text: prompt,
    },
    {
      type: "image",
      data: base64Image,
      mime_type: safeMimeType,
    },
  ],
});

const responseText = interaction.output_text;

console.log("===== GEMINI RESPONSE =====");
console.log(responseText);
console.log("===========================");

    if (!responseText) {
      throw new Error("Gemini returned an empty response.");
    }

    let result;

try {
  result = JSON.parse(responseText);
} catch {
  const cleanedText = responseText
    .replace(/^```json/i, "")
    .replace(/^```/, "")
    .replace(/```$/, "")
    .trim();

  result = JSON.parse(cleanedText);
}

    response.json(result);
  } catch (error) {
    console.error("Waste analysis failed:", error);

    response.status(500).json({
      error:
        error instanceof Error
          ? error.message
          : "Waste analysis failed. Please try again.",
    });
  }
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`RecyVision AI server running on port ${PORT}`);
  console.log(`Using Gemini model: ${MODEL_NAME}`);
});



