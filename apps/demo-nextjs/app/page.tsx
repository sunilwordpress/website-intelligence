"use client";

import { useEffect, useRef } from "react";
import {
  type WebsiteIntelligenceClient,
  createWebsiteIntelligenceClient
} from "@website-intelligence/sdk";

export default function DemoHome() {
  const clientRef = useRef<WebsiteIntelligenceClient | null>(null);

  useEffect(() => {
    const client = createWebsiteIntelligenceClient({
      apiUrl:
        process.env.NEXT_PUBLIC_WEBSITE_INTELLIGENCE_API_URL ??
        "http://localhost:3001/api/events",
      siteId: process.env.NEXT_PUBLIC_WEBSITE_INTELLIGENCE_SITE_ID ?? "demo-site"
    });
    clientRef.current = client;
    client.pageView();
  }, []);

  return (
    <main className="demo-page">
      <section className="intro">
        <p className="eyebrow">Demo website</p>
        <h1>Measure a real visitor journey from day one.</h1>
        <p>
          This demo sends page view, CTA, form, scroll, and conversion events through the
          browser SDK into the Phase 1 ingestion API.
        </p>
        <button
          type="button"
          onClick={() => clientRef.current?.ctaClick("Request audit", "/request-audit")}
        >
          Request audit
        </button>
      </section>

      <form
        className="demo-form"
        onSubmit={(event) => {
          event.preventDefault();
          clientRef.current?.formInteraction("lead-form", "submit");
          clientRef.current?.conversion("lead_form_submit");
        }}
      >
        <label>
          Work email
          <input
            name="email"
            type="email"
            onFocus={() => clientRef.current?.formInteraction("lead-form", "focus", "email")}
          />
        </label>
        <button type="submit">Submit</button>
      </form>
    </main>
  );
}
