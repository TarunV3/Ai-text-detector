'use server';

import { detectAIGeneration, type DetectAIGenerationInput, type DetectAIGenerationOutput } from '@/ai/flows/detect-ai-generation';

export async function runAiDetection(text: string): Promise<DetectAIGenerationOutput> {
  if (!text || text.length < 50) {
    throw new Error("Please enter at least 50 characters for an accurate analysis.");
  }

  const input: DetectAIGenerationInput = {
    input: text,
  };

  try {
    const result = await detectAIGeneration(input);
    return result;
  } catch (error) {
    console.error("AI detection failed:", error);
    throw new Error("An unexpected error occurred while analyzing the text. Please try again later.");
  }
}
