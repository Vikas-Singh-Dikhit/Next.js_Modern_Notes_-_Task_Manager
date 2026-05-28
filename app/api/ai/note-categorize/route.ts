import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import {
  generateCategorySuggestion,
  isCategorizeConfigured,
} from "@/lib/ai/note-categorizer";
import { noteAssistSchema } from "@/lib/validations/note";

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    if (!isCategorizeConfigured()) {
      return NextResponse.json(
        { error: "Add GROQ_API_KEY to enable AI note categorization." },
        { status: 503 },
      );
    }

    const body = await request.json();
    const result = noteAssistSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        {
          error:
            result.error.issues[0]?.message ??
            "Invalid categorization payload.",
        },
        { status: 400 },
      );
    }

    const suggestion = await generateCategorySuggestion(result.data);

    return NextResponse.json({ suggestion });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to generate category suggestions right now.";

    console.error("AI note categorize failed:", error);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
