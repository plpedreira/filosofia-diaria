// Guarda se o visitante já viu o convite para criar conta, para que ele
// apareça só no primeiro favorito (e não toda vez que alguém favoritar).

const STORAGE_KEY = "filosofia-diaria:convite-conta-visto";

export function conviteJaVisto(): boolean {
  try {
    return localStorage.getItem(STORAGE_KEY) === "1";
  } catch {
    // localStorage bloqueado: não insiste no convite
    return true;
  }
}

export function marcarConviteVisto() {
  try {
    localStorage.setItem(STORAGE_KEY, "1");
  } catch {
    // Sem permissão: o convite pode voltar na próxima visita, sem problema
  }
}
