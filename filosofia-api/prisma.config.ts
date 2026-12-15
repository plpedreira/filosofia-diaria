import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

// A CLI do Prisma não lê o .env sozinha. O Node já sabe fazer isso,
// então não precisamos da lib dotenv.
if (existsSync(".env")) {
  process.loadEnvFile(".env");
}

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
    seed: "tsx prisma/seed.ts",
  },
  datasource: {
    url: process.env.DATABASE_URL ?? "",
  },
});
