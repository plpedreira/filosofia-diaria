// Limite de tentativas por "chave" (ex.: o e-mail digitado), guardado na
// memória da API.
//
// Por que além do limite por IP? O IP pode ser compartilhado (várias pessoas
// atrás do mesmo proxy) ou trocado por quem ataca. Já o e-mail da conta
// atacada é sempre o mesmo: contando por ele, ninguém consegue tentar
// milhares de senhas numa conta, venha de onde vier.
//
// Fica na memória porque a API roda numa instância só (plano grátis do
// Render). Se a API reiniciar, a contagem zera, o que não é problema.

type Contagem = { total: number; fimDaJanela: number };

export function criarLimite(maximo: number, janelaEmMs: number) {
  const contagens = new Map<string, Contagem>();

  // De tempos em tempos, apaga as contagens vencidas para a memória não crescer
  const limpeza = setInterval(() => {
    const agora = Date.now();

    for (const [chave, contagem] of contagens) {
      if (contagem.fimDaJanela <= agora) contagens.delete(chave);
    }
  }, janelaEmMs);

  // Não segura a API ligada só por causa desse timer
  limpeza.unref();

  // Registra uma tentativa e diz se ela passou do limite
  return function estourou(chave: string): boolean {
    const agora = Date.now();
    const atual = contagens.get(chave);

    if (!atual || atual.fimDaJanela <= agora) {
      contagens.set(chave, { total: 1, fimDaJanela: agora + janelaEmMs });
      return false;
    }

    atual.total += 1;

    return atual.total > maximo;
  };
}
