import { createHash, randomBytes } from "node:crypto";
import type { FastifyInstance } from "fastify";

import { env } from "../env.js";
import { prisma } from "../lib/prisma.js";
import { conferirSenha, gerarHash } from "../lib/senha.js";
import { criarSessao, encerrarSessao } from "../plugins/auth.js";
import { criarLimite } from "../lib/limite-por-chave.js";
import { enviarEmail } from "../services/email.js";
import { verificarTokenGoogle } from "../services/google.js";

// O que a API devolve sobre o usuário. Nunca inclui o hash da senha.
function usuarioPublico(user: { id: string; nome: string; email: string }) {
  return { id: user.id, nome: user.nome, email: user.email };
}

// Limite por IP nas rotas de entrar. É um pouco folgado porque, vindo pela
// Vercel, várias pessoas podem chegar com o mesmo IP (o da Vercel). A
// proteção forte de cada conta é o limite por e-mail, logo abaixo.
function limitePorIp(max: number, aviso: string) {
  return {
    rateLimit: {
      max,
      timeWindow: "1 minute",
      errorResponseBuilder: () => ({ statusCode: 429, message: aviso }),
    },
  };
}

const MUITAS_TENTATIVAS = "Muitas tentativas. Espere um minuto e tente de novo.";
const limiteDeTentativas = limitePorIp(20, MUITAS_TENTATIVAS);

// Até 10 tentativas de senha por conta a cada 15 minutos, de qualquer lugar
const loginPorEmailEstourou = criarLimite(10, 15 * 60 * 1000);
// Até 3 e-mails de "esqueci a senha" por endereço a cada hora, para ninguém
// usar o site para encher a caixa de entrada de outra pessoa
const pedidoPorEmailEstourou = criarLimite(3, 60 * 60 * 1000);

// O link de nova senha vale por 30 minutos
const VALIDADE_DO_LINK_EM_MS = 30 * 60 * 1000;

// Guardamos só o hash do código do link. sha256 basta aqui (diferente da
// senha) porque o código é aleatório e longo: não dá para adivinhar
function hashDoCodigo(codigo: string) {
  return createHash("sha256").update(codigo).digest("hex");
}

