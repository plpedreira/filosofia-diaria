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
import { useTheme } from "./hooks/useTheme";
import type { Philosophy } from "./types/philosophy";
import type { ToastData } from "./types/toast";

import "./App.css";

function App() {
  const { favoritos, isFavorito, adicionar, remover } = useFavorites();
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

  return (
    <BrowserRouter>
      <ScrollToTop />
      <Navbar
        totalFavoritos={favoritos.length}
        tema={tema}
        onToggleTema={alternarTema}
      />

      {toast && <Toast key={toast.id} toast={toast} onClose={fecharToast} />}

      <Routes>
        <Route
          path="/"
          element={
            <Home
              isFavorito={isFavorito}
              onToggleFavorito={alternarFavorito}
            />
          }
        />

        <Route
          path="/favoritos"
          element={
            <Favorites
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
