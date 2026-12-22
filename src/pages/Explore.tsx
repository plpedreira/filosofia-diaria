import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LoadError, Loading } from "../components/PageStatus";
import { IconeCoracao, IconeDesfazer, IconeX } from "../components/Icons";
import SwipeCard, { type Lado, type Situacao } from "../components/SwipeCard";
import type { PhilosophiesState } from "../hooks/usePhilosophies";
import type { Philosophy } from "../types/philosophy";
import "./Explore.css";

type ExploreProps = {
  estado: PhilosophiesState;
  onRetry: () => void;
  favoritos: string[];
  sincronizando: boolean;
  dispensadas: string[];
  onToggleFavorito: (philosophy: Philosophy) => void;
  onDispensar: (id: string) => void;
  onRecuperar: (id: string) => void;
  onRecuperarTodas: () => void;
};

// Depois disso o cartão que saiu é apagado. Um pouco mais que a
// transição de saída no CSS, para não sumir antes de terminar.
const SAIDA_MS = 500;

// Sorteado uma vez, quando o site abre. Assim o monte muda a cada visita,
// mas continua igual quando a pessoa lê uma filosofia e volta.
const SORTEIO = Math.floor(Math.random() * 1_000_000);

// Transforma o id num número "embaralhado", sempre o mesmo durante a visita
function posicaoNoMonte(id: string) {
  let numero = SORTEIO;

  for (const letra of id) {
    numero = (Math.imul(numero, 31) + letra.charCodeAt(0)) | 0;
  }

  return Math.imul(numero ^ (numero >>> 15), 0x2c1b3c6d) >>> 0;
}

function Explore({ estado, onRetry, sincronizando, ...resto }: ExploreProps) {
  return (
    <div className="app explore">
      <main className="main explore__main">
        <h1 className="explore__title">Explorar</h1>

        {/* Espera os favoritos da conta, para não mostrar o que já foi curtido */}
        {(estado.status === "carregando" ||
          (estado.status === "pronto" && sincronizando)) && (
          <Loading mensagem="Embaralhando as filosofias..." />
        )}

        {estado.status === "erro" && (
          <LoadError mensagem={estado.mensagem} onRetry={onRetry} />
        )}

        {estado.status === "pronto" && !sincronizando && (
          <Deck filosofias={estado.filosofias} {...resto} />
        )}
      </main>
    </div>
  );
}

type DeckProps = Omit<ExploreProps, "estado" | "onRetry" | "sincronizando"> & {
  filosofias: Philosophy[];
};

type Saida = {
  philosophy: Philosophy;
  lado: Lado;
  arremessado: boolean;
};

function Deck({
  filosofias,
  favoritos,
  dispensadas,
  onToggleFavorito,
  onDispensar,
  onRecuperar,
  onRecuperarTodas,
}: DeckProps) {
  // Cartões já decididos que ainda estão voando para fora da tela.
  // É uma lista porque dá para decidir o próximo sem esperar.
  const [saindo, setSaindo] = useState<Saida[]>([]);
  // Última escolha, para o botão de desfazer
  const [ultima, setUltima] = useState<{ philosophy: Philosophy; lado: Lado } | null>(null);
  // Cartão que está voltando depois de desfazer
  const [voltando, setVoltando] = useState<{ id: string; lado: Lado } | null>(null);
  // De 0 a 1, quanto o cartão da frente foi arrastado
  const [arrasto, setArrasto] = useState(0);

  const embaralhadas = useMemo(
    () =>
      [...filosofias].sort((a, b) => posicaoNoMonte(a.id) - posicaoNoMonte(b.id)),
    [filosofias]
  );

  // O monte é o que ainda não foi escolhido. Quando a pessoa decide, o id
  // entra em uma das listas e o próximo cartão vem para a frente.
  const [atual, proxima] = embaralhadas.filter(
    ({ id }) =>
      !favoritos.includes(id) &&
      !dispensadas.includes(id) &&
      !saindo.some((saida) => saida.philosophy.id === id)
  );

  if (!atual && saindo.length === 0) {
    return (
      <div className="empty-state">
        <span aria-hidden="true">✓</span>
        <h2>Você viu todas</h2>
        <p>As que você gostou estão nos seus favoritos.</p>

        <Link to="/favoritos">Ver favoritos</Link>

        {dispensadas.length > 0 && (
          <button type="button" className="link-button" onClick={onRecuperarTodas}>
            Rever as que não gostei
          </button>
        )}
      </div>
    );
  }

  function decidir(lado: Lado, arremessado: boolean) {
    if (!atual) return;

    const philosophy = atual;

    // O mais novo entra no começo: assim nenhum cartão muda de lugar na
    // página, o que faria o navegador interromper a animação dele
    setSaindo((lista) => [{ philosophy, lado, arremessado }, ...lista]);
    setTimeout(
      () => setSaindo((lista) => lista.filter((saida) => saida.philosophy !== philosophy)),
      SAIDA_MS
    );

    setUltima({ philosophy, lado });
    setVoltando(null);

    if (lado === "gostei") onToggleFavorito(philosophy);
    else onDispensar(philosophy.id);
  }

  // Só dá para desfazer o que ainda está valendo
  const podeDesfazer =
    ultima !== null &&
    (ultima.lado === "gostei" ? favoritos : dispensadas).includes(ultima.philosophy.id);

  function desfazer() {
    if (!ultima) return;

    const { philosophy, lado } = ultima;

    if (lado === "gostei") onToggleFavorito(philosophy);
    else onRecuperar(philosophy.id);

    setSaindo((lista) => lista.filter((saida) => saida.philosophy !== philosophy));
    setVoltando({ id: philosophy.id, lado });
    setUltima(null);
  }

  // De trás para a frente, na ordem em que aparecem na tela
  const cartas: { philosophy: Philosophy; situacao: Situacao }[] = [];

  if (proxima) cartas.push({ philosophy: proxima, situacao: { tipo: "atras" } });
  if (atual) cartas.push({ philosophy: atual, situacao: { tipo: "frente" } });

  for (const { philosophy, lado, arremessado } of saindo) {
    cartas.push({ philosophy, situacao: { tipo: "saindo", lado, arremessado } });
  }

  return (
    <>
      <div className="deck">
        {cartas.map(({ philosophy, situacao }) => (
          <SwipeCard
            key={philosophy.id}
            philosophy={philosophy}
            situacao={situacao}
            subida={situacao.tipo === "atras" ? arrasto : 0}
            voltandoDe={voltando?.id === philosophy.id ? voltando.lado : null}
            onArrastar={setArrasto}
            onDecidir={(lado) => decidir(lado, true)}
          />
        ))}
      </div>

      <div className="deck-actions">
        <button
          type="button"
          className="deck-actions__no"
          onClick={() => decidir("nao-gostei", false)}
          aria-label="Não gostei"
          title="Não gostei"
        >
          <IconeX size={30} />
        </button>

        <button
          type="button"
          className="deck-actions__undo"
          onClick={desfazer}
          disabled={!podeDesfazer}
          aria-label="Desfazer"
          title="Desfazer"
        >
          <IconeDesfazer />
        </button>

        <button
          type="button"
          className="deck-actions__yes"
          onClick={() => decidir("gostei", false)}
          aria-label="Gostei"
          title="Gostei"
        >
          <IconeCoracao size={30} cheio />
        </button>
      </div>
    </>
  );
}

export default Explore;
