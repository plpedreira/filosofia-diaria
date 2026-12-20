import { useState, type FormEvent } from "react";
import { Link, useLocation } from "react-router-dom";
import { mensagemDeErro, pedirNovaSenha } from "../services/api";

// Página do "Esqueci a senha": a pessoa digita o e-mail e a API manda um
// link para criar uma nova senha. A resposta é sempre a mesma, tenha o
// e-mail conta ou não, para o site não revelar quem está cadastrado.
function EsqueciSenha() {
  const location = useLocation();
  // O login manda o e-mail que já estava digitado, para não digitar de novo
  const emailDoLogin = (location.state as { email?: string } | null)?.email ?? "";

  const [email, setEmail] = useState(emailDoLogin);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro(null);
    setEnviando(true);

    try {
      const resposta = await pedirNovaSenha(email);
      setAviso(resposta.mensagem);
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="app">
      <main className="main auth-page">
        <header className="page-heading">
          <span className="eyebrow">Sua conta</span>
          <h1>Esqueci a senha</h1>
          <p>
            Digite o e-mail da sua conta. Vamos mandar um link para você
            criar uma senha nova.
          </p>
        </header>

        <section className="auth-card">
          {aviso ? (
            <div className="auth-success" role="status">
              <p>{aviso}</p>
              <p className="auth-card__hint">
                O link vale por 30 minutos. Não chegou? Espere um pouco e
                confira o spam antes de pedir outro.
              </p>
            </div>
          ) : (
            <form className="auth-form" onSubmit={enviar}>
              <label>
                E-mail
                <input
                  type="email"
                  value={email}
                  onChange={(evento) => setEmail(evento.target.value)}
                  autoComplete="email"
                  maxLength={200}
                  required
                />
              </label>

              {erro && (
                <p className="auth-form__error" role="alert">
                  {erro}
                </p>
              )}

              <button type="submit" className="auth-form__submit" disabled={enviando}>
                {enviando ? "Enviando..." : "Mandar link"}
              </button>
            </form>
          )}
        </section>

        <Link to="/entrar" className="auth-back">
          Voltar para o login
        </Link>
      </main>
    </div>
  );
}

export default EsqueciSenha;
