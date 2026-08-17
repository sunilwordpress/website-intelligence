import fs from "node:fs/promises";
import path from "node:path";
import postgres from "postgres";

await loadEnv();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not set.");
}

const sql = postgres(withoutPrismaSchemaParam(databaseUrl), { max: 1 });
const migrationPath = path.join(
  process.cwd(),
  "prisma",
  "migrations",
  "20260816153000_phase_1_foundation",
  "migration.sql"
);

const migration = await fs.readFile(migrationPath, "utf8");

try {
  await sql.begin(async (tx) => {
    await tx.unsafe(migration);
  });
  console.log("Database schema applied.");
} catch (error) {
  if (error && typeof error === "object" && "code" in error && error.code === "42710") {
    console.log("Database schema already appears to exist.");
  } else {
    throw error;
  }
} finally {
  await sql.end();
}

async function loadEnv() {
  const envPath = path.join(process.cwd(), ".env");
  const envFile = await fs.readFile(envPath, "utf8").catch(() => "");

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

function withoutPrismaSchemaParam(databaseUrl) {
  const url = new URL(databaseUrl);
  url.searchParams.delete("schema");
  return url.toString();
}
