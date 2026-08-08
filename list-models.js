import dotenv from "dotenv";
import { GoogleGenAI } from "@google/genai";

dotenv.config();

if (!process.env.GEMINI_API_KEY) {
  console.error("GEMINI_API_KEY is missing from .env");
  process.exit(1);
}

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function listModels() {
  try {
    const models = await ai.models.list();

    console.log("\nMODELS AVAILABLE TO YOUR API KEY:\n");

    for await (const model of models) {
      console.log(model.name);
    }
  } catch (error) {
    console.error("Could not list models:", error);
  }
}

listModels();