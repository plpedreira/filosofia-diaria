import type { Philosophy } from "../types/philosophy";

// Escolhe as filosofias parecidas com uma outra, sem precisar da API:
// a lista completa já está no navegador.
//
// A nota de cada par soma três coisas:
// - mesma corrente (ex.: "Estoicismo") e mesmo autor valem pontos fixos;
// - textos que usam as mesmas palavras raras ganham o resto.
// Só a corrente não bastaria: metade delas tem uma filosofia só.

const PONTOS_CORRENTE = 0.25;
const PONTOS_AUTOR = 0.2;

type Pesos = Map<string, number>;

// "Ética e virtude" vira ["etica", "virtude"]: sem acento, sem palavras curtas
function separarPalavras(texto: string) {
  return (
    texto
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .match(/[a-z]{4,}/g) ?? []
  );
}

// Dá um peso para cada palavra de cada filosofia (a técnica se chama TF-IDF):
// palavra que aparece em quase todos os textos pesa pouco, palavra rara pesa muito.
function calcularPesos(filosofias: Philosophy[]) {
  const contagens = new Map<string, Pesos>();
  const emQuantosTextos: Pesos = new Map();

  for (const { id, titulo, resumo, texto, corrente } of filosofias) {
    const contagem: Pesos = new Map();

    // Título e corrente entram duas vezes porque dizem mais sobre o assunto
    const tudo = [titulo, titulo, corrente, corrente, resumo, texto].join(" ");

    for (const palavra of separarPalavras(tudo)) {
      contagem.set(palavra, (contagem.get(palavra) ?? 0) + 1);
    }

    for (const palavra of contagem.keys()) {
      emQuantosTextos.set(palavra, (emQuantosTextos.get(palavra) ?? 0) + 1);
    }

    contagens.set(id, contagem);
  }

  const pesos = new Map<string, Pesos>();

  for (const [id, contagem] of contagens) {
    const doTexto: Pesos = new Map();
    let soma = 0;

    for (const [palavra, vezes] of contagem) {
      const raridade = Math.log(filosofias.length / (emQuantosTextos.get(palavra) ?? 1));
      const peso = (1 + Math.log(vezes)) * raridade;

      doTexto.set(palavra, peso);
      soma += peso * peso;
    }

    // Divide pelo tamanho, para texto longo não ganhar só por ser longo
    const tamanho = Math.sqrt(soma) || 1;

    for (const [palavra, peso] of doTexto) doTexto.set(palavra, peso / tamanho);

    pesos.set(id, doTexto);
  }

  return pesos;
}

// A lista só muda quando a API responde, então a conta pesada é feita
// uma vez por lista e reaproveitada nas próximas páginas.
const pesosPorLista = new WeakMap<Philosophy[], Map<string, Pesos>>();

function pesosDe(filosofias: Philosophy[]) {
  let pesos = pesosPorLista.get(filosofias);

  if (!pesos) {
    pesos = calcularPesos(filosofias);
    pesosPorLista.set(filosofias, pesos);
  }

  return pesos;
}

// De 0 (nada em comum) a 1 (textos iguais)
function semelhanca(a: Pesos, b: Pesos) {
  let total = 0;

  for (const [palavra, peso] of a) total += peso * (b.get(palavra) ?? 0);

  return total;
}

export function buscarRelacionadas(
  atual: Philosophy,
  filosofias: Philosophy[],
  // Ids que não devem aparecer (ex.: as que a pessoa marcou "não gostei")
  ignorar: string[],
  quantas = 4
) {
  const pesos = pesosDe(filosofias);
  const pesosDaAtual = pesos.get(atual.id) ?? new Map<string, number>();

  return filosofias
    .filter((outra) => outra.id !== atual.id && !ignorar.includes(outra.id))
    .map((outra) => {
      let nota = semelhanca(pesosDaAtual, pesos.get(outra.id) ?? new Map());

      if (outra.corrente === atual.corrente) nota += PONTOS_CORRENTE;
      if (atual.autor && outra.autor === atual.autor) nota += PONTOS_AUTOR;

      return { outra, nota };
    })
    .sort((a, b) => b.nota - a.nota)
    .slice(0, quantas)
    .map(({ outra }) => outra);
}
