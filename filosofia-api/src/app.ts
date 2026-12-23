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
    // No Render, a API fica atrás do proxy dele, que ACRESCENTA no fim do
    // cabeçalho X-Forwarded-For o IP de quem se conectou. O começo desse
    // cabeçalho vem de quem chamou e pode ser inventado.
    // Com trustProxy: true, o Fastify usava o primeiro IP da lista, que é
    // falsificável: bastava mandar um IP diferente a cada tentativa para
    // escapar do limite. Com 1, ele confia só em um proxy (o do Render) e
    // usa o último IP da lista, que ninguém de fora consegue trocar.
    // (A função diz "confio só no primeiro salto"; é o mesmo que o número 1.)
    trustProxy: env.producao ? (_endereco: string, salto: number) => salto < 1 : false,
  });

  // O React roda em outra porta, então o navegador bloquearia as chamadas.
  // Aqui liberamos só os endereços do frontend. O credentials deixa o
  // navegador mandar e receber o cookie de login.
  await app.register(cors, {
    origin: env.origensPermitidas,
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

  // Cabeçalhos de segurança em toda resposta. A API só devolve JSON, então
  // pode ser bem restrita: nada de ser carregada dentro de outra página
  // (frame), nem de o navegador "adivinhar" outro tipo de arquivo.
  app.addHook("onSend", async (_request, reply) => {
    reply.header("X-Content-Type-Options", "nosniff");
    reply.header("X-Frame-Options", "DENY");
    reply.header("Referrer-Policy", "no-referrer");
    reply.header("Content-Security-Policy", "default-src 'none'; frame-ancestors 'none'");
    reply.header("Cross-Origin-Resource-Policy", "same-site");
    if (env.producao) {
      reply.header("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
    }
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
