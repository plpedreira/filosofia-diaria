import type { ReactNode } from "react";
import type { Philosophy } from "../types/philosophy";
import "./PhilosophyCard.css";

type PhilosophyCardProps = {
  philosophy: Philosophy;
  compact?: boolean;
  tag?: string;
  children?: ReactNode;
};

function PhilosophyCard({
  philosophy,
  compact = false,
  tag = "Filosofia diária",
  children,
}: PhilosophyCardProps) {
  const className = compact
    ? "philosophy-card philosophy-card--compact"
    : "philosophy-card";

  // Cada parágrafo do texto é separado por uma linha em branco nos dados
  const paragrafos = philosophy.texto.split("\n\n");

  const texto = (
    <div className="text">
      {paragrafos.map((paragrafo, indice) => (
        <p key={indice}>{paragrafo}</p>
      ))}
    </div>
  );

  return (
    <article className={className}>
      <span className="tag">{tag}</span>

      <h2>{philosophy.titulo}</h2>

      <p className="resume">{philosophy.resumo}</p>

      {/* No modo compacto o texto fica recolhido, para a lista não virar um paredão */}
      {compact ? (
        <details className="read-more">
          <summary>Ler texto completo</summary>
          {texto}
        </details>
      ) : (
        texto
      )}

      {children && <div className="card-footer">{children}</div>}
    </article>
  );
}

export default PhilosophyCard;
