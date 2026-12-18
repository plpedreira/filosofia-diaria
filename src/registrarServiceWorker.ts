// Liga o service worker (public/sw.js), que transforma o site em PWA.
// Só em produção: no `npm run dev` ele atrapalharia, guardando arquivos
// velhos enquanto você edita.
export function registrarServiceWorker() {
  if (!import.meta.env.PROD || !("serviceWorker" in navigator)) return;

  // Espera a página carregar para não competir com o carregamento inicial
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Sem service worker o site funciona normal, só não fica offline
    });
  });
}
