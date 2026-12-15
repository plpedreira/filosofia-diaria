/// <reference types="vite/client" />

// Variáveis do .env que o front usa. Só as que começam com VITE_
// chegam no navegador.
interface ImportMetaEnv {
  readonly VITE_API_URL?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
