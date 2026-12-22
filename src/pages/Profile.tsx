import { Link } from "react-router-dom";
import type { AuthState } from "../hooks/useAuth";
import type { Tema } from "../hooks/useTheme";
import "./Profile.css";

type ProfileProps = {
  auth: AuthState;
  onSair: () => void;
  tema: Tema;
  onToggleTema: () => void;
};

// Reúne a conta e o que não coube no menu de baixo do celular
function Profile({ auth, onSair, tema, onToggleTema }: ProfileProps) {
  return (
    <div className="app">
      <main className="main auth-page">
        <header className="page-heading">
          <h1>Perfil</h1>

          {auth.status === "carregando" && <p>Conferindo sua conta...</p>}

          {auth.status === "logado" && (
            <p>
              {auth.usuario.nome}
              <br />
              {auth.usuario.email}
            </p>
          )}

          {auth.status === "anonimo" && (
            <p>Entre para ver seus favoritos em qualquer aparelho.</p>
          )}
        </header>

        {auth.status === "anonimo" && (
          <Link
            to="/entrar"
            state={{ de: "/perfil" }}
            className="auth-form__submit auth-button-link profile__enter"
          >
            Entrar ou criar conta
          </Link>
        )}

        <div className="profile-list">
          <button type="button" onClick={onToggleTema}>
            Aparência
            <span>{tema === "dark" ? "Escura" : "Clara"}</span>
          </button>

          <Link to="/sobre">Sobre o projeto</Link>
          <Link to="/privacidade">Privacidade</Link>

          {auth.status === "logado" && (
            <button type="button" className="profile-list__exit" onClick={onSair}>
              Sair da conta
            </button>
          )}
        </div>
      </main>
    </div>
  );
}

export default Profile;
