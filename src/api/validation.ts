import { z } from "zod";

export const PromptTypeSchema = z.enum(["chat", "image", "code"]);

export const GenerateGenericSchema = z.object({
  idea: z.string().trim().min(1).max(4000),
  type: PromptTypeSchema,
});

export const GenerateClaudeSchema = z.object({
  request: z.string().trim().min(1).max(6000),
  location: z.string().trim().max(200).optional(),
  industry: z.string().trim().max(200).optional(),
  language: z.string().trim().max(10).optional(),
});

export const SavePromptSchema = z.object({
  title: z.string().trim().max(200).optional(),
  inputIdea: z.string().trim().min(1).max(10000),
  generatedPrompt: z.string().min(1).max(50000),
  promptType: PromptTypeSchema,
  promptMode: z.enum(["generic", "claude"]).optional(),
});

export const RatingSchema = z.object({
  rating: z.number().int().min(0).max(5),
});

export const AdminPlanSchema = z.object({
  plan: z.enum(["free", "starter", "pro", "agency"]),
});

/** Escape text for safe inclusion inside XML tags */
export function escapeXml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}
