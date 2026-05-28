import "server-only";

import { parseGroqJsonObject, requestGroqJsonObject } from "@/lib/ai/groq";

type NoteCategorizeInput = {
  title: string;
  content: string;
};

export type NoteCategorySuggestion = {
  category: "work" | "personal" | "ideas" | "tasks";
  confidence: number;
};

export function isCategorizeConfigured() {
  return Boolean(process.env.GROQ_API_KEY);
}

export async function generateCategorySuggestion(
  input: NoteCategorizeInput,
): Promise<NoteCategorySuggestion> {
  const data = await requestGroqJsonObject(
    {
      model: process.env.GROQ_MODEL ?? "groq/compound-mini",
      text: {
        format: {
          type: "json_object",
        },
      },
      max_output_tokens: 150,
      instructions:
        'Analyze the note title and content, then categorize it into ONE of these categories: "work", "personal", "ideas", or "tasks". Return a JSON object with "category" (string) and "confidence" (number 0-1). Be confident and specific.',
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Please analyze and categorize this note. Return ONLY valid JSON with category and confidence. Title: "${input.title}" Content: "${input.content}"`,
            },
          ],
        },
      ],
    },
    "Groq request failed while categorizing note.",
  );
  const suggestion = parseGroqJsonObject(
    data,
    "The categorization response was empty.",
    "The categorization response shape was invalid.",
  );

  const validCategories = ["work", "personal", "ideas", "tasks"];
  if (
    !validCategories.includes(suggestion.category as string) ||
    typeof suggestion.confidence !== "number"
  ) {
    throw new Error("The categorization response shape was invalid.");
  }

  return {
    category: suggestion.category as "work" | "personal" | "ideas" | "tasks",
    confidence: Math.max(0, Math.min(1, suggestion.confidence)),
  };
}
