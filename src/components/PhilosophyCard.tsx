import SaibaMais from "./SaibaMais";
import type { Philosophy } from "../types/philosophy";
import "./PhilosophyCard.css";

type PhilosophyCardProps = {
  philosophy: Philosophy;
  tag?: string;
};

function PhilosophyCard({
  philosophy,
  tag = "Filosofia diária",
}: PhilosophyCardProps) {
  // Cada parágrafo do texto é separado por uma linha em branco nos dados
  const paragrafos = philosophy.texto.split("\n\n");

  return (
    <article className="philosophy-card">
      <span className="tag">{tag}</span>

      <h2>{philosophy.titulo}</h2>

      {/* Ex.: "Estoicismo · Marco Aurélio" */}
      <p className="meta">
        <span>{philosophy.corrente}</span>
        {philosophy.autor && <span>{philosophy.autor}</span>}
      </p>

      <p className="resume">{philosophy.resumo}</p>

      <div className="text">
        {paragrafos.map((paragrafo, indice) => (
          <p key={indice}>{paragrafo}</p>
        ))}
      </div>

      {/* key: ao trocar de filosofia, o "saiba mais" volta fechado */}
      {philosophy.wikipediaTitulo && (
        <SaibaMais key={philosophy.id} philosophyId={philosophy.id} />
      )}
    </article>
  );
}

export default PhilosophyCard;
