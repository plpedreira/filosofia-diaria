import { useLayoutEffect } from "react";
import { useLocation, useNavigationType } from "react-router-dom";

// Onde a pessoa estava em cada página visitada (a chave muda a cada visita)
const posicoes = new Map<string, number>();

// O React Router não cuida da rolagem quando a rota muda.
// Este componente não desenha nada: página nova abre no topo, e "voltar"
// devolve a pessoa ao ponto em que ela estava (ex.: no meio dos favoritos).
function ScrollToTop() {
  const { key } = useLocation();
  // "POP" é voltar ou avançar no histórico
  const voltando = useNavigationType() === "POP";

  useLayoutEffect(() => {
    window.scrollTo(0, voltando ? (posicoes.get(key) ?? 0) : 0);

    const guardar = () => posicoes.set(key, window.scrollY);
    window.addEventListener("scroll", guardar, { passive: true });

    return () => window.removeEventListener("scroll", guardar);
  }, [key, voltando]);

  return null;
}

export default ScrollToTop;
