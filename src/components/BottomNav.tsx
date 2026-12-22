import { NavLink } from "react-router-dom";
import { IconeCartas, IconeCasa, IconeCoracao, IconePessoa } from "./Icons";
import "./BottomNav.css";

type BottomNavProps = {
  totalFavoritos: number;
};

const abas = [
  { para: "/", nome: "Início", Icone: IconeCasa },
  { para: "/explorar", nome: "Explorar", Icone: IconeCartas },
  { para: "/favoritos", nome: "Favoritos", Icone: IconeCoracao },
  { para: "/perfil", nome: "Perfil", Icone: IconePessoa },
];

// Menu de baixo, só no celular (o CSS esconde em telas maiores).
// Os botões mostram só o ícone; o nome vai no aria-label, para
// quem usa leitor de tela.
function BottomNav({ totalFavoritos }: BottomNavProps) {
  return (
    <nav className="bottom-nav" aria-label="Menu principal">
      {abas.map(({ para, nome, Icone }) => {
        const mostraTotal = para === "/favoritos" && totalFavoritos > 0;

        return (
          <NavLink
            key={para}
            to={para}
            end={para === "/"}
            aria-label={mostraTotal ? `${nome}, ${totalFavoritos}` : nome}
          >
            {({ isActive }) => (
              <span className="bottom-nav__icon">
                <Icone cheio={isActive} />

                {mostraTotal && (
                  <span className="bottom-nav__count">
                    {totalFavoritos > 99 ? "99+" : totalFavoritos}
                  </span>
                )}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export default BottomNav;
