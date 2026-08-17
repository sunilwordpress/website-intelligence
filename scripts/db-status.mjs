import fs from "node:fs/promises";
import postgres from "postgres";

await loadEnv();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set.");
}

const url = new URL(databaseUrl);
url.searchParams.delete("schema");

const sql = postgres(url.toString(), { max: 1 });

try {
  const [events, sessions, visitors, conversions] = await Promise.all([
    sql.unsafe('select count(*)::int as count from "Event"'),
    sql.unsafe('select count(*)::int as count from "Session"'),
    sql.unsafe('select count(*)::int as count from "Visitor"'),
    sql.unsafe('select count(*)::int as count from "Conversion"')
  ]);

  console.log({
    events: events[0].count,
    sessions: sessions[0].count,
    visitors: visitors[0].count,
    conversions: conversions[0].count
  });
} finally {
  await sql.end();
}

async function loadEnv() {
  const envFile = await fs.readFile(".env", "utf8").catch(() => "");

  for (const line of envFile.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex);
    const value = trimmed.slice(separatorIndex + 1).replace(/^"|"$/g, "");

    process.env[key] ??= value;
  }
}
