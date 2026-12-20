// Login com Google na mesma aba (sem janelinha de pop-up).
//
// Como funciona:
// 1. Ao clicar no botão, sorteamos dois códigos (state e nonce), guardamos
//    no sessionStorage desta aba e mandamos a pessoa para a página do Google.
// 2. A pessoa escolhe a conta, e o Google devolve ela para /entrar com o
//    token no fim do endereço, depois do "#" (essa parte nunca vai para
//    servidor nenhum).
// 3. A página de login lê o token, confere se o state e o nonce são os que
//    sorteamos e manda o token para a API, que confere a assinatura com o
//    Google, como antes.
// Conferir o state impede que outro site jogue alguém dentro de uma conta
// que não é dela. O nonce garante que o token foi pedido agora, por nós.

const CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const ENDERECO_DO_GOOGLE = "https://accounts.google.com/o/oauth2/v2/auth";
const CHAVE = "filosofia-diaria:login-google";

type Pedido = { state: string; nonce: string; destino: string };

export type RetornoGoogle =
  | { tipo: "token"; credential: string; destino: string }
  | { tipo: "erro"; mensagem: string; destino: string };

export const googleLigado = Boolean(CLIENT_ID);

// O Google só aceita voltar para endereços cadastrados no Google Cloud
function enderecoDeVolta() {
  return `${window.location.origin}/entrar`;
}

function codigoAleatorio() {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, "0")).join("");
}

// Só aceitamos voltar para páginas do próprio site (começam com uma "/")
function destinoSeguro(destino: string | undefined) {
  return destino && destino.startsWith("/") && !destino.startsWith("//")
    ? destino
    : "/favoritos";
}

export function iniciarLoginGoogle(destino: string) {
  if (!CLIENT_ID) return;

  const pedido: Pedido = {
    state: codigoAleatorio(),
    nonce: codigoAleatorio(),
    destino: destinoSeguro(destino),
  };

  sessionStorage.setItem(CHAVE, JSON.stringify(pedido));

  const parametros = new URLSearchParams({
    client_id: CLIENT_ID,
    redirect_uri: enderecoDeVolta(),
    response_type: "id_token",
    scope: "openid email profile",
    state: pedido.state,
    nonce: pedido.nonce,
    // Sempre mostra a lista de contas, para quem tem mais de uma
    prompt: "select_account",
  });

  window.location.assign(`${ENDERECO_DO_GOOGLE}?${parametros}`);
}

// O token é um JWT: a parte do meio é um JSON em base64url
function nonceDoToken(token: string): string | null {
  try {
    const meio = token.split(".")[1].replace(/-/g, "+").replace(/_/g, "/");
    const dados = JSON.parse(atob(meio)) as { nonce?: unknown };
    return typeof dados.nonce === "string" ? dados.nonce : null;
  } catch {
    return null;
  }
}

// Lê a resposta do Google no fim do endereço. Devolve null se a pessoa não
// está voltando do Google. Só lê: quem chama usa limparRetornoGoogle depois.
export function lerRetornoGoogle(): RetornoGoogle | null {
  const resposta = new URLSearchParams(window.location.hash.slice(1));
  if (!resposta.has("state")) return null;

  let pedido: Pedido | null;
  try {
    pedido = JSON.parse(sessionStorage.getItem(CHAVE) ?? "null") as Pedido | null;
  } catch {
    pedido = null;
  }

  const destino = destinoSeguro(pedido?.destino);
  const falhou = (mensagem: string): RetornoGoogle => ({ tipo: "erro", mensagem, destino });

  if (!pedido || resposta.get("state") !== pedido.state) {
    return falhou("Não deu para confirmar o login com o Google. Tente de novo.");
  }

  const erro = resposta.get("error");
  if (erro) {
    return falhou(
      erro === "access_denied"
        ? "O login com o Google foi cancelado."
        : "O Google não completou o login. Tente de novo."
    );
  }

  const credential = resposta.get("id_token");
  if (!credential || nonceDoToken(credential) !== pedido.nonce) {
    return falhou("Não deu para confirmar o login com o Google. Tente de novo.");
  }

  return { tipo: "token", credential, destino };
}

// Tira o token do endereço e apaga o pedido guardado, para o token não
// ficar no histórico do navegador nem ser usado duas vezes
export function limparRetornoGoogle() {
  sessionStorage.removeItem(CHAVE);
  window.history.replaceState(
    window.history.state,
    "",
    window.location.pathname + window.location.search
  );
}
