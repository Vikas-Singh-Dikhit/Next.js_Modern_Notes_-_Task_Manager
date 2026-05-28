import mongoose from "mongoose";
import { NextResponse } from "next/server";

import { getCurrentUser } from "@/lib/auth";
import { connectToDatabase } from "@/lib/db";
import { NoteModel } from "@/lib/models/note";
import { noteStatusSchema, noteUpdateSchema } from "@/lib/validations/note";

function notFoundResponse() {
  return NextResponse.json({ error: "Note not found." }, { status: 404 });
}

function isValidId(id: string) {
  return mongoose.Types.ObjectId.isValid(id);
}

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

export async function GET(
  _request: Request,
  context: RouteContext<"/api/notes/[id]">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!isValidId(id)) {
      return notFoundResponse();
    }

    await connectToDatabase();
    const note = await NoteModel.findOne({ _id: id, userId: user.id }).lean();

    if (!note) {
      return notFoundResponse();
    }

    return NextResponse.json({ note: serialize(note) });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to fetch note right now.",
      },
      { status: 500 },
    );
  }
}

export async function PUT(
  request: Request,
  context: RouteContext<"/api/notes/[id]">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!isValidId(id)) {
      return notFoundResponse();
    }

    await connectToDatabase();
    const body = await request.json();
    const result = noteUpdateSchema.safeParse(body);

    if (!result.success) {
      return NextResponse.json(
        { error: result.error.issues[0]?.message ?? "Invalid note payload." },
        { status: 400 },
      );
    }

    const note = await NoteModel.findOneAndUpdate(
      { _id: id, userId: user.id },
      result.data,
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!note) {
      return notFoundResponse();
    }

    return NextResponse.json({ note: serialize(note) });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to update note right now.",
      },
      { status: 500 },
    );
  }
}

export async function PATCH(
  request: Request,
  context: RouteContext<"/api/notes/[id]">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!isValidId(id)) {
      return notFoundResponse();
    }

    await connectToDatabase();
    const body = await request.json();
    const statusResult = noteStatusSchema.safeParse(body);

    if (statusResult.success) {
      const note = await NoteModel.findOneAndUpdate(
        { _id: id, userId: user.id },
        {
          status: statusResult.data.status,
          trashedAt: statusResult.data.status === "trashed" ? new Date() : null,
        },
        { new: true, runValidators: true },
      ).lean();

      if (!note) {
        return notFoundResponse();
      }

      return NextResponse.json({ note: serialize(note) });
    }

    const updateResult = noteUpdateSchema.safeParse(body);

    if (!updateResult.success) {
      return NextResponse.json(
        {
          error:
            updateResult.error.issues[0]?.message ?? "Invalid note payload.",
        },
        { status: 400 },
      );
    }

    const note = await NoteModel.findOneAndUpdate(
      { _id: id, userId: user.id },
      updateResult.data,
      {
        new: true,
        runValidators: true,
      },
    ).lean();

    if (!note) {
      return notFoundResponse();
    }

    return NextResponse.json({ note: serialize(note) });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to update note right now.",
      },
      { status: 500 },
    );
  }
}

export async function DELETE(
  _request: Request,
  context: RouteContext<"/api/notes/[id]">,
) {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    const { id } = await context.params;

    if (!isValidId(id)) {
      return notFoundResponse();
    }

    await connectToDatabase();
    const note = await NoteModel.findOneAndDelete({
      _id: id,
      userId: user.id,
      status: "trashed",
    }).lean();

    if (!note) {
      return notFoundResponse();
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Unable to delete note right now.",
      },
      { status: 500 },
    );
  }
}
