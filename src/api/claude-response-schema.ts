import { z } from "zod";

export const ClaudeEnrichedInputSchema = z.object({
  goal: z.string(),
  context: z.string(),
  intent: z.enum(["greenfield_design", "code_modification", "bug_investigation", "refactor"]).optional(),
  complexity: z.string().optional(),
  constraints: z.array(z.string()).optional(),
  locale_defaults: z.record(z.unknown()).optional(),
  missing_data: z.array(z.string()).optional(),
  completeness_score: z.number().min(0).max(1).optional(),
  conflicts: z.array(z.string()).optional(),
});

export const ClaudeSuccessSchema = z.object({
  status: z.literal("success"),
  version: z.string().optional(),
  answer: z.object({
    mega_prompt_xml: z.string().min(1),
    enriched_input: ClaudeEnrichedInputSchema.optional(),
  }),
  scoring: z.object({
    score: z.number().min(0).max(1).optional(),
    breakdown: z.record(z.number()).optional(),
    penalties: z.array(z.string()).optional(),
    weakest_criterion: z.string().optional(),
    repair_attempts_used: z.number().optional(),
  }).optional(),
  assumptions: z.array(z.string()).optional(),
  conflicts: z.array(z.string()).optional(),
  confidence: z.number().min(0).max(1).optional(),
  needs_human_review: z.boolean().optional(),
});

export const ClaudeClarificationSchema = z.object({
  status: z.literal("needs_clarification"),
  version: z.string().optional(),
  blocking_questions: z.array(z.string()),
  safe_assumptions_if_forced: z.array(z.string()).optional(),
  completeness_score: z.number().min(0).max(1).optional(),
});

export const ClaudeMissingDataSchema = z.object({
  status: z.literal("missing_data"),
  version: z.string().optional(),
  gaps: z.array(z.string()),
  what_would_unblock: z.array(z.string()).optional(),
});

export const ClaudeResultSchema = z.discriminatedUnion("status", [
  ClaudeSuccessSchema,
  ClaudeClarificationSchema,
  ClaudeMissingDataSchema,
]);

export type ClaudeResult = z.infer<typeof ClaudeResultSchema>;
