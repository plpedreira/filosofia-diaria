// Busca o resumo de um artigo na Wikipedia em português.
// Usa o fetch que já vem no Node, sem biblioteca extra.

export type ResumoWikipedia = {
  titulo: string;
  resumo: string;
  url: string;
  imagem: string | null;
};

// Formato (parcial) da resposta da API REST da Wikipedia
type RespostaWikipedia = {
  title: string;
  extract: string;
  content_urls: { desktop: { page: string } };
  thumbnail?: { source: string };
};

const UM_DIA = 1000 * 60 * 60 * 24;

// Cache simples em memória: o resumo de um artigo quase nunca muda,
// então não faz sentido chamar a Wikipedia a cada clique.
const cache = new Map<string, { dados: ResumoWikipedia; expiraEm: number }>();

export async function buscarResumo(tituloDoArtigo: string): Promise<ResumoWikipedia> {
  const emCache = cache.get(tituloDoArtigo);

  if (emCache && emCache.expiraEm > Date.now()) {
    return emCache.dados;
  }

  const caminho = encodeURIComponent(tituloDoArtigo.replaceAll(" ", "_"));

  const resposta = await fetch(
    `https://pt.wikipedia.org/api/rest_v1/page/summary/${caminho}`,
    {
      // A Wikipedia pede que todo cliente se identifique com um nome e um contato,
      // senão ela pode recusar com erro 429
      headers: { "User-Agent": "FilosofiaDiaria/0.1 (https://github.com/plpedreira/filosofia-diaria)" },
      // Se ela demorar mais de 5 segundos, desistimos
      signal: AbortSignal.timeout(5000),
    },
  );

  if (!resposta.ok) {
    throw new Error(`Wikipedia respondeu ${resposta.status} para "${tituloDoArtigo}"`);
  }

  const json = (await resposta.json()) as RespostaWikipedia;

  const dados: ResumoWikipedia = {
    titulo: json.title,
    resumo: json.extract,
    url: json.content_urls.desktop.page,
    imagem: json.thumbnail?.source ?? null,
  };

  cache.set(tituloDoArtigo, { dados, expiraEm: Date.now() + UM_DIA });

  return dados;
}
