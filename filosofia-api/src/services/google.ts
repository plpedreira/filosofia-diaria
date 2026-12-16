import { OAuth2Client } from "google-auth-library";
import { env } from "../env.js";

// Quando a pessoa clica em "Entrar com Google", o Google entrega ao
// navegador um token assinado (o "credential"). O front manda esse token
// para cá, e aqui conferimos com a biblioteca oficial do Google que:
// - a assinatura é mesmo do Google;
// - o token foi emitido para o NOSSO app (audience = nosso Client ID);
// - ele ainda não expirou.
// Sem essa conferência, qualquer um poderia inventar um token.

const cliente = new OAuth2Client();

export type ContaGoogle = {
  googleId: string;
  email: string;
  nome: string;
};

// Devolve null se o token for inválido ou se o e-mail não for verificado
export async function verificarTokenGoogle(credential: string): Promise<ContaGoogle | null> {
  if (!env.googleClientId) return null;

  try {
    const ticket = await cliente.verifyIdToken({
      idToken: credential,
      audience: env.googleClientId,
    });

    const dados = ticket.getPayload();

    // Só confiamos no e-mail se o próprio Google disser que ele foi verificado
    if (!dados?.sub || !dados.email || !dados.email_verified) return null;

    return {
      googleId: dados.sub,
      email: dados.email.toLowerCase(),
      nome: dados.name?.trim() || dados.email.split("@")[0],
    };
  } catch {
    return null;
  }
}
