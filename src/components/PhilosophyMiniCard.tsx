import { Link } from "react-router-dom";
import { IconeCoracao } from "./Icons";
import type { Philosophy } from "../types/philosophy";
import "./PhilosophyMiniCard.css";

type PhilosophyMiniCardProps = {
  philosophy: Philosophy;
  favorito: boolean;
  onToggleFavorito: (philosophy: Philosophy) => void;
};

// Cartão pequeno das listas (Favoritos e relacionadas).
// Tocar nele abre a filosofia; o coração salva ou tira dos favoritos.
function PhilosophyMiniCard({
  philosophy,
  favorito,
  onToggleFavorito,
}: PhilosophyMiniCardProps) {
  const { id, titulo, corrente, autor, resumo } = philosophy;

  return (
    <article className="mini-card">
      <div className="mini-card__body">
        <h3>
          <Link to={`/filosofia/${id}`}>{titulo}</Link>
        </h3>
        <p className="mini-card__meta">
          {corrente}
          {autor && ` · ${autor}`}
        </p>
        <p className="mini-card__resume">{resumo}</p>
      </div>

      <button
        type="button"
        className="heart-button"
        onClick={() => onToggleFavorito(philosophy)}
        aria-pressed={favorito}
        aria-label={`Favoritar ${titulo}`}
      >
        <IconeCoracao size={24} cheio={favorito} />
      </button>
    </article>
  );
}

export default PhilosophyMiniCard;
