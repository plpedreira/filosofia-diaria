// Filosofias que a pessoa marcou como "não gostei" no Explorar.
// Ficam só neste navegador: a API ainda não tem onde guardar isso.

const STORAGE_KEY = "filosofia-diaria:dispensadas";

export function carregarDispensadas(): string[] {
  try {
    const dados: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]");

    if (!Array.isArray(dados)) return [];

    return dados.filter((item): item is string => typeof item === "string");
  } catch {
    // JSON inválido ou localStorage bloqueado (ex.: modo privado)
    return [];
  }
}

export function salvarDispensadas(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Sem espaço ou sem permissão: vale só até fechar a página
  }
}
