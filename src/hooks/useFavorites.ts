import { useEffect, useState } from "react";
import {
  carregarFavoritos,
  salvarFavoritos,
} from "../services/favoritesStorage";
import philosophies from "../data/philosophies";

// Ids de todas as filosofias que existem hoje no app.
const idsValidos = new Set(philosophies.map((philosophy) => philosophy.id));

// Hook que concentra a lógica dos favoritos.
// Os componentes só sabem "adicionar", "remover" e "é favorito?",
// sem saber onde os dados ficam guardados.
export function useFavorites() {
  // Passar a função (sem chamar) faz o React ler o localStorage
  // só uma vez, na primeira renderização.
  // Já descartamos ids que não existem mais (ex.: filosofia removida),
  // assim a contagem da navbar bate com a página de Favoritos.
  const [favoritos, setFavoritos] = useState<string[]>(() =>
    carregarFavoritos().filter((id) => idsValidos.has(id))
  );

  // Sempre que a lista mudar, salvamos a nova versão.
  useEffect(() => {
    salvarFavoritos(favoritos);
  }, [favoritos]);

  function isFavorito(id: string) {
    return favoritos.includes(id);
  }

  function adicionar(id: string) {
    setFavoritos((atuais) => (atuais.includes(id) ? atuais : [...atuais, id]));
  }

  function remover(id: string) {
    setFavoritos((atuais) => atuais.filter((favorito) => favorito !== id));
  }

  return { favoritos, isFavorito, adicionar, remover };
}
