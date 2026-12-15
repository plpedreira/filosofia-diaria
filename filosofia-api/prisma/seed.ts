import { prisma } from "../src/lib/prisma.js";
import { philosophies } from "./data/philosophies.js";

// Coloca as filosofias no banco. Usa upsert (cria se não existe,
// atualiza se já existe), então pode rodar quantas vezes quiser
// sem duplicar nada. Para corrigir um texto, é só editar o arquivo
// de dados e rodar `npm run db:seed` de novo.
async function main() {
  // As ordens são reatribuídas pela posição no array. Como "ordem" é única,
  // primeiro mandamos as ordens atuais para valores negativos, para não
  // dar conflito quando uma filosofia trocar de lugar com outra.
  await prisma.philosophy.updateMany({ data: { ordem: { multiply: -1 } } });

  for (const [indice, filosofia] of philosophies.entries()) {
    const dados = { ...filosofia, ordem: indice + 1 };

    await prisma.philosophy.upsert({
      where: { id: filosofia.id },
      create: dados,
      update: dados,
    });
  }

  console.log(`${philosophies.length} filosofias salvas no banco.`);
}

try {
  await main();
} finally {
  await prisma.$disconnect();
}
