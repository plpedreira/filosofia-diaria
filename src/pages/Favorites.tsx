import { Link } from "react-router-dom";
import PhilosophyCard from "../components/PhilosophyCard";
import { LoadError, Loading } from "../components/PageStatus";
import type { PhilosophiesState } from "../hooks/usePhilosophies";
import type { Philosophy } from "../types/philosophy";

type FavoritesProps = {
  estado: PhilosophiesState;
  onRetry: () => void;
  favoritos: string[];
  onToggleFavorito: (philosophy: Philosophy) => void;
  logado: boolean;
};

function Favorites({
  estado,
  onRetry,
  favoritos,
  onToggleFavorito,
  logado,
}: FavoritesProps) {
  // Percorremos a lista que veio da API e ficamos só com as favoritas.
  // Se um id salvo não existir mais, ele é simplesmente ignorado.
  const filosofiasFavoritas =
    estado.status === "pronto"
      ? estado.filosofias.filter((philosophy) =>
          favoritos.includes(philosophy.id)
        )
      : [];

  const total = filosofiasFavoritas.length;

  // Sem nenhum favorito salvo, nem precisa esperar a API
  const semFavoritos =
    favoritos.length === 0 || (estado.status === "pronto" && total === 0);

  function renderConteudo() {
    if (semFavoritos) {
      return (
        <div className="empty-state">
          <span aria-hidden="true">♡</span>

          <h2>Nenhuma filosofia salva ainda</h2>

          <p>
            Quando uma ideia fizer sentido para você, toque em “Favoritar”.
            {logado
              ? " Ela fica guardada na sua conta, em qualquer aparelho."
              : " Ela fica guardada aqui, mesmo se você fechar o navegador."}
          </p>

          <Link to="/">Ver a filosofia de hoje</Link>
        </div>
      );
    }

    if (estado.status === "carregando") {
      return <Loading mensagem="Buscando seus favoritos..." />;
    }

    if (estado.status === "erro") {
      return <LoadError mensagem={estado.mensagem} onRetry={onRetry} />;
    }

    return (
      <div className="favorites-list">
        {filosofiasFavoritas.map((philosophy) => (
          <PhilosophyCard
            key={philosophy.id}
            philosophy={philosophy}
            tag="Favorita"
            compact
          >
            <button
              type="button"
              className="remove-button"
              onClick={() => onToggleFavorito(philosophy)}
            >
              Remover dos favoritos
            </button>
          </PhilosophyCard>
        ))}
      </div>
    );
  }

  return (
    <div className="app">
      <main className="main">
        <header className="page-heading">
          <span className="eyebrow">Sua coleção</span>
          <h1>Favoritos</h1>

          {total > 0 && (
            <p>
              {total === 1
                ? "1 filosofia guardada para reler quando quiser."
                : `${total} filosofias guardadas para reler quando quiser.`}
            </p>
          )}
        </header>

        {renderConteudo()}

        {/* Visitante com favoritos: lembra que dá para guardar na conta */}
        {!logado && total > 0 && (
          <p className="account-hint">
            Esses favoritos estão só neste navegador.{" "}
            <Link to="/entrar" state={{ de: "/favoritos" }}>
              Entre na sua conta
            </Link>{" "}
            para não perder e ver em qualquer aparelho.
          </p>
        )}
      </main>
    </div>
  );
}

export default Favorites;
