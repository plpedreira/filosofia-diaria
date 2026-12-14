// Toda a leitura e escrita dos favoritos passa por aqui.
// Quando o backend existir, basta trocar o corpo destas duas funções
// por chamadas à API: o resto da aplicação não precisa mudar.

const STORAGE_KEY = "filosofia-diaria:favoritos";

export function carregarFavoritos(): string[] {
  try {
    const salvo = localStorage.getItem(STORAGE_KEY);

    if (!salvo) return [];

    const dados: unknown = JSON.parse(salvo);

    // Se alguém mexer no localStorage na mão, não deixamos a app quebrar
    if (!Array.isArray(dados)) return [];

    return dados.filter((item): item is string => typeof item === "string");
  } catch {
    // JSON inválido ou localStorage bloqueado (ex.: modo privado)
    return [];
  }
}

export function salvarFavoritos(ids: string[]) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ids));
  } catch {
    // Sem espaço ou sem permissão: os favoritos continuam na memória
  }
}
