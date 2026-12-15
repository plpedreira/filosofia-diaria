import { useEffect, useState } from "react";
import {
  carregarFavoritos,
  salvarFavoritos,
} from "../services/favoritesStorage";

// Hook que concentra a lógica dos favoritos.
// Os componentes só sabem "adicionar", "remover" e "é favorito?",
// sem saber onde os dados ficam guardados.
//
// Ele não sabe quais filosofias existem: isso vem da API. Quem descarta
// ids que não existem mais é o App, depois que a lista chega
// (assim, com a API fora do ar, nenhum favorito é apagado por engano).
export function useFavorites() {
  // Passar a função (sem chamar) faz o React ler o localStorage
  // só uma vez, na primeira renderização.
  const [favoritos, setFavoritos] = useState<string[]>(carregarFavoritos);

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
