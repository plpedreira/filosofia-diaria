// Lê as variáveis de ambiente num lugar só.
// Se faltar alguma obrigatória, a API nem sobe: é melhor errar cedo
// do que descobrir no meio de uma requisição.

function obrigatoria(nome: string): string {
  const valor = process.env[nome];

  if (!valor) {
    throw new Error(`Variável de ambiente ${nome} não definida. Confira o arquivo .env`);
  }

  return valor;
}

export const env = {
  port: Number(process.env.PORT ?? 3333),
  frontendUrl: obrigatoria("FRONTEND_URL"),
  databaseUrl: obrigatoria("DATABASE_URL"),
};