type CorpoCadastro = { nome: string; email: string; senha: string };
type CorpoLogin = { email: string; senha: string };
type CorpoGoogle = { credential: string };
type CorpoEsqueci = { email: string };
type CorpoNovaSenha = { token: string; senha: string };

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

      // A mesma frase para conta com senha ou com Google, sem dar detalhes
      if (existente) {
        return reply.code(409).send({
          mensagem:
            "Não foi possível criar a conta com esse e-mail. Se ele é seu, tente entrar ou use \"Esqueci a senha\".",
        });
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

      if (loginPorEmailEstourou(email)) {
        return reply.code(429).send({
          mensagem: "Muitas tentativas nessa conta. Espere 15 minutos ou use \"Esqueci a senha\".",
        });
      }

      const user = await prisma.user.findUnique({ where: { email } });

      // A mesma mensagem para e-mail inexistente, conta só com Google e senha
      // errada, para não confirmar quais e-mails têm conta
      if (!user?.senhaHash || !(await conferirSenha(request.body.senha, user.senhaHash))) {
        return reply.code(401).send({
          mensagem: "E-mail ou senha incorretos. Se você criou a conta com o Google, use o botão do Google.",
        });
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

  // Esqueci a senha: manda um link para o e-mail, se ele tiver conta.
  // A resposta é sempre a mesma, exista a conta ou não, e o e-mail é
  // enviado depois de responder, para a demora também não dar pistas.
  app.post<{ Body: CorpoEsqueci }>(
    "/auth/forgot-password",
    {
      config: limitePorIp(5, MUITAS_TENTATIVAS),
      schema: {
        body: {
          type: "object",
          required: ["email"],
          additionalProperties: false,
          properties: {
            email: { type: "string", format: "email", maxLength: 200 },
          },
        },
      },
    },
    async (request, reply) => {
      const email = request.body.email.trim().toLowerCase();
      const resposta = {
        mensagem:
          "Se existir uma conta com esse e-mail, enviamos um link para criar uma nova senha. Confira a caixa de entrada e o spam.",
      };

      if (pedidoPorEmailEstourou(email)) {
        return resposta;
      }

      const log = request.log;

      // Sem await: a resposta sai já, e o resto roda em seguida
      void (async () => {
        const user = await prisma.user.findUnique({ where: { email } });

        if (!user) return;

        // 32 bytes aleatórios: impossível de adivinhar
        const codigo = randomBytes(32).toString("base64url");

        // Um link novo cancela os anteriores
        await prisma.passwordReset.deleteMany({ where: { userId: user.id } });
        await prisma.passwordReset.create({
          data: {
            userId: user.id,
            tokenHash: hashDoCodigo(codigo),
            expiraEm: new Date(Date.now() + VALIDADE_DO_LINK_EM_MS),
          },
        });

        // O código vai depois do "#": essa parte do endereço nunca é mandada
        // para servidores (nem para outros sites, no Referer)
        const link = `${env.frontendUrl}/redefinir-senha#token=${codigo}`;
        const primeiroNome = user.nome.split(" ")[0] ?? "";

        await enviarEmail(
          {
            para: user.email,
            nome: user.nome,
            assunto: "Crie uma nova senha no Filosofia Diária",
            texto: `Olá, ${primeiroNome}!\n\nRecebemos um pedido para criar uma nova senha na sua conta do Filosofia Diária. Para continuar, abra o link abaixo (ele vale por 30 minutos e só funciona uma vez):\n\n${link}\n\nSe não foi você, ignore este e-mail: sua senha continua a mesma.`,
            html: `<p>Olá, ${escaparHtml(primeiroNome)}!</p>
<p>Recebemos um pedido para criar uma nova senha na sua conta do <strong>Filosofia Diária</strong>.</p>
<p><a href="${link}">Criar nova senha</a></p>
<p>O link vale por 30 minutos e só funciona uma vez.</p>
<p>Se não foi você, ignore este e-mail: sua senha continua a mesma.</p>`,
          },
          log
        );
      })().catch((erro: unknown) => {
        log.error(erro, "Falha ao enviar o e-mail de nova senha");
      });

      return resposta;
    }
  );

  // Nova senha: recebe o código do link e a senha nova
  app.post<{ Body: CorpoNovaSenha }>(
    "/auth/reset-password",
    {
      config: limiteDeTentativas,
      schema: {
        body: {
          type: "object",
          required: ["token", "senha"],
          additionalProperties: false,
          properties: {
            token: { type: "string", minLength: 1, maxLength: 200 },
            senha: { type: "string", minLength: 8, maxLength: 200 },
          },
        },
      },
    },
    async (request, reply) => {
      const linkInvalido = {
        mensagem: "Esse link não vale mais (já foi usado ou passou de 30 minutos). Peça um novo.",
      };

      // Apaga e devolve numa operação só: se o mesmo link for usado duas
      // vezes ao mesmo tempo, só uma das chamadas encontra o pedido
      const pedido = await prisma.passwordReset
        .delete({ where: { tokenHash: hashDoCodigo(request.body.token) } })
        .catch(() => null);

      if (!pedido || pedido.expiraEm.getTime() < Date.now()) {
        return reply.code(400).send(linkInvalido);
      }

      // Troca a senha e sobe a versão da sessão: todos os logins abertos
      // caem (se alguém estava usando a conta, perde o acesso)
      const user = await prisma.user.update({
        where: { id: pedido.userId },
        data: {
          senhaHash: await gerarHash(request.body.senha),
          versaoDaSessao: { increment: 1 },
        },
      });

      // Algum outro link pendente dessa conta também deixa de valer
      await prisma.passwordReset.deleteMany({ where: { userId: user.id } });

      // Quem abriu o link provou que é dono do e-mail: já entra direto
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

// O nome vem do cadastro: escapamos para ninguém colocar HTML no e-mail
function escaparHtml(texto: string) {
  return texto
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
