import { describe, expect, it } from "vitest";
import { ingestionBatchSchema } from "@website-intelligence/event-schema";

describe("ingestionBatchSchema", () => {
  it("accepts a valid page view event", () => {
    const result = ingestionBatchSchema.safeParse({
      events: [
        {
          siteId: "demo-site",
          anonymousId: "visitor-1",
          sessionId: "session-1",
          type: "page_view",
          occurredAt: new Date().toISOString(),
          url: "https://example.com/",
          path: "/",
          properties: {
            title: "Example"
          }
        }
      ]
    });

    expect(result.success).toBe(true);
  });

  it("rejects an invalid scroll depth", () => {
    const result = ingestionBatchSchema.safeParse({
      events: [
        {
          siteId: "demo-site",
          anonymousId: "visitor-1",
          sessionId: "session-1",
          type: "scroll_depth",
          occurredAt: new Date().toISOString(),
          url: "https://example.com/",
          path: "/",
          properties: {
            percent: 120
          }
        }
      ]
    });

    expect(result.success).toBe(false);
  });
});
