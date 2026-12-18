import { useEffect, useRef } from "react";

type ConviteContaProps = {
  onCriarConta: () => void;
  onConvidado: () => void;
};

// Janela que aparece no primeiro favorito de quem não entrou na conta.
// Fechar (Esc, clique fora ou no botão) é o mesmo que seguir como convidado.
function ConviteConta({ onCriarConta, onConvidado }: ConviteContaProps) {
  const botaoPrincipal = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    botaoPrincipal.current?.focus();

    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") onConvidado();
    }

    document.addEventListener("keydown", aoTeclar);

    return () => document.removeEventListener("keydown", aoTeclar);
  }, [onConvidado]);

  return (
    <div className="modal-backdrop" onClick={onConvidado}>
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="convite-titulo"
        aria-describedby="convite-texto"
        // Clique dentro da janela não deve fechar
        onClick={(evento) => evento.stopPropagation()}
      >
        <span className="modal__icon" aria-hidden="true">♥</span>

        <h2 id="convite-titulo">Quer guardar seus favoritos?</h2>

        <p id="convite-texto">
          Com uma conta, seus favoritos ficam salvos e aparecem em qualquer
          aparelho. Sem conta, eles ficam só neste navegador.
        </p>

        <div className="modal__actions">
          <button
            ref={botaoPrincipal}
            type="button"
            className="modal__primary"
            onClick={onCriarConta}
          >
            Criar conta
          </button>

          <button type="button" className="modal__secondary" onClick={onConvidado}>
            Continuar como convidado
          </button>
        </div>
      </div>
    </div>
  );
}

export default ConviteConta;
