import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import type { AuthState } from "../hooks/useAuth";
import type { Tema } from "../hooks/useTheme";

type NavbarProps = {
  totalFavoritos: number;
  tema: Tema;
  onToggleTema: () => void;
  auth: AuthState;
  onSair: () => void;
};

// "Ana Clara Souza" vira "Ana", para caber na barra
function primeiroNome(nome: string) {
  return nome.trim().split(/\s+/)[0];
}

function Navbar({ totalFavoritos, tema, onToggleTema, auth, onSair }: NavbarProps) {
  return (
    <nav className="navbar">
      <Link to="/" className="navbar__logo">
        <Logo size={26} />
        <span>Filosofia Diária</span>
      </Link>

      <div className="navbar__right">
        {/* NavLink adiciona a classe "active" sozinho no link da página atual */}
        <div className="navbar__links">
          <NavLink to="/" end>
            Início
          </NavLink>

          <NavLink to="/explorar">Explorar</NavLink>

          <NavLink to="/favoritos">
            Favoritos
            {totalFavoritos > 0 && (
              <span className="favorite-count">{totalFavoritos}</span>
            )}
          </NavLink>

          <NavLink to="/sobre">Sobre</NavLink>

          {/* Enquanto pergunta à API quem está logado, não mostra nada,
              para não piscar "Entrar" para quem já entrou */}
          {auth.status === "anonimo" && <NavLink to="/entrar">Entrar</NavLink>}
        </div>

        {auth.status === "logado" && (
          <div className="navbar__user">
            <span title={auth.usuario.email}>Olá, {primeiroNome(auth.usuario.nome)}</span>

            <button type="button" onClick={onSair}>
              Sair
            </button>
          </div>
        )}

        <ThemeToggle tema={tema} onToggle={onToggleTema} />
      </div>
    </nav>
  );
}

export default Navbar;
