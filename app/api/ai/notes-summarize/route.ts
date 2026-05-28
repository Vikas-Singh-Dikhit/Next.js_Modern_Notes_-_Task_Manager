import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { NoteModel } from "@/lib/models/note";
import {
  generateNoteSummary,
  isAiAssistConfigured,
} from "@/lib/ai/note-assistant";

const SUMMARY_BATCH_SIZE = 5;

function parseCursor(value: unknown) {
  if (typeof value !== "number" || !Number.isInteger(value) || value < 0) {
    return 0;
  }

  return value;
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    if (!isAiAssistConfigured()) {
      return NextResponse.json(
        { error: "Add GROQ_API_KEY to enable AI note assistance." },
        { status: 503 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json(
        { error: "Missing MONGODB_URI environment variable." },
        { status: 503 },
      );
    }

    await connectToDatabase();

    const requestBody = (await request.json().catch(() => ({}))) as {
      cursor?: unknown;
    };
    const cursor = parseCursor(requestBody.cursor);

    const notes = await NoteModel.find({
      userId: user.id,
      status: "active",
    })
      .sort({ updatedAt: -1, createdAt: -1 })
      .skip(cursor)
      .limit(SUMMARY_BATCH_SIZE)
      .lean();

    const total = await NoteModel.countDocuments({
      userId: user.id,
      status: "active",
    });

    if (!notes.length) {
      return NextResponse.json({
        updated: 0,
        processed: 0,
        total,
        remaining: Math.max(total - cursor, 0),
        nextCursor: null,
        hasMore: false,
      });
    }

    let updatedCount = 0;

    for (const note of notes) {
      try {
        const summary = await generateNoteSummary({
          title: note.title,
          content: note.content,
        });

        const result = await NoteModel.updateOne(
          { _id: note._id },
          { summary },
        );

        if (result.modifiedCount > 0) {
          updatedCount += 1;
        }
      } catch (error) {
        console.error("Failed to summarize note", note._id.toString(), error);
      }
    }

    const nextCursor = cursor + notes.length;

    return NextResponse.json({
      updated: updatedCount,
      processed: notes.length,
      total,
      remaining: Math.max(total - nextCursor, 0),
      nextCursor: nextCursor < total ? nextCursor : null,
      hasMore: nextCursor < total,
    });
  } catch (error) {
    const message =
      error instanceof Error
        ? error.message
        : "Unable to summarize notes right now.";

    console.error("Summarize all notes failed:", error);

    return NextResponse.json({ error: message }, { status: 500 });
  }
}
