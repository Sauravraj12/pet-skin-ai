import OpenAI from "openai";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";

import { visionAssessmentSchema } from "@/lib/validation/schemas";
import type { AnalysisResult } from "@/lib/validation/schemas";
import { detectImageMimeType } from "@/lib/validation/image";

const petPhotoValidationSchema = z.object({
  petDetected: z.boolean(),
  petSpecies: z.enum(["Dog", "Cat", "Other", "Uncertain"]),
  confidence: z.number().min(0).max(1),
  imageQuality: z.enum(["GOOD", "FAIR", "POOR"]),
});

export type PetPhotoValidation = z.infer<typeof petPhotoValidationSchema>;

const systemPrompt = "You are a conservative preliminary pet skin-screening vision system. Inspect the actual supplied image pixels. Never infer findings that are not clearly visible. Do not diagnose disease or recommend medication. Return only JSON matching the requested fields. If uncertain, use UNABLE_TO_DETERMINE and explain uncertainty.";

type ProviderName = "gemini" | "openai";

function providerName(): ProviderName | null {
  const configured = (process.env.AI_PROVIDER || "gemini").trim().toLowerCase();
  if (configured === "gemini") return process.env.GEMINI_API_KEY ? "gemini" : null;
  if (configured === "openai" || configured === "vision_api") {
    return (process.env.AI_API_KEY || process.env.OPENAI_API_KEY) ? "openai" : null;
  }
  return null;
}

export function isLiveVisionConfigured(): boolean {
  return providerName() !== null;
}

function parseJsonResponse(content: string): unknown {
  const cleaned = content.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "").trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    throw new Error("Vision service returned invalid JSON.");
  }
}

function classifyProviderError(error: unknown): Error {
  const message = error instanceof Error ? error.message : String(error);
  const status = (error as { status?: number })?.status;
  const lower = message.toLowerCase();
  if (status === 429 || lower.includes("429") || lower.includes("resource exhausted") || lower.includes("quota")) {
    return new Error("GEMINI_QUOTA_EXHAUSTED: Gemini quota or rate limit was reached.");
  }
  if (lower.includes("api key") || lower.includes("unauthenticated") || lower.includes("permission_denied")) {
    return new Error("VISION_AUTH_FAILED: Vision provider authentication failed.");
  }
  if (lower.includes("timeout") || lower.includes("timed out")) {
    return new Error("VISION_TIMEOUT: Vision provider timed out.");
  }
  return error instanceof Error ? error : new Error(message);
}

async function requestGeminiJson<T>(image: File, prompt: string, schema: z.ZodType<T>): Promise<T> {
  const key = process.env.GEMINI_API_KEY;
  if (!key) throw new Error("GEMINI_API_KEY is not configured.");

  const bytes = new Uint8Array(await image.arrayBuffer());
  const mimeType = detectImageMimeType(bytes);
  if (!mimeType) throw new Error("The uploaded file is not a supported image.");

  try {
    const ai = new GoogleGenAI({ apiKey: key });
    const response = await ai.models.generateContent({
      model: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
      contents: [
        {
          role: "user",
          parts: [
            { text: `${systemPrompt}\n\n${prompt}\n\nReturn only a valid JSON object.` },
            { inlineData: { mimeType, data: Buffer.from(bytes).toString("base64") } },
          ],
        },
      ],
      config: { temperature: 0, responseMimeType: "application/json" },
    });
    const content = response.text;
    if (!content) throw new Error("Vision service returned an unreadable response.");
    const parsed = schema.safeParse(parseJsonResponse(content));
    if (!parsed.success) throw new Error("Vision service response did not match the screening schema.");
    return parsed.data;
  } catch (error) {
    throw classifyProviderError(error);
  }
}

