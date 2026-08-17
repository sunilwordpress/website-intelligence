import { PrismaClient } from "@prisma/client";
import { unstable_noStore as noStore } from "next/cache";
import { MetricTile } from "@website-intelligence/ui";

const prisma = new PrismaClient();

type DashboardData =
  | {
      status: "ready";
      totals: {
        sites: number;
        visitors: number;
        sessions: number;
        events: number;
        conversions: number;
      };
      eventCounts: Array<{ type: string; count: number }>;
      recentEvents: Array<{
        id: string;
        type: string;
        path: string;
        occurredAt: Date;
      }>;
    }
  | {
      status: "setup-needed";
      message: string;
    };

export default async function DashboardHome() {
  noStore();
  const data = await getDashboardData();

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <div>
          <p className="eyebrow">Live demo</p>
          <h1>Website Intelligence</h1>
        </div>
        <a className="demo-link" href="http://localhost:3002" target="_blank">
          Open demo site
        </a>
      </header>

      {data.status === "setup-needed" ? (
        <section className="notice">
          <h2>Database setup needed</h2>
          <p>{data.message}</p>
          <code>docker compose up -d postgres</code>
          <code>npm run prisma:migrate</code>
        </section>
      ) : (
        <>
          <section className="metric-grid" aria-label="Live analytics totals">
            <MetricTile label="Tracked sites" value={String(data.totals.sites)} detail="Known sites" />
            <MetricTile label="Visitors" value={String(data.totals.visitors)} detail="Anonymous visitors" />
            <MetricTile label="Sessions" value={String(data.totals.sessions)} detail="Browser sessions" />
            <MetricTile label="Events" value={String(data.totals.events)} detail="Captured interactions" />
            <MetricTile label="Conversions" value={String(data.totals.conversions)} detail="Completed goals" />
          </section>

          <section className="content-grid">
            <section className="panel">
              <h2>Event Mix</h2>
              <div className="event-list">
                {data.eventCounts.length ? (
                  data.eventCounts.map((event) => (
                    <div className="event-row" key={event.type}>
                      <span>{formatEventType(event.type)}</span>
                      <strong>{event.count}</strong>
                    </div>
                  ))
                ) : (
                  <p className="empty">No events yet. Open the demo site and click around.</p>
                )}
              </div>
            </section>

            <section className="panel">
              <h2>Recent Events</h2>
              <div className="event-list">
                {data.recentEvents.length ? (
                  data.recentEvents.map((event) => (
                    <div className="event-row" key={event.id}>
                      <span>
                        {formatEventType(event.type)}
                        <small>{event.path}</small>
                      </span>
                      <time>{event.occurredAt.toLocaleTimeString()}</time>
                    </div>
                  ))
                ) : (
                  <p className="empty">Fresh database, clean slate.</p>
                )}
              </div>
            </section>
          </section>
        </>
      )}
    </main>
  );
}

async function getDashboardData(): Promise<DashboardData> {
  try {
    const [sites, visitors, sessions, events, conversions, eventGroups, recentEvents] =
      await Promise.all([
        prisma.site.count(),
        prisma.visitor.count(),
        prisma.session.count(),
        prisma.event.count(),
        prisma.conversion.count(),
        prisma.event.groupBy({
          by: ["type"],
          _count: { type: true },
          orderBy: { _count: { type: "desc" } }
        }),
        prisma.event.findMany({
          orderBy: { occurredAt: "desc" },
          take: 8,
          select: {
            id: true,
            type: true,
            path: true,
            occurredAt: true
          }
        })
      ]);

    return {
      status: "ready",
      totals: { sites, visitors, sessions, events, conversions },
      eventCounts: eventGroups.map((event) => ({
        type: event.type,
        count: event._count.type
      })),
      recentEvents
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : "The dashboard could not reach PostgreSQL.";

    return {
      status: "setup-needed",
      message
    };
  }
}

function formatEventType(type: string) {
  return type.replaceAll("_", " ");
}
