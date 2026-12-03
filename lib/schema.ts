import { z } from "zod";
import { REGIONS, STATUSES, TEAMS } from "./types";

export const recordFormSchema = z.object({
  name: z.string().trim().min(2, "Name needs at least 2 characters").max(80),
  team: z.enum(TEAMS),
  status: z.enum(STATUSES),
  region: z.enum(REGIONS),
  score: z.number().int("Score must be a whole number").min(0).max(100),
});

export const updateBodySchema = recordFormSchema.extend({
  baseVersion: z.number().int(),
});

export type RecordFormValues = z.infer<typeof recordFormSchema>;
export type UpdateBody = z.infer<typeof updateBodySchema>;
