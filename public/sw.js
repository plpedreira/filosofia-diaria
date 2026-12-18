// Service worker do Filosofia Diária.
// Ele fica entre o site e a internet e guarda uma cópia do site no aparelho,
// para o app abrir rápido e mostrar algo mesmo sem conexão.
//
// Regras:
// - /api/... (filosofias, login, favoritos): SEMPRE pela internet, nunca do cache.
//   Assim ninguém vê dado velho nem login de outra pessoa.
// - Páginas (navegação): tenta a internet primeiro; sem internet, usa a cópia.
// - Arquivos do build (/assets/...): têm o hash no nome, então nunca mudam.
//   Pega do cache se tiver; se não, baixa e guarda.
//
// Ao mudar este arquivo, troque a VERSAO: o navegador instala o novo e
// apaga o cache antigo.

const VERSAO = "v1";
const CACHE = `filosofia-diaria-${VERSAO}`;

// O mínimo para o app abrir sem internet
const ARQUIVOS_INICIAIS = [
  "/",
  "/index.html",
  "/manifest.webmanifest",
  "/favicon.svg",
  "/icons/icon-192.png",
  "/icons/icon-512.png",
];

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE)
      .then((cache) => cache.addAll(ARQUIVOS_INICIAIS))
      // Assume o controle sem esperar fechar todas as abas antigas
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((nomes) =>
        Promise.all(
          nomes
            .filter((nome) => nome.startsWith("filosofia-diaria-") && nome !== CACHE)
            .map((nome) => caches.delete(nome)),
        ),
      )
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (evento) => {
  const pedido = evento.request;

  // Só cuidamos de leituras (GET). Login, favoritar etc. passam direto.
  if (pedido.method !== "GET") return;

  const url = new URL(pedido.url);

  // Outros sites (Google, fontes...): o navegador resolve sozinho
  if (url.origin !== self.location.origin) return;

  // API: sempre pela internet
  if (url.pathname.startsWith("/api/")) return;

  // Páginas: internet primeiro, cópia se estiver offline
  if (pedido.mode === "navigate") {
    evento.respondWith(
      fetch(pedido)
        .then((resposta) => {
          // Só guarda página que deu certo (nada de página de erro no cache)
          if (resposta.ok) {
            const copia = resposta.clone();
            caches.open(CACHE).then((cache) => cache.put("/index.html", copia));
          }
          return resposta;
        })
        .catch(() => caches.match("/index.html")),
    );
    return;
  }

  // Daqui para baixo, só arquivos do próprio app. O resto vai direto
  // para a internet, sem passar pelo cache.
  const ehArquivoDoApp =
    url.pathname.startsWith("/assets/") ||
    url.pathname.startsWith("/icons/") ||
    ARQUIVOS_INICIAIS.includes(url.pathname);

  if (!ehArquivoDoApp) return;

  // Arquivos estáticos: cache primeiro, internet se não tiver
  evento.respondWith(
    caches.match(pedido).then(
      (doCache) =>
        doCache ||
        fetch(pedido).then((resposta) => {
          // Se um arquivo antigo não existir mais, o servidor pode devolver
          // uma página HTML no lugar. Guardar isso como "o JS" deixaria a
          // tela branca para sempre, então só guardamos o que não é HTML.
          const tipo = resposta.headers.get("content-type") ?? "";

          if (resposta.ok && !tipo.includes("text/html")) {
            const copia = resposta.clone();
            caches.open(CACHE).then((cache) => cache.put(pedido, copia));
          }
          return resposta;
        }),
    ),
  );
});
