import {
  type IngestionEvent,
  ingestionBatchSchema
} from "@website-intelligence/event-schema";

export type WebsiteIntelligenceClientOptions = {
  apiUrl: string;
  siteId: string;
  sessionId?: string;
  anonymousId?: string;
};

type TrackInput = Omit<
  IngestionEvent,
  "siteId" | "anonymousId" | "sessionId" | "occurredAt" | "url" | "path" | "userAgent"
>;

export class WebsiteIntelligenceClient {
  private readonly apiUrl: string;
  private readonly siteId: string;
  private readonly anonymousId: string;
  private readonly sessionId: string;

  constructor(options: WebsiteIntelligenceClientOptions) {
    this.apiUrl = options.apiUrl;
    this.siteId = options.siteId;
    this.anonymousId = options.anonymousId ?? getOrCreateId("wi_anonymous_id");
    this.sessionId = options.sessionId ?? getOrCreateId("wi_session_id", true);
  }

  track(input: TrackInput): void {
    const event = {
      ...input,
      siteId: this.siteId,
      anonymousId: this.anonymousId,
      sessionId: this.sessionId,
      occurredAt: new Date().toISOString(),
      url: window.location.href,
      path: window.location.pathname,
      userAgent: window.navigator.userAgent
    };

    const payload = ingestionBatchSchema.parse({ events: [event] });
    const body = JSON.stringify(payload);

    if (navigator.sendBeacon) {
      navigator.sendBeacon(this.apiUrl, new Blob([body], { type: "application/json" }));
      return;
    }

    void fetch(this.apiUrl, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body,
      keepalive: true
    });
  }

  pageView(): void {
    this.track({
      type: "page_view",
      properties: withoutUndefined({
        title: document.title,
        referrer: document.referrer || undefined
      })
    });
  }

  ctaClick(label: string, target?: string): void {
    this.track({ type: "cta_click", properties: withoutUndefined({ label, target }) });
  }

  formInteraction(formId: string, action: "focus" | "blur" | "submit" | "error", fieldName?: string): void {
    this.track({
      type: "form_interaction",
      properties: withoutUndefined({ formId, action, fieldName })
    });
  }

  scrollDepth(percent: number): void {
    this.track({ type: "scroll_depth", properties: { percent } });
  }

  conversion(goalId: string, value?: number, currency?: string): void {
    this.track({ type: "conversion", properties: withoutUndefined({ goalId, value, currency }) });
  }
}

export function createWebsiteIntelligenceClient(
  options: WebsiteIntelligenceClientOptions
): WebsiteIntelligenceClient {
  return new WebsiteIntelligenceClient(options);
}

function getOrCreateId(key: string, sessionOnly = false): string {
  const storage = sessionOnly ? window.sessionStorage : window.localStorage;
  const existing = storage.getItem(key);

  if (existing) {
    return existing;
  }

  const value = crypto.randomUUID();
  storage.setItem(key, value);
  return value;
}

function withoutUndefined<T extends Record<string, unknown>>(value: T): T {
  return Object.fromEntries(
    Object.entries(value).filter(([, entryValue]) => entryValue !== undefined)
  ) as T;
}
