import Fastify from "fastify";
import cors from "@fastify/cors";

import { env } from "./env.js";
import { philosophyRoutes } from "./routes/philosophies.js";

// Monta a aplicação (plugins e rotas) sem colocar ela no ar.
// Separar isso do server.ts deixa fácil testar a app depois.
export async function buildApp() {
  const app = Fastify({ logger: true });

  // O React roda em outra porta, então o navegador bloquearia as chamadas.
  // Aqui liberamos só o endereço do frontend.
  await app.register(cors, { origin: env.frontendUrl });

  // Rota simples para saber se a API está de pé
  app.get("/health", async () => {
    return { status: "ok" };
  });

  // Cada grupo de rotas fica no seu arquivo dentro de src/routes
  await app.register(philosophyRoutes);

  return app;
}
