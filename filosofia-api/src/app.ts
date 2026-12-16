import Fastify, { type FastifyError } from "fastify";
import cors from "@fastify/cors";

import { env } from "./env.js";
import { registrarAuth } from "./plugins/auth.js";
import { authRoutes } from "./routes/auth.js";
import { favoriteRoutes } from "./routes/favorites.js";
import { philosophyRoutes } from "./routes/philosophies.js";

// Monta a aplicação (plugins e rotas) sem colocar ela no ar.
// Separar isso do server.ts deixa fácil testar a app depois.
export async function buildApp() {
  const app = Fastify({
    logger: true,
    // Em produção a API costuma ficar atrás de um proxy (Render, Railway...).
    // Isso faz o request.ip ser o IP real de quem chamou, e não o do proxy,
    // senão o limite de tentativas valeria para todo mundo junto.
    trustProxy: env.producao,
  });

  // O React roda em outra porta, então o navegador bloquearia as chamadas.
  // Aqui liberamos só o endereço do frontend. O credentials deixa o
  // navegador mandar e receber o cookie de login.
  await app.register(cors, {
    origin: env.frontendUrl,
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE"],
  });

  // Quando o corpo ou a URL não passam na validação (schema), o Fastify
  // responde em inglês. Aqui trocamos por uma frase no formato que o
  // front já entende: { mensagem }.
  app.setErrorHandler((erro: FastifyError, _request, reply) => {
    if (erro.validation) {
      const campo = erro.validation[0]?.instancePath ?? "";
      const mensagens: Record<string, string> = {
        "/nome": "Digite seu nome (até 80 caracteres).",
        "/email": "Digite um e-mail válido.",
        "/senha": "A senha precisa ter pelo menos 8 caracteres.",
      };

      return reply.code(400).send({ mensagem: mensagens[campo] ?? "Dados inválidos." });
    }

    // Limite de tentativas: a mensagem vem pronta de routes/auth.ts
    if (erro.statusCode === 429) {
      return reply.code(429).send({ mensagem: erro.message });
    }

    if (erro.statusCode && erro.statusCode < 500) {
      return reply.code(erro.statusCode).send({ mensagem: erro.message });
    }

    // Erro inesperado: registra no log e não mostra detalhes para quem chamou
    reply.log.error(erro);

    return reply.code(500).send({ mensagem: "Erro interno. Tente de novo daqui a pouco." });
  });

  // Cookies, JWT, limite de tentativas e o preHandler "autenticar"
  await registrarAuth(app);

  // Rota simples para saber se a API está de pé
  app.get("/health", async () => {
    return { status: "ok" };
  });

  // Cada grupo de rotas fica no seu arquivo dentro de src/routes
  await app.register(philosophyRoutes);
  await app.register(authRoutes);
  await app.register(favoriteRoutes);

  return app;
}
