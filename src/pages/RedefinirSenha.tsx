import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import PasswordInput from "../components/PasswordInput";
import { mensagemDeErro } from "../services/api";
import type { Usuario } from "../types/usuario";

type RedefinirSenhaProps = {
  onRedefinir: (token: string, senha: string) => Promise<Usuario>;
  onPronto: (usuario: Usuario) => void;
};

// Lê o código que veio no link do e-mail. Ele fica depois do "#"
// (ex.: /redefinir-senha#token=abc), parte do endereço que o navegador
// nunca manda para servidores.
function lerCodigoDoLink() {
  return new URLSearchParams(window.location.hash.slice(1)).get("token");
}

// Página aberta pelo link do e-mail: a pessoa escolhe a senha nova
function RedefinirSenha({ onRedefinir, onPronto }: RedefinirSenhaProps) {
  const navigate = useNavigate();

  // Lido uma vez só, ao abrir a página
  const [codigo] = useState(lerCodigoDoLink);
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (!codigo) return;

    if (senha !== confirmacao) {
      setErro("As duas senhas não são iguais.");
      return;
    }

    setErro(null);
    setEnviando(true);

    try {
      const usuario = await onRedefinir(codigo, senha);
      onPronto(usuario);
      // replace: o voltar do navegador não traz de novo o link usado
      navigate("/favoritos", { replace: true });
    } catch (falha) {
      setErro(mensagemDeErro(falha));
      setEnviando(false);
    }
  }

  return (
    <div className="app">
      <main className="main auth-page">
        <header className="page-heading">
          <span className="eyebrow">Sua conta</span>
          <h1>Nova senha</h1>
          <p>Escolha uma senha nova para entrar na sua conta.</p>
        </header>

        <section className="auth-card">
          {!codigo ? (
            <div className="auth-success">
              <p>
                Esse endereço está incompleto. Abra o link direto do e-mail
                ou peça um novo.
              </p>
              <Link to="/esqueci-senha" className="auth-form__submit auth-button-link">
                Pedir um novo link
              </Link>
            </div>
          ) : (
            <form className="auth-form" onSubmit={enviar}>
              <label>
                Senha nova
                <PasswordInput
                  value={senha}
                  onChange={(evento) => setSenha(evento.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={200}
                  required
                />
              </label>

              <label>
                Repita a senha nova
                <PasswordInput
                  value={confirmacao}
                  onChange={(evento) => setConfirmacao(evento.target.value)}
                  autoComplete="new-password"
                  minLength={8}
                  maxLength={200}
                  required
                />
              </label>

              <p className="auth-card__hint">
                Use pelo menos 8 caracteres. Ao salvar, sua conta sai de
                todos os outros aparelhos.
              </p>

              {erro && (
                <p className="auth-form__error" role="alert">
                  {erro}{" "}
                  {erro.includes("Peça um novo") && (
                    <Link to="/esqueci-senha">Pedir um novo link</Link>
                  )}
                </p>
              )}

              <button type="submit" className="auth-form__submit" disabled={enviando}>
                {enviando ? "Salvando..." : "Salvar senha nova"}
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

export default RedefinirSenha;
