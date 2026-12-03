import { z } from "zod";
import { TEAMS } from "./rows";
import { REGIONS, STATUSES } from "./types";

export const recordFormSchema = z.object({
  name: z.string().trim().min(2, "Name needs at least 2 characters").max(80),
  team: z.enum(TEAMS),
  status: z.enum(STATUSES),
  region: z.enum(REGIONS),
  score: z.number().int("Score must be a whole number").min(0).max(100),
});

export type RecordFormValues = z.infer<typeof recordFormSchema>;
