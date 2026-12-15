// Formato de uma filosofia como a API devolve
export type Philosophy = {
  id: string;
  // Posição na sequência da "filosofia do dia" (1, 2, 3...)
  ordem: number;
  titulo: string;
  resumo: string;
  texto: string;
  // Escola ou tradição (ex.: "Estoicismo")
  corrente: string;
  // Alguns conceitos não têm um autor só, então pode vir null
  autor: string | null;
  // Nome do artigo na Wikipedia; sem ele, não tem "saiba mais"
  wikipediaTitulo: string | null;
};

// Resposta de /philosophies/:id/saiba-mais
export type SaibaMais = {
  titulo: string;
  resumo: string;
  url: string;
  imagem: string | null;
};
