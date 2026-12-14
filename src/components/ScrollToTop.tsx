import { useEffect } from "react";
import { useLocation } from "react-router-dom";

// O React Router não volta ao topo quando a rota muda.
// Este componente não desenha nada: só observa a URL e rola para o topo.
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

export default ScrollToTop;
