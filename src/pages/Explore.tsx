import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { LoadError, Loading } from "../components/PageStatus";
import { IconeCoracao, IconeDesfazer, IconeX } from "../components/Icons";
import SwipeCard, { SwipeCardContent, type Lado } from "../components/SwipeCard";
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

// Tempo do cartão saindo da tela (o mesmo da transição no CSS)
const SAIDA_MS = 240;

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

function Deck({
  filosofias,
  favoritos,
  dispensadas,
  onToggleFavorito,
  onDispensar,
  onRecuperar,
  onRecuperarTodas,
}: DeckProps) {
  const [saindo, setSaindo] = useState<{ id: string; lado: Lado } | null>(null);
  // Última escolha, para o botão de desfazer
  const [ultima, setUltima] = useState<{ philosophy: Philosophy; lado: Lado } | null>(null);

  const embaralhadas = useMemo(
    () =>
      [...filosofias].sort((a, b) => posicaoNoMonte(a.id) - posicaoNoMonte(b.id)),
    [filosofias]
  );

  // O monte é o que ainda não foi escolhido. Quando a pessoa decide, o id
  // entra em uma das listas e o cartão sai daqui sozinho.
  const [atual, proxima] = embaralhadas.filter(
    ({ id }) => !favoritos.includes(id) && !dispensadas.includes(id)
  );

  if (!atual) {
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

  function decidir(lado: Lado) {
    // Já tem um cartão saindo: espera ele terminar
    if (saindo) return;

    setSaindo({ id: atual.id, lado });

    setTimeout(() => {
      if (lado === "gostei") onToggleFavorito(atual);
      else onDispensar(atual.id);

      setUltima({ philosophy: atual, lado });
      setSaindo(null);
    }, SAIDA_MS);
  }

  // Só dá para desfazer o que ainda está valendo
  const podeDesfazer =
    ultima !== null &&
    (ultima.lado === "gostei" ? favoritos : dispensadas).includes(ultima.philosophy.id);

  function desfazer() {
    if (!ultima || saindo) return;

    if (ultima.lado === "gostei") onToggleFavorito(ultima.philosophy);
    else onRecuperar(ultima.philosophy.id);

    setUltima(null);
  }

  return (
    <>
      <div className="deck">
        {proxima && (
          <div className="swipe-card swipe-card--atras" key={proxima.id} aria-hidden="true">
            <SwipeCardContent philosophy={proxima} />
            <span className="swipe-card__open">Ler completa</span>
          </div>
        )}

        <SwipeCard
          key={atual.id}
          philosophy={atual}
          saindo={saindo?.id === atual.id ? saindo.lado : null}
          onDecidir={decidir}
        />
      </div>

      <div className="deck-actions">
        <button
          type="button"
          className="deck-actions__no"
          onClick={() => decidir("nao-gostei")}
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
          onClick={() => decidir("gostei")}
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
