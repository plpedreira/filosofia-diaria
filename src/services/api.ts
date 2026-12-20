import type { Philosophy, SaibaMais } from "../types/philosophy";
import type { Usuario } from "../types/usuario";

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

type Opcoes = {
  method?: "GET" | "POST" | "PUT" | "DELETE";
  body?: unknown;
  signal?: AbortSignal;
};

// Faz uma chamada à API e já devolve o JSON.
// O signal deixa cancelar a chamada (ex.: a página fechou antes da resposta).
async function requisicao<T>(caminho: string, opcoes: Opcoes = {}): Promise<T> {
  const { method = "GET", body, signal } = opcoes;
  let resposta: Response;

  try {
    resposta = await fetch(`${API_URL}${caminho}`, {
      method,
      signal,
      // Manda e recebe o cookie de login, mesmo com a API em outra porta
      credentials: "include",
      headers: body === undefined ? undefined : { "Content-Type": "application/json" },
      body: body === undefined ? undefined : JSON.stringify(body),
    });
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

  // 204 = deu certo, mas sem corpo (ex.: favoritar, sair)
  if (resposta.status === 204) return undefined as T;

  return (await resposta.json()) as T;
}

function get<T>(caminho: string, signal?: AbortSignal) {
  return requisicao<T>(caminho, { signal });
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

// ---------- Login ----------

export function buscarUsuarioAtual(signal?: AbortSignal) {
  return get<Usuario>("/auth/me", signal);
}

export function entrar(email: string, senha: string) {
  return requisicao<Usuario>("/auth/login", { method: "POST", body: { email, senha } });
}

export function cadastrar(nome: string, email: string, senha: string) {
  return requisicao<Usuario>("/auth/register", {
    method: "POST",
    body: { nome, email, senha },
  });
}

// credential: o token que o botão do Google entrega
export function entrarComGoogle(credential: string) {
  return requisicao<Usuario>("/auth/google", { method: "POST", body: { credential } });
}

// Esqueci a senha: a API manda um link para o e-mail (se ele tiver conta)
export function pedirNovaSenha(email: string) {
  return requisicao<{ mensagem: string }>("/auth/forgot-password", {
    method: "POST",
    body: { email },
  });
}

// token: o código que veio no link do e-mail
export function redefinirSenha(token: string, senha: string) {
  return requisicao<Usuario>("/auth/reset-password", {
    method: "POST",
    body: { token, senha },
  });
}

export function sair() {
  return requisicao<void>("/auth/logout", { method: "POST" });
}

// ---------- Favoritos da conta ----------

export function favoritar(id: string) {
  return requisicao<void>(`/favorites/${encodeURIComponent(id)}`, { method: "PUT" });
}

export function desfavoritar(id: string) {
  return requisicao<void>(`/favorites/${encodeURIComponent(id)}`, { method: "DELETE" });
}

// Manda para a conta os favoritos que estavam só no navegador e
// devolve a lista completa da conta
export function importarFavoritos(ids: string[]) {
  return requisicao<string[]>("/favorites/import", { method: "POST", body: { ids } });
}

// Transforma qualquer erro numa frase para o usuário
export function mensagemDeErro(erro: unknown) {
  return erro instanceof Error
    ? erro.message
    : "Algo deu errado. Tente de novo daqui a pouco.";
}
