// Lê as variáveis de ambiente num lugar só.
// Se faltar alguma obrigatória, a API nem sobe: é melhor errar cedo
// do que descobrir no meio de uma requisição.

function obrigatoria(nome: string): string {
  const valor = process.env[nome];

  if (!valor) {
    throw new Error(`Variável de ambiente ${nome} não definida. Confira o arquivo .env`);
  }

  return valor;
}

// O segredo assina os tokens de login. Se for curto, dá para adivinhar
// por força bruta e forjar o login de qualquer pessoa.
function segredoDoJwt(): string {
  const segredo = obrigatoria("JWT_SECRET");

  if (segredo.length < 32) {
    throw new Error("JWT_SECRET precisa ter pelo menos 32 caracteres. Veja o .env.example");
  }

  return segredo;
}

export const env = {
  port: Number(process.env.PORT ?? 3333),
  frontendUrl: obrigatoria("FRONTEND_URL"),
  databaseUrl: obrigatoria("DATABASE_URL"),
  jwtSecret: segredoDoJwt(),
  // Opcional: sem ele, a API funciona e só o login com Google fica desligado
  googleClientId: process.env.GOOGLE_CLIENT_ID || null,
  // Envio de e-mails (Brevo), usado no "esqueci a senha". Sem eles, em
  // desenvolvimento o link aparece no log; em produção o pedido falha no log
  brevoApiKey: process.env.BREVO_API_KEY || null,
  // Endereço que aparece como remetente. Precisa estar verificado na Brevo
  emailRemetente: process.env.EMAIL_REMETENTE || null,
  // Em produção o cookie de login exige HTTPS (veja plugins/auth.ts)
  producao: process.env.NODE_ENV === "production",
};
