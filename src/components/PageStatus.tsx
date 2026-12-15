// Telas de "carregando" e de "deu erro", usadas enquanto a API responde.

type LoadingProps = {
  mensagem?: string;
};

export function Loading({ mensagem = "Buscando a filosofia de hoje..." }: LoadingProps) {
  return (
    <div className="page-status" role="status" aria-live="polite">
      {/* Uma folhinha balançando, no lugar do spinner */}
      <span className="page-status__leaf" aria-hidden="true" />
      <p>{mensagem}</p>
    </div>
  );
}

type LoadErrorProps = {
  mensagem: string;
  onRetry: () => void;
};

export function LoadError({ mensagem, onRetry }: LoadErrorProps) {
  return (
    <div className="empty-state page-status--error" role="alert">
      <span aria-hidden="true">!</span>

      <h2>Não deu para carregar</h2>

      <p>{mensagem}</p>

      <button type="button" onClick={onRetry}>
        Tentar de novo
      </button>
    </div>
  );
}
