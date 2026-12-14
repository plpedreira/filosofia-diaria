import { useEffect } from "react";
import type { ToastData } from "../types/toast";

type ToastProps = {
  toast: ToastData;
  onClose: () => void;
};

const DURACAO_MS = 3000;

function Toast({ toast, onClose }: ToastProps) {
  // Fecha sozinho depois de alguns segundos.
  // O App passa key={toast.id}, então cada toast novo reinicia o timer.
  useEffect(() => {
    const timer = setTimeout(onClose, DURACAO_MS);

    return () => clearTimeout(timer);
  }, [onClose]);

  const className =
    toast.tipo === "neutro"
      ? "notification notification--neutral"
      : "notification";

  return (
    <div className={className} role="status" aria-live="polite">
      <span aria-hidden="true">{toast.tipo === "sucesso" ? "♥" : "♡"}</span>

      <span>{toast.mensagem}</span>

      <button type="button" onClick={onClose} aria-label="Fechar notificação">
        ×
      </button>
    </div>
  );
}

export default Toast;
