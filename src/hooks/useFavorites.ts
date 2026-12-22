import { useEffect, useState } from "react";
import * as api from "../services/api";
import {
  carregarFavoritos,
  salvarFavoritos,
} from "../services/favoritesStorage";
import type { AuthState } from "./useAuth";

// Hook que concentra a lógica dos favoritos.
// Os componentes só sabem "adicionar", "remover" e "é favorito?",
// sem saber onde os dados ficam guardados:
// - visitante: no localStorage, como antes;
// - logado: na conta, pela API.
//
// Ele não sabe quais filosofias existem: isso vem da API. Quem descarta
// ids que não existem mais é o App, depois que a lista chega.
export function useFavorites(auth: AuthState) {
  // Passar a função (sem chamar) faz o React ler o localStorage
  // só uma vez, na primeira renderização.
  const [favoritos, setFavoritos] = useState<string[]>(carregarFavoritos);

  const logado = auth.status === "logado";
  const userId = auth.status === "logado" ? auth.usuario.id : null;

  // Quando a pessoa sai da conta, a lista volta a ser a do navegador.
  // Isso é feito durante a renderização (e não num useEffect) porque é
  // o jeito que o React recomenda para "ajustar um estado quando outro muda":
  // evita uma renderização a mais mostrando os favoritos da conta.
  const [userAnterior, setUserAnterior] = useState(userId);

  // A lista da conta já chegou? Até lá, "nenhum favorito" pode ser mentira.
  const [contaCarregada, setContaCarregada] = useState(false);

  if (userId !== userAnterior) {
    setUserAnterior(userId);
    setContaCarregada(false);

    if (!userId) setFavoritos(carregarFavoritos());
  }

  // Quando alguém entra: leva para a conta o que estava salvo só no
  // navegador e passa a mostrar a lista da conta. Depois limpa o
  // navegador, para os favoritos não ficarem nele quando a pessoa sair.
  useEffect(() => {
    if (!userId) return;

    let cancelado = false;
    const doNavegador = carregarFavoritos();

    api
      .importarFavoritos(doNavegador)
      .then((daConta) => {
        if (cancelado) return;

        // Junta com o que está na tela, para não perder um favorito
        // marcado enquanto a resposta não chegava
        setFavoritos((atual) => [...new Set([...daConta, ...atual])]);
        setContaCarregada(true);
        salvarFavoritos([]);
      })
      .catch(() => {
        // API fora do ar: mostra os do navegador e não apaga nada
        if (cancelado) return;

        setFavoritos(doNavegador);
        setContaCarregada(true);
      });

    return () => {
      cancelado = true;
    };
  }, [userId]);

  function isFavorito(id: string) {
    return favoritos.includes(id);
  }

  // A tela muda na hora ("otimista") e depois salva. Se o salvamento
  // falhar, desfazemos a mudança e o erro sobe para o App avisar.
  async function adicionar(id: string) {
    if (favoritos.includes(id)) return;

    const nova = [...favoritos, id];
    setFavoritos(nova);

    if (!logado) {
      salvarFavoritos(nova);
      return;
    }

    try {
      await api.favoritar(id);
    } catch (erro) {
      // Desfaz só este id. No Explorar dá para curtir várias seguidas, e
      // voltar para a lista antiga inteira apagaria as outras.
      setFavoritos((atual) => atual.filter((favorito) => favorito !== id));
      throw erro;
    }
  }

  async function remover(id: string) {
    const nova = favoritos.filter((favorito) => favorito !== id);
    setFavoritos(nova);

    if (!logado) {
      salvarFavoritos(nova);
      return;
    }

    try {
      await api.desfavoritar(id);
    } catch (erro) {
      setFavoritos((atual) => (atual.includes(id) ? atual : [...atual, id]));
      throw erro;
    }
  }

  // true enquanto não sabemos quem está usando ou a lista da conta não chegou
  const sincronizando =
    auth.status === "carregando" || (logado && !contaCarregada);

  return { favoritos, sincronizando, isFavorito, adicionar, remover };
}
