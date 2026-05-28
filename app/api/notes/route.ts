import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { NoteModel } from "@/lib/models/note";
import { noteSchema } from "@/lib/validations/note";

function serialize(note: {
  _id: { toString(): string };
  userId: { toString(): string };
  title: string;
  content: string;
  summary?: string;
  isImportant: boolean;
  colorTag: string;
  category: string;
  status: string;
  createdAt: Date;
  updatedAt: Date;
  trashedAt?: Date | null;
}) {
  return {
    id: note._id.toString(),
    userId: note.userId.toString(),
    title: note.title,
    content: note.content,
    summary: note.summary ?? "",
    isImportant: note.isImportant,
    colorTag: note.colorTag,
    category: note.category,
    status: note.status,
    createdAt: note.createdAt.toISOString(),
    updatedAt: note.updatedAt.toISOString(),
    trashedAt: note.trashedAt ? note.trashedAt.toISOString() : null,
  };
}

export async function GET(request: Request) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    if (!isMongoConfigured()) {
      return NextResponse.json({ notes: [] });
    }

    await connectToDatabase();

    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim();
    const important = searchParams.get("important");
    const category = searchParams.get("category");
    const status = searchParams.get("status") ?? "active";

    const filters: Record<string, unknown> = {};
    filters.userId = user.id;
    filters.status = status;

    if (query) {
      filters.$or = [
        { title: { $regex: query, $options: "i" } },
        { content: { $regex: query, $options: "i" } },
      ];
    }

    if (important === "true") {
      filters.isImportant = true;
    }

    if (category) {
      filters.category = category;
    }

    const notes = await NoteModel.find(filters)
      .sort({ updatedAt: -1, createdAt: -1 })
      .lean();
    return NextResponse.json({ notes: notes.map(serialize) });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to fetch notes right now.",
      },
      { status: 500 },
    );
  }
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

    if (!isMongoConfigured()) {
      return NextResponse.json(
        { error: "Missing MONGODB_URI environment variable." },
        { status: 500 },
      );
    }

    await connectToDatabase();

    const body = await request.json();
    const result = noteSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message ?? "Invalid note payload." },
        { status: 400 },
      );
    }

    const note = await NoteModel.create({
      ...result.data,
      userId: user.id,
      status: "active",
      trashedAt: null,
    });
    return NextResponse.json({ note: serialize(note) }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to create note right now.",
      },
      { status: 500 },
    );
  }
}
