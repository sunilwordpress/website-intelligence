import { NextResponse } from "next/server";
import { Prisma, PrismaClient } from "@prisma/client";
import {
  type IngestionEvent,
  ingestionBatchSchema
} from "@website-intelligence/event-schema";

const prisma = new PrismaClient();
const corsHeaders = {
  "access-control-allow-origin": "http://localhost:3002",
  "access-control-allow-methods": "POST, OPTIONS",
  "access-control-allow-headers": "content-type"
};

export function OPTIONS() {
  return new Response(null, {
    status: 204,
    headers: corsHeaders
  });
}

export async function POST(request: Request) {
  const json = await request.json().catch(() => null);
  const parsed = ingestionBatchSchema.safeParse(json);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid event payload", issues: parsed.error.flatten() },
      { status: 400, headers: corsHeaders }
    );
  }

  await prisma.$transaction(async (tx) => {
    for (const event of parsed.data.events) {
      await persistEvent(tx, event);
    }
  });

  return NextResponse.json(
    { accepted: parsed.data.events.length },
    { status: 202, headers: corsHeaders }
  );
}

async function persistEvent(tx: Prisma.TransactionClient, event: IngestionEvent) {
  const hostname = new URL(event.url).hostname;

  await tx.site.upsert({
    where: { id: event.siteId },
    update: {},
    create: { id: event.siteId, name: hostname, domain: hostname }
  });

  const visitor = await tx.visitor.upsert({
    where: { anonymousId: event.anonymousId },
    update: {},
    create: { anonymousId: event.anonymousId }
  });

  await tx.session.upsert({
    where: { id: event.sessionId },
    update: {},
    create: {
      id: event.sessionId,
      siteId: event.siteId,
      visitorId: visitor.id,
      ...(event.userAgent ? { userAgent: event.userAgent } : {}),
      ...(event.type === "page_view" && event.properties.referrer
        ? { referrer: event.properties.referrer }
        : {})
    }
  });

  const page = await pageFor(tx, event);

  const storedEvent = await tx.event.create({
    data: {
      siteId: event.siteId,
      visitorId: visitor.id,
      sessionId: event.sessionId,
      ...(page ? { pageId: page.id } : {}),
      type: event.type,
      occurredAt: event.occurredAt,
      url: event.url,
      path: event.path,
      properties: event.properties as Prisma.InputJsonValue
    }
  });

  if (event.type === "web_vital") {
    await tx.webVital.create({
      data: {
        eventId: storedEvent.id,
        name: event.properties.name,
        value: event.properties.value,
        ...(event.properties.rating ? { rating: event.properties.rating } : {})
      }
    });
  }

  if (event.type === "conversion") {
    await tx.conversion.create({
      data: {
        eventId: storedEvent.id,
        goalId: event.properties.goalId,
        ...(event.properties.value !== undefined ? { value: event.properties.value } : {}),
        ...(event.properties.currency ? { currency: event.properties.currency } : {})
      }
    });
  }
}

async function pageFor(tx: Prisma.TransactionClient, event: IngestionEvent) {
  if (event.type !== "page_view") {
    return null;
  }

  return tx.page.upsert({
    where: { siteId_path: { siteId: event.siteId, path: event.path } },
    update: {
      ...(event.properties.title ? { title: event.properties.title } : {})
    },
    create: {
      siteId: event.siteId,
      path: event.path,
      ...(event.properties.title ? { title: event.properties.title } : {})
    }
  });
}
