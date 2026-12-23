import type { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import cookie from "@fastify/cookie";
import jwt from "@fastify/jwt";
import rateLimit from "@fastify/rate-limit";

import { env } from "../env.js";
import { prisma } from "../lib/prisma.js";

// Como o login funciona:
// 1. Depois de conferir a senha (ou o Google), a API cria um JWT, um
//    texto assinado que diz "este é o usuário X".
// 2. O JWT vai num cookie httpOnly: o navegador guarda e manda sozinho em
//    toda chamada, e o JavaScript da página não consegue ler. Assim, um
//    script malicioso na página não tem como roubar o login.
// 3. Nas rotas protegidas, o preHandler "autenticar" confere a assinatura
//    e se a sessão não foi derrubada (versaoDaSessao, veja schema.prisma).

export const NOME_DO_COOKIE = "filosofia_token";
const SETE_DIAS_EM_SEGUNDOS = 7 * 24 * 60 * 60;

// Diz ao TypeScript o que vai dentro do token e o que o
// request.user passa a ter depois do jwtVerify
declare module "@fastify/jwt" {
  interface FastifyJWT {
    payload: { sub: string; v: number };
    // v pode faltar em tokens criados antes dessa mudança: vale como 0
    user: { sub: string; v?: number };
  }
}

declare module "fastify" {
  interface FastifyInstance {
    autenticar: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

// Opções do cookie, usadas para criar e para apagar.
// Em desenvolvimento, front (5173) e API (3333) estão no mesmo "site"
// (localhost), então "lax" basta. Em produção eles ficam em domínios
// diferentes, e o navegador só manda o cookie com sameSite "none",
// que por regra exige HTTPS (secure).
export const opcoesDoCookie = {
  httpOnly: true,
  path: "/",
  sameSite: env.producao ? ("none" as const) : ("lax" as const),
  secure: env.producao,
};

export async function criarSessao(
  reply: FastifyReply,
  user: { id: string; versaoDaSessao: number }
) {
  const token = await reply.jwtSign(
    { sub: user.id, v: user.versaoDaSessao },
    { expiresIn: "7d" }
  );

  reply.setCookie(NOME_DO_COOKIE, token, {
    ...opcoesDoCookie,
    maxAge: SETE_DIAS_EM_SEGUNDOS,
  });
}

export function encerrarSessao(reply: FastifyReply) {
  reply.clearCookie(NOME_DO_COOKIE, opcoesDoCookie);
}

// Recebe a app principal (e não é registrada como plugin com register)
// para que o "autenticar" e os cookies valham para todas as rotas
export async function registrarAuth(app: FastifyInstance) {
  await app.register(cookie);

  await app.register(jwt, {
    secret: env.jwtSecret,
    cookie: { cookieName: NOME_DO_COOKIE, signed: false },
  });

  // Limite de tentativas: só vale nas rotas que pedirem (login e cadastro),
  // para dificultar quem tenta adivinhar senhas
  await app.register(rateLimit, { global: false });

  // Proteção contra CSRF: outro site não pode fazer o navegador da pessoa
  // mandar um POST para cá usando o cookie dela. Navegadores sempre mandam
  // o cabeçalho Origin nesses casos, então recusamos origens que não são
  // o nosso front. Leituras (GET) não mudam nada e ficam liberadas.
  app.addHook("onRequest", async (request, reply) => {
    if (["GET", "HEAD", "OPTIONS"].includes(request.method)) return;

    const origem = request.headers.origin;

    if (origem && !env.origensPermitidas.includes(origem)) {
      return reply.code(403).send({ mensagem: "Origem não permitida." });
    }
  });

  app.decorate("autenticar", async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      await request.jwtVerify();
    } catch {
      return reply.code(401).send({ mensagem: "Faça login para continuar." });
    }

    // A assinatura confere, mas o login pode ter sido derrubado depois de
    // criado (o JWT sozinho vale 7 dias). Comparamos a versão do token com
    // a do banco: se a conta sumiu ou a versão mudou, o token não vale mais.
    const user = await prisma.user.findUnique({
      where: { id: request.user.sub },
      select: { versaoDaSessao: true },
    });

    if (!user || user.versaoDaSessao !== (request.user.v ?? 0)) {
      encerrarSessao(reply);

      return reply.code(401).send({ mensagem: "Faça login para continuar." });
    }
  });
}
