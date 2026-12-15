import { PrismaPg } from "@prisma/adapter-pg";

import { PrismaClient } from "../generated/prisma/client.js";
import { env } from "../env.js";

// Uma única conexão com o banco, compartilhada por toda a API.
// No Prisma 7, a conexão passa por um "adapter": aqui, o do PostgreSQL.
const adapter = new PrismaPg({ connectionString: env.databaseUrl });

export const prisma = new PrismaClient({ adapter });
