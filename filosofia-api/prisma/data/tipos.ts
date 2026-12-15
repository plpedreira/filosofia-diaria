// Formato de uma filosofia nos arquivos de dados (lote-1.ts, lote-2.ts...)
export type PhilosophySeed = {
  id: string;
  titulo: string;
  resumo: string;
  texto: string;
  corrente: string;
  autor: string | null;
  wikipediaTitulo: string | null;
};
