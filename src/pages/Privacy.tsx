import { Link } from "react-router-dom";

// Página pública exigida pelo Google para liberar o "Entrar com Google"
// para qualquer pessoa. O link dela fica na tela de consentimento OAuth.
function Privacy() {
  return (
    <div className="app">
      <main className="main about">
        <section>
          <span className="eyebrow">Transparência</span>

          <h1>Política de Privacidade</h1>

          <p>
            Esta página explica, de forma simples, quais dados o Filosofia
            Diária guarda, por que guarda e o que você pode fazer com eles.
            Última atualização: 18 de dezembro de 2026.
          </p>
        </section>

        <section>
          <h2>O que guardamos</h2>

          <ul className="feature-list">
            <li>
              Se você cria uma conta com e-mail e senha: seu nome, seu e-mail e
              a senha protegida por criptografia (nunca guardamos a senha em
              texto).
            </li>
            <li>
              Se você entra com o Google: seu nome, seu e-mail e o
              identificador da sua conta Google. Não temos acesso à sua senha
              do Google, aos seus contatos nem a nenhum outro dado da conta.
            </li>
            <li>As filosofias que você marcou como favoritas.</li>
          </ul>

          <p>
            Quem usa o site sem conta não tem nenhum dado guardado por nós: os
            favoritos, as filosofias que você marcou como “não gostei” e o tema
            (claro ou escuro) ficam só no seu navegador.
          </p>
        </section>

        <section>
          <h2>Para que usamos</h2>

          <p>
            Os dados servem apenas para você entrar na sua conta e ver seus
            favoritos em qualquer aparelho. Não vendemos, não compartilhamos
            com anunciantes e não usamos para propaganda.
          </p>
        </section>

        <section>
          <h2>Cookies</h2>

          <p>
            Usamos um único cookie, que mantém você conectado depois de entrar.
            Não usamos cookies de rastreamento nem de publicidade.
          </p>
        </section>

        <section>
          <h2>Onde os dados ficam</h2>

          <p>
            O site é hospedado na Vercel, a API no Render e o banco de dados no
            Neon. Esses serviços guardam os dados para que o site funcione, e
            nada além disso.
          </p>
        </section>

        <section>
          <h2>Seus direitos</h2>

          <p>
            Você pode pedir a qualquer momento para ver, corrigir ou apagar sua
            conta e todos os seus dados, como prevê a LGPD. Basta entrar em
            contato pelos links da página <Link to="/sobre">Sobre</Link>.
          </p>
        </section>
      </main>
    </div>
  );
}

export default Privacy;
