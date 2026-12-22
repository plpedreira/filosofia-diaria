import { useLocation, useNavigate, useParams } from "react-router-dom";
import PhilosophyCard from "../components/PhilosophyCard";
import PhilosophyMiniCard from "../components/PhilosophyMiniCard";
import { IconeCoracao, IconeVoltar } from "../components/Icons";
import { LoadError, Loading } from "../components/PageStatus";
import NotFound from "./NotFound";
import { buscarRelacionadas } from "../services/relacionadas";
import type { PhilosophiesState } from "../hooks/usePhilosophies";
import type { Philosophy } from "../types/philosophy";
import "./PhilosophyPage.css";

type PhilosophyPageProps = {
  estado: PhilosophiesState;
  onRetry: () => void;
  isFavorito: (id: string) => boolean;
  onToggleFavorito: (philosophy: Philosophy) => void;
  dispensadas: string[];
};

// Página de uma filosofia só (/filosofia/estoicismo), com as parecidas no fim
function PhilosophyPage({
  estado,
  onRetry,
  isFavorito,
  onToggleFavorito,
  dispensadas,
}: PhilosophyPageProps) {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  function voltar() {
    // "default" = a pessoa abriu este endereço direto, então não há
    // página anterior do site para voltar
    if (location.key === "default") navigate("/");
    else navigate(-1);
  }

  if (estado.status !== "pronto") {
    return (
      <div className="app">
        <main className="main">
          {estado.status === "carregando" ? (
            <Loading mensagem="Buscando a filosofia..." />
          ) : (
            <LoadError mensagem={estado.mensagem} onRetry={onRetry} />
          )}
        </main>
      </div>
    );
  }

  const philosophy = estado.filosofias.find((outra) => outra.id === id);

  if (!philosophy) return <NotFound />;

  const favorito = isFavorito(philosophy.id);
  const relacionadas = buscarRelacionadas(philosophy, estado.filosofias, dispensadas);

  return (
    // key: ao abrir uma relacionada, a página entra de novo com a animação
    <div className="app philosophy-page" key={philosophy.id}>
      <main className="main">
        <div className="philosophy-page__bar">
          <button type="button" className="back-button" onClick={voltar}>
            <IconeVoltar />
            Voltar
          </button>

          <button
            type="button"
            className="heart-button"
            onClick={() => onToggleFavorito(philosophy)}
            aria-pressed={favorito}
            aria-label="Favoritar"
          >
            <IconeCoracao size={28} cheio={favorito} />
          </button>
        </div>

        <PhilosophyCard philosophy={philosophy} />

        {relacionadas.length > 0 && (
          <section className="related" aria-labelledby="relacionadas-titulo">
            <h2 id="relacionadas-titulo">
              {favorito ? "Já que você gostou desta" : "Relacionadas"}
            </h2>

            <div className="favorites-list">
              {relacionadas.map((outra) => (
                <PhilosophyMiniCard
                  key={outra.id}
                  philosophy={outra}
                  favorito={isFavorito(outra.id)}
                  onToggleFavorito={onToggleFavorito}
                />
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default PhilosophyPage;
