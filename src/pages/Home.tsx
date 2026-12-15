import { useState } from "react";
import PhilosophyCard from "../components/PhilosophyCard";
import { LoadError, Loading } from "../components/PageStatus";
import type { PhilosophiesState } from "../hooks/usePhilosophies";
import type { Philosophy } from "../types/philosophy";

type HomeProps = {
  estado: PhilosophiesState;
  onRetry: () => void;
  isFavorito: (id: string) => boolean;
  onToggleFavorito: (philosophy: Philosophy) => void;
};

// Ex.: "Segunda-feira, 14 de dezembro"
function formatarDataDeHoje() {
  const texto = new Date().toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return texto.charAt(0).toUpperCase() + texto.slice(1);
}

function Home({ estado, onRetry, isFavorito, onToggleFavorito }: HomeProps) {
  return (
    <div className="app">
      <header className="header">
        <span className="header__date">{formatarDataDeHoje()}</span>
        <h1>Filosofia Diária</h1>
        <p>Uma reflexão para cada dia.</p>
      </header>

      <main className="main">
        {estado.status === "carregando" && <Loading />}

        {estado.status === "erro" && (
          <LoadError mensagem={estado.mensagem} onRetry={onRetry} />
        )}

        {estado.status === "pronto" && (
          <DailyPhilosophy
            filosofias={estado.filosofias}
            idDeHoje={estado.idDeHoje}
            isFavorito={isFavorito}
            onToggleFavorito={onToggleFavorito}
          />
        )}
      </main>
    </div>
  );
}

type DailyPhilosophyProps = {
  filosofias: Philosophy[];
  idDeHoje: string;
  isFavorito: (id: string) => boolean;
  onToggleFavorito: (philosophy: Philosophy) => void;
};

// Só aparece depois que a API respondeu, então aqui
// a lista de filosofias sempre existe.
function DailyPhilosophy({
  filosofias,
  idDeHoje,
  isFavorito,
  onToggleFavorito,
}: DailyPhilosophyProps) {
  // Quem decide a filosofia de hoje é a API (/philosophies/today).
  // Aqui só achamos a posição dela na lista, para o "Outra filosofia"
  // continuar a partir dela.
  const indiceDeHoje = Math.max(
    0,
    filosofias.findIndex((philosophy) => philosophy.id === idDeHoje)
  );

  const [indice, setIndice] = useState(indiceDeHoje);

  const filosofiaAtual = filosofias[indice];

  if (!filosofiaAtual) {
    return (
      <div className="empty-state">
        <span aria-hidden="true">?</span>
        <h2>Nenhuma filosofia por aqui</h2>
        <p>A coleção ainda está vazia. Volte daqui a pouco.</p>
      </div>
    );
  }

  const estaFavoritada = isFavorito(filosofiaAtual.id);
  const ehAFilosofiaDeHoje = indice === indiceDeHoje;

  // Ao trocar de filosofia, volta ao topo para começar a leitura do início
  function irParaTopo() {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function proximaFilosofia() {
    setIndice((indiceAtual) => (indiceAtual + 1) % filosofias.length);
    irParaTopo();
  }

  function voltarParaHoje() {
    setIndice(indiceDeHoje);
    irParaTopo();
  }

  return (
    <section className="daily-philosophy">
      <PhilosophyCard
        philosophy={filosofiaAtual}
        tag={ehAFilosofiaDeHoje ? "Filosofia de hoje" : "Explorando"}
      />

      <div className="actions">
        <button type="button" onClick={proximaFilosofia}>
          Outra filosofia
        </button>

        <button
          type="button"
          className="favorite-button"
          onClick={() => onToggleFavorito(filosofiaAtual)}
          aria-pressed={estaFavoritada}
        >
          {estaFavoritada ? "♥ Desfavoritar" : "♡ Favoritar"}
        </button>
      </div>

      {!ehAFilosofiaDeHoje && (
        <button type="button" className="link-button" onClick={voltarParaHoje}>
          ← Voltar para a filosofia de hoje
        </button>
      )}
    </section>
  );
}

export default Home;
