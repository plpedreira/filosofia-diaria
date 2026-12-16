/// <reference types="vite/client" />

// Variáveis do .env que o front usa. Só as que começam com VITE_
// chegam no navegador.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
  // Client ID do Google; sem ele, o botão "Continuar com o Google" não aparece
  readonly VITE_GOOGLE_CLIENT_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
