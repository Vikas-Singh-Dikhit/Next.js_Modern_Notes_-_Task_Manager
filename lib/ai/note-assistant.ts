import "server-only";

import { parseGroqJsonObject, requestGroqJsonObject } from "@/lib/ai/groq";

type NoteAssistInput = {
  title?: string;
  content: string;
};

export type NoteAssistSuggestion = {
  title: string;
  content: string;
  summary: string;
};

const DEFAULT_MODEL = process.env.GROQ_MODEL ?? "groq/compound-mini";

export function isAiAssistConfigured() {
  return Boolean(process.env.GROQ_API_KEY);
}

export async function generateNoteSuggestion(
  input: NoteAssistInput,
): Promise<NoteAssistSuggestion> {
  const data = await requestGroqJsonObject(
    {
      model: DEFAULT_MODEL,
      text: {
        format: {
          type: "json_object",
        },
      },
      max_output_tokens: 700,
      instructions:
        "You improve note drafts for a notes app. Return only valid JSON with keys title, content, and summary. Keep the same meaning, remove obvious grammar issues, preserve checklists and action items, keep the title under 80 characters, keep the content under 2000 characters, and keep the summary under 160 characters.",
      input: [
        {
          role: "user",
          content: [
            {
              type: "input_text",
              text: `Please respond only with valid JSON. Here is the current note draft: ${JSON.stringify(
                {
                  currentTitle: input.title ?? "",
                  draftContent: input.content,
                },
              )}`,
            },
          ],
        },
      ],
    },
    "Groq request failed while generating note suggestions.",
  );
  const suggestion = parseGroqJsonObject(
    data,
    "The AI response was empty.",
    "The AI response shape was invalid.",
  );

  if (
    typeof suggestion.title !== "string" ||
    typeof suggestion.content !== "string" ||
    typeof suggestion.summary !== "string"
  ) {
    throw new Error("The AI response shape was invalid.");
  }

  return {
    title: suggestion.title.trim().slice(0, 80),
    content: suggestion.content.trim().slice(0, 2000),
    summary: suggestion.summary.trim().slice(0, 160),
  };
}

export async function generateNoteSummary(
  input: NoteAssistInput,
): Promise<string> {
  const suggestion = await generateNoteSuggestion(input);
  return suggestion.summary;
}
