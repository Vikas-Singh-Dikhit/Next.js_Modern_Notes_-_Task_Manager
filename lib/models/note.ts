import { DEFAULT_CATEGORY, DEFAULT_COLOR_TAG } from "@/lib/constants";
import mongoose, { Schema, type InferSchemaType, type Model } from "mongoose";

const noteSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    content: {
      type: String,
      required: true,
      trim: true,
      maxlength: 2000,
    },
    summary: {
      type: String,
      trim: true,
      maxlength: 160,
      default: "",
    },
    isImportant: {
      type: Boolean,
      default: false,
    },
    colorTag: {
      type: String,
      enum: ["sunrise", "coral", "mint", "sky", "violet"],
      default: DEFAULT_COLOR_TAG,
    },
    category: {
      type: String,
      enum: ["work", "personal", "ideas", "tasks"],
      default: DEFAULT_CATEGORY,
    },
    status: {
      type: String,
      enum: ["active", "archived", "trashed"],
      default: "active",
      index: true,
    },
    trashedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export type NoteDocument = InferSchemaType<typeof noteSchema> & {
  _id: mongoose.Types.ObjectId;
};

export const NoteModel: Model<NoteDocument> =
  mongoose.models.Note || mongoose.model<NoteDocument>("Note", noteSchema);
