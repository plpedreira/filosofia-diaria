import { Link } from "react-router-dom";
import PhilosophyMiniCard from "../components/PhilosophyMiniCard";
import { LoadError, Loading } from "../components/PageStatus";
import type { PhilosophiesState } from "../hooks/usePhilosophies";
import type { Philosophy } from "../types/philosophy";

type FavoritesProps = {
  estado: PhilosophiesState;
  onRetry: () => void;
  favoritos: string[];
  // true enquanto os favoritos da conta não chegaram
  sincronizando: boolean;
  onToggleFavorito: (philosophy: Philosophy) => void;
  logado: boolean;
};

function Favorites({
  estado,
  onRetry,
  favoritos,
  sincronizando,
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
    !sincronizando &&
    (favoritos.length === 0 || (estado.status === "pronto" && total === 0));

  function renderConteudo() {
    if (semFavoritos) {
      return (
        <div className="empty-state">
          <span aria-hidden="true">♡</span>

          <h2>Nenhuma filosofia salva ainda</h2>

          <p>
            Quando uma ideia fizer sentido para você, toque no coração.
            {logado
              ? " Ela fica guardada na sua conta, em qualquer aparelho."
              : " Ela fica guardada aqui, mesmo se você fechar o navegador."}
          </p>

          <Link to="/explorar">Explorar filosofias</Link>
        </div>
      );
    }

    if (
      estado.status === "carregando" ||
      (estado.status === "pronto" && sincronizando && total === 0)
    ) {
      return <Loading mensagem="Buscando seus favoritos..." />;
    }

    if (estado.status === "erro") {
      return <LoadError mensagem={estado.mensagem} onRetry={onRetry} />;
    }

    return (
      <div className="favorites-list">
        {filosofiasFavoritas.map((philosophy) => (
          <PhilosophyMiniCard
            key={philosophy.id}
            philosophy={philosophy}
            favorito
            onToggleFavorito={onToggleFavorito}
          />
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
