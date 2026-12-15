import { useCallback, useState } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import Favorites from "./pages/Favorites";
import About from "./pages/About";
import NotFound from "./pages/NotFound";
import Navbar from "./components/Navbar";
import Toast from "./components/Toast";
import ScrollToTop from "./components/ScrollToTop";
import { useFavorites } from "./hooks/useFavorites";
import { usePhilosophies } from "./hooks/usePhilosophies";
import { useTheme } from "./hooks/useTheme";
import type { Philosophy } from "./types/philosophy";
import type { ToastData } from "./types/toast";

import "./App.css";

function App() {
  const { favoritos, isFavorito, adicionar, remover } = useFavorites();
  const { estado, tentarDeNovo } = usePhilosophies();
  const { tema, alternarTema } = useTheme();
  const [toast, setToast] = useState<ToastData | null>(null);

  // useCallback mantém a mesma função entre renderizações,
  // assim o timer do Toast não reinicia à toa.
  const fecharToast = useCallback(() => setToast(null), []);

  // Fica no App porque é usada pela Home e pela página de Favoritos,
  // e as duas precisam mostrar o mesmo toast.
  function alternarFavorito(philosophy: Philosophy) {
    if (isFavorito(philosophy.id)) {
      remover(philosophy.id);

      setToast({
        id: Date.now(),
        mensagem: `${philosophy.titulo} saiu dos favoritos`,
        tipo: "neutro",
      });
    } else {
      adicionar(philosophy.id);

      setToast({
        id: Date.now(),
        mensagem: `${philosophy.titulo} foi para os favoritos`,
        tipo: "sucesso",
      });
    }
  }

  // Depois que a API responde, a navbar conta só os favoritos que
  // ainda existem na coleção, para bater com a página de Favoritos.
  // Enquanto carrega (ou se der erro), mostra o que está salvo.
  let totalFavoritos = favoritos.length;

  if (estado.status === "pronto") {
    const idsValidos = new Set(estado.filosofias.map((philosophy) => philosophy.id));
    totalFavoritos = favoritos.filter((id) => idsValidos.has(id)).length;
  }

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar
        totalFavoritos={totalFavoritos}
        tema={tema}
        onToggleTema={alternarTema}
      />

      {toast && <Toast key={toast.id} toast={toast} onClose={fecharToast} />}

      <Routes>
        <Route
          path="/"
          element={
            <Home
              estado={estado}
              onRetry={tentarDeNovo}
              isFavorito={isFavorito}
              onToggleFavorito={alternarFavorito}
            />
          }
        />

        <Route
          path="/favoritos"
          element={
            <Favorites
              estado={estado}
              onRetry={tentarDeNovo}
              favoritos={favoritos}
              onToggleFavorito={alternarFavorito}
            />
          }
        />

        <Route path="/sobre" element={<About />} />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
