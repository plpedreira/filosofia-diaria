import type { FastifyInstance } from "fastify";

import { prisma } from "../lib/prisma.js";

// Favoritos de quem está logado. Todas as rotas exigem login
// (o preHandler roda antes de cada uma e barra quem não tem cookie).
// As rotas devolvem só os ids, como o front já usava no localStorage.

const idSchema = { type: "string", pattern: "^[a-z0-9-]+$", maxLength: 100 };

async function listarIds(userId: string) {
  const favoritos = await prisma.favorite.findMany({
    where: { userId },
    orderBy: { criadoEm: "asc" },
    select: { philosophyId: true },
  });

  return favoritos.map((favorito) => favorito.philosophyId);
}

export async function favoriteRoutes(app: FastifyInstance) {
  app.addHook("preHandler", app.autenticar);

  app.get("/favorites", async (request) => {
    return listarIds(request.user.sub);
  });

  // PUT e DELETE podem ser repetidos sem efeito extra: favoritar duas
  // vezes, ou remover o que já saiu, não dá erro
  app.put<{ Params: { id: string } }>(
    "/favorites/:id",
    { schema: { params: { type: "object", properties: { id: idSchema } } } },
    async (request, reply) => {
      const userId = request.user.sub;
      const philosophyId = request.params.id;

      const existe = await prisma.philosophy.findUnique({
        where: { id: philosophyId },
        select: { id: true },
      });

      if (!existe) {
        return reply.code(404).send({ mensagem: "Filosofia não encontrada." });
      }

      await prisma.favorite.upsert({
        where: { userId_philosophyId: { userId, philosophyId } },
        create: { userId, philosophyId },
        update: {},
      });

      return reply.code(204).send();
    }
  );

  app.delete<{ Params: { id: string } }>(
    "/favorites/:id",
    { schema: { params: { type: "object", properties: { id: idSchema } } } },
    async (request, reply) => {
      await prisma.favorite.deleteMany({
        where: { userId: request.user.sub, philosophyId: request.params.id },
      });

      return reply.code(204).send();
    }
  );

  // Leva para a conta os favoritos que estavam só no navegador.
  // O front chama logo depois do login. Ids que não existem são ignorados
  // e os repetidos não duplicam. Devolve a lista completa da conta.
  app.post<{ Body: { ids: string[] } }>(
    "/favorites/import",
    {
      schema: {
        body: {
          type: "object",
          required: ["ids"],
          additionalProperties: false,
          properties: {
            ids: { type: "array", maxItems: 500, items: idSchema },
          },
        },
      },
    },
    async (request) => {
      const userId = request.user.sub;

      const existentes = await prisma.philosophy.findMany({
        where: { id: { in: request.body.ids } },
        select: { id: true },
      });

      await prisma.favorite.createMany({
        data: existentes.map((philosophy) => ({ userId, philosophyId: philosophy.id })),
        skipDuplicates: true,
      });

      return listarIds(userId);
    }
  );
}
