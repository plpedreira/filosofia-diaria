import { env } from "../env.js";

// Envio de e-mails pela API HTTP da Brevo (plano grátis: 300 e-mails/dia).
// Usamos HTTP, e não SMTP, porque o plano grátis do Render bloqueia as
// portas de SMTP. Não precisa de biblioteca: é um fetch.
//
// Sem BREVO_API_KEY (ex.: no seu PC), o e-mail não é enviado: o conteúdo
// aparece no log da API, para dar para testar o fluxo mesmo assim.

type Email = { para: string; nome: string; assunto: string; texto: string; html: string };

export async function enviarEmail(email: Email, log: { info: (obj: object, msg: string) => void }) {
  if (!env.brevoApiKey || !env.emailRemetente) {
    if (env.producao) {
      throw new Error("BREVO_API_KEY ou EMAIL_REMETENTE não configurados: e-mail não enviado.");
    }

    log.info({ para: email.para, texto: email.texto }, "E-mail (não enviado, modo desenvolvimento)");
    return;
  }

  const resposta = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": env.brevoApiKey,
      "content-type": "application/json",
      accept: "application/json",
    },
    body: JSON.stringify({
      sender: { name: "Filosofia Diária", email: env.emailRemetente },
      to: [{ email: email.para, name: email.nome }],
      subject: email.assunto,
      textContent: email.texto,
      htmlContent: email.html,
    }),
    // Se a Brevo travar, desiste em 10 segundos
    signal: AbortSignal.timeout(10_000),
  });

  if (!resposta.ok) {
    // O corpo da resposta explica o motivo (chave errada, remetente não verificado...)
    const detalhe = await resposta.text().catch(() => "");
    throw new Error(`A Brevo recusou o e-mail (${resposta.status}): ${detalhe.slice(0, 300)}`);
  }
}
