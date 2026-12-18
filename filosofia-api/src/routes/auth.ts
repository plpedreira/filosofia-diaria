import type { FastifyInstance } from "fastify";

import { env } from "../env.js";
import { prisma } from "../lib/prisma.js";
import { conferirSenha, gerarHash } from "../lib/senha.js";
import { criarSessao, encerrarSessao } from "../plugins/auth.js";
import { verificarTokenGoogle } from "../services/google.js";

// O que a API devolve sobre o usuário. Nunca inclui o hash da senha.
function usuarioPublico(user: { id: string; nome: string; email: string }) {
  return { id: user.id, nome: user.nome, email: user.email };
}

// No máximo 10 tentativas por minuto, por IP, nas rotas de entrar
const limiteDeTentativas = {
  rateLimit: {
    max: 10,
    timeWindow: "1 minute",
    errorResponseBuilder: () => ({
      statusCode: 429,
      message: "Muitas tentativas. Espere um minuto e tente de novo.",
    }),
  },
};

type CorpoCadastro = { nome: string; email: string; senha: string };
type CorpoLogin = { email: string; senha: string };
type CorpoGoogle = { credential: string };

export async function authRoutes(app: FastifyInstance) {
  // Criar conta com e-mail e senha
  app.post<{ Body: CorpoCadastro }>(
    "/auth/register",
    {
      config: limiteDeTentativas,
      schema: {
        body: {
          type: "object",
          required: ["nome", "email", "senha"],
          additionalProperties: false,
          properties: {
            nome: { type: "string", minLength: 1, maxLength: 80 },
            email: { type: "string", format: "email", maxLength: 200 },
            // 8 no mínimo por segurança; o máximo evita textos gigantes
            senha: { type: "string", minLength: 8, maxLength: 200 },
          },
        },
      },
    },
    async (request, reply) => {
      const nome = request.body.nome.trim();
      const email = request.body.email.trim().toLowerCase();

      if (!nome) {
        return reply.code(400).send({ mensagem: "Digite seu nome." });
      }

      const existente = await prisma.user.findUnique({ where: { email } });

      if (existente) {
        const mensagem = existente.senhaHash
          ? "Já existe uma conta com esse e-mail. Tente entrar."
          : "Esse e-mail já tem conta pelo Google. Use o botão do Google para entrar.";

        return reply.code(409).send({ mensagem });
      }

      const user = await prisma.user.create({
        data: { nome, email, senhaHash: await gerarHash(request.body.senha) },
      });

      await criarSessao(reply, user);

      return reply.code(201).send(usuarioPublico(user));
    }
  );

  // Entrar com e-mail e senha
  app.post<{ Body: CorpoLogin }>(
    "/auth/login",
    {
      config: limiteDeTentativas,
      schema: {
        body: {
          type: "object",
          required: ["email", "senha"],
          additionalProperties: false,
          properties: {
            email: { type: "string", maxLength: 200 },
            senha: { type: "string", maxLength: 200 },
          },
        },
      },
    },
    async (request, reply) => {
      const email = request.body.email.trim().toLowerCase();
      const user = await prisma.user.findUnique({ where: { email } });

      if (user && !user.senhaHash) {
        return reply.code(401).send({
          mensagem: "Essa conta usa o login com Google. Use o botão do Google para entrar.",
        });
      }

      // A mesma mensagem para e-mail inexistente e senha errada,
      // para não confirmar quais e-mails têm conta
      if (!user?.senhaHash || !(await conferirSenha(request.body.senha, user.senhaHash))) {
        return reply.code(401).send({ mensagem: "E-mail ou senha incorretos." });
      }

      await criarSessao(reply, user);

      return usuarioPublico(user);
    }
  );

  // Entrar (ou criar conta) com o Google
  app.post<{ Body: CorpoGoogle }>(
    "/auth/google",
    {
      config: limiteDeTentativas,
      schema: {
        body: {
          type: "object",
          required: ["credential"],
          additionalProperties: false,
          properties: {
            credential: { type: "string", minLength: 1, maxLength: 4096 },
          },
        },
      },
    },
    async (request, reply) => {
      if (!env.googleClientId) {
        return reply.code(503).send({ mensagem: "O login com Google não está configurado." });
      }

      const conta = await verificarTokenGoogle(request.body.credential);

      if (!conta) {
        return reply.code(401).send({ mensagem: "Não foi possível confirmar seu login com o Google." });
      }

      // 1. Já entrou com esse Google antes
      let user = await prisma.user.findUnique({ where: { googleId: conta.googleId } });

      if (!user) {
        const mesmoEmail = await prisma.user.findUnique({ where: { email: conta.email } });

        user = mesmoEmail
          ? // 2. Já existe conta com esse e-mail. O Google confirmou que o e-mail
            //    é de quem está entrando agora, mas a senha cadastrada antes não
            //    prova nada: o cadastro não confirma o e-mail, então qualquer um
            //    poderia ter criado a conta com o e-mail de outra pessoa.
            //    Por isso, ao ligar o Google: apagamos a senha antiga e subimos a
            //    versão da sessão, o que derruba os logins abertos. Quem criou a
            //    conta com o e-mail alheio perde o acesso, e o dono fica com ela.
            await prisma.user.update({
              where: { id: mesmoEmail.id },
              data: {
                googleId: conta.googleId,
                senhaHash: null,
                versaoDaSessao: { increment: 1 },
              },
            })
          : // 3. Primeira vez: cria a conta, sem senha
            await prisma.user.create({
              data: { nome: conta.nome, email: conta.email, googleId: conta.googleId },
            });
      }

      await criarSessao(reply, user);

      return usuarioPublico(user);
    }
  );

  // Sair: apaga o cookie
  app.post("/auth/logout", async (_request, reply) => {
    encerrarSessao(reply);

    return reply.code(204).send();
  });

  // Quem está logado? O front chama ao abrir a página
  app.get("/auth/me", { preHandler: app.autenticar }, async (request, reply) => {
    const user = await prisma.user.findUnique({ where: { id: request.user.sub } });

    // Token válido, mas a conta não existe mais
    if (!user) {
      encerrarSessao(reply);

      return reply.code(401).send({ mensagem: "Faça login para continuar." });
    }

    return usuarioPublico(user);
  });
}