async function requestOpenAIJson<T>(image: File, prompt: string, schema: z.ZodType<T>): Promise<T> {
  const key = process.env.AI_API_KEY || process.env.OPENAI_API_KEY;
  if (!key) throw new Error("OpenAI is not configured.");
  const bytes = new Uint8Array(await image.arrayBuffer());
  const mimeType = detectImageMimeType(bytes);
  if (!mimeType) throw new Error("The uploaded file is not a supported image.");
  const apiUrl = process.env.AI_API_URL?.trim();
  const baseURL = apiUrl ? `${apiUrl.replace(/\/chat\/completions\/?$/, "").replace(/\/+$/, "")}/` : undefined;
  const openai = new OpenAI({ apiKey: key, baseURL, timeout: 45_000, maxRetries: 0 });
  try {
    const response = await openai.chat.completions.create({
      model: process.env.AI_MODEL || "gpt-4o",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: [
          { type: "text", text: prompt },
          { type: "image_url", image_url: { url: `data:${mimeType};base64,${Buffer.from(bytes).toString("base64")}`, detail: "high" } },
        ] },
      ],
    });
    const content = response.choices[0]?.message?.content;
    if (typeof content !== "string") throw new Error("Vision service returned an unreadable response.");
    const parsed = schema.safeParse(parseJsonResponse(content));
    if (!parsed.success) throw new Error("Vision service response did not match the screening schema.");
    return parsed.data;
  } catch (error) {
    throw classifyProviderError(error);
  }
}

async function requestVisionJson<T>(image: File, prompt: string, schema: z.ZodType<T>): Promise<T> {
  const provider = providerName();
  if (provider === "gemini") return requestGeminiJson(image, prompt, schema);
  if (provider === "openai") return requestOpenAIJson(image, prompt, schema);
  throw new Error("Live image analysis is not configured. Set AI_PROVIDER=gemini and GEMINI_API_KEY, or configure optional OpenAI credentials.");
}

export async function validatePetPhoto(image: File): Promise<PetPhotoValidation> {
  if (!isLiveVisionConfigured()) throw new Error("Live image analysis is not configured.");
  return requestVisionJson(
    image,
    "First determine whether this image clearly contains one dog or one cat, and identify which. Do not analyze skin. Reject people, objects, food, scenery, multiple ambiguous subjects, generic portraits, or images where a pet cannot be confirmed. Require a close, in-focus view of a pet skin/fur area suitable for preliminary visual screening. Return JSON with petDetected (boolean), petSpecies (Dog, Cat, Other, or Uncertain), confidence (0 to 1), and imageQuality (GOOD, FAIR, or POOR).",
    petPhotoValidationSchema,
  );
}

export async function analyzeValidatedPetPhoto(image: File, species: "Dog" | "Cat"): Promise<AnalysisResult> {
  if (!isLiveVisionConfigured()) throw new Error("Live image analysis is not configured.");
  const assessment = await requestVisionJson(
    image,
    `Analyze only visible skin/fur features of the confirmed ${species}. Return JSON with petDetected, petSpecies, overallRisk (GREEN, YELLOW, RED, or UNABLE_TO_DETERMINE), confidence (0 to 1), imageQuality (GOOD, FAIR, or POOR), visibleIndicators (objects with code, label, severity MILD/MODERATE/SEVERE, confidence 0 to 1), summary, recommendations, veterinaryAdvice (boolean), and disclaimer. Use indicator codes from REDNESS, SWELLING, LESION, HAIR_LOSS, INFLAMMATION, BLEEDING, DRYNESS, SCALING, DANDRUFF, IRRITATION, SENSITIVE_SKIN, NORMAL_SKIN, or OTHER. GREEN means no obvious abnormality. YELLOW means possible mild localized change. RED is only for pronounced or extensive visible abnormality and must set veterinaryAdvice true. Use UNABLE_TO_DETERMINE for uncertain evidence.`,
    visionAssessmentSchema,
  );
  if (!assessment.petDetected || assessment.petSpecies !== species) throw new Error("PET_PHOTO_REJECTED");
  return { ...assessment, petSpecies: species };
}
