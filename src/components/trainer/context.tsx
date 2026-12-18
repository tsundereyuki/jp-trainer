"use client";

import { createContext, useContext, type Dispatch, type SetStateAction } from "react";
import type { Lesson, Level } from "@/lib/content";
import type { Progress } from "@/lib/progress";

export type SyncPhase =
  | "guest"
  | "saving"
  | "saved"
  | "conflict"
  | "error"
  | (string & {});

export interface TrainerState {
  section: string;
  progress: Progress;
  setProgress: Dispatch<SetStateAction<Progress>>;
  userId: string | null;
  level: Level;
  levelLessons: Lesson[];
  due: Lesson[];
  learned: number;
  nextLesson: Lesson;
  todayCount: number;
  query: string;
  setQuery: (query: string) => void;
  speaking: boolean;
  syncPhase: SyncPhase;
  furigana: boolean;
  setFurigana: (enabled: boolean) => void;
  changeLevel: (level: Level) => void;
  save: (id: string) => void;
  complete: (lesson: Lesson) => void;
  review: (id: string, remembered: boolean) => void;
  speak: (text: string) => void;
  openLesson: (lesson: Lesson) => void;
  notify: (message: string, kind?: "success" | "error" | "info") => void;
  navigate: (path: string) => void;
  retrySync: () => void;
  loadAccountCopy: () => void;
  importGuest: () => void;
  installApp: () => Promise<void>;
  importProgress: (file: File) => Promise<void>;
}

export const TrainerContext = createContext<TrainerState | null>(null);

export function useTrainer() {
  const value = useContext(TrainerContext);
  if (!value) throw new Error("useTrainer must be used inside <Trainer>");
  return value;
}

export function download(name: string, data: unknown) {
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(data, null, 2)], { type: "application/json" }),
  );
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}
