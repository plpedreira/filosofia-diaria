import { Link } from "react-router-dom";
import PhilosophyCard from "../components/PhilosophyCard";
import philosophies from "../data/philosophies";
import type { Philosophy } from "../types/philosophy";

type FavoritesProps = {
  favoritos: string[];
  onToggleFavorito: (philosophy: Philosophy) => void;
};

function Favorites({ favoritos, onToggleFavorito }: FavoritesProps) {
  // Percorremos a lista de filosofias e ficamos só com as favoritas.
  // Se um id salvo não existir mais, ele é simplesmente ignorado.
  const filosofiasFavoritas = philosophies.filter((philosophy) =>
    favoritos.includes(philosophy.id)
  );

  const total = filosofiasFavoritas.length;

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

        {total === 0 ? (
          <div className="empty-state">
            <span aria-hidden="true">♡</span>

            <h2>Nenhuma filosofia salva ainda</h2>

            <p>
              Quando uma ideia fizer sentido para você, toque em “Favoritar”.
              Ela fica guardada aqui, mesmo se você fechar o navegador.
            </p>

            <Link to="/">Ver a filosofia de hoje</Link>
          </div>
        ) : (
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
        )}
      </main>
    </div>
  );
}

export default Favorites;
