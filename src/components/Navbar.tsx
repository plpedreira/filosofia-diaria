import { Link, NavLink } from "react-router-dom";
import Logo from "./Logo";
import ThemeToggle from "./ThemeToggle";
import type { Tema } from "../hooks/useTheme";

type NavbarProps = {
  totalFavoritos: number;
  tema: Tema;
  onToggleTema: () => void;
};

function Navbar({ totalFavoritos, tema, onToggleTema }: NavbarProps) {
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

          <NavLink to="/favoritos">
            Favoritos
            {totalFavoritos > 0 && (
              <span className="favorite-count">{totalFavoritos}</span>
            )}
          </NavLink>

          <NavLink to="/sobre">Sobre</NavLink>
        </div>

        <ThemeToggle tema={tema} onToggle={onToggleTema} />
      </div>
    </nav>
  );
}

export default Navbar;
