// Favoritos de quem não está logado ficam aqui, no navegador.
// Quem está logado guarda na conta (veja hooks/useFavorites.ts), e no
// login o que estava aqui é levado para a conta.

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
