"use client";

import { create } from "zustand";

interface FeedbackWidgetState {
  open: boolean;
  setOpen: (open: boolean) => void;
  openFeedback: () => void;
}

export const useFeedbackWidgetStore = create<FeedbackWidgetState>((set) => ({
  open: false,
  setOpen: (open) => set({ open }),
  openFeedback: () => set({ open: true }),
}));
