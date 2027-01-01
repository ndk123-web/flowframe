import { describe, expect, it } from "vitest";
import createSimpleCacheScenario from "@/scenarios/simple-cache";

describe("Cache-Aside scenario", () => {
  it("backfills Redis after a miss when PostgreSQL has the requested key", () => {
    const result = createSimpleCacheScenario({
      hideResponse: false,
      parallelResponse: false,
    });

    const backfillFrame = result.frames.find(
      (frame) => frame.action === "SERVER_BACKFILL_REDIS_CACHE",
    );
    const postgresHitIndex = result.frames.findIndex(
      (frame) =>
        frame.action === "POSTGRES_QUERY_HIT" && frame.lookupKey === "doe",
    );
    const backfillIndex = result.frames.findIndex(
      (frame) => frame.action === "SERVER_BACKFILL_REDIS_CACHE",
    );
    const responseIndex = result.frames.findIndex(
      (frame) =>
        frame.action === "SERVER_SEND_RESPONSE" && frame.lookupKey === "doe",
    );

    expect(backfillFrame).toMatchObject({
      from: "server-1",
      to: "redis1",
      lookupKey: "doe",
    });
    expect(postgresHitIndex).toBeLessThan(backfillIndex);
    expect(backfillIndex).toBeLessThan(responseIndex);
    expect(result.debug?.redisStore?.doe).toBe("db data for doe");
  });
});
