import { z } from "zod";

export const eventTypeSchema = z.enum([
  "page_view",
  "form_interaction",
  "cta_click",
  "scroll_depth",
  "web_vital",
  "conversion"
]);

const basePropertiesSchema = z.record(z.unknown()).default({});

export const pageViewPropertiesSchema = z.object({
  title: z.string().optional(),
  referrer: z.string().url().optional()
});

export const formInteractionPropertiesSchema = z.object({
  formId: z.string().min(1),
  fieldName: z.string().min(1).optional(),
  action: z.enum(["focus", "blur", "submit", "error"])
});

export const ctaClickPropertiesSchema = z.object({
  label: z.string().min(1),
  target: z.string().optional()
});

export const scrollDepthPropertiesSchema = z.object({
  percent: z.number().int().min(0).max(100)
});

export const webVitalPropertiesSchema = z.object({
  name: z.enum(["CLS", "FCP", "FID", "INP", "LCP", "TTFB"]),
  value: z.number().nonnegative(),
  rating: z.enum(["good", "needs-improvement", "poor"]).optional()
});

export const conversionPropertiesSchema = z.object({
  goalId: z.string().min(1),
  value: z.number().nonnegative().optional(),
  currency: z.string().length(3).optional()
});

export const analyticsEventSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("page_view"),
    properties: pageViewPropertiesSchema.default({})
  }),
  z.object({
    type: z.literal("form_interaction"),
    properties: formInteractionPropertiesSchema
  }),
  z.object({
    type: z.literal("cta_click"),
    properties: ctaClickPropertiesSchema
  }),
  z.object({
    type: z.literal("scroll_depth"),
    properties: scrollDepthPropertiesSchema
  }),
  z.object({
    type: z.literal("web_vital"),
    properties: webVitalPropertiesSchema
  }),
  z.object({
    type: z.literal("conversion"),
    properties: conversionPropertiesSchema
  })
]);

export const ingestionEventSchema = z
  .object({
    siteId: z.string().min(1),
    anonymousId: z.string().min(1),
    sessionId: z.string().min(1),
    occurredAt: z.string().datetime(),
    url: z.string().url(),
    path: z.string().min(1),
    userAgent: z.string().optional(),
    properties: basePropertiesSchema
  })
  .and(analyticsEventSchema);

export const ingestionBatchSchema = z.object({
  events: z.array(ingestionEventSchema).min(1).max(100)
});

export type EventType = z.infer<typeof eventTypeSchema>;
export type AnalyticsEvent = z.infer<typeof analyticsEventSchema>;
export type IngestionEvent = z.infer<typeof ingestionEventSchema>;
export type IngestionBatch = z.infer<typeof ingestionBatchSchema>;
