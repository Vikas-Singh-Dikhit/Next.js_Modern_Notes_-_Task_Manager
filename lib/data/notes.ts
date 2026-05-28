import "server-only";

import mongoose from "mongoose";

import { connectToDatabase, isMongoConfigured } from "@/lib/db";
import { NoteModel } from "@/lib/models/note";
import type { NoteCategory, NoteStatus } from "@/lib/constants";

export type NoteRecord = {
  id: string;
  userId: string;
  title: string;
  content: string;
  summary: string;
  isImportant: boolean;
  colorTag: string;
  category: NoteCategory;
  status: NoteStatus;
  createdAt: string;
  updatedAt: string;
  trashedAt: string | null;
};

function serializeNote(note: {
  _id: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  title: string;
  content: string;
  summary?: string;
  isImportant: boolean;
  colorTag: string;
  category: NoteCategory;
  status: NoteStatus;
  createdAt: Date;
  updatedAt: Date;
  trashedAt?: Date | null;
}): NoteRecord {
  return {
    id: note._id.toString(),
    userId: note.userId.toString(),
    title: note.title,
    content: note.content,
    isImportant: note.isImportant,
    colorTag: note.colorTag,
    category: note.category,
    status: note.status,
    createdAt: note.createdAt.toISOString(),
    summary: note.summary ?? "",
    updatedAt: note.updatedAt.toISOString(),
    trashedAt: note.trashedAt ? note.trashedAt.toISOString() : null,
  };
}

export async function getAllNotes(
  userId: string,
  options?: { status?: NoteStatus },
) {
  if (!isMongoConfigured()) {
    return [];
  }

  await connectToDatabase();
  const notes = await NoteModel.find({
    userId,
    status: options?.status ?? "active",
  })
    .sort({ updatedAt: -1, createdAt: -1 })
    .lean();
  return notes.map(serializeNote);
}

export async function getNoteById(id: string, userId: string) {
  if (!isMongoConfigured()) {
    return null;
  }

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return null;
  }

  await connectToDatabase();
  const note = await NoteModel.findOne({ _id: id, userId }).lean();
  return note ? serializeNote(note) : null;
}
