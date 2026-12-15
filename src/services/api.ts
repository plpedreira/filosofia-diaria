import type { Philosophy, SaibaMais } from "../types/philosophy";

// Endereço da API. Vem do .env (VITE_API_URL); sem ele, usa a API local.
// O replace tira uma barra no final, se alguém colocar.
const API_URL = (import.meta.env.VITE_API_URL || "http://localhost:3333").replace(
  /\/+$/,
  ""
);

// Erro com uma mensagem pronta para mostrar na tela
export class ApiError extends Error {
  status: number | null;

  constructor(mensagem: string, status: number | null = null) {
    super(mensagem);
    this.name = "ApiError";
    this.status = status;
  }
}

// Faz um GET na API e já devolve o JSON.
// O signal deixa cancelar a chamada (ex.: a página fechou antes da resposta).
async function get<T>(caminho: string, signal?: AbortSignal): Promise<T> {
  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}${caminho}`, { signal });
  } catch (erro) {
    // Cancelamento não é erro de verdade: só repassamos
    if (signal?.aborted) throw erro;

    // Sem resposta nenhuma: API fora do ar, sem internet ou CORS
    throw new ApiError(
      "Não foi possível falar com o servidor. Confira se a API está rodando."
    );
  }

  if (!resposta.ok) {
    let mensagem = `O servidor respondeu com erro ${resposta.status}.`;

    // A API manda { mensagem: "..." } nos erros; se vier, usamos ela
    try {
      const corpo: unknown = await resposta.json();

      if (
        typeof corpo === "object" &&
        corpo !== null &&
        "mensagem" in corpo &&
        typeof corpo.mensagem === "string"
      ) {
        mensagem = corpo.mensagem;
      }
    } catch {
      // Corpo vazio ou que não é JSON: fica a mensagem genérica
    }

    throw new ApiError(mensagem, resposta.status);
  }

  return (await resposta.json()) as T;
}

export function buscarFilosofias(signal?: AbortSignal) {
  return get<Philosophy[]>("/philosophies", signal);
}

export function buscarFilosofiaDeHoje(signal?: AbortSignal) {
  return get<Philosophy>("/philosophies/today", signal);
}

export function buscarSaibaMais(id: string, signal?: AbortSignal) {
  return get<SaibaMais>(
    `/philosophies/${encodeURIComponent(id)}/saiba-mais`,
    signal
  );
}

// Transforma qualquer erro numa frase para o usuário
export function mensagemDeErro(erro: unknown) {
  return erro instanceof Error
    ? erro.message
    : "Algo deu errado. Tente de novo daqui a pouco.";
}
