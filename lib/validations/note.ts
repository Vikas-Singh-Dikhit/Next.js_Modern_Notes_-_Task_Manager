import { DEFAULT_CATEGORY, DEFAULT_COLOR_TAG } from "@/lib/constants";
import { z } from "zod";

export const noteSchema = z.object({
  title: z
    .string()
    .trim()
    .min(2, "Title must be at least 2 characters.")
    .max(80, "Title must be 80 characters or less."),
  content: z
    .string()
    .trim()
    .min(8, "Content must be at least 8 characters.")
    .max(2000, "Content must be 2000 characters or less."),
  isImportant: z.boolean().default(false),
  colorTag: z
    .enum(["sunrise", "coral", "mint", "sky", "violet"])
    .default(DEFAULT_COLOR_TAG),
  category: z
    .enum(["work", "personal", "ideas", "tasks"])
    .default(DEFAULT_CATEGORY),
  summary: z
    .string()
    .trim()
    .max(160, "Summary must be 160 characters or less.")
    .optional()
    .default(""),
});

export const noteUpdateSchema = noteSchema
  .partial()
  .refine(
    (value) => Object.keys(value).length > 0,
    "At least one field is required.",
  );

export const noteStatusSchema = z.object({
  status: z.enum(["active", "archived", "trashed"]),
});

export const noteAssistSchema = z.object({
  title: z
    .string()
    .trim()
    .max(80, "Title must be 80 characters or less.")
    .optional()
    .default(""),
  content: z
    .string()
    .trim()
    .min(12, "Add a little more detail before using AI assist.")
    .max(2000, "Content must be 2000 characters or less."),
});

export type NoteInput = z.infer<typeof noteSchema>;
