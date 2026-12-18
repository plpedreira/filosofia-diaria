import { useState, type InputHTMLAttributes } from "react";

// Campo de senha com o "olhinho" para mostrar ou esconder o que foi digitado.
// Recebe as mesmas props de um <input>, menos o type (quem decide é o botão).
type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, "type">;

function PasswordInput(props: PasswordInputProps) {
  const [visivel, setVisivel] = useState(false);
  const rotulo = visivel ? "Ocultar senha" : "Mostrar senha";

  return (
    <div className="password-field">
      <input {...props} type={visivel ? "text" : "password"} />

      <button
        type="button"
        className="password-field__toggle"
        onClick={() => setVisivel((atual) => !atual)}
        aria-label={rotulo}
        aria-pressed={visivel}
        title={rotulo}
      >
        {visivel ? (
          // Olho riscado: a senha está aparecendo, clique para esconder
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M10.6 5.1A9.7 9.7 0 0 1 12 5c6 0 9.5 7 9.5 7a16.8 16.8 0 0 1-2.6 3.5M6.6 6.6C3.9 8.3 2.5 12 2.5 12S6 19 12 19a9.3 9.3 0 0 0 5.4-1.6" />
              <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
              <path d="M3 3l18 18" />
            </g>
          </svg>
        ) : (
          // Olho aberto: a senha está escondida, clique para mostrar
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <g
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
              <circle cx="12" cy="12" r="3" />
            </g>
          </svg>
        )}
      </button>
    </div>
  );
}

export default PasswordInput;
