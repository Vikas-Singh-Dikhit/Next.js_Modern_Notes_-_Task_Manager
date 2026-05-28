export const COLOR_TAGS = [
  {
    value: "sunrise",
    label: "Sunrise",
    cardClass:
      "bg-[linear-gradient(180deg,#fff3d6_0%,#ffe4a8_100%)] border-amber-200/80",
    dotClass: "bg-amber-400",
  },
  {
    value: "coral",
    label: "Coral",
    cardClass:
      "bg-[linear-gradient(180deg,#ffe1da_0%,#ffc3b0_100%)] border-rose-200/80",
    dotClass: "bg-rose-400",
  },
  {
    value: "mint",
    label: "Mint",
    cardClass:
      "bg-[linear-gradient(180deg,#e6fbef_0%,#c8f2da_100%)] border-emerald-200/80",
    dotClass: "bg-emerald-400",
  },
  {
    value: "sky",
    label: "Sky",
    cardClass:
      "bg-[linear-gradient(180deg,#dff4ff_0%,#c4e8ff_100%)] border-sky-200/80",
    dotClass: "bg-sky-400",
  },
  {
    value: "violet",
    label: "Violet",
    cardClass:
      "bg-[linear-gradient(180deg,#efe4ff_0%,#dcc8ff_100%)] border-violet-200/80",
    dotClass: "bg-violet-400",
  },
] as const;

export type ColorTag = (typeof COLOR_TAGS)[number]["value"];

export const DEFAULT_COLOR_TAG: ColorTag = "sunrise";

export const NOTE_CATEGORIES = [
  { value: "work", label: "Work" },
  { value: "personal", label: "Personal" },
  { value: "ideas", label: "Ideas" },
  { value: "tasks", label: "Tasks" },
] as const;

export type NoteCategory = (typeof NOTE_CATEGORIES)[number]["value"];

export const DEFAULT_CATEGORY: NoteCategory = "work";

export const NOTE_STATUSES = ["active", "archived", "trashed"] as const;

export type NoteStatus = (typeof NOTE_STATUSES)[number];
