import { useCallback, useEffect, useState } from "react";
import {
  buscarFilosofiaDeHoje,
  buscarFilosofias,
  mensagemDeErro,
} from "../services/api";
import type { Philosophy } from "../types/philosophy";

// Os três momentos de uma busca. Com o "status" o TypeScript sabe
// que as filosofias só existem quando a busca deu certo.
export type PhilosophiesState =
  | { status: "carregando" }
  | { status: "erro"; mensagem: string }
  | { status: "pronto"; filosofias: Philosophy[]; idDeHoje: string };

// Busca a coleção inteira e qual é a filosofia de hoje.
// Fica no App, então a busca acontece uma vez só e a Home e os
// Favoritos usam os mesmos dados.
export function usePhilosophies() {
  const [estado, setEstado] = useState<PhilosophiesState>({
    status: "carregando",
  });

  // Mudar esse número faz o useEffect rodar de novo (botão "Tentar de novo")
  const [tentativa, setTentativa] = useState(0);

  useEffect(() => {
    const controle = new AbortController();

    // As duas chamadas saem juntas, em paralelo
    Promise.all([
      buscarFilosofias(controle.signal),
      buscarFilosofiaDeHoje(controle.signal),
    ])
      .then(([filosofias, hoje]) => {
        setEstado({ status: "pronto", filosofias, idDeHoje: hoje.id });
      })
      .catch((erro: unknown) => {
        // Se cancelamos, o componente já saiu da tela: não mexe no estado
        if (controle.signal.aborted) return;

        setEstado({ status: "erro", mensagem: mensagemDeErro(erro) });
      });

    // Se o efeito rodar de novo antes da resposta, cancela a chamada antiga
    return () => controle.abort();
  }, [tentativa]);

  const tentarDeNovo = useCallback(() => {
    setEstado({ status: "carregando" });
    setTentativa((atual) => atual + 1);
  }, []);

  return { estado, tentarDeNovo };
}
