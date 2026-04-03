import { z } from "zod";

export const preferencePatchSchema = z
  .object({
    minScore: z.number().int().min(0).max(100).optional(),
    weekendOnly: z.boolean().optional(),
    directOnly: z.boolean().optional(),
    maxPrice: z.number().int().positive().nullable().optional(),
    preferredTripMinDays: z.number().int().min(1).max(14).optional(),
    preferredTripMaxDays: z.number().int().min(1).max(14).optional(),
    alertsPaused: z.boolean().optional(),
    telegramEnabled: z.boolean().optional(),
    pushEnabled: z.boolean().optional(),
    expoPushToken: z.string().min(1).nullable().optional()
  })
  .superRefine((value, ctx) => {
    if (
      value.preferredTripMinDays !== undefined &&
      value.preferredTripMaxDays !== undefined &&
      value.preferredTripMinDays > value.preferredTripMaxDays
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "preferredTripMinDays cannot be greater than preferredTripMaxDays",
        path: ["preferredTripMinDays"]
      });
    }
  });
