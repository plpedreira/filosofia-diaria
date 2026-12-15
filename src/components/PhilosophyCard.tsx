import type { ReactNode } from "react";
import SaibaMais from "./SaibaMais";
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

  const conteudo = (
    <>
      <div className="text">
        {paragrafos.map((paragrafo, indice) => (
          <p key={indice}>{paragrafo}</p>
        ))}
      </div>

      {/* key: ao trocar de filosofia, o "saiba mais" volta fechado */}
      {philosophy.wikipediaTitulo && (
        <SaibaMais key={philosophy.id} philosophyId={philosophy.id} />
      )}
    </>
  );

  return (
    <article className={className}>
      <span className="tag">{tag}</span>

      <h2>{philosophy.titulo}</h2>

      {/* Ex.: "Estoicismo · Marco Aurélio" */}
      <p className="meta">
        <span>{philosophy.corrente}</span>
        {philosophy.autor && <span>{philosophy.autor}</span>}
      </p>

      <p className="resume">{philosophy.resumo}</p>

      {/* No modo compacto o texto fica recolhido, para a lista não virar um paredão */}
      {compact ? (
        <details className="read-more">
          <summary>Ler texto completo</summary>
          {conteudo}
        </details>
      ) : (
        conteudo
      )}

      {children && <div className="card-footer">{children}</div>}
    </article>
  );
}

export default PhilosophyCard;
