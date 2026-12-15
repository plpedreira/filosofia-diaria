import type { FastifyInstance } from "fastify";

import { prisma } from "../lib/prisma.js";
import { diaDoAno } from "../lib/dia-do-ano.js";
import { buscarResumo } from "../services/wikipedia.js";

// Campos que a API devolve. O criadoEm fica de fora porque o front não usa.
const camposPublicos = {
  id: true,
  ordem: true,
  titulo: true,
  resumo: true,
  texto: true,
  corrente: true,
  autor: true,
  wikipediaTitulo: true,
} as const;

// Só filosofias com ordem positiva estão ativas (veja o prisma/seed.ts)
const ativas = { ordem: { gt: 0 } };

// Valida o :id da URL antes de chegar no banco.
// Se vier algo fora do formato, o Fastify já responde 400 sozinho.
const comId = {
  params: {
    type: "object",
    properties: {
      id: { type: "string", pattern: "^[a-z0-9-]+$", maxLength: 100 },
    },
    required: ["id"],
  },
} as const;

type ParamsComId = { Params: { id: string } };

export async function philosophyRoutes(app: FastifyInstance) {
  // Lista todas, na ordem da sequência diária
  app.get("/philosophies", async () => {
    return prisma.philosophy.findMany({
      where: ativas,
      select: camposPublicos,
      orderBy: { ordem: "asc" },
    });
  });

  // A filosofia de hoje. Não confunde com "/philosophies/:id" porque
  // o Fastify sempre dá preferência a rotas fixas.
  app.get("/philosophies/today", async (_request, reply) => {
    const total = await prisma.philosophy.count({ where: ativas });

    if (total === 0) {
      return reply.status(404).send({ mensagem: "Nenhuma filosofia cadastrada." });
    }

    // Mesma conta do frontend: dia do ano % total dá a posição (0, 1, 2...),
    // e a ordem no banco começa em 1.
    const ordem = (diaDoAno() % total) + 1;

    return prisma.philosophy.findUnique({
      where: { ordem },
      select: camposPublicos,
    });
  });

  // Uma filosofia pelo id
  app.get<ParamsComId>("/philosophies/:id", { schema: comId }, async (request, reply) => {
    const filosofia = await prisma.philosophy.findFirst({
      where: { id: request.params.id, ...ativas },
      select: camposPublicos,
    });

    if (!filosofia) {
      return reply.status(404).send({ mensagem: "Filosofia não encontrada." });
    }

    return filosofia;
  });

  // "Saiba mais": resumo do artigo da Wikipedia ligado à filosofia
  app.get<ParamsComId>(
    "/philosophies/:id/saiba-mais",
    { schema: comId },
    async (request, reply) => {
      const filosofia = await prisma.philosophy.findFirst({
        where: { id: request.params.id, ...ativas },
        select: { wikipediaTitulo: true },
      });

      if (!filosofia) {
        return reply.status(404).send({ mensagem: "Filosofia não encontrada." });
      }

      if (!filosofia.wikipediaTitulo) {
        return reply.status(404).send({ mensagem: "Essa filosofia não tem artigo ligado." });
      }

      try {
        return await buscarResumo(filosofia.wikipediaTitulo);
      } catch (erro) {
        // A Wikipedia caiu ou o artigo sumiu: registramos no log e avisamos
        // o front com 502 (erro num serviço externo), sem derrubar a API.
        request.log.warn(erro, "falha ao buscar resumo na Wikipedia");
        return reply.status(502).send({ mensagem: "Não foi possível buscar o resumo agora." });
      }
    },
  );
}
