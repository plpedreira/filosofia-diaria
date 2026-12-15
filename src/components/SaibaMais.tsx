import { useEffect, useState } from "react";
import { buscarSaibaMais, mensagemDeErro } from "../services/api";
import type { SaibaMais as SaibaMaisData } from "../types/philosophy";

type SaibaMaisProps = {
  philosophyId: string;
};

type Estado =
  | { status: "fechado" }
  | { status: "carregando" }
  | { status: "erro"; mensagem: string }
  | { status: "aberto"; dados: SaibaMaisData };

// "Saiba mais": busca na API o resumo do artigo da Wikipedia.
// Só chama a API quando a pessoa clica, para não gastar à toa.
function SaibaMais({ philosophyId }: SaibaMaisProps) {
  const [estado, setEstado] = useState<Estado>({ status: "fechado" });

  // Guardamos o resultado para abrir e fechar sem buscar de novo
  const [dados, setDados] = useState<SaibaMaisData | null>(null);

  // Mudar esse número dispara uma busca
  const [pedido, setPedido] = useState(0);

  useEffect(() => {
    if (pedido === 0) return;

    const controle = new AbortController();

    buscarSaibaMais(philosophyId, controle.signal)
      .then((resposta) => {
        setDados(resposta);
        setEstado({ status: "aberto", dados: resposta });
      })
      .catch((erro: unknown) => {
        if (controle.signal.aborted) return;

        setEstado({ status: "erro", mensagem: mensagemDeErro(erro) });
      });

    return () => controle.abort();
  }, [pedido, philosophyId]);

  function abrir() {
    if (dados) {
      setEstado({ status: "aberto", dados });
      return;
    }

    setEstado({ status: "carregando" });
    setPedido((atual) => atual + 1);
  }

  if (estado.status === "fechado") {
    return (
      <button type="button" className="saiba-mais__toggle" onClick={abrir}>
        Saiba mais na Wikipedia
      </button>
    );
  }

  if (estado.status === "carregando") {
    return (
      <p className="saiba-mais__info" role="status">
        Buscando na Wikipedia...
      </p>
    );
  }

  if (estado.status === "erro") {
    return (
      <p className="saiba-mais__info" role="alert">
        {estado.mensagem}{" "}
        <button type="button" className="saiba-mais__toggle" onClick={abrir}>
          Tentar de novo
        </button>
      </p>
    );
  }

  const { titulo, resumo, url, imagem } = estado.dados;

  return (
    <aside className="saiba-mais" aria-label={`Saiba mais sobre ${titulo}`}>
      {imagem && <img src={imagem} alt="" loading="lazy" />}

      <div>
        <span className="eyebrow">Da Wikipedia</span>
        <h3>{titulo}</h3>
        <p>{resumo}</p>

        <div className="saiba-mais__links">
          <a href={url} target="_blank" rel="noopener noreferrer">
            Ler o artigo completo ↗
          </a>

          <button
            type="button"
            className="saiba-mais__toggle"
            onClick={() => setEstado({ status: "fechado" })}
          >
            Fechar
          </button>
        </div>
      </div>
    </aside>
  );
}

export default SaibaMais;
