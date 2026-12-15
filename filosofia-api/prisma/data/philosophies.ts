import { lote1 } from "./lote-1.js";
import { lote2 } from "./lote-2.js";
import { lote3 } from "./lote-3.js";
import { lote4 } from "./lote-4.js";
import { lote5 } from "./lote-5.js";
import { lote6 } from "./lote-6.js";
import { lote7 } from "./lote-7.js";
import { lote8 } from "./lote-8.js";

export type { PhilosophySeed } from "./tipos.js";

// Junta todos os lotes. A ordem deste array define a sequência da
// "filosofia do dia": a primeira é a ordem 1, a segunda a ordem 2...
// Para acrescentar um lote novo, crie o arquivo lote-N.ts e coloque-o
// no fim desta lista, assim a sequência das antigas não muda.
export const philosophies = [...lote1, ...lote2, ...lote3, ...lote4, ...lote5, ...lote6, ...lote7, ...lote8];
