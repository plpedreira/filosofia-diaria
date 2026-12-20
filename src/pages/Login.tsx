import { useState, type FormEvent } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import GoogleButton from "../components/GoogleButton";
import PasswordInput from "../components/PasswordInput";
import { mensagemDeErro } from "../services/api";
import type { AuthState } from "../hooks/useAuth";
import type { Tema } from "../hooks/useTheme";
import type { Usuario } from "../types/usuario";

type Modo = "entrar" | "cadastrar";

type LoginProps = {
  auth: AuthState;
  tema: Tema;
  onEntrar: (email: string, senha: string) => Promise<Usuario>;
  onCadastrar: (nome: string, email: string, senha: string) => Promise<Usuario>;
  onEntrarComGoogle: (credential: string) => Promise<Usuario>;
  onBoasVindas: (usuario: Usuario) => void;
};

const googleLigado = Boolean(import.meta.env.VITE_GOOGLE_CLIENT_ID);

function Login({
  auth,
  tema,
  onEntrar,
  onCadastrar,
  onEntrarComGoogle,
  onBoasVindas,
}: LoginProps) {
  const navigate = useNavigate();
  const location = useLocation();

  // Quem mandou para cá pode pedir para abrir já em "Criar conta"
  const estado = location.state as { de?: string; modo?: Modo } | null;

  const [modo, setModo] = useState<Modo>(estado?.modo ?? "entrar");
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  // Quem mandou para cá (ex.: a página de Favoritos) pode pedir para voltar
  const destino = estado?.de ?? "/favoritos";

  // Já está logado: não faz sentido mostrar o formulário
  if (auth.status === "logado" && !enviando) {
    return <Navigate to={destino} replace />;
  }

  function trocarModo(novo: Modo) {
    setModo(novo);
    setErro(null);
  }

  // Todas as formas de entrar passam por aqui: mostra o "carregando",
  // trata o erro e, se der certo, volta para a página de destino
  async function tentar(acao: () => Promise<Usuario>) {
    setErro(null);
    setEnviando(true);

    try {
      const usuario = await acao();
      onBoasVindas(usuario);
      navigate(destino, { replace: true });
    } catch (falha) {
      setErro(mensagemDeErro(falha));
    } finally {
      setEnviando(false);
    }
  }

  function enviar(evento: FormEvent<HTMLFormElement>) {
    // Sem isso, o navegador recarregaria a página ao enviar o formulário
    evento.preventDefault();

    if (modo === "entrar") {
      tentar(() => onEntrar(email, senha));
    } else {
      tentar(() => onCadastrar(nome, email, senha));
    }
  }

  const cadastrando = modo === "cadastrar";

  return (
    <div className="app">
      <main className="main auth-page">
        <header className="page-heading">
          <span className="eyebrow">Sua conta</span>
          <h1>{cadastrando ? "Criar conta" : "Entrar"}</h1>
          <p>
            Com uma conta, seus favoritos ficam guardados e aparecem em
            qualquer aparelho.
          </p>
        </header>

        <section className="auth-card">
          {/* Abas para trocar entre entrar e criar conta */}
          <div className="auth-tabs" role="tablist" aria-label="Escolha uma opção">
            <button
              type="button"
              role="tab"
              aria-selected={!cadastrando}
              onClick={() => trocarModo("entrar")}
            >
              Entrar
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={cadastrando}
              onClick={() => trocarModo("cadastrar")}
            >
              Criar conta
            </button>
          </div>

          {googleLigado && (
            <>
              <GoogleButton
                tema={tema}
                onCredential={(credential) =>
                  tentar(() => onEntrarComGoogle(credential))
                }
              />

              <div className="auth-divider">
                <span>ou com e-mail</span>
              </div>
            </>
          )}

          <form className="auth-form" onSubmit={enviar}>
            {cadastrando && (
              <label>
                Nome
                <input
                  type="text"
                  value={nome}
                  onChange={(evento) => setNome(evento.target.value)}
                  autoComplete="name"
                  maxLength={80}
                  required
                />
              </label>
            )}

            <label>
              E-mail
              <input
                type="email"
                value={email}
                onChange={(evento) => setEmail(evento.target.value)}
                autoComplete="email"
                required
              />
            </label>

            <label>
              Senha
              <PasswordInput
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                // Ajuda o gerenciador de senhas a sugerir ou preencher
                autoComplete={cadastrando ? "new-password" : "current-password"}
                minLength={cadastrando ? 8 : undefined}
                maxLength={200}
                required
              />
            </label>

            {cadastrando ? (
              <p className="auth-card__hint">Use pelo menos 8 caracteres.</p>
            ) : (
              <Link to="/esqueci-senha" state={{ email }} className="auth-forgot">
                Esqueci a senha
              </Link>
            )}

            {erro && (
              <p className="auth-form__error" role="alert">
                {erro}
              </p>
            )}

            <button type="submit" className="auth-form__submit" disabled={enviando}>
              {enviando ? "Aguarde..." : cadastrando ? "Criar conta" : "Entrar"}
            </button>
          </form>

          <p className="auth-card__hint auth-legal">
            Ao continuar, você concorda com a nossa{" "}
            <Link to="/privacidade">Política de Privacidade</Link>.
          </p>
        </section>

        <Link to="/" className="auth-back">
          Voltar para a filosofia de hoje
        </Link>
      </main>
    </div>
  );
}

export default Login;
