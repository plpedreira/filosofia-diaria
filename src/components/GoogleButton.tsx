import { useEffect, useRef, useState } from "react";
import type { Tema } from "../hooks/useTheme";

// Botão "Continuar com o Google", feito com o script oficial do Google
// (Google Identity Services). Não precisa de biblioteca: o script desenha
// o botão e, quando a pessoa escolhe a conta, chama o nosso callback com
// um token assinado ("credential"). Quem confere esse token é a API.

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const SCRIPT_URL = "https://accounts.google.com/gsi/client";

// Só o pedaço do script do Google que usamos, para o TypeScript conhecer
type GoogleIdentity = {
  accounts: {
    id: {
      initialize: (config: {
        client_id: string;
        callback: (resposta: { credential: string }) => void;
      }) => void;
      renderButton: (elemento: HTMLElement, opcoes: Record<string, unknown>) => void;
    };
  };
};

declare global {
  interface Window {
    google?: GoogleIdentity;
  }
}

// Carrega o script uma vez só, mesmo que o botão apareça várias vezes
let carregamento: Promise<GoogleIdentity> | null = null;

function carregarScript(): Promise<GoogleIdentity> {
  if (window.google) return Promise.resolve(window.google);

  carregamento ??= new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = SCRIPT_URL;
    script.async = true;
    script.onload = () => (window.google ? resolve(window.google) : reject());
    script.onerror = () => {
      carregamento = null;
      reject();
    };
    document.head.appendChild(script);
  });

  return carregamento;
}

type GoogleButtonProps = {
  tema: Tema;
  onCredential: (credential: string) => void;
};

function GoogleButton({ tema, onCredential }: GoogleButtonProps) {
  const lugarDoBotao = useRef<HTMLDivElement>(null);
  const [falhou, setFalhou] = useState(false);

  // Guardamos o callback numa ref para não redesenhar o botão
  // a cada renderização da página
  const callback = useRef(onCredential);

  useEffect(() => {
    callback.current = onCredential;
  }, [onCredential]);

  useEffect(() => {
    if (!CLIENT_ID) return;

    let ativo = true;

    carregarScript()
      .then((google) => {
        if (!ativo || !lugarDoBotao.current) return;

        google.accounts.id.initialize({
          client_id: CLIENT_ID,
          callback: (resposta) => callback.current(resposta.credential),
        });

        google.accounts.id.renderButton(lugarDoBotao.current, {
          type: "standard",
          theme: tema === "dark" ? "filled_black" : "outline",
          size: "large",
          text: "continue_with",
          shape: "pill",
          locale: "pt-BR",
          width: 280,
        });
      })
      .catch(() => {
        if (ativo) setFalhou(true);
      });

    return () => {
      ativo = false;
    };
  }, [tema]);

  // Sem Client ID configurado, o login com Google simplesmente não aparece
  if (!CLIENT_ID) return null;

  if (falhou) {
    return <p className="auth-card__hint">Não deu para carregar o login com Google.</p>;
  }

  return <div ref={lugarDoBotao} className="google-button" />;
}

export default GoogleButton;
