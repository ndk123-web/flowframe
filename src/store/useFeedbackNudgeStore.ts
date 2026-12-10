"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

interface FeedbackNudgeState {
  /** Total simulation runs recorded on this device. */
  simulationRuns: number;
  /** Latches true once the third run is reached so the nudge shows once. */
  thirdRunReached: boolean;
  /** User permanently dismissed the nudge notification. */
  nudgeDismissed: boolean;
  recordSimulationRun: () => void;
  dismissNudge: () => void;
  reset: () => void;
}

export const useFeedbackNudgeStore = create<FeedbackNudgeState>()(
  persist(
    (set) => ({
      simulationRuns: 0,
      thirdRunReached: false,
      nudgeDismissed: false,
      recordSimulationRun: () =>
        set((state) => {
          const simulationRuns = state.simulationRuns + 1;
          return {
            simulationRuns,
            thirdRunReached: state.thirdRunReached || simulationRuns >= 3,
          };
        }),
      dismissNudge: () => set({ nudgeDismissed: true }),
      reset: () =>
        set({
          simulationRuns: 0,
          thirdRunReached: false,
          nudgeDismissed: false,
        }),
    }),
    {
      name: "flowframe-feedback-nudge",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);
