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
  // Para ver outras, a pessoa usa o Explorar.
  const filosofiaDeHoje =
    filosofias.find((philosophy) => philosophy.id === idDeHoje) ?? filosofias[0];

  if (!filosofiaDeHoje) {
    return (
      <div className="empty-state">
        <span aria-hidden="true">?</span>
        <h2>Nenhuma filosofia por aqui</h2>
        <p>A coleção ainda está vazia. Volte daqui a pouco.</p>
      </div>
    );
  }

  const estaFavoritada = isFavorito(filosofiaDeHoje.id);

  return (
    <section className="daily-philosophy">
      <PhilosophyCard
        philosophy={filosofiaDeHoje}
        tag="Filosofia de hoje"
      />

      <div className="actions">
        <button
          type="button"
          className="favorite-button"
          onClick={() => onToggleFavorito(filosofiaDeHoje)}
          aria-pressed={estaFavoritada}
        >
          {estaFavoritada ? "♥ Desfavoritar" : "♡ Favoritar"}
        </button>
      </div>
    </section>
  );
}

export default Home;
